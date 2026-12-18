(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav || nav.dataset.ready === "v3") return;
  nav.dataset.ready = "v3";

  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const label = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel || !label) return;

  const entries = items.map(item => {
    const section = document.getElementById(item.dataset.target);
    return section ? { item, section, label: item.querySelector("b")?.textContent.trim() || "Раздел" } : null;
  }).filter(Boolean).sort((a,b) => a.section.offsetTop - b.section.offsetTop);

  function closeMenu() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    nav.classList.remove("menu-open");
  }
  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    const open = panel.hidden;
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("menu-open", open);
  });

  function goTo(entry) {
    if (!entry) return;
    closeMenu();
    label.textContent = entry.label;
    history.replaceState(null, "", "#" + entry.section.id);
    const top = entry.section.getBoundingClientRect().top + window.scrollY - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    setCurrent(entry);
  }

  function setCurrent(current) {
    if (!current) return;
    label.textContent = current.label;
    items.forEach(item => {
      const active = item === current.item;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }

  items.forEach(item => {
    item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      goTo(entries.find(entry => entry.item === item));
    });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  let ticking = false;
  function syncOnScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const marker = window.scrollY + Math.min(220, Math.max(100, window.innerHeight * 0.28));
      let current = entries[0];
      for (const entry of entries) {
        if (entry.section.offsetTop <= marker) current = entry;
        else break;
      }
      setCurrent(current);
    });
  }
  window.addEventListener("scroll", syncOnScroll, { passive: true });
  window.addEventListener("resize", syncOnScroll, { passive: true });
  window.addEventListener("hashchange", syncOnScroll);
  syncOnScroll();
})();