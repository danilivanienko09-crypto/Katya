(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav || nav.dataset.ready === "v6") return;
  nav.dataset.ready = "v6";

  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const label = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel || !label) return;

  function closeMenu() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    nav.classList.remove("menu-open");
  }

  function setCurrent(targetId) {
    const current = items.find(item => item.dataset.target === targetId);
    if (!current) return;
    label.textContent = current.querySelector("b")?.textContent.trim() || "Раздел";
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

  // Handle section selection once, at the navigation container. This avoids
  // iOS Safari treating the first tap as a panel interaction instead of a link.
  nav.addEventListener("click", event => {
    const item = event.target.closest(".nav-item[data-target]");
    if (!item || !nav.contains(item)) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const targetId = item.dataset.target;
    const section = document.getElementById(targetId);
    if (!section) return;

    navigationTarget = targetId;
    setCurrent(targetId);
    closeMenu();
    history.replaceState(null, "", "#" + targetId);

    // Wait for the menu's hidden state to be applied before calculating the
    // destination. Use the document coordinate, rather than scrollIntoView,
    // which can be unreliable with nested/overflowing panels on iOS.
    requestAnimationFrame(() => {
      const top = window.scrollY + section.getBoundingClientRect().top - 14;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      // Keep the selected destination if scroll events arrive during animation.
      setCurrent(targetId);
    });
  }, true);

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  let ticking = false;
  let navigationTarget = null;
  function syncOnScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const marker = Math.min(220, Math.max(100, window.innerHeight * 0.28));
      if (navigationTarget) {
        const destination = document.getElementById(navigationTarget);
        if (destination && destination.getBoundingClientRect().top > marker + 2) {
          setCurrent(navigationTarget);
          return;
        }
        navigationTarget = null;
      }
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