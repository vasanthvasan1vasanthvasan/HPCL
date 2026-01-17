// DARK / LIGHT TOGGLE
const toggleBtn = document.getElementById("themeToggle");
const body = document.body;

if (localStorage.getItem("theme") === "dark") {
  body.classList.add("dark");
  toggleBtn.textContent = "☀️";
}

toggleBtn.onclick = () => {
  body.classList.toggle("dark");
  const isDark = body.classList.contains("dark");
  toggleBtn.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
};

// ANIMATED COUNTERS (WITH + SUPPORT)
document.querySelectorAll(".counter").forEach(counter => {
  const target = +counter.dataset.target;
  const showPlus = counter.dataset.plus === "true";
  let count = 0;

  const step = Math.max(1, Math.floor(target / 60));

  const animate = () => {
    count += step;
    if (count < target) {
      counter.textContent = count;
      requestAnimationFrame(animate);
    } else {
      counter.textContent = showPlus ? `${target}+` : target;
    }
  };

  animate();
});
