# CSCE 567 Final Visualization Project

## Open the Visualization

Open `index.html` in Chrome or Edge. The dashboard is self-contained and uses local JavaScript/CSS plus `data/dashboard-data.js`, so no install step is required.

If a browser blocks local files, run this optional local server from the project folder:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## What to Submit

- `docs/Yatin_Bhupatiraju_Final_Project_Writeup.pdf`
- `index.html`
- `css/`, `js/`, and `data/dashboard-data.js`
- The original proposal PDF and rubric/feedback files if requested by the instructor

For the Blackboard bulletin-board point, upload the static site to GitHub Pages, Netlify, or similar hosting and post the hosted link.

## Project Files

- `index.html` - final interactive visualization page
- `css/styles.css` - dashboard styling
- `js/dashboard.js` - interactive chart rendering
- `data/asaniczka-video-game-sales-2024/vgchartz-2024.csv` - downloaded source dataset
- `data/cleaned_dashboard_rows.csv` - cleaned analysis-ready rows
- `data/dashboard-data.js` - generated data bundle used by the webpage
- `scripts/build_dashboard_data.py` - data cleaning/build script
- `scripts/render_writeup_pdf.py` - PDF generation script
- `docs/final_project_writeup.md` - editable writeup source
- `docs/Yatin_Bhupatiraju_Final_Project_Writeup.pdf` - final writeup PDF

## Rebuild Commands

```powershell
& 'C:\Users\yatin\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts\build_dashboard_data.py
& 'C:\Users\yatin\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe' scripts\render_writeup_pdf.py
```

## Data Source

Primary data source: Kaggle "Video Game Sales 2024" by asaniczka, derived from VGChartz.

Sales values are treated as reported lifetime sales by title/platform release, not sales by calendar year.
