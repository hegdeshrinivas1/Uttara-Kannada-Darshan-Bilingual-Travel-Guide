(() => {
  try {
    const t = localStorage.getItem("ukd_theme");
    if (t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch {
    // Ignore storage error
  }
})();
