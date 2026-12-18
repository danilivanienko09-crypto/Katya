(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav) return;
  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const label = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel || !label) return;

  const sections = items.map(item => {
    const id = item.dataset.target;
    const section = document.getElementById(id);
    return section ? { item, section, label: item.querySelector("b")?.textContent.trim() || "Раздел" } : null;
  }).filter(Boolean);

  function closeMenu() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
  }
  function openMenu() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
  }
  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    panel.hidden ? openMenu() : closeMenu();
  });

  // Navigate directly to the exact section ID; don't rely on a cached section order.
  items.forEach(item => {
    item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const target = document.getElementById(item.dataset.target);
      if (!target) return;
      closeMenu();
      history.replaceState(null, "", "#" + target.id);
      const top = target.getBoundingClientRect().top + window.scrollY - 12;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      label.textContent = item.querySelector("b")?.textContent.trim() || "Раздел";
    });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  // The visible title follows the section actually occupying the reading area.
  let ticking = false;
  function syncLabel() {
    ticking = false;
    const marker = Math.min(170, window.innerHeight * 0.28);
    let current = sections[0];
    for (const entry of sections) {
      const top = entry.section.getBoundingClientRect().top;
      if (top <= marker) current = entry;
    }
    if (current) label.textContent = current.label;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(syncLabel);
    }
  }, { passive: true });
  window.addEventListener("resize", syncLabel, { passive: true });
  window.addEventListener("hashchange", syncLabel);
  syncLabel();
  setTimeout(syncLabel, 350);
})();