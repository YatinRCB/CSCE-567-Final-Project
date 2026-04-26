const DATA = window.GAME_DATA;
const rows = DATA.rows;
const profile = DATA.profile;

const metricInfo = {
  s: { label: "reported global sales", short: "Global", color: "#1f8a8a" },
  na: { label: "reported North America sales", short: "North America", color: "#4567b7" },
  pal: { label: "reported PAL / Europe sales", short: "PAL / Europe", color: "#d95f46" },
  jp: { label: "reported Japan sales", short: "Japan", color: "#c79a2b" },
  oth: { label: "reported other-region sales", short: "Other", color: "#4f8b4b" },
};

const regionInfo = [
  { key: "na", label: "North America", color: "#4567b7" },
  { key: "pal", label: "PAL / Europe", color: "#d95f46" },
  { key: "jp", label: "Japan", color: "#c79a2b" },
  { key: "oth", label: "Other", color: "#4f8b4b" },
];

const familyOrder = [
  "Nintendo",
  "PlayStation",
  "Xbox",
  "PC / Computer",
  "Mobile",
  "Sega",
  "Atari",
  "Other",
];

const palette = [
  "#1f8a8a",
  "#4567b7",
  "#d95f46",
  "#c79a2b",
  "#4f8b4b",
  "#8665a9",
  "#b1537a",
  "#597c9c",
  "#a4673f",
  "#2c7a56",
];

const state = {
  from: profile.first_year,
  to: profile.last_year,
  genre: "All",
  family: "All",
  publisher: "",
  metric: "s",
  regionGroup: "genre",
  topMode: "games",
};

const els = {};
let renderTimer = 0;

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  populateControls();
  attachEvents();
  renderCoverStrip();
  render();
  window.addEventListener("resize", scheduleRender);
});

function cacheElements() {
  [
    "fromYear",
    "toYear",
    "genreFilter",
    "familyFilter",
    "publisherSearch",
    "metricSelect",
    "resetFilters",
    "coverStrip",
    "kpiRows",
    "kpiSalesRows",
    "kpiSales",
    "kpiSalesLabel",
    "kpiPeak",
    "kpiGenre",
    "storySummary",
    "datasetSnapshot",
    "releaseLine",
    "platformStack",
    "genreScatter",
    "regionalBars",
    "topList",
    "cohortCombo",
    "tooltip",
  ].forEach((id) => {
    els[id] = document.getElementById(id);
  });
}

function populateControls() {
  els.fromYear.min = profile.first_year;
  els.fromYear.max = profile.last_year;
  els.fromYear.value = profile.first_year;
  els.toYear.min = profile.first_year;
  els.toYear.max = profile.last_year;
  els.toYear.value = profile.last_year;

  els.genreFilter.append(new Option("All genres", "All"));
  DATA.genres.forEach((genre) => els.genreFilter.append(new Option(genre, genre)));

  els.familyFilter.append(new Option("All platform families", "All"));
  familyOrder.forEach((family) => els.familyFilter.append(new Option(family, family)));

  renderSnapshot();
}

function attachEvents() {
  els.fromYear.addEventListener("change", () => {
    state.from = clampYear(els.fromYear.value);
    if (state.from > state.to) state.to = state.from;
    syncControls();
    render();
  });

  els.toYear.addEventListener("change", () => {
    state.to = clampYear(els.toYear.value);
    if (state.to < state.from) state.from = state.to;
    syncControls();
    render();
  });

  els.genreFilter.addEventListener("change", () => {
    state.genre = els.genreFilter.value;
    render();
  });

  els.familyFilter.addEventListener("change", () => {
    state.family = els.familyFilter.value;
    render();
  });

  els.metricSelect.addEventListener("change", () => {
    state.metric = els.metricSelect.value;
    render();
  });

  els.publisherSearch.addEventListener("input", () => {
    state.publisher = els.publisherSearch.value.trim();
    scheduleRender();
  });

  els.resetFilters.addEventListener("click", () => {
    state.from = profile.first_year;
    state.to = profile.last_year;
    state.genre = "All";
    state.family = "All";
    state.publisher = "";
    state.metric = "s";
    state.regionGroup = "genre";
    state.topMode = "games";
    syncControls();
    syncSegmented();
    render();
  });

  document.querySelectorAll("[data-region-group]").forEach((button) => {
    button.addEventListener("click", () => {
      state.regionGroup = button.dataset.regionGroup;
      syncSegmented();
      render();
    });
  });

  document.querySelectorAll("[data-top-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.topMode = button.dataset.topMode;
      syncSegmented();
      renderTopList(filteredRows());
    });
  });
}

function syncControls() {
  els.fromYear.value = state.from;
  els.toYear.value = state.to;
  els.genreFilter.value = state.genre;
  els.familyFilter.value = state.family;
  els.publisherSearch.value = state.publisher;
  els.metricSelect.value = state.metric;
}

function syncSegmented() {
  document.querySelectorAll("[data-region-group]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.regionGroup === state.regionGroup);
  });
  document.querySelectorAll("[data-top-mode]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.topMode === state.topMode);
  });
}

function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 100);
}

function render() {
  const current = filteredRows();
  updateKpis(current);
  renderStory(current);
  drawReleaseLine(current);
  drawPlatformStack(current);
  drawGenreScatter(current);
  drawRegionalBars(current);
  renderTopList(current);
  drawCohortCombo(current);
}

function filteredRows() {
  const publisherNeedle = state.publisher.toLowerCase();
  return rows.filter((row) => {
    if (row.y < state.from || row.y > state.to) return false;
    if (state.genre !== "All" && row.g !== state.genre) return false;
    if (state.family !== "All" && row.f !== state.family) return false;
    if (publisherNeedle && !row.p.toLowerCase().includes(publisherNeedle)) return false;
    return true;
  });
}

function updateKpis(current) {
  const metric = state.metric;
  const salesRows = current.filter((row) => hasNumber(row[metric]));
  const salesTotal = sum(salesRows, (row) => row[metric]);
  const byYear = groupSum(current, (row) => row.y, () => 1);
  const peak = maxEntry(byYear);
  const genreSales = groupSum(salesRows, (row) => row.g, (row) => row[metric]);
  const topGenre = maxEntry(genreSales);

  els.kpiRows.textContent = formatInt(current.length);
  els.kpiSalesRows.textContent = formatInt(salesRows.length);
  els.kpiSales.textContent = formatSales(salesTotal);
  els.kpiSalesLabel.textContent = metricInfo[metric].label;
  els.kpiPeak.textContent = peak ? `${peak.key} (${formatInt(peak.value)})` : "-";
  els.kpiGenre.textContent = topGenre ? topGenre.key : "-";
}

function renderStory(current) {
  const metric = state.metric;
  const salesRows = current.filter((row) => hasNumber(row[metric]));
  const salesByGenre = groupSum(salesRows, (row) => row.g, (row) => row[metric]);
  const topGenre = maxEntry(salesByGenre);
  const releaseByYear = groupSum(current, (row) => row.y, () => 1);
  const peak = maxEntry(releaseByYear);
  const regional = regionInfo.map((region) => ({
    ...region,
    value: sum(current, (row) => row[region.key]),
  }));
  const regionalTotal = sum(regional, (region) => region.value);
  const biggestRegion = regionalTotal ? sortDesc(regional, (item) => item.value)[0] : null;

  if (!current.length) {
    els.storySummary.textContent =
      "No records match the current filters. Reset the filters or widen the year range to continue exploring.";
    return;
  }

  const regionText = biggestRegion
    ? `${biggestRegion.label} represents ${formatPct(biggestRegion.value / regionalTotal)} of reported regional sales in this slice`
    : "regional sales are not reported for this slice";
  const genreText = topGenre
    ? `${topGenre.key} leads this slice by ${metricInfo[metric].short.toLowerCase()} reported sales`
    : "reported sales are unavailable for this slice";

  els.storySummary.textContent =
    `The current selection contains ${formatInt(current.length)} platform releases from ` +
    `${state.from} to ${state.to}. Release activity peaks in ${peak.key} with ` +
    `${formatInt(peak.value)} releases. ${genreText}, while ${regionText}. ` +
    "Use the controls to compare eras, then click a genre bubble to follow one category through the other views.";
}

function renderSnapshot() {
  const items = [
    ["Raw rows", formatInt(profile.raw_rows)],
    ["Used in dashboard", formatInt(profile.usable_release_rows)],
    ["Reported sales rows", formatInt(profile.sales_rows)],
    ["Years covered", `${profile.first_year}-${profile.last_year}`],
    ["Source", "Kaggle / VGChartz"],
  ];
  els.datasetSnapshot.innerHTML = items
    .map(([term, detail]) => `<dt>${term}</dt><dd>${detail}</dd>`)
    .join("");
}

function renderCoverStrip() {
  const top = (DATA.covers || []).slice(0, 8);

  els.coverStrip.innerHTML = "";
  top.forEach((row) => {
    const card = document.createElement("div");
    card.className = "cover-card";
    const img = document.createElement("img");
    img.src = row.img;
    img.alt = `${row.title} box art`;
    img.loading = "lazy";
    img.onerror = () => {
      img.remove();
      card.style.background = colorFor(row.genre);
    };
    const label = document.createElement("span");
    label.textContent = row.title;
    card.append(img, label);
    els.coverStrip.append(card);
  });
}

function drawReleaseLine(current) {
  const container = els.releaseLine;
  const svg = createSvg(container, 372, { left: 54, right: 20, top: 20, bottom: 42 });
  if (!current.length) return drawEmpty(svg, "No release records match the current filters.");

  const years = range(state.from, state.to);
  let seriesNames;
  if (state.genre === "All") {
    seriesNames = groupSum(current, (row) => row.g, () => 1)
      .entries.sort((a, b) => b.value - a.value)
      .slice(0, 5)
      .map((entry) => entry.key);
  } else {
    seriesNames = [state.genre];
  }

  const series = seriesNames.map((name) => {
    const subset = current.filter((row) => row.g === name);
    const byYear = groupSum(subset, (row) => row.y, () => 1).map;
    return {
      name,
      values: years.map((year) => ({ year, value: byYear.get(year) || 0 })),
    };
  });

  const maxY = Math.max(1, ...series.flatMap((s) => s.values.map((d) => d.value)));
  const x = scaleLinear(state.from, state.to || state.from + 1, svg.plot.left, svg.plot.right);
  const y = scaleLinear(0, maxY, svg.plot.bottom, svg.plot.top);

  drawAxes(svg, x, y, { xTicks: yearTicks(state.from, state.to), yTicks: niceTicks(0, maxY, 5) });
  drawLegend(svg, series.map((s) => ({ label: s.name, color: colorFor(s.name) })), svg.plot.left, 12);

  series.forEach((s) => {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", linePath(s.values.map((d) => [x(d.year), y(d.value)])));
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", colorFor(s.name));
    path.setAttribute("stroke-width", "2.5");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("stroke-linecap", "round");
    svg.g.append(path);
  });

  addHoverRect(svg, (event) => {
    const year = clamp(Math.round(x.invert(pointerX(event, svg) || state.from)), state.from, state.to);
    const rowsForYear = series.map((s) => {
      const point = s.values.find((d) => d.year === year);
      return `<div><strong style="color:${colorFor(s.name)}">${escapeHtml(s.name)}</strong>: ${formatInt(point?.value || 0)} releases</div>`;
    });
    showTooltip(`<strong>${year}</strong>${rowsForYear.join("")}`, event);
  });
}

function drawPlatformStack(current) {
  const container = els.platformStack;
  const svg = createSvg(container, 372, { left: 50, right: 16, top: 20, bottom: 42 });
  if (!current.length) return drawEmpty(svg, "No platform records match the current filters.");

  const years = range(state.from, state.to);
  const families = familyOrder.filter((family) => current.some((row) => row.f === family));
  const byYearFamily = new Map();
  current.forEach((row) => {
    const key = `${row.y}|${row.f}`;
    byYearFamily.set(key, (byYearFamily.get(key) || 0) + 1);
  });

  const stacks = families.map((family) => ({ family, values: [] }));
  let maxY = 0;
  years.forEach((year) => {
    let base = 0;
    families.forEach((family, index) => {
      const value = byYearFamily.get(`${year}|${family}`) || 0;
      stacks[index].values.push({ year, y0: base, y1: base + value, value });
      base += value;
    });
    maxY = Math.max(maxY, base);
  });

  const x = scaleLinear(state.from, state.to || state.from + 1, svg.plot.left, svg.plot.right);
  const y = scaleLinear(0, maxY || 1, svg.plot.bottom, svg.plot.top);

  drawAxes(svg, x, y, { xTicks: yearTicks(state.from, state.to), yTicks: niceTicks(0, maxY || 1, 5) });
  drawLegend(svg, families.map((family) => ({ label: family, color: colorFor(family) })), svg.plot.left, 12);

  stacks.forEach((stack) => {
    const top = stack.values.map((d) => [x(d.year), y(d.y1)]);
    const bottom = stack.values.slice().reverse().map((d) => [x(d.year), y(d.y0)]);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", areaPath(top, bottom));
    path.setAttribute("fill", colorFor(stack.family));
    path.setAttribute("fill-opacity", "0.72");
    path.setAttribute("stroke", "#fff");
    path.setAttribute("stroke-width", "0.6");
    svg.g.append(path);
  });

  addHoverRect(svg, (event) => {
    const year = clamp(Math.round(x.invert(pointerX(event, svg) || state.from)), state.from, state.to);
    const rowsForYear = families
      .map((family) => ({
        family,
        value: byYearFamily.get(`${year}|${family}`) || 0,
      }))
      .filter((d) => d.value)
      .sort((a, b) => b.value - a.value)
      .map((d) => `<div><strong style="color:${colorFor(d.family)}">${escapeHtml(d.family)}</strong>: ${formatInt(d.value)}</div>`);
    showTooltip(`<strong>${year} platform releases</strong>${rowsForYear.join("") || "<div>No releases</div>"}`, event);
  });
}

function drawGenreScatter(current) {
  const container = els.genreScatter;
  const svg = createSvg(container, 372, { left: 58, right: 20, top: 24, bottom: 50 });
  if (!current.length) return drawEmpty(svg, "No genre records match the current filters.");

  const metric = state.metric;
  const groups = groupRecords(current, (row) => row.g).map((group) => {
    const salesRows = group.rows.filter((row) => hasNumber(row[metric]));
    const scored = group.rows.filter((row) => hasNumber(row.score));
    return {
      genre: group.key,
      releases: group.rows.length,
      salesRows: salesRows.length,
      sales: sum(salesRows, (row) => row[metric]),
      score: scored.length ? sum(scored, (row) => row.score) / scored.length : null,
    };
  });

  const maxReleases = Math.max(1, ...groups.map((d) => d.releases));
  const maxSales = Math.max(1, ...groups.map((d) => d.sales));
  const maxRows = Math.max(1, ...groups.map((d) => d.salesRows));
  const x = scaleLinear(0, maxReleases, svg.plot.left, svg.plot.right);
  const y = scaleLinear(0, maxSales, svg.plot.bottom, svg.plot.top);
  const r = scaleLinear(0, Math.sqrt(maxRows), 5, 24);

  drawAxes(svg, x, y, {
    xTicks: niceTicks(0, maxReleases, 5),
    yTicks: niceTicks(0, maxSales, 5),
    xLabel: "release count",
    yLabel: `${metricInfo[metric].short} sales (m)`,
  });

  groups.forEach((d) => {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", x(d.releases));
    circle.setAttribute("cy", y(d.sales));
    circle.setAttribute("r", r(Math.sqrt(d.salesRows)));
    circle.setAttribute("fill", colorFor(d.genre));
    circle.setAttribute("fill-opacity", "0.78");
    circle.setAttribute("stroke", "#fff");
    circle.setAttribute("stroke-width", "1.5");
    circle.style.cursor = "pointer";
    circle.addEventListener("mousemove", (event) => {
      const score = d.score ? `<div>Average critic score: ${d.score.toFixed(1)}</div>` : "";
      showTooltip(
        `<strong>${escapeHtml(d.genre)}</strong>` +
          `<div>${formatInt(d.releases)} releases</div>` +
          `<div>${formatSales(d.sales)} ${metricInfo[metric].short.toLowerCase()} sales</div>` +
          `<div>${formatInt(d.salesRows)} sales rows</div>${score}`,
        event,
      );
    });
    circle.addEventListener("mouseleave", hideTooltip);
    circle.addEventListener("click", () => {
      state.genre = d.genre;
      syncControls();
      render();
    });
    svg.g.append(circle);
  });
}

function drawRegionalBars(current) {
  const container = els.regionalBars;
  const groups = regionalGroups(current);
  const height = Math.max(372, 92 + groups.length * 34);
  const svg = createSvg(container, height, { left: 112, right: 78, top: 34, bottom: 34 });
  if (!groups.length) return drawEmpty(svg, "No regional sales are reported for this filter.");

  const maxTotal = Math.max(1, ...groups.map((group) => group.total));
  const x = scaleLinear(0, maxTotal, svg.plot.left, svg.plot.right);
  const yStep = Math.max(28, (svg.plot.bottom - svg.plot.top) / groups.length);
  const barH = Math.min(20, yStep - 8);

  drawLegend(svg, regionInfo.map((r) => ({ label: r.label, color: r.color })), svg.plot.left, 16);
  groups.forEach((group, index) => {
    const y = svg.plot.top + index * yStep + 12;
    addText(svg.g, truncate(group.key, 18), svg.plot.left - 8, y + barH * 0.72, {
      anchor: "end",
      size: 11,
      weight: 800,
      fill: "#5f6c7b",
    });
    let cursor = svg.plot.left;
    regionInfo.forEach((region) => {
      const value = group[region.key] || 0;
      const w = Math.max(0, x(value) - x(0));
      if (w > 0) {
        const rect = svgRect(cursor, y, w, barH, region.color);
        rect.addEventListener("mousemove", (event) => {
          showTooltip(
            `<strong>${escapeHtml(group.key)}</strong>` +
              `<div>${region.label}: ${formatSales(value)} (${formatPct(value / group.total)})</div>` +
              `<div>Total regional: ${formatSales(group.total)}</div>`,
            event,
          );
        });
        rect.addEventListener("mouseleave", hideTooltip);
        svg.g.append(rect);
      }
      cursor += w;
    });
    const labelNearEdge = cursor > svg.plot.right - 54;
    addText(svg.g, formatSales(group.total), labelNearEdge ? svg.plot.right + 6 : cursor + 6, y + barH * 0.72, {
      anchor: "start",
      size: 11,
      weight: 800,
      fill: "#1d2433",
    });
  });
}

function renderTopList(current) {
  const metric = state.metric;
  const list = els.topList;
  list.innerHTML = "";
  const ranked = topRecords(current, metric);

  if (!ranked.length) {
    list.innerHTML = `<div class="empty-state">No ${metricInfo[metric].short.toLowerCase()} sales are reported for this filter.</div>`;
    return;
  }

  const maxValue = ranked[0].value || 1;
  ranked.forEach((row, index) => {
    const item = document.createElement("div");
    item.className = "rank-row";
    if (state.topMode === "publishers") {
      item.style.cursor = "pointer";
      item.addEventListener("click", () => {
        state.publisher = row.name;
        syncControls();
        render();
      });
    }

    item.innerHTML = `
      <div class="rank-row__num">${index + 1}</div>
      <div class="rank-row__name">
        <strong title="${escapeAttr(row.name)}">${escapeHtml(row.name)}</strong>
        <span title="${escapeAttr(row.detail)}">${escapeHtml(row.detail)}</span>
      </div>
      <div class="rank-row__bar">
        <div class="rank-row__fill" style="width:${Math.max(3, (row.value / maxValue) * 100)}%; background:${metricInfo[metric].color}"></div>
        <span class="rank-row__value">${formatSales(row.value)}</span>
      </div>
    `;
    list.append(item);
  });
}

function drawCohortCombo(current) {
  const container = els.cohortCombo;
  const svg = createSvg(container, 392, { left: 58, right: 58, top: 18, bottom: 46 });
  if (!current.length) return drawEmpty(svg, "No release cohorts match the current filters.");

  const metric = state.metric;
  const years = range(state.from, state.to);
  const releaseCounts = groupSum(current, (row) => row.y, () => 1).map;
  const salesByYear = groupSum(
    current.filter((row) => hasNumber(row[metric])),
    (row) => row.y,
    (row) => row[metric],
  ).map;
  const maxSales = Math.max(1, ...years.map((year) => salesByYear.get(year) || 0));
  const maxReleases = Math.max(1, ...years.map((year) => releaseCounts.get(year) || 0));

  const x = scaleLinear(state.from - 0.5, state.to + 0.5, svg.plot.left, svg.plot.right);
  const ySales = scaleLinear(0, maxSales, svg.plot.bottom, svg.plot.top);
  const yRelease = scaleLinear(0, maxReleases, svg.plot.bottom, svg.plot.top);
  const barW = Math.max(2, (svg.plot.right - svg.plot.left) / years.length - 1);

  drawAxes(svg, x, ySales, {
    xTicks: yearTicks(state.from, state.to),
    yTicks: niceTicks(0, maxSales, 5),
    xLabel: "release year",
    yLabel: `${metricInfo[metric].short} lifetime sales (m)`,
  });
  drawRightAxis(svg, yRelease, niceTicks(0, maxReleases, 5), "release count");

  years.forEach((year) => {
    const value = salesByYear.get(year) || 0;
    const rect = svgRect(x(year) - barW / 2, ySales(value), barW, svg.plot.bottom - ySales(value), metricInfo[metric].color);
    rect.setAttribute("fill-opacity", "0.55");
    rect.addEventListener("mousemove", (event) => {
      showTooltip(
        `<strong>${year}</strong>` +
          `<div>${formatSales(value)} ${metricInfo[metric].short.toLowerCase()} lifetime sales for games released that year</div>` +
          `<div>${formatInt(releaseCounts.get(year) || 0)} releases</div>`,
        event,
      );
    });
    rect.addEventListener("mouseleave", hideTooltip);
    svg.g.append(rect);
  });

  const releasePoints = years.map((year) => [x(year), yRelease(releaseCounts.get(year) || 0)]);
  const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
  line.setAttribute("d", linePath(releasePoints));
  line.setAttribute("fill", "none");
  line.setAttribute("stroke", "#1d2433");
  line.setAttribute("stroke-width", "2.5");
  line.setAttribute("stroke-linejoin", "round");
  line.setAttribute("stroke-linecap", "round");
  svg.g.append(line);

  drawLegend(svg, [
    { label: "cohort sales", color: metricInfo[metric].color },
    { label: "release count", color: "#1d2433" },
  ], svg.plot.left, 14);
}

function regionalGroups(current) {
  const keyFor = {
    genre: (row) => row.g,
    family: (row) => row.f,
    publisher: (row) => row.p,
  }[state.regionGroup];

  return groupRecords(current.filter(hasAnyRegional), keyFor)
    .map((group) => {
      const totals = {
        key: group.key,
        na: sum(group.rows, (row) => row.na),
        pal: sum(group.rows, (row) => row.pal),
        jp: sum(group.rows, (row) => row.jp),
        oth: sum(group.rows, (row) => row.oth),
      };
      totals.total = totals.na + totals.pal + totals.jp + totals.oth;
      return totals;
    })
    .filter((group) => group.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, state.regionGroup === "publisher" ? 9 : 10);
}

function topRecords(current, metric) {
  const salesRows = current.filter((row) => hasNumber(row[metric]));

  if (state.topMode === "games") {
    return salesRows
      .sort((a, b) => b[metric] - a[metric])
      .slice(0, 12)
      .map((row) => ({
        name: row.t,
        detail: `${row.c} | ${row.g} | ${row.y} | ${row.p}`,
        value: row[metric],
      }));
  }

  const key = state.topMode === "publishers" ? "p" : "d";
  return groupRecords(salesRows, (row) => row[key])
    .map((group) => ({
      name: group.key,
      detail: `${formatInt(group.rows.length)} sales rows | ${formatInt(new Set(group.rows.map((row) => row.t)).size)} unique titles`,
      value: sum(group.rows, (row) => row[metric]),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 12);
}

function createSvg(container, height, margin) {
  container.innerHTML = "";
  const width = Math.max(360, container.clientWidth || 720);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.style.height = `${height}px`;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  svg.append(g);
  container.append(svg);
  const plot = {
    left: margin.left,
    right: width - margin.right,
    top: margin.top,
    bottom: height - margin.bottom,
  };
  svg.g = g;
  svg.plot = plot;
  svg.widthValue = width;
  svg.heightValue = height;
  return svg;
}

function drawAxes(svg, x, y, opts = {}) {
  const xTicks = opts.xTicks || niceTicks(x.domain[0], x.domain[1], 5);
  const yTicks = opts.yTicks || niceTicks(y.domain[0], y.domain[1], 5);

  yTicks.forEach((tick) => {
    const yy = y(tick);
    const grid = svgLine(svg.plot.left, yy, svg.plot.right, yy, "#d7dde6");
    grid.setAttribute("stroke-dasharray", "3 4");
    svg.g.append(grid);
    addText(svg.g, formatTick(tick), svg.plot.left - 8, yy + 4, {
      anchor: "end",
      size: 11,
      fill: "#5f6c7b",
    });
  });

  xTicks.forEach((tick) => {
    const xx = x(tick);
    svg.g.append(svgLine(xx, svg.plot.bottom, xx, svg.plot.bottom + 5, "#9ba6b5"));
    addText(svg.g, String(tick), xx, svg.plot.bottom + 20, {
      anchor: "middle",
      size: 11,
      fill: "#5f6c7b",
    });
  });

  svg.g.append(svgLine(svg.plot.left, svg.plot.bottom, svg.plot.right, svg.plot.bottom, "#9ba6b5"));
  svg.g.append(svgLine(svg.plot.left, svg.plot.top, svg.plot.left, svg.plot.bottom, "#9ba6b5"));

  if (opts.xLabel) {
    addText(svg.g, opts.xLabel, (svg.plot.left + svg.plot.right) / 2, svg.heightValue - 8, {
      anchor: "middle",
      size: 11,
      weight: 800,
      fill: "#5f6c7b",
    });
  }
  if (opts.yLabel) {
    const text = addText(svg.g, opts.yLabel, 14, (svg.plot.top + svg.plot.bottom) / 2, {
      anchor: "middle",
      size: 11,
      weight: 800,
      fill: "#5f6c7b",
    });
    text.setAttribute("transform", `rotate(-90 14 ${(svg.plot.top + svg.plot.bottom) / 2})`);
  }
}

function drawRightAxis(svg, y, ticks, label) {
  ticks.forEach((tick) => {
    const yy = y(tick);
    svg.g.append(svgLine(svg.plot.right, yy, svg.plot.right + 5, yy, "#9ba6b5"));
    addText(svg.g, formatTick(tick), svg.plot.right + 8, yy + 4, {
      size: 11,
      fill: "#5f6c7b",
    });
  });
  svg.g.append(svgLine(svg.plot.right, svg.plot.top, svg.plot.right, svg.plot.bottom, "#9ba6b5"));
  const text = addText(svg.g, label, svg.widthValue - 12, (svg.plot.top + svg.plot.bottom) / 2, {
    anchor: "middle",
    size: 11,
    weight: 800,
    fill: "#5f6c7b",
  });
  text.setAttribute("transform", `rotate(90 ${svg.widthValue - 12} ${(svg.plot.top + svg.plot.bottom) / 2})`);
}

function drawLegend(svg, items, x, y) {
  let cursor = x;
  items.forEach((item) => {
    const labelW = Math.min(138, item.label.length * 7 + 28);
    const swatch = svgRect(cursor, y - 8, 12, 12, item.color);
    svg.g.append(swatch);
    addText(svg.g, truncate(item.label, 18), cursor + 17, y + 2, {
      size: 11,
      fill: "#5f6c7b",
      weight: 800,
    });
    cursor += labelW;
    if (cursor > svg.plot.right - 120) {
      cursor = x;
      y += 16;
    }
  });
}

function drawEmpty(svg, message) {
  addText(svg.g, message, svg.widthValue / 2, svg.heightValue / 2, {
    anchor: "middle",
    size: 14,
    fill: "#5f6c7b",
    weight: 800,
  });
}

function addHoverRect(svg, onMove) {
  const rect = svgRect(
    svg.plot.left,
    svg.plot.top,
    svg.plot.right - svg.plot.left,
    svg.plot.bottom - svg.plot.top,
    "transparent",
  );
  rect.addEventListener("mousemove", onMove);
  rect.addEventListener("mouseleave", hideTooltip);
  svg.g.append(rect);
}

function svgRect(x, y, width, height, fill) {
  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", x);
  rect.setAttribute("y", y);
  rect.setAttribute("width", Math.max(0, width));
  rect.setAttribute("height", Math.max(0, height));
  rect.setAttribute("fill", fill);
  return rect;
}

function svgLine(x1, y1, x2, y2, stroke) {
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x1);
  line.setAttribute("y1", y1);
  line.setAttribute("x2", x2);
  line.setAttribute("y2", y2);
  line.setAttribute("stroke", stroke);
  return line;
}

function addText(parent, text, x, y, opts = {}) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "text");
  node.textContent = text;
  node.setAttribute("x", x);
  node.setAttribute("y", y);
  node.setAttribute("fill", opts.fill || "#1d2433");
  node.setAttribute("font-size", opts.size || 12);
  node.setAttribute("font-weight", opts.weight || 500);
  if (opts.anchor) node.setAttribute("text-anchor", opts.anchor);
  parent.append(node);
  return node;
}

function scaleLinear(domainMin, domainMax, rangeMin, rangeMax) {
  const domainSpan = domainMax === domainMin ? 1 : domainMax - domainMin;
  const rangeSpan = rangeMax - rangeMin;
  const scale = (value) => rangeMin + ((value - domainMin) / domainSpan) * rangeSpan;
  scale.invert = (value) => domainMin + ((value - rangeMin) / rangeSpan) * domainSpan;
  scale.domain = [domainMin, domainMax];
  scale.range = [rangeMin, rangeMax];
  return scale;
}

function linePath(points) {
  return points.map((point, index) => `${index ? "L" : "M"}${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(" ");
}

function areaPath(top, bottom) {
  if (!top.length) return "";
  return `${linePath(top)} ${bottom.map((point) => `L${point[0].toFixed(2)},${point[1].toFixed(2)}`).join(" ")} Z`;
}

function pointerX(event, svg) {
  const rect = svg.getBoundingClientRect();
  return ((event.clientX - rect.left) / rect.width) * svg.widthValue;
}

function showTooltip(html, event) {
  els.tooltip.innerHTML = html;
  els.tooltip.style.opacity = "1";
  els.tooltip.style.left = `${event.clientX}px`;
  els.tooltip.style.top = `${event.clientY}px`;
}

function hideTooltip() {
  els.tooltip.style.opacity = "0";
}

function groupRecords(items, keyFn) {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item) || "Unknown";
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  });
  return Array.from(map, ([key, value]) => ({ key, rows: value }));
}

function groupSum(items, keyFn, valueFn) {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item);
    const value = valueFn(item);
    map.set(key, (map.get(key) || 0) + (hasNumber(value) ? value : 0));
  });
  const entries = Array.from(map, ([key, value]) => ({ key, value }));
  return { map, entries };
}

function maxEntry(grouped) {
  if (!grouped.entries.length) return null;
  return grouped.entries.sort((a, b) => b.value - a.value)[0];
}

function sortDesc(items, valueFn) {
  return items.slice().sort((a, b) => valueFn(b) - valueFn(a));
}

function sum(items, valueFn) {
  return items.reduce((acc, item) => {
    const value = valueFn(item);
    return acc + (hasNumber(value) ? value : 0);
  }, 0);
}

function hasAnyRegional(row) {
  return regionInfo.some((region) => hasNumber(row[region.key]));
}

function hasNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function range(from, to) {
  const years = [];
  for (let year = from; year <= to; year += 1) years.push(year);
  return years;
}

function niceTicks(min, max, count) {
  if (max <= min) return [min, max];
  const step = niceStep((max - min) / Math.max(1, count - 1));
  const ticks = [];
  const start = Math.ceil(min / step) * step;
  for (let value = start; value <= max + step * 0.5; value += step) {
    ticks.push(Number(value.toFixed(6)));
  }
  if (!ticks.includes(0) && min === 0) ticks.unshift(0);
  return ticks.slice(0, count + 1);
}

function niceStep(raw) {
  const pow = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const scaled = raw / pow;
  if (scaled <= 1) return pow;
  if (scaled <= 2) return 2 * pow;
  if (scaled <= 5) return 5 * pow;
  return 10 * pow;
}

function yearTicks(from, to) {
  const span = Math.max(1, to - from);
  const step = span > 45 ? 10 : span > 22 ? 5 : span > 10 ? 2 : 1;
  const ticks = [];
  for (let year = Math.ceil(from / step) * step; year <= to; year += step) {
    ticks.push(year);
  }
  if (!ticks.includes(from)) ticks.unshift(from);
  if (!ticks.includes(to)) ticks.push(to);
  return ticks;
}

function colorFor(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  return palette[hash % palette.length];
}

function clampYear(value) {
  return clamp(Number.parseInt(value, 10) || profile.first_year, profile.first_year, profile.last_year);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatInt(value) {
  return Math.round(value).toLocaleString("en-US");
}

function formatSales(value) {
  if (!hasNumber(value) || value === 0) return "0m";
  return `${value.toLocaleString("en-US", { maximumFractionDigits: value >= 100 ? 0 : 1 })}m`;
}

function formatPct(value) {
  if (!hasNumber(value)) return "0%";
  return `${(value * 100).toFixed(1)}%`;
}

function formatTick(value) {
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(value % 1000 ? 1 : 0)}k`;
  return String(Math.round(value));
}

function truncate(value, length) {
  return value.length > length ? `${value.slice(0, length - 1)}...` : value;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  })[char]);
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
