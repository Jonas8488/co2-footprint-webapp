"use strict";

const emissionsData = [
  { country: "Deutschland", company: "Nordstahl AG", sector: "Industrie", emissions: 43.2, year: 2026 },
  { country: "Deutschland", company: "RheinChem GmbH", sector: "Chemie", emissions: 27.8, year: 2026 },
  { country: "Frankreich", company: "Alpine Energie", sector: "Energie", emissions: 31.4, year: 2026 },
  { country: "Frankreich", company: "HexaCement", sector: "Baustoffe", emissions: 22.6, year: 2026 },
  { country: "Spanien", company: "Iberia Logistics", sector: "Transport", emissions: 18.5, year: 2026 },
  { country: "Spanien", company: "SolMar Mining", sector: "Rohstoffe", emissions: 25.1, year: 2026 },
  { country: "Polen", company: "Baltic Power", sector: "Energie", emissions: 39.7, year: 2026 },
  { country: "Polen", company: "Vistula Metals", sector: "Metall", emissions: 21.9, year: 2026 },
  { country: "Italien", company: "Verde Cementi", sector: "Baustoffe", emissions: 19.3, year: 2026 },
  { country: "Italien", company: "Roma Freight", sector: "Transport", emissions: 15.7, year: 2026 },
  { country: "Schweden", company: "Nordic Grid", sector: "Energie", emissions: 12.8, year: 2026 },
  { country: "Schweden", company: "Skog Paper", sector: "Papier", emissions: 9.6, year: 2026 },
  { country: "Niederlande", company: "Delta Refining", sector: "Raffinerie", emissions: 24.4, year: 2026 },
  { country: "Niederlande", company: "Harbor Freight BV", sector: "Transport", emissions: 14.1, year: 2026 }
];

const state = {
  sortKey: "country",
  sortDirection: "asc"
};

const selectors = {
  direction: document.querySelector("#directionSelect"),
  search: document.querySelector("#searchInput"),
  country: document.querySelector("#countryFilter"),
  company: document.querySelector("#companyFilter"),
  reset: document.querySelector("#resetFilters"),
  summary: document.querySelector("#resultSummary"),
  tableBody: document.querySelector("#tableBody"),
  sortButtons: document.querySelectorAll(".sort-button"),
  securityTest: document.querySelector("#securityTestInput"),
  securityOutput: document.querySelector("#securityOutput"),
  heroTotal: document.querySelector("#heroTotal"),
  totalEmissions: document.querySelector("#totalEmissions"),
  countryCount: document.querySelector("#countryCount"),
  companyCount: document.querySelector("#companyCount"),
  maxEmitter: document.querySelector("#maxEmitter"),
  maxEmitterValue: document.querySelector("#maxEmitterValue")
};

const sortableKeys = new Set(["country", "company", "sector", "emissions", "year"]);

function normalizeUserText(value) {
  return String(value ?? "").normalize("NFKC").slice(0, 120);
}

function normalizeForCompare(value) {
  return String(value ?? "").toLocaleLowerCase("de-DE");
}

function safeSelectValue(value, allowedValues) {
  return allowedValues.has(value) ? value : "all";
}

function uniqueSortedValues(key) {
  return [...new Set(emissionsData.map((item) => item[key]))]
    .sort((a, b) => String(a).localeCompare(String(b), "de-DE"));
}

function appendOption(selectElement, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  selectElement.append(option);
}

function fillSelects() {
  uniqueSortedValues("country").forEach((country) => appendOption(selectors.country, country, country));
  uniqueSortedValues("company").forEach((company) => appendOption(selectors.company, company, company));
}

function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

function compareRows(a, b) {
  const key = state.sortKey;
  const directionMultiplier = state.sortDirection === "asc" ? 1 : -1;
  const valueA = a[key];
  const valueB = b[key];

  if (typeof valueA === "number" && typeof valueB === "number") {
    return (valueA - valueB) * directionMultiplier;
  }

  return String(valueA).localeCompare(String(valueB), "de-DE") * directionMultiplier;
}

function getFilteredRows() {
  const allowedCountries = new Set(["all", ...uniqueSortedValues("country")]);
  const allowedCompanies = new Set(["all", ...uniqueSortedValues("company")]);

  const searchTerm = normalizeUserText(selectors.search.value).toLocaleLowerCase("de-DE");
  const countryFilter = safeSelectValue(selectors.country.value, allowedCountries);
  const companyFilter = safeSelectValue(selectors.company.value, allowedCompanies);

  return emissionsData
    .filter((row) => {
      const searchableValues = [row.country, row.company, row.sector, row.year, row.emissions];
      const matchesSearch = !searchTerm || searchableValues.some((value) => normalizeForCompare(value).includes(searchTerm));
      const matchesCountry = countryFilter === "all" || row.country === countryFilter;
      const matchesCompany = companyFilter === "all" || row.company === companyFilter;
      return matchesSearch && matchesCountry && matchesCompany;
    })
    .sort(compareRows);
}

function createCell(value, className = "") {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  if (className) {
    cell.className = className;
  }
  return cell;
}

function renderMetrics() {
  const total = emissionsData.reduce((sum, row) => sum + row.emissions, 0);
  const maxRow = emissionsData.reduce((currentMax, row) => row.emissions > currentMax.emissions ? row : currentMax, emissionsData[0]);

  selectors.heroTotal.textContent = `${total.toLocaleString("de-DE", { maximumFractionDigits: 1 })} Mio. t`;
  selectors.totalEmissions.textContent = total.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  selectors.countryCount.textContent = uniqueSortedValues("country").length;
  selectors.companyCount.textContent = uniqueSortedValues("company").length;
  selectors.maxEmitter.textContent = maxRow.company;
  selectors.maxEmitterValue.textContent = `${maxRow.country} · ${maxRow.emissions.toLocaleString("de-DE")} Mio. t`;
}

function renderTable() {
  const rows = getFilteredRows();
  clearElement(selectors.tableBody);

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    tr.append(
      createCell(row.country),
      createCell(row.company),
      createCell(row.sector),
      createCell(`${row.emissions.toLocaleString("de-DE")} Mio. t`, "text-nowrap"),
      createCell(row.year, "text-nowrap")
    );
    selectors.tableBody.append(tr);
  });

  selectors.summary.textContent = `${rows.length} von ${emissionsData.length} Einträgen werden angezeigt.`;
  updateSortIndicators();
}

function updateSortIndicators() {
  document.querySelectorAll("th[data-column]").forEach((header) => {
    const column = header.dataset.column;
    const button = header.querySelector(".sort-button");
    const icon = button.querySelector("span");

    if (column === state.sortKey) {
      header.setAttribute("aria-sort", state.sortDirection === "asc" ? "ascending" : "descending");
      icon.textContent = state.sortDirection === "asc" ? "▲" : "▼";
    } else {
      header.removeAttribute("aria-sort");
      icon.textContent = "";
    }
  });
}

function handleSort(event) {
  const sortKey = event.currentTarget.dataset.sort;
  if (!sortableKeys.has(sortKey)) {
    return;
  }

  if (state.sortKey === sortKey) {
    state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
  } else {
    state.sortKey = sortKey;
    state.sortDirection = "asc";
  }

  renderTable();
}

function resetFilters() {
  selectors.search.value = "";
  selectors.country.value = "all";
  selectors.company.value = "all";
  state.sortKey = "country";
  state.sortDirection = "asc";
  renderTable();
}

function applyDirection(value) {
  const dir = value === "rtl" ? "rtl" : "ltr";
  document.documentElement.setAttribute("dir", dir);
}

function handleSecurityTest(event) {
  const input = normalizeUserText(event.target.value);
  selectors.securityOutput.textContent = input || "–";
}

function bindEvents() {
  selectors.direction.addEventListener("change", (event) => applyDirection(event.target.value));
  selectors.search.addEventListener("input", renderTable);
  selectors.country.addEventListener("change", renderTable);
  selectors.company.addEventListener("change", renderTable);
  selectors.reset.addEventListener("click", resetFilters);
  selectors.securityTest.addEventListener("input", handleSecurityTest);
  selectors.sortButtons.forEach((button) => button.addEventListener("click", handleSort));
}

fillSelects();
renderMetrics();
bindEvents();
renderTable();
