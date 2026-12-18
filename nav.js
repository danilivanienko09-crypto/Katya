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
    return section ? {
      item,
      section,
      label: item.querySelector("b")?.textContent?.trim() || "Раздел"
    } : null;
  }).filter(Boolean);

  // Keep the reading order tied to the real document, not menu order.
  const orderedSections = entries.slice().sort((a, b) =>
    a.section.getBoundingClientRect().top + window.scrollY -
    (b.section.getBoundingClientRect().top + window.scrollY)
  );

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

  entries.forEach(entry => {
    entry.item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);

      // Use the section's own scroll target. This avoids calculating a stale
      // offset while the mobile browser chrome is expanding or collapsing.
      history.replaceState(null, "", "#" + entry.section.id);
      entry.section.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrent(entry);
    }, { passive: false });
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });

  // Track the section at the top of the visible content area.
  let framePending = false;
  function updateCurrentFromScroll() {
    framePending = false;
    const line = window.scrollY + Math.min(150, window.innerHeight * 0.22);
    let current = orderedSections[0];
    for (const entry of orderedSections) {
      const top = entry.section.getBoundingClientRect().top + window.scrollY;
      if (top <= line + 4) current = entry;
      else break;
    }
    setCurrent(current);
  }

  window.addEventListener("scroll", () => {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateCurrentFromScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", updateCurrentFromScroll, { passive: true });
  window.addEventListener("hashchange", updateCurrentFromScroll);

  // Account for browser restoration and deep links after layout is ready.
  const initial = entries.find(entry => entry.section.id === location.hash.slice(1));
  if (initial) {
    setCurrent(initial);
    requestAnimationFrame(() => initial.section.scrollIntoView({ block: "start" }));
  } else {
    updateCurrentFromScroll();
  }
  window.setTimeout(updateCurrentFromScroll, 250);
})();