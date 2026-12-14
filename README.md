<div align="center">

# eRetailMS — AI-Native Retail CRM, ERP, POS & WMS SaaS

**Unified Multi-Store Retail Operating System · 17 Role-Based Portals · 11 ML Models · 6 GenAI Assistants**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Astryx](https://img.shields.io/badge/Design_System-Meta_Astryx-EA5F20?style=for-the-badge)](https://github.com/meta/astryx)
[![Deploy with Vercel](https://img.shields.io/badge/Deploy-Vercel_(frontend%2F)-000000?style=for-the-badge&logo=vercel)](https://vercel.com)

[Live Features](#-key-capabilities) • [17 Role Portals](#-17-role-based-portals) • [Quick Start](#-quick-start-frontend) • [Deploy on Vercel](#-deploy-frontend-on-vercel)

</div>

---

## ✨ Overview

**eRetailMS** replaces fragmented retail spreadsheets, disconnected POS terminals, and siloed ERPs with one **multi-tenant, store-scoped Retail Operating System** built for Garments, FMCG, Cosmetics, Electronics, and Multi-Branch Retail Chains.

### 🚀 Key Capabilities

| Pillar | What's Included |
|---|---|
| **Warm Editorial Landing & Auth** | Rule-of-Thirds SaaS landing page with **GSAP + ScrollTrigger** choreography, interactive Hero Dashboard tabs, **17-Role Separate Login** (`Username/Password` + `Continue with Google`), and `RoleAvatar` previews |
| **Astryx Cascade Workspace** | Powered by **Meta Astryx (`@astryxdesign/core`)**, live **4-Palette Switcher** (`Warm Tangerine`, `Swiss Obsidian`, `Emerald Matcha`, `Cobalt SaaS`), and Linear/Stripe **`⌘K` Command Palette** |
| **BI, Forecasting & Recharts** | Interactive `Recharts` `ComposedChart`, `AreaChart`, `BarChart`, and `Donut` visualizations for **Sales & Standardized KPIs** (`GMROI`, `AOV`, `UPT`, `Sell-Through %`) and **Demand Scenario Simulation** |
| **POS, Shifts & Omnichannel** | Offline-first POS queue, BOGO/slab promotions, multi-tender split payments (`Cash`, `UPI`, `Card`, `Credit Note`), **Cashier Shift Blind Cash Reconciliation**, and **Quotations → Sales Orders** |
| **Inventory & Vertical Policy** | Apparel **Style × Color × Size** matrix with **EAN-13** hangtags, Bin/Rack WMS, and configurable **FIFO / FEFO / Serial** policies + **GS1 2D** batch recall/quarantine |
| **Staff & HRMS (`FEAT-024`)** | Employee onboarding & access lifecycle (`ACTIVE` / `REVOKED`), daily attendance & overtime, shift rosters, leave approval queue, holiday calendar, and sales target/commission tracking |
| **SOP, Support & Notifications** | Store opening/expiry/cash **SOP checklists** with photo evidence, **Support Ticketing & SLA timers**, and unified **In-App / WhatsApp / Email / SMS** notification center |

---

## 🧭 17 Role-Based Portals

- **Governance:** `Super Admin` · `Head Office (Sales & BI)`
- **Supply Chain & Finance:** `Inventory (ML + FEFO)` · `M-Buyer` · `Finance (3-Way Match & GL)`
- **Store Operations:** `Store Admin` · `Store Inventory` · `Cashier / POS`
- **Operations & Workforce:** `HR & Logistics` · `Staff & HRMS` · `SOP & Compliance` · `Support & SLA`
- **Extended & External:** `Vendor Portal` · `Design & Pattern` · `Production & Job Work` · `Marketing` · `Customer CRM`

---

## 🛠️ Tech Stack (`frontend/`)

- **Framework:** React 19 + TypeScript 5.7 + Vite 6
- **Design System & Styling:** Tailwind CSS v4 + `@astryxdesign/core` + `@astryxdesign/theme-neutral` (CSS cascade role theming)
- **Motion & Data Viz:** `gsap` (`ScrollTrigger`) + `recharts` + `lucide-react`
- **Typography:** `Plus Jakarta Sans` · `Instrument Serif` · `Inter` · `JetBrains Mono` (`tabular-nums`)

---

## ⚡ Quick Start (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Build for production:

```bash
cd frontend
npm run build
```

---

## ▲ Deploy `frontend/` on Vercel

1. Import **`ChandanAY-24/eRetailMS-CRM-ERP-SaaS`** in [Vercel](https://vercel.com/new).
2. Set **Root Directory** to `frontend`.
3. **Framework Preset:** `Vite` (Build Command: `npm run build`, Output Directory: `dist`).
4. Click **Deploy** — [`frontend/vercel.json`](frontend/vercel.json) handles SPA routing automatically.

---

<div align="center">

Built by **Chandan Adhikary** · Multi-Tenant Retail OS

</div>
