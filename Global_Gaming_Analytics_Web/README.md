# Global Gaming Analytics Web (Flask)

A beginner-friendly website-style analytics dashboard with HTML, CSS, JavaScript, Flask, Pandas, and Chart.js.

## 1. Add your real Kaggle CSV
Copy your downloaded Kaggle `vgsales.csv` into this project's `data/` folder, replacing the demo file. The expected columns are:
`Rank,Name,Platform,Year,Genre,Publisher,NA_Sales,EU_Sales,JP_Sales,Other_Sales,Global_Sales`

The bundled CSV is a small **synthetic demo dataset** for testing the website, not real sales data. Do not use it for your capstone conclusions.

## 2. Open in VS Code
Open this extracted folder in VS Code. In Terminal, create and activate a virtual environment:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
```
If activation scripts are blocked in your current PowerShell session, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` and then activate again.

## 3. Install dependencies
```powershell
python -m pip install -r requirements.txt
```

## 4. Run the site
```powershell
python app.py
```
Open http://127.0.0.1:5000 in your browser.

## Features
- Year range, genre, and platform filters
- KPI cards
- Top 10 game sales chart
- Genre, platform, regional, and yearly sales charts
- Searchable top-50 sales table
- Responsive layout

## Important
This dataset measures historical reported game sales. Sales are not the same as downloads, revenue, or current active-player counts. Chart.js is loaded from a CDN, so charts need internet access in the browser.
