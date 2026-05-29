# Job Market AI Exposure Visualizer

Interactive treemap visualizing 355 occupations across UK, GCC, and South Asia labor markets, with LLM-generated AI exposure scores. Inspired by [karpathy/jobs](https://karpathy.ai/jobs).

## Live site

Deployed via GitHub Actions to GitHub Pages — see the Pages URL in the repo's Settings → Pages, or in the latest "Deploy to GitHub Pages" workflow run.

## Structure

- `app/` — React + TypeScript + Vite frontend (the deployable site)
- `batches/`, `scores/` — raw research data and per-batch AI exposure scoring outputs
- `*_occupations.json` — per-region occupation datasets (UK, GCC, South Asia)
- `gcc_wb_labor.csv` — World Bank GCC labor reference data
- `site/data.json` — synthesized combined dataset
- `plan.md` — methodology notes

## Local development

```bash
cd app
npm install
npm run dev
```

## Build

```bash
cd app
npm run build
```

Output is written to `app/dist/`. The GitHub Actions workflow in `.github/workflows/deploy.yml` builds this on every push to `main` and publishes it to GitHub Pages.

## Methodology

See [plan.md](plan.md). AI exposure scores are LLM-generated estimates on a 0–10 rubric, not rigorous predictions.
