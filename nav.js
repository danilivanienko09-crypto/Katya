(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav) return;

  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const closeButton = nav.querySelector(".nav-close");
  const currentLabel = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel) return;

  const entries = items.map(item => {
    const id = item.getAttribute("data-target");
    const section = id ? document.getElementById(id) : null;
    return section ? { item, section, label: item.querySelector("b")?.textContent?.trim() || "Раздел" } : null;
  }).filter(Boolean);

  function setOpen(open) {
    panel.hidden = !open;
    nav.classList.toggle("menu-open", open);
    launcher.setAttribute("aria-expanded", String(open));
  }

  function setCurrent(entry) {
    if (!entry) return;
    if (currentLabel) currentLabel.textContent = entry.label;
    for (const candidate of entries) {
      const active = candidate === entry;
      candidate.item.classList.toggle("active", active);
      if (active) candidate.item.setAttribute("aria-current", "location");
      else candidate.item.removeAttribute("aria-current");
    }
  }

  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(panel.hidden);
  });

  closeButton?.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(false);
  });

  // Attach directly to each menu item. This avoids iOS Safari retargeting
  // a tap to an underlying gallery element while the menu is animating.
  entries.forEach(entry => {
    entry.item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);

      const top = window.scrollY + entry.section.getBoundingClientRect().top - 12;
      history.replaceState(null, "", "#" + entry.section.id);
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      // Update the label from the section actually reached, not from the tap.
      window.setTimeout(updateCurrentFromScroll, 450);
      window.setTimeout(updateCurrentFromScroll, 900);
    }, { passive: false });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });

  // Determine the section physically underneath the reading line.
  // This avoids stale labels when a long photo gallery occupies most of the screen.
  let ticking = false;
  function updateCurrentFromScroll() {
    ticking = false;
    const y = Math.min(Math.max(120, window.innerHeight * 0.42), window.innerHeight - 100);
    const x = Math.round(window.innerWidth * 0.5);
    const hit = document.elementFromPoint(x, y);
    const sectionNode = hit?.closest("section[id]");
    let current = sectionNode ? entries.find(entry => entry.section === sectionNode) : null;

    if (!current) {
      const line = window.scrollY + y;
      current = entries[0];
      for (const entry of entries) {
        const top = entry.section.getBoundingClientRect().top + window.scrollY;
        if (top <= line + 2) current = entry;
        else break;
      }
    }
    if (current) setCurrent(current);
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateCurrentFromScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", updateCurrentFromScroll, { passive: true });

  const initial = entries.find(entry => entry.section.id === location.hash.slice(1));
  setCurrent(initial || entries[0]);
  window.setTimeout(updateCurrentFromScroll, 80);
})();