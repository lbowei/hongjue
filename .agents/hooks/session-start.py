#!/usr/bin/env python3
"""Antigravity SessionStart hook for lbowei/hongjue.

Injects a concise startup reminder pointing the agent to the repository's
living context, decision log, conversation history, and mandatory pre-push sync rule.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


def read_latest_decision(decisions_file: Path) -> str:
    if not decisions_file.is_file():
        return "none"
    ids = re.findall(r"^##\s+(D-\d+):\s*(.+)$", decisions_file.read_text(encoding="utf-8"), re.M)
    if not ids:
        return "none"
    last_id, last_title = ids[-1]
    return f"{last_id} ({last_title.strip()})"


def read_latest_log_entry(log_file: Path) -> str:
    if not log_file.is_file():
        return "none"
    match = re.search(r"^##\s+(.+)$", log_file.read_text(encoding="utf-8"), re.M)
    return match.group(1).strip() if match else "none"


def main() -> int:
    try:
        sys.stdin.read()
    except Exception:
        pass

    repo_root = Path(__file__).resolve().parents[2]
    context_dir = repo_root / "docs" / "context"
    latest_decision = read_latest_decision(context_dir / "DECISIONS.md")
    latest_log = read_latest_log_entry(context_dir / "CONVERSATION_LOG.md")

    message = (
        "[Hongjue Project Context Reminder] "
        "Before starting work in lbowei/hongjue, read docs/context/PROJECT_CONTEXT.md, "
        "docs/context/DECISIONS.md, and the top entries of docs/context/CONVERSATION_LOG.md. "
        f"Latest recorded decision: {latest_decision}. "
        f"Latest push summary: {latest_log}. "
        "Mandatory pre-push rule: before EVERY `git push` or GitHub upload, summarize recent "
        "conversation context and decisions into docs/context/ (in Chinese with English technical terms, "
        "strictly redacted for this Public GitHub Pages repo) and commit them first. "
        "See AGENTS.md and .agents/skills/github-context-sync/SKILL.md."
    )

    result = {
        "injectSteps": [
            {
                "systemMessage": {
                    "systemMessage": message,
                }
            }
        ]
    }
    sys.stdout.write(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
