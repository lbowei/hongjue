#!/usr/bin/env python3
"""Antigravity PreToolUse hook & CLI verifier for lbowei/hongjue.

Guards `git push` and `gh pr create` commands targeting this repository to ensure:
1. Recent conversation context and decisions have been summarized in `docs/context/`
   (specifically `docs/context/CONVERSATION_LOG.md` updated in commits being pushed).
2. No uncommitted edits remain inside `docs/context/`.
3. Public-repository privacy redaction passes (no secrets, API keys, tokens, or
   personal mobile phone numbers leaked into `docs/context/*.md`).

Usage:
  - Antigravity hook mode (default): reads PreToolUse JSON from stdin, writes
    protojson `{"decision": "allow"}` or `{"decision": "deny", "reason": "..."}`
    to stdout, and exits 0.
  - CLI self-check mode (`--check`): inspects the current repository state and
    prints a human-readable report (exit 0 on pass, exit 1 on failure).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import subprocess
import sys
from pathlib import Path
from typing import Iterable

REPO_ROOT = Path(__file__).resolve().parents[2]
CONTEXT_DIR_REL = "docs/context"
REQUIRED_CONTEXT_FILES = (
    "docs/context/PROJECT_CONTEXT.md",
    "docs/context/DECISIONS.md",
    "docs/context/CONVERSATION_LOG.md",
)
REQUIRED_PUSH_FILE = "docs/context/CONVERSATION_LOG.md"

# High-confidence sensitive patterns that must never appear in a Public repo's context docs.
SENSITIVE_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("GitHub Token", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b")),
    ("GitHub Fine-Grained PAT", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b")),
    ("OpenAI / Live Secret Key", re.compile(r"\bsk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}\b")),
    ("Anthropic API Key", re.compile(r"\bsk-ant-[A-Za-z0-9_-]{20,}\b")),
    ("Google API Key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("AWS Access Key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private Key Block", re.compile(r"-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----")),
    ("Slack Token", re.compile(r"\bxox[baprs]-[0-9A-Za-z-]{10,}\b")),
    ("Slack Webhook URL", re.compile(r"https://hooks\.slack\.com/services/[A-Za-z0-9/_-]+")),
    ("Bearer Token", re.compile(r"\bBearer\s+[A-Za-z0-9._-]{20,}\b")),
    ("Personal CN Mobile Number", re.compile(r"(?<![0-9A-Za-z])1[3-9]\d{9}(?![0-9A-Za-z])")),
)

GIT_OPTS_WITH_VALUE = {
    "-C",
    "-c",
    "--git-dir",
    "--work-tree",
    "--namespace",
    "--super-prefix",
    "--config-env",
}
ENV_ASSIGN_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*=.*$")
COMMAND_SEPARATORS = {";", "&&", "||", "|", "&", "\n"}


def run_git(repo_dir: Path, *args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        ["git", "-C", str(repo_dir), *args],
        capture_output=True,
        text=True,
        check=False,
    )


def split_shell_commands(command_line: str) -> list[list[str]]:
    """Split a shell command line into simple command token lists, honoring quotes."""
    try:
        lexer = shlex.shlex(command_line, posix=True, punctuation_chars=";&|")
        lexer.whitespace_split = True
        tokens = list(lexer)
    except ValueError:
        # Unbalanced quotes fallback: basic whitespace split so we fail safely.
        tokens = command_line.split()

    commands: list[list[str]] = []
    current: list[str] = []
    for tok in tokens:
        if tok in COMMAND_SEPARATORS or (
            len(tok) > 0 and all(ch in ";&|" for ch in tok)
        ):
            if current:
                commands.append(current)
                current = []
        else:
            current.append(tok)
    if current:
        commands.append(current)
    return commands


def strip_leading_env(tokens: list[str]) -> tuple[dict[str, str], list[str]]:
    env_vars: dict[str, str] = {}
    idx = 0
    while idx < len(tokens) and ENV_ASSIGN_RE.match(tokens[idx]):
        k, v = tokens[idx].split("=", 1)
        env_vars[k] = v
        idx += 1
    if idx < len(tokens) and tokens[idx] == "env":
        idx += 1
        while idx < len(tokens) and (tokens[idx].startswith("-") or ENV_ASSIGN_RE.match(tokens[idx])):
            if ENV_ASSIGN_RE.match(tokens[idx]):
                k, v = tokens[idx].split("=", 1)
                env_vars[k] = v
            idx += 1
    return env_vars, tokens[idx:]


def parse_git_command(args: list[str], base_cwd: Path) -> tuple[str | None, list[str], Path]:
    """Return (subcommand, subcommand_args, effective_cwd) for a git invocation."""
    effective_cwd = base_cwd
    idx = 1  # skip 'git'
    while idx < len(args):
        tok = args[idx]
        if tok == "--":
            idx += 1
            break
        if tok in GIT_OPTS_WITH_VALUE:
            if tok == "-C" and idx + 1 < len(args):
                effective_cwd = (effective_cwd / args[idx + 1]).resolve()
            idx += 2
            continue
        if any(tok.startswith(opt + "=") for opt in GIT_OPTS_WITH_VALUE):
            idx += 1
            continue
        if tok.startswith("-"):
            idx += 1
            continue
        return tok, args[idx + 1 :], effective_cwd
    return None, [], effective_cwd


def is_same_repo(target_dir: Path, repo_root: Path) -> bool:
    if not target_dir.exists():
        return False
    res = run_git(target_dir, "rev-parse", "--show-toplevel")
    if res.returncode != 0:
        return False
    try:
        return Path(res.stdout.strip()).resolve() == repo_root.resolve()
    except OSError:
        return False


def get_remote_base_ref(repo_root: Path) -> str | None:
    for candidate in ("@{u}", "origin/main", "origin/HEAD"):
        res = run_git(repo_root, "rev-parse", "--verify", "--quiet", candidate)
        if res.returncode == 0 and res.stdout.strip():
            return candidate
    return None


def scan_privacy(repo_root: Path) -> list[str]:
    issues: list[str] = []
    context_dir = repo_root / CONTEXT_DIR_REL
    if not context_dir.is_dir():
        return issues

    for md_file in sorted(context_dir.rglob("*.md")):
        rel = md_file.relative_to(repo_root).as_posix()
        try:
            lines = md_file.read_text(encoding="utf-8").splitlines()
        except OSError as exc:
            issues.append(f"无法读取 {rel}: {exc}")
            continue
        for line_no, line in enumerate(lines, start=1):
            for label, pattern in SENSITIVE_PATTERNS:
                if pattern.search(line):
                    issues.append(f"{rel}:{line_no} 疑似包含敏感信息（{label}）")
    return issues


def parse_porcelain_paths(output: str) -> list[tuple[str, str]]:
    """Parse `git status --porcelain` lines into (xy_status, path)."""
    entries: list[tuple[str, str]] = []
    for line in output.splitlines():
        if len(line) < 4:
            continue
        xy = line[:2]
        path_part = line[3:]
        if " -> " in path_part:
            path_part = path_part.split(" -> ", 1)[1]
        entries.append((xy, path_part.strip().strip('"')))
    return entries


def check_repo_ready(
    repo_root: Path,
    *,
    chained_commit: bool = False,
    chained_adds_context: bool = False,
) -> tuple[bool, list[str]]:
    """Verify docs/context files exist, pass privacy checks, and are updated for push."""
    errors: list[str] = []

    missing = [p for p in REQUIRED_CONTEXT_FILES if not (repo_root / p).is_file()]
    if missing:
        errors.append(f"缺少必需的上下文文档: {', '.join(missing)}")

    privacy_issues = scan_privacy(repo_root)
    if privacy_issues:
        errors.append(
            "Public 仓库隐私脱敏检查未通过（请移除或脱敏以下位置）:\n- "
            + "\n- ".join(privacy_issues)
        )

    base_ref = get_remote_base_ref(repo_root)
    if base_ref:
        ahead_commits = run_git(repo_root, "rev-list", f"{base_ref}..HEAD").stdout.splitlines()
        ahead_files = set(
            run_git(repo_root, "diff", "--name-only", f"{base_ref}..HEAD").stdout.splitlines()
        )
    else:
        ahead_commits = run_git(repo_root, "rev-list", "HEAD").stdout.splitlines()
        ahead_files = set(
            run_git(repo_root, "ls-tree", "-r", "--name-only", "HEAD").stdout.splitlines()
        )

    status_out = run_git(repo_root, "status", "--porcelain", "-uall", "--", CONTEXT_DIR_REL).stdout
    context_status = parse_porcelain_paths(status_out)
    staged_files = set(run_git(repo_root, "diff", "--cached", "--name-only").stdout.splitlines())

    if chained_commit:
        # A single command chains `git commit ... && git push`:
        # allow if CONVERSATION_LOG.md is already in ahead_files, already staged,
        # or modified in working tree and the same command stages it before committing.
        log_dirty = any(path == REQUIRED_PUSH_FILE for _, path in context_status)
        log_will_be_pushed = (
            REQUIRED_PUSH_FILE in ahead_files
            or REQUIRED_PUSH_FILE in staged_files
            or (log_dirty and chained_adds_context)
        )
        if not log_will_be_pushed:
            errors.append(
                f"本次合并提交并推送未包含 `{REQUIRED_PUSH_FILE}` 的更新。"
                "请先总结本次对话上下文与决策到 docs/context/（至少更新 CONVERSATION_LOG.md），"
                "并将其一并暂存提交后再 push。"
            )
    else:
        if context_status:
            dirty_list = ", ".join(path for _, path in context_status)
            errors.append(
                f"`docs/context/` 存在未提交的改动（{dirty_list}）。"
                "请先 `git add docs/context/` 并 `git commit` 后再执行 `git push`。"
            )

        if base_ref and not ahead_commits:
            # No new commits ahead of remote; return any missing/privacy/dirty-context errors found above.
            return len(errors) == 0, errors

        if REQUIRED_PUSH_FILE not in ahead_files:
            errors.append(
                f"本次待推送的提交尚未更新 `{REQUIRED_PUSH_FILE}`。"
                "请先按 AGENTS.md 和 .agents/skills/github-context-sync/SKILL.md 流程："
                "1) 总结本次对话上下文与新增待办并更新 docs/context/PROJECT_CONTEXT.md；"
                "2) 若有新决策或决策调整，追加到 docs/context/DECISIONS.md；"
                "3) 在 docs/context/CONVERSATION_LOG.md 最顶部追加本次上传摘要（注意 Public 仓库脱敏）；"
                "4) 提交 docs/context/ 后再重新 git push。（紧急跳过可使用 SKIP_CONTEXT_SYNC=1）"
            )

    return len(errors) == 0, errors


def command_stages_context(tokens: Iterable[str]) -> bool:
    """Heuristically check if a `git add` or `git commit` command includes docs/context."""
    tok_list = list(tokens)
    if not tok_list:
        return False
    sub = tok_list[0]
    rest = tok_list[1:]
    if sub == "add":
        for arg in rest:
            if arg in {"-A", "--all", ".", "-u", "--update", "docs", "docs/", "docs/context", "docs/context/"}:
                return True
            if arg.startswith("docs/context/"):
                return True
    if sub == "commit":
        for arg in rest:
            if arg in {"-a", "--all"} or (arg.startswith("-") and not arg.startswith("--") and "a" in arg[1:]):
                return True
    return False


def handle_hook() -> int:
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw) if raw.strip() else {}
    except json.JSONDecodeError:
        sys.stdout.write(json.dumps({"decision": "allow"}))
        return 0

    tool_call = payload.get("toolCall") or {}
    args = tool_call.get("args") or {}
    command_line = args.get("CommandLine") or ""
    cwd_str = args.get("Cwd") or payload.get("cwd") or str(REPO_ROOT)
    base_cwd = Path(cwd_str)

    if os.environ.get("SKIP_CONTEXT_SYNC") == "1":
        sys.stdout.write(json.dumps({"decision": "allow"}))
        return 0

    commands = split_shell_commands(command_line)
    if not commands:
        sys.stdout.write(json.dumps({"decision": "allow"}))
        return 0

    skip_requested = False
    has_chained_commit = False
    has_chained_stage_context = False
    upload_target_dir: Path | None = None

    for raw_cmd in commands:
        env_vars, cmd = strip_leading_env(raw_cmd)
        if env_vars.get("SKIP_CONTEXT_SYNC") == "1":
            skip_requested = True
        if not cmd:
            continue

        exe = Path(cmd[0]).name
        if exe == "git":
            subcmd, subargs, eff_cwd = parse_git_command(cmd, base_cwd)
            if subcmd == "add" and is_same_repo(eff_cwd, REPO_ROOT):
                if command_stages_context(["add", *subargs]):
                    has_chained_stage_context = True
            elif subcmd == "commit" and is_same_repo(eff_cwd, REPO_ROOT):
                has_chained_commit = True
                if command_stages_context(["commit", *subargs]):
                    has_chained_stage_context = True
            elif subcmd == "push":
                # Allow harmless push flags like dry-run, help, or remote branch deletion.
                harmless_flags = {"-n", "--dry-run", "-h", "--help", "-d", "--delete"}
                if any(a in harmless_flags for a in subargs):
                    continue
                if is_same_repo(eff_cwd, REPO_ROOT):
                    upload_target_dir = eff_cwd
        elif exe == "gh":
            if len(cmd) >= 3 and cmd[1] == "pr" and cmd[2] == "create":
                if any(a in {"-h", "--help"} for a in cmd[3:]):
                    continue
                if is_same_repo(base_cwd, REPO_ROOT):
                    upload_target_dir = base_cwd

    if upload_target_dir is None or skip_requested:
        sys.stdout.write(json.dumps({"decision": "allow"}))
        return 0

    ok, errors = check_repo_ready(
        REPO_ROOT,
        chained_commit=has_chained_commit,
        chained_adds_context=has_chained_stage_context,
    )
    if ok:
        sys.stdout.write(json.dumps({"decision": "allow"}))
    else:
        reason = "GitHub 上传前 Context 同步校验未通过：\n" + "\n".join(f"- {e}" for e in errors)
        sys.stdout.write(json.dumps({"decision": "deny", "reason": reason}, ensure_ascii=False))
    return 0


def handle_cli_check() -> int:
    ok, errors = check_repo_ready(REPO_ROOT)
    if ok:
        print("PASS: docs/context/ 完整、已通过 Public 仓库隐私扫描，且已包含在本次待推送提交中。")
        return 0
    print("FAIL: GitHub 上传前 Context 同步校验未通过：")
    for err in errors:
        print(f"- {err}")
    return 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Pre-GitHub-push context sync guard for lbowei/hongjue")
    parser.add_argument(
        "--check",
        action="store_true",
        help="Run standalone CLI verification against the current git repository state.",
    )
    parsed = parser.parse_args()
    if parsed.check:
        return handle_cli_check()
    return handle_hook()


if __name__ == "__main__":
    raise SystemExit(main())
