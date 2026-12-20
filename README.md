# NutriFlow

> **Your Body. Your Numbers. Your Nutrition.**

NutriFlow is a client-side fitness and nutrition planning web application built with React, TypeScript, Vite, Tailwind CSS, Motion, Recharts, React Hook Form, and Zod. All calculations and personal measurements run privately in your browser using LocalStorage.

## Features

- **Smart Calorie Calculator** — 4-step wizard using the Mifflin-St Jeor equation with activity multipliers, configurable deficit/surplus ranges, and minimum calorie safety floors.
- **Personalized Macronutrients** — Protein scaled to body weight and training volume, fat as a configurable share of total calories, and carbohydrates filling the remaining energy budget.
- **Interactive Dashboard** — Animated counters, circular macro progress rings, Recharts donut and maintenance-vs-goal comparison charts, live fine-tuning sliders, and plain-language explanations.
- **Supplement Intelligence** — Interactive protein-gap estimator and neutral, evidence-based guidance for whey protein, plant-based protein, and creatine monohydrate.
- **Progress Tracker** — Log dated weight check-ins, track a target weight, view an area trend chart, edit entries, and delete with undo.
- **Profile & Settings** — Metric/imperial unit switching, RTL-ready i18n architecture (English default, ready for Arabic and French), JSON export, and full local data reset.

## Local Development

```bash
pnpm install
pnpm dev
```

## Testing & Build

```bash
pnpm test
pnpm build
```

The production build targets GitHub Pages under `/nutriflow/` (override with `VITE_BASE=/` for root-path hosting).
