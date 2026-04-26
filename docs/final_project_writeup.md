# Video Game Market Shifts, 1971-2024

Yatin Bhupatiraju  
CSCE 567 Final Visualization Project

## Midterm Proposal Outline Update

My original proposal focused on historical video game sales and popularity across platforms, genres, and regions. The proposed dataset was the older Kaggle "Video Game Sales" dataset by gregorut, which contained about 16,000 records with title, platform, genre, publisher, release year, and regional sales. The original planned visualizations were a sales-over-time line chart, genre popularity bar chart, platform market share chart, regional sales comparison, and a Tableau dashboard or simple webpage.

The instructor feedback identified three important issues. First, the linked dataset was last updated about 9 years ago, so it was not strong enough for a project about current or recent industry trends. Second, the dataset had release year and lifetime sales, but it did not contain sales by year, meaning the originally proposed "sales by year" line chart would be misleading. Third, the project plan needed a clearer delivery method for viewers, such as Tableau Public or an embedded public webpage.

I revised the project to address those issues. The final project uses the newer Kaggle "Video Game Sales 2024" dataset by asaniczka, derived from VGChartz, instead of relying on the old dataset. The revised dataset contains 64,016 raw records with game title, console, genre, publisher, developer, critic score, total sales, regional sales, release date, and last update fields. I changed the time-based charts so the main line chart shows the number of title/platform releases by release year, which matches the data. I also added a separate chart labeled "reported sales by release cohort" to show lifetime sales of games released in each year without claiming those sales occurred during that year. Finally, I created a self-contained JavaScript webpage as the visualization delivery method, with Python used for data cleaning and preparation.

## Summary / Visualization Access

This visualization tells the story of how the video game market shifted across eras. The release-count view shows that the dataset's release activity peaks in the late 2000s and early 2010s, especially 2009, 2010, and 2011. Genre views show that Misc, Action, Adventure, Sports, Role-Playing, and Shooter have the highest release counts, while Sports, Action, and Shooter lead reported lifetime sales among records with sales values. The regional mix view shows that reported regional sales lean heavily toward North America and PAL/Europe in this dataset, with North America accounting for about 50.7% of reported regional sales and PAL/Europe about 29.0%.

The hosted visualization is available at https://yatinrcb.github.io/CSCE-567-Final-Project/. To view the visualization locally, open `index.html` in this project folder using Chrome, Edge, or another modern browser. No package installation is required because the dashboard uses local JavaScript, CSS, and a generated local data file. Start with the full 1973-2024 view, then use the year, genre, platform family, publisher, and sales-metric filters. The genre scatterplot is clickable; clicking a genre filters the rest of the dashboard to that genre. The regional chart can switch between genre, platform family, and publisher grouping. The top-records chart can switch between games, publishers, and developers.

For public class viewing, the full folder can be uploaded as a static site through GitHub Pages, Netlify, or another static hosting option. The link to the hosted `index.html` page should then be posted on the Blackboard bulletin board for classmates.

## Challenges Encountered and Addressed

The first challenge was data source quality. The original proposal's dataset was too old for the instructor's expectations, so I replaced it with the newer 2024 VGChartz-derived Kaggle dataset. I also kept the older proposal and feedback in the project folder so the change is documented. The second challenge was that the dataset still does not contain true annual sales. It contains release dates and lifetime reported sales values. I handled that by making release counts the main time-series view and labeling sales-over-time as "release-cohort sales." The third challenge was missing data: 7,051 raw records had no usable release date, and many records did not have reported sales values. I excluded records without release years from time charts, kept records without sales in release-count charts, and filtered them out only for sales charts. I also removed "All" and "Series" aggregate console rows so platform views represent actual platform releases rather than mixed aggregate records.

## Design Decisions

I considered using Tableau Public, Plotly, or a custom JavaScript webpage. I chose custom JavaScript because it allowed the final visualization and narrative text to live in one self-contained folder and gave me full control over layout, interaction, and explanatory notes. Python with pandas is used to clean the dataset and generate the dashboard data file, while JavaScript renders the interactive views.

For the time-series portion, I chose a line chart for release activity instead of a sales line chart because the data supports release year directly. I considered a simple bar chart, but the line chart makes the rise and fall of release activity across decades easier to follow. For platform history, I used a stacked area chart instead of a pie chart because platform influence is time-dependent and a pie chart would hide the era shifts. For genre comparison, I used a scatterplot instead of only a bar chart because the scatterplot shows two ideas at once: release volume and reported sales. For regional data, I used stacked bars instead of a map because the regions are broad categories, not country-level geographic data. For top records, I used ranked bars because they are easier to scan than a treemap for exact ordering.

The color palette uses multiple distinct hues so categories can be compared without the page becoming a one-color dashboard. Interactions were chosen to support exploration rather than decoration: filters narrow the whole dashboard, segmented controls change grouping, hover tooltips provide details, and clicking a genre bubble updates the full view. I also included a data note near the top because the most important design decision is preventing viewers from misreading lifetime sales as annual sales.

## Discussion of Future Work

Future work could extend this project by collecting a true annual sales dataset, if available, so the project could compare actual annual sales trends against release-year trends. Another extension would be to scrape current VGChartz game database pages directly and track how official sales/shipment updates change over time. The project could also be expanded by linking Metacritic/OpenCritic review data, Steam player counts, digital storefront data, or mobile revenue data. A new visualization that would require additional data would be a platform-generation timeline that combines console launch dates, hardware install base, and the number of games released for each system.

## Data Cleaning Summary

- Raw dataset rows: 64,016.
- Rows used in dashboard after cleaning: 55,384.
- Rows with reported sales values used in sales charts: 18,832.
- Release years covered after cleaning: 1973-2024.
- Records without usable release dates were excluded from time charts.
- Console values "All" and "Series" were excluded to avoid mixing aggregate records with platform-specific releases.
- Sales values are treated as reported lifetime sales in millions, not annual sales.

## Key Results

- The busiest release year in the cleaned data is 2009 with 4,303 platform releases.
- The highest release-count genres are Misc, Action, Adventure, Sports, Role-Playing, and Shooter.
- The highest reported-sales genres are Sports, Action, Shooter, Misc, Racing, Role-Playing, Platform, and Fighting.
- Reported regional sales total about 3,344.76 million in North America, 1,914.64 million in PAL/Europe, 684.99 million in Japan, and 650.51 million in Other regions.
- The highest reported-sales publishers in the cleaned data include Activision, Electronic Arts, EA Sports, Ubisoft, THQ, Sony Computer Entertainment, Rockstar Games, and Konami.

## Sources

- Kaggle dataset: https://www.kaggle.com/datasets/asaniczka/video-game-sales-2024
- VGChartz game database: https://www.vgchartz.com/gamedb/game
- VGChartz methodology: https://www.vgchartz.com/methodology.php
- Original project proposal and instructor feedback included in this project folder.
