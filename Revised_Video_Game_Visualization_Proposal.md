# CSCE 567 Final Visualization Project Proposal

Name: Yatin Bhupatiraju

## Project Purpose

The purpose of this project is to inform viewers about how the video game market has changed across platforms, genres, publishers, and regions. Instead of treating total lifetime sales as annual sales, this project will focus on release-year trends, regional sales patterns, and differences across game categories. The goal is to help viewers understand which kinds of games and platforms have dominated different eras of the industry, while clearly communicating the limits of the available sales data.

## I. Introduction / Background

The video game industry has grown into one of the largest entertainment industries in the world. Over the past several decades, gaming has moved across many hardware generations, including home consoles, handheld systems, PC, and newer hybrid systems. At the same time, player preferences have shifted across genres such as action, sports, role-playing, racing, shooter, simulation, and platform games.

This project will use video game release and sales data to explore how those changes appear in historical data. The visualizations will focus on questions such as: Which platforms had the most titles released in different time periods? Which genres are most common or highest-selling? How do regional sales patterns differ between North America, Europe/PAL regions, Japan, and other markets? The project will avoid claiming to show "sales by calendar year" unless a true sales-by-year source is added, because the available VGChartz-style datasets usually provide lifetime sales per title rather than annual sales totals.

## II. Audience

The target audience includes students interested in data visualization, gamers who are curious about industry trends, and casual viewers who may recognize major platforms or genres but may not know how the market has shifted over time. The visualizations will be designed for exploration: viewers should be able to filter by platform, genre, release period, publisher, and region, then quickly see how the story changes.

## III. Dataset(s)

### Primary data plan

Plan A is to use a more recent VGChartz-derived dataset or scrape current data from VGChartz, instead of relying on the older Kaggle dataset that was last updated about 9 years ago.

Candidate sources:

- Updated Kaggle dataset: [Video Game Sales 2024](https://www.kaggle.com/datasets/hosammhmdali/video-game-sales-2024)
- Alternative updated Kaggle dataset: [Video Game Sales 1978 - 2024](https://www.kaggle.com/datasets/jasonlreed/video-game-sales)
- Original older dataset for comparison only: [Video Game Sales by GregorySmith](https://www.kaggle.com/datasets/gregorut/videogamesales/data)
- Scraper reference: [GregorUT/vgchartzScrape](https://github.com/GregorUT/vgchartzScrape)
- Original source site: [VGChartz](https://www.vgchartz.com/)

The updated Kaggle option lists over 64,000 games and includes attributes such as title, console/platform, genre, publisher, developer, critic score, total sales, regional sales, release date, and last update. If a direct scrape is used, the project will collect similar fields from VGChartz game pages or game database listings.

### Data quality issues and handling

Likely issues include missing sales values, missing release dates, inconsistent platform names, inconsistent publisher/developer names, and duplicate entries for games released on multiple platforms. I will handle these by:

- Removing or flagging rows without usable release dates for time-based charts.
- Standardizing platform names and grouping related platforms where useful.
- Treating each platform release as its own row when analyzing platform-level patterns.
- Creating a separate deduplicated game-title view when analyzing title-level popularity.
- Labeling total sales as lifetime sales or sales/shipment estimates, not annual sales.
- Adding a data limitation note explaining that VGChartz states it no longer produces software sales estimates after 2018 and mainly records official software figures when available.

## IV. Proposed Visualizations

### 1. Releases Over Time Line Chart

A line chart will show the number of video game titles released by year. Viewers will be able to filter or color the chart by genre, platform, or publisher. This directly addresses the issue that the dataset has release year but not sales by year.

Possible question answered: Which genres or platforms were most active in different eras?

### 2. Platform Era Timeline

A stacked area chart or small-multiple line chart will show release counts by platform over time. This will make hardware-generation shifts visible, such as the rise and fall of older consoles and the growth of newer systems.

Possible question answered: Which platforms dominated the release landscape during different periods?

### 3. Genre Sales and Release Comparison

A bar chart or scatterplot will compare each genre by number of titles and total lifetime sales. This separates popularity by release volume from commercial success by sales.

Possible question answered: Are the most frequently released genres also the highest-selling genres?

### 4. Regional Sales Mix

A stacked bar chart will compare North America, Europe/PAL, Japan, and other-region sales by genre or platform. Viewers will be able to select a genre or platform and see how its sales mix changes across regions.

Possible question answered: Which genres or platforms appear more regionally concentrated?

### 5. Top Games / Publishers Treemap or Ranked Bar Chart

A treemap or ranked bar chart will show the highest-selling games or publishers, with filters for release period, region, genre, and platform. This will provide an accessible entry point for viewers because recognizable game titles can anchor the story.

Possible question answered: Which games or publishers dominate the dataset under different filters?

### 6. Sales by Release Cohort

If total sales are included, a line or area chart may show total lifetime sales grouped by release year. This will be clearly labeled as "lifetime sales of games released in each year," not "sales that happened in each year." This distinction is important because the dataset does not contain annual sales records.

Possible question answered: Which release years produced the highest-selling game cohorts?

### Interactive Elements

The dashboard will include filters for release year range, platform, genre, publisher, and region. Tooltips will show title, platform, genre, publisher/developer, release date, total sales, regional sales, and critic score when available. A dashboard action will allow clicking a genre or platform in one chart to update the other charts.

## V. Plan

### Tools

The main visualization tool will be Tableau, which was introduced in the course and is well suited for interactive dashboards. Data cleaning will be done in Python using pandas or in Excel if the cleaning work is simple. If the final deliverable uses a webpage, Plotly may be used for interactive web charts.

### Delivery Method

The primary delivery method will be a Tableau Public dashboard. I will also create a short publicly accessible project page that introduces the topic, embeds or links to the Tableau Public dashboard, explains the data source, and includes a short data limitations section. This page gives viewers context before they interact with the dashboard.

### Plan A

Plan A is to scrape recent VGChartz data or use a recent VGChartz-derived dataset, clean it in Python, build an interactive Tableau dashboard, publish it to Tableau Public, and embed the dashboard in a simple public webpage. The final story will focus on release trends, platform eras, genre differences, regional sales mix, and top games/publishers.

### Plan B

If scraping takes too long or the scraped data is incomplete, Plan B is to use the updated 2024 Kaggle dataset and build the dashboard from that source. If Tableau Public embedding creates problems, the fallback delivery will be either a direct Tableau Public link or a static webpage with exported images and/or Plotly interactive charts.

## How This Revision Addresses the Feedback

- The dataset plan no longer depends on the 9-year-old Kaggle dataset as the main source.
- The line chart is changed from "sales by year" to "titles released by year," which matches the fields actually available in the data.
- Any chart using sales over time will be labeled as lifetime sales by release year, not annual sales.
- The proposal now includes a clear delivery method: Tableau Public plus a public webpage.
- The project includes a fallback plan if scraping or Tableau embedding becomes difficult.
