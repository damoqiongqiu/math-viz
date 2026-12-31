(function () {
  try {
    var stored = localStorage.getItem("math-viz:theme");
    var mode = stored === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "light" ? "#1d3245" : "#121821");
  } catch (error) {
    document.documentElement.dataset.theme = "dark";
  }
})();
