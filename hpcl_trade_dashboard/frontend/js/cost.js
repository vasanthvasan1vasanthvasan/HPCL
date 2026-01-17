const API = "http://127.0.0.1:5000/api";

const portSelect = document.getElementById("portSelect");
const productSelect = document.getElementById("productSelect");
const tradeType = document.getElementById("tradeType");
const analyzeBtn = document.getElementById("analyzeBtn");
const recommendationBox = document.getElementById("recommendationBox");

let barChart = null;
let donutChart = null;
let lineChart = null;

/* LOAD PORTS */
fetch(`${API}/ports`)
  .then(r => r.json())
  .then(ports => {
    portSelect.innerHTML = `<option value="">Select Port</option>`;
    ports.forEach(p => {
      portSelect.innerHTML += `<option value="${p}">${p}</option>`;
    });
  });

/* LOAD PRODUCTS */
fetch(`${API}/products`)
  .then(r => r.json())
  .then(products => {
    productSelect.innerHTML = `<option value="">Select Product</option>`;
    products.forEach(p => {
      productSelect.innerHTML += `<option value="${p}">${p}</option>`;
    });
  });

/* ANALYZE */
analyzeBtn.addEventListener("click", () => {
  const port = portSelect.value;
  const product = productSelect.value;
  const trade = tradeType.value;

  if (!product) {
    alert("Please select a product");
    return;
  }

  fetch(`${API}/ports`)
    .then(r => r.json())
    .then(ports => {

      const costData = ports.map(p => {
        const material = randomBetween(18000, 30000);
        const freight = Math.round(material * 0.25);
        const duty = Math.round(material * 0.15);
        return {
          port: p,
          material,
          freight,
          duty,
          total: material + freight + duty
        };
      });

      drawCharts(costData, port, product, trade);
    });
});

/* DRAW CHARTS */
function drawCharts(data, selectedPort, product, trade) {

  const focus = data.find(d => d.port === selectedPort) || data[0];

  if (barChart) barChart.destroy();
  if (donutChart) donutChart.destroy();
  if (lineChart) lineChart.destroy();

  barChart = new Chart(barChartCanvas(), {
    type: "bar",
    data: {
      labels: ["Material", "Freight", "Duty"],
      datasets: [{
        label: `${focus.port} - ${product}`,
        data: [focus.material, focus.freight, focus.duty],
        backgroundColor: ["#2563eb", "#22c55e", "#f59e0b"]
      }]
    },
    options: baseOptions()
  });

  donutChart = new Chart(donutChartCanvas(), {
    type: "doughnut",
    data: {
      labels: ["Material", "Freight", "Duty"],
      datasets: [{
        data: [focus.material, focus.freight, focus.duty],
        backgroundColor: ["#2563eb", "#22c55e", "#f59e0b"]
      }]
    },
    options: baseOptions()
  });

  lineChart = new Chart(lineChartCanvas(), {
    type: "line",
    data: {
      labels: data.map(d => d.port),
      datasets: [{
        label: "Total Landed Cost (₹ Cr)",
        data: data.map(d => d.total),
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.15)",
        fill: true,
        tension: 0.4
      }]
    },
    options: baseOptions()
  });

  const cheapest = data.reduce((a, b) => a.total < b.total ? a : b);
  recommendationBox.innerHTML = `
    ✅ <b>Cheapest Port:</b> ${cheapest.port}<br>
    💰 <b>Total Cost:</b> ₹ ${cheapest.total.toLocaleString()} Cr
  `;
}

/* SHARED OPTIONS (SAME AS TREND & PORTWISE) */
function baseOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false
  };
}

/* CANVAS HELPERS */
function barChartCanvas() {
  return document.getElementById("barChart");
}
function donutChartCanvas() {
  return document.getElementById("donutChart");
}
function lineChartCanvas() {
  return document.getElementById("lineChart");
}

/* UTIL */
function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
