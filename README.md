# Guangdong Hongjue Textile & Apparel — US B2B Sourcing Showcase

Static, zero-dependency HTML/CSS/JS B2B sourcing website designed for US retail buyers, brand founders, and sourcing directors evaluating **Guangdong Hongjue Textile & Apparel Co., Ltd. (广东宏爵纺织服饰有限公司)**.

---

## Quick Customization (定制您的联系信息)

Before sharing the live link with American buyers, update your preferred outreach email, WhatsApp, and optional form webhook in [`js/main.js`](js/main.js):

```js
const SOURCING_CONFIG = {
  email: 'sales@u1958.com',       // Replace with your active US outreach inbox
  whatsapp: '',                   // Optional WhatsApp number
  formEndpoint: '',               // Optional Formspree / Basin endpoint URL to receive direct form posts
};
```

> **Tip / 提示**: Registering a free [Formspree](https://formspree.io/) endpoint takes ~2 minutes; once you paste the endpoint URL into `formEndpoint`, every US buyer inquiry submitted on the site is delivered directly to your inbox automatically. Without an external endpoint, buyers still get an instant structured **Sourcing Brief** with one-click **Copy** and **Send via Email Client** buttons.

---

## Language Modes (中英文双语切换)

- Default language is **US English** (`EN`) tailored for American apparel buyers.
- Users can toggle **EN / 中文** in the header, or you can share `?lang=zh` directly when presenting in Chinese.

---

## Local preview and deployment (本地预览与部署)

Run `python3 -m http.server 8000` in the repository root and open `http://localhost:8000/`. No build step is required. Cloudflare Workers Static Assets deploys the production site at `hjdenim.com` from `main`. See `AGENTS.md` before publishing.

---

## Project Structure

- `index.html` — Bilingual campaign homepage and featured product dialogs
- `collections/index.html` — Product catalog and wash lab
- `factory/index.html` — Factory profile, equipment, certificates and print view
- `contact/index.html` — Contact information, lead-time estimates and email inquiry brief
- `css/site.css` and `css/home.css` — Shared navigation, page styles and campaign layout
- `css/tokens.css` — HSL design tokens & print-to-PDF capability sheet rules
- `css/base.css` — Layout grids, editorial typography & tactile twill surface
- `css/components.css` — Interactive sections, tables, tabs, filters & lightbox
- `js/i18n.js` — Complete English / Chinese dictionary & equipment/wash datasets
- `js/main.js` — Filters, wash lab, factory tabs, lightbox & live lead-time estimator
- `assets/editorial/` — Studio editorial denim photography
- `assets/factory/` — Authentic cropped Guangzhou factory photos & official certificates
- `docs/context/` — Project context, cumulative decision log (`DECISIONS.md`) & conversation summaries (`CONVERSATION_LOG.md`)
- `AGENTS.md` & `.agents/` — Agent rules, GitHub context-sync skill & pre-push guard hooks

