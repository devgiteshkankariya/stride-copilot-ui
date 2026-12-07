# Stride Copilot UI (`stride-copilot-ui`)

Frontend Product Manager dashboard for **Stride Copilot AI**, built with **React + Vite + Tailwind CSS**.

## Features

- **AI Discount Copilot**: Natural-language discount & margin advice grounded in company policies (`policy_chunks`), product catalog (`pgvector`), and historical festival/holiday performance (`discount_history`).
- **Scenario Presets & Filters**: One-click Diwali, Republic Day, Monsoon, and EOSS scenarios with category, brand, price, stock, and model selectors.
- **SKU Margin & History Inspector**: Live INR gross margin calculation, UK size coverage (`8/9/10` indicator), and per-SKU historical campaign drill-down.
- **Configurable Backend Endpoint**: Set `VITE_API_BASE_URL` in `.env` or switch the ECS/ALB URL live from the top navbar.

## Getting Started

```bash
npm install
cp .env.example .env
npm run dev
```

Build for production:

```bash
npm run build
```
