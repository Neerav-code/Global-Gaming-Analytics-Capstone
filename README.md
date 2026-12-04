# Global Gaming Popularity Analytics

A web-based data analytics dashboard for exploring historical video game sales across platforms, genres, publishers, release years, and geographic regions.

The project uses a **Python Flask** backend and a browser-based interface to present the Kaggle Video Game Sales dataset through summary KPIs, interactive filters, game rankings, visualizations, and a record-level data table.

## Dashboard Preview

![Global Gaming Popularity Analytics dashboard](screenshots/dashboard.png)

*Dashboard screenshot extracted from the project report (page 3).*

## Charts and Visual Output

![Sample sales charts](screenshots/sales-overview.png)

*Sample visual outputs included in the project report (page 4), showing sales by genre and the top 10 games by sales.*

## Features

- **Summary KPI cards** to provide a quick overview of the loaded sales data.
- **Genre, platform, and year filters** to narrow the records displayed in the dashboard.
- **Top game rankings** based on sales fields in the dataset.
- **Sales visualizations** for genres, platforms, geographic regions, and release years.
- **Game-data table** for browsing individual dataset records.

## Technology Stack

| Area | Technologies |
|---|---|
| Backend | Python, Flask |
| Data handling | Pandas |
| Frontend | HTML, CSS, JavaScript |
| Charts | Chart.js |
| Dataset | Kaggle Video Game Sales (`vgsales.csv`) |

## Dataset

The project uses the **Kaggle Video Game Sales** dataset stored as `vgsales.csv`.

The dataset contains these fields:

- `Name`
- `Platform`
- `Year`
- `Genre`
- `Publisher`
- `NA_Sales`
- `EU_Sales`
- `JP_Sales`
- `Other_Sales`
- `Global_Sales`

**Important:** These values represent historical video game sales recorded in the dataset. They are **not current player counts, active users, or download counts**. The dashboard visualizes the sales figures available in the CSV file.

Place the dataset at:

```text
data/vgsales.csv
```

## Project Structure

The following structure is based on the project files shown in the submitted report:

```text
Global-Gaming-Analytics/
│
├── data/
│   └── vgsales.csv
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── dashboard.js
│
├── templates/
│   └── index.html
│
├── app.py
└── README.md
```

The report's local development environment also shows a `.venv/` virtual environment and a `__pycache__/` folder. These are generated locally and do not need to be uploaded to GitHub.

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Neerav-code/Global-Gaming-Analytics.git
cd Global-Gaming-Analytics
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

The report identifies Flask and Pandas as the Python libraries used by the application.

```bash
python -m pip install Flask pandas
```

### 4. Add the dataset

Make sure the Kaggle CSV file is named `vgsales.csv` and is placed inside the `data/` folder:

```text
data/vgsales.csv
```

### 5. Start the Flask application

```bash
python app.py
```

Open the local address shown by Flask in your browser. The project code shown in the report runs the application in debug mode on port `5000` (typically `http://127.0.0.1:5000/`).

## Author

**Neerav Taneja**  
BCA – Artificial Intelligence & Data Science  
K.R. Mangalam University

- **GitHub:** [Neerav-code](https://github.com/Neerav-code/)
- **LinkedIn:** [Neerav Taneja](https://www.linkedin.com/in/neerav-taneja-b72512379/)

---

*Academic capstone project — 2026–2027.*
