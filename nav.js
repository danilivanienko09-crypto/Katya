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
      setCurrent(entry);
      setOpen(false);

      const top = window.scrollY + entry.section.getBoundingClientRect().top - 14;
      history.replaceState(null, "", "#" + entry.section.id);
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }, { passive: false });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });

  // Track the section at the reading line without changing the scroll position.
  let ticking = false;
  function updateCurrentFromScroll() {
    ticking = false;
    const line = Math.min(window.innerHeight * 0.34, 260);
    let current = entries[0];
    let bestDistance = Infinity;
    for (const entry of entries) {
      const rect = entry.section.getBoundingClientRect();
      const distance = rect.top <= line && rect.bottom > line
        ? 0
        : Math.abs(rect.top - line) + (rect.top > line ? 10000 : 0);
      if (distance < bestDistance) {
        bestDistance = distance;
        current = entry;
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
  updateCurrentFromScroll();
})();