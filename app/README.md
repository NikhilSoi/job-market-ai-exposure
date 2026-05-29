# Job Market AI Exposure Visualizer

An interactive treemap visualization of 355 occupations across **UK**, **GCC**, and **South Asia** markets, showing AI exposure scores, growth outlook, median pay, and education requirements. Inspired by [karpathy/jobs](https://karpathy.ai/jobs).

**Live Demo:** [https://pbpi536gomomy.kimi.page](https://pbpi536gomomy.kimi.page)

## Features

- **Region Filter:** Toggle between All Regions, UK, GCC, and South Asia
- **4 Visualization Layers:**
  - **Growth Outlook** — Green (growing) to Red (declining)
  - **Median Pay** — Log-scaled color by compensation
  - **Education** — Color by entry-level education requirement
  - **AI Exposure** — 0-10 score estimating AI disruption risk
- **Interactive Treemap:** Canvas-based squarified treemap, area = employment
- **Statistics Panel:** Histograms, tier breakdowns, cross-tabulations
- **Hover Tooltips:** Detailed occupation info with color-coded metrics

## Data

| Region | Occupations | Total Jobs | Avg AI Exposure |
|--------|-------------|------------|-----------------|
| UK | 110 | 17.4M | 4.9/10 |
| GCC | 125 | 13.7M | 5.2/10 |
| South Asia | 120 | 988.2M | 4.0/10 |

**Sources:** ONS SOC 2020 (UK), Saudi GASTAT/UAE FCSA/Qatar NPC (GCC), India PLFS/Pakistan PBS/Bangladesh BBS (South Asia)

**AI Exposure Methodology:** LLM-powered scoring using a 0-10 rubric measuring how much each occupation's core tasks could be affected by AI automation and augmentation. Scores are estimates, not rigorous predictions.

## Tech Stack

React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui + Canvas 2D

## Deploy to GitHub Pages

### Step 1: Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it `job-market-ai-exposure` (or any name you prefer)
3. Make it **Public** (required for GitHub Pages free hosting)
4. Do NOT initialize with README, .gitignore, or license
5. Click **Create repository**

### Step 2: Push the Code

After creating the empty repo, run these commands in your terminal:

```bash
# Clone this project's git history
git clone <path-to-this-project> job-market-ai-exposure
cd job-market-ai-exposure

# Update the remote to point to your new GitHub repo
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/job-market-ai-exposure.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. On your GitHub repo page, go to **Settings** → **Pages** (in the left sidebar)
2. Under **Source**, select **GitHub Actions**
3. The workflow will automatically deploy on the next push

### Step 4: Trigger Deployment

Push any small change to trigger the first deployment:

```bash
# Make a tiny edit (e.g., add a newline to README.md)
echo "" >> README.md
git add -A
git commit -m "trigger deploy"
git push
```

Or go to **Actions** → **Deploy to GitHub Pages** → **Run workflow**.

### Step 5: Access Your Site

After the workflow completes (check the Actions tab), your site will be live at:

```
https://YOUR_USERNAME.github.io/job-market-ai-exposure/
```

The deployment typically takes 1-2 minutes.

## Local Development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## Project Structure

```
src/
  components/
    Controls.tsx        # Region filter + layer toggle buttons
    StatsPanel.tsx      # Statistics cards and histograms
    TreemapCanvas.tsx   # Canvas-based treemap rendering
    Tooltip.tsx         # Hover tooltip component
  utils/
    colors.ts           # Color functions (greenRedCSS, boostContrast)
    treemap.ts          # Squarified treemap layout algorithm
    stats.ts            # Statistics calculation engine
    data.ts             # Data loading and filtering
  types.ts              # TypeScript interfaces
  App.tsx               # Main app component
  main.tsx              # Entry point (HashRouter)
public/
  data.json             # 355 occupations dataset
```

## Customization

### Update the data
Replace `public/data.json` with your own occupation data following this schema:

```json
{
  "slug": "unique-id",
  "title": "Occupation Title",
  "category": "sector-name",
  "region": "UK|GCC|South Asia",
  "country": "Country Name",
  "pay": 50000,
  "pay_currency": "USD",
  "jobs": 100000,
  "outlook": 5.5,
  "outlook_desc": "+5.5% projected growth",
  "education": "Bachelor's degree",
  "exposure": 6,
  "exposure_rationale": "This occupation involves significant data analysis..."
}
```

### Add more regions
Edit `src/utils/data.ts` to add new region filters and update the types in `src/types.ts`.

## License

MIT — Feel free to fork, modify, and reuse.
