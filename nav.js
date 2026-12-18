(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav || nav.dataset.ready === "1") return;
  nav.dataset.ready = "1";
  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const label = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel || !label) return;

  const entries = items.map(item => {
    const section = document.getElementById(item.dataset.target);
    if (!section) return null;
    return { item, section, label: item.querySelector("b")?.textContent.trim() || "Раздел" };
  }).filter(Boolean).sort((a, b) => {
    if (a.section === b.section) return 0;
    return a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  function closeMenu() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    nav.classList.remove("menu-open");
  }
  function toggleMenu() {
    const open = panel.hidden;
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("menu-open", open);
  }
  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    toggleMenu();
  });

  items.forEach(item => {
    item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const target = document.getElementById(item.dataset.target);
      if (!target) return;
      closeMenu();
      history.replaceState(null, "", "#" + target.id);
      const top = target.getBoundingClientRect().top + window.scrollY - 18;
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

  function syncLabel() {
    const marker = Math.min(180, Math.max(110, window.innerHeight * 0.3));
    let current = entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top <= marker) current = entry;
      else break;
    }
    if (current) {
      label.textContent = current.label;
      items.forEach(item => {
        const active = item === current.item;
        item.classList.toggle("active", active);
        if (active) item.setAttribute("aria-current", "location");
        else item.removeAttribute("aria-current");
      });
    }
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; syncLabel(); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", syncLabel, { passive: true });
  window.addEventListener("hashchange", syncLabel);
  syncLabel();
  requestAnimationFrame(syncLabel);
})();
