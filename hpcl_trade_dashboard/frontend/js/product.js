const API = "http://127.0.0.1:5000/api";

const productSelect = document.getElementById("productSelect");
const analyzeBtn = document.getElementById("analyzeBtn");

let barChart, donutChart;

/* ===============================
   YEAR COLORS (CONSISTENT)
================================ */
const YEAR_COLORS = {
  "2019-20": "#2563eb",
  "2020-21": "#22c55e",
  "2021-22": "#f59e0b",
  "2022-23": "#ef4444",
  "2023-24": "#8b5cf6",
  "2024-25": "#06b6d4"
};

/* LOAD PRODUCTS */
fetch(`${API}/products`)
  .then(res => res.json())
  .then(products => {
    productSelect.innerHTML = "";
    products.forEach(p => {
      productSelect.innerHTML += `<option value="${p}">${p}</option>`;
    });
  });

/* ANALYZE */
analyzeBtn.addEventListener("click", () => {
  const product = productSelect.value;
  const tradeType = document.getElementById("tradeType").value;
  const metric = document.getElementById("metric").value;

  fetch(`${API}/yearwise?product=${encodeURIComponent(product)}&trade_type=${tradeType}&metric=${metric}`)
    .then(res => res.json())
    .then(drawCharts);
});

/* DRAW CHARTS */
function drawCharts(data) {

  if (barChart) barChart.destroy();
  if (donutChart) donutChart.destroy();

  const colors = data.years.map(y => YEAR_COLORS[y] || "#94a3b8");

  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: data.years,
      datasets: [{
        label: "Year-wise Trend",
        data: data.values,
        backgroundColor: colors
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  donutChart = new Chart(document.getElementById("donutChart"), {
    type: "doughnut",
    data: {
      labels: data.years,
      datasets: [{
        data: data.values,
        backgroundColor: colors
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}
