from pathlib import Path
import pandas as pd
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / 'data' / 'vgsales.csv'

SALES_COLS = ['NA_Sales', 'EU_Sales', 'JP_Sales', 'Other_Sales', 'Global_Sales']

def load_data():
    if not DATA_FILE.exists():
        raise FileNotFoundError(f'Dataset not found: {DATA_FILE}. Put vgsales.csv in the data folder.')
    df = pd.read_csv(DATA_FILE)
    df.columns = [c.strip() for c in df.columns]
    for col in ['Name', 'Platform', 'Genre', 'Publisher']:
        if col in df.columns:
            df[col] = df[col].astype('string').str.strip()
    for col in ['Year'] + SALES_COLS:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')
    df = df.dropna(subset=['Name']).drop_duplicates()
    for col in ['Platform', 'Genre', 'Publisher']:
        if col in df.columns:
            df[col] = df[col].fillna('Unknown')
    for col in SALES_COLS:
        if col in df.columns:
            df[col] = df[col].fillna(0)
    return df


def filtered_data():
    df = load_data()
    genre = request.args.get('genre', 'All')
    platform = request.args.get('platform', 'All')
    start = request.args.get('start', '')
    end = request.args.get('end', '')
    if genre != 'All':
        df = df[df['Genre'] == genre]
    if platform != 'All':
        df = df[df['Platform'] == platform]
    if start and end and 'Year' in df.columns:
        df = df[df['Year'].isna() | df['Year'].between(float(start), float(end))]
    return df


def safe_records(series, key_name='label', value_name='value'):
    return [{key_name: str(k), value_name: float(v)} for k, v in series.items()]


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/options')
def options():
    df = load_data()
    years = df['Year'].dropna() if 'Year' in df else pd.Series(dtype=float)
    return jsonify({
        'genres': ['All'] + sorted(df['Genre'].dropna().astype(str).unique().tolist()),
        'platforms': ['All'] + sorted(df['Platform'].dropna().astype(str).unique().tolist()),
        'min_year': int(years.min()) if not years.empty else 1980,
        'max_year': int(years.max()) if not years.empty else 2024
    })


@app.route('/api/dashboard')
def dashboard_data():
    df = filtered_data()
    regional_cols = ['NA_Sales', 'EU_Sales', 'JP_Sales', 'Other_Sales']
    region_sum = df[regional_cols].sum() if all(c in df.columns for c in regional_cols) else pd.Series(dtype=float)
    top_games = df.groupby('Name')['Global_Sales'].sum().sort_values(ascending=False).head(10)
    genre_sales = df.groupby('Genre')['Global_Sales'].sum().sort_values(ascending=False)
    platform_sales = df.groupby('Platform')['Global_Sales'].sum().sort_values(ascending=False).head(12)
    yearly = df.dropna(subset=['Year']).groupby('Year')['Global_Sales'].sum().sort_index()
    table = df.sort_values('Global_Sales', ascending=False).head(50)
    return jsonify({
        'kpis': {
            'records': int(len(df)),
            'games': int(df['Name'].nunique()),
            'global_sales': round(float(df['Global_Sales'].sum()), 2),
            'platforms': int(df['Platform'].nunique()),
            'genres': int(df['Genre'].nunique())
        },
        'top_games': safe_records(top_games),
        'genre_sales': safe_records(genre_sales),
        'platform_sales': safe_records(platform_sales),
        'regional_sales': safe_records(region_sum),
        'yearly_sales': [{'year': int(y), 'sales': float(v)} for y, v in yearly.items()],
        'table': table[['Name', 'Platform', 'Year', 'Genre', 'Publisher', 'Global_Sales']].fillna('').to_dict(orient='records')
    })


if __name__ == '__main__':
    app.run(debug=True)
    #Open http://127.0.0.1:5000 in your browser.
