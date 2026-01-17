const API = "http://127.0.0.1:5000/api/opportunity-heatmap";

const tableBody = document.querySelector("#heatmapTable tbody");
const productFilter = document.getElementById("productFilter");
const tradeFilter = document.getElementById("tradeFilter");

let fullData = [];

/* -------------------------
   LOAD DATA
------------------------- */
fetch(API)
  .then(res => res.json())
  .then(data => {
    fullData = data;
    populateProductFilter(data);
    renderTable(data);
  });

/* -------------------------
   POPULATE PRODUCT DROPDOWN
------------------------- */
function populateProductFilter(data) {
  const products = [...new Set(data.map(d => d.product))];
  products.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p;
    opt.textContent = p;
    productFilter.appendChild(opt);
  });
}

/* -------------------------
   FILTER HANDLERS
------------------------- */
productFilter.addEventListener("change", applyFilters);
tradeFilter.addEventListener("change", applyFilters);

function applyFilters() {
  let filtered = fullData;

  if (productFilter.value) {
    filtered = filtered.filter(d => d.product === productFilter.value);
  }

  if (tradeFilter.value) {
    filtered = filtered.filter(d => d.trade_type === tradeFilter.value);
  }

  renderTable(filtered);
}

/* -------------------------
   RENDER TABLE + HEATMAP
------------------------- */
function renderTable(data) {
  tableBody.innerHTML = "";

  data.forEach(row => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${row.product}</td>
      <td>${row.trade_type}</td>
      <td>${row.growth}%</td>
      <td>${row.avg_unit_cost}</td>
      <td class="score ${scoreClass(row.score)}">${row.score}</td>
    `;

    tableBody.appendChild(tr);
  });
}

/* -------------------------
   HEATMAP COLOR LOGIC
------------------------- */
function scoreClass(score) {
  if (score >= 80) return "high";
  if (score >= 40) return "medium";
  return "low";
}
