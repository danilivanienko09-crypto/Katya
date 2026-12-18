(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav || nav.dataset.ready === "v4") return;
  nav.dataset.ready = "v4";

  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const label = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel || !label) return;

  // Resolve targets at click time by their exact IDs. Do not derive a target
  // from a sorted offsetTop list: offsetTop can be relative to different
  // offset parents and can send taps to the wrong section.
  function closeMenu() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    nav.classList.remove("menu-open");
  }

  function setCurrent(targetId) {
    const current = items.find(item => item.dataset.target === targetId);
    if (!current) return;
    const name = current.querySelector("b")?.textContent.trim() || "Раздел";
    label.textContent = name;
    items.forEach(item => {
      const active = item === current;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }

  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    const open = panel.hidden;
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("menu-open", open);
  });

  items.forEach(item => {
    item.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      const targetId = item.dataset.target;
      const section = document.getElementById(targetId);
      if (!section) return;

      closeMenu();
      setCurrent(targetId);
      // Scroll to the exact element selected by this menu item.
      section.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", "#" + targetId);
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
      const marker = Math.min(220, Math.max(100, window.innerHeight * 0.28));
      let currentId = items[0]?.dataset.target;
      let bestTop = -Infinity;
      for (const item of items) {
        const section = document.getElementById(item.dataset.target);
        if (!section) continue;
        const top = section.getBoundingClientRect().top;
        if (top <= marker && top > bestTop) {
          bestTop = top;
          currentId = item.dataset.target;
        }
      }
      if (currentId) setCurrent(currentId);
    });
  }

  window.addEventListener("scroll", syncOnScroll, { passive: true });
  window.addEventListener("resize", syncOnScroll, { passive: true });
  window.addEventListener("hashchange", syncOnScroll);
  syncOnScroll();
})();