const API = "http://127.0.0.1:5000/api";

const portSelect = document.getElementById("portSelect");
const productSelect = document.getElementById("productSelect");
const analyzeBtn = document.getElementById("analyzeBtn");

let barChart = null;
let donutChart = null;

/* 🎨 YEAR COLORS (CONSISTENT ACROSS CHARTS) */
const YEAR_COLORS = [
  "#2563eb", // 2019-20
  "#22c55e", // 2020-21
  "#f59e0b", // 2021-22
  "#ef4444", // 2022-23
  "#8b5cf6", // 2023-24
  "#06b6d4"  // 2024-25
];

/* -----------------------------
   LOAD PORTS
----------------------------- */
fetch(`${API}/ports`)
  .then(res => res.json())
  .then(ports => {
    portSelect.innerHTML = `<option value="">Select Port</option>`;
    ports.forEach(p => {
      portSelect.innerHTML += `<option value="${p}">${p}</option>`;
    });
  });

/* -----------------------------
   LOAD ALL PRODUCTS (LIKE index.html)
----------------------------- */
fetch(`${API}/products`)
  .then(res => res.json())
  .then(products => {
    productSelect.innerHTML = `<option value="">Select Product</option>`;
    products.forEach(p => {
      productSelect.innerHTML += `<option value="${p}">${p}</option>`;
    });
  });

/* -----------------------------
   ANALYZE
----------------------------- */
analyzeBtn.addEventListener("click", () => {
  const port = portSelect.value;
  const product = productSelect.value;
  const tradeType = document.getElementById("tradeType").value;
  const metric = document.getElementById("metric").value;

  if (!port || !product) {
    alert("Please select both port and product");
    return;
  }

  fetch(
    `${API}/port-yearwise?port=${encodeURIComponent(port)}&product=${encodeURIComponent(product)}&trade_type=${tradeType}&metric=${metric}`
  )
    .then(res => res.json())
    .then(data => {

      /* 🔁 FALLBACK IF NO PORT DATA */
      if (!data.years || data.years.length === 0) {
        fetch(
          `${API}/yearwise?product=${encodeURIComponent(product)}&trade_type=${tradeType}&metric=${metric}`
        )
          .then(res => res.json())
          .then(productData => {
            drawCharts(`${port} (product trend)`, product, tradeType, productData);
          });
      } else {
        drawCharts(port, product, tradeType, data);
      }
    });
});

/* -----------------------------
   DRAW CHARTS
----------------------------- */
function drawCharts(port, product, tradeType, data) {

  if (barChart) barChart.destroy();
  if (donutChart) donutChart.destroy();

  /* ✅ BAR CHART — DIFFERENT COLOR FOR EACH YEAR */
  barChart = new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: data.years,
      datasets: [{
        label: `${port} - ${product} (${tradeType})`,
        data: data.values,
        backgroundColor: data.years.map(
          (_, i) => YEAR_COLORS[i % YEAR_COLORS.length]
        )
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  /* ✅ DONUT CHART — ALREADY CORRECT */
  donutChart = new Chart(document.getElementById("donutChart"), {
    type: "doughnut",
    data: {
      labels: data.years,
      datasets: [{
        data: data.values,
        backgroundColor: data.years.map(
          (_, i) => YEAR_COLORS[i % YEAR_COLORS.length]
        )
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}
