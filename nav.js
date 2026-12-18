(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav) return;
  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const closeButton = nav.querySelector(".nav-close");
  const currentLabel = nav.querySelector(".nav-launcher-copy strong");
  const items = [...nav.querySelectorAll(".nav-item[data-target]")];
  if (!launcher || !panel) return;

  const sections = items.map(item => ({
    item,
    section: document.getElementById(item.dataset.target),
    label: item.querySelector("b")?.textContent?.trim() || "Раздел"
  })).filter(entry => entry.section);

  function setOpen(open) {
    panel.hidden = !open;
    nav.classList.toggle("menu-open", open);
    launcher.setAttribute("aria-expanded", String(open));
  }
  function setCurrent(entry) {
    if (!entry) return;
    if (currentLabel) currentLabel.textContent = entry.label;
    items.forEach(item => {
      const active = item === entry.item;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "location");
      else item.removeAttribute("aria-current");
    });
  }

  launcher.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(panel.hidden);
  });
  closeButton?.addEventListener("click", () => setOpen(false));

  nav.addEventListener("click", event => {
    const item = event.target.closest(".nav-item[data-target]");
    if (!item || !nav.contains(item)) return;
    const entry = sections.find(candidate => candidate.item === item);
    if (!entry) return;
    event.preventDefault();
    event.stopPropagation();
    setCurrent(entry);
    setOpen(false);
    history.replaceState(null, "", "#" + entry.section.id);
    entry.section.scrollIntoView({behavior:"smooth", block:"start"});
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (!visible) return;
      const entry = sections.find(candidate => candidate.section === visible.target);
      if (entry) setCurrent(entry);
    }, {rootMargin:"-18% 0px -58% 0px", threshold:[0,.08,.2,.4]});
    sections.forEach(entry => observer.observe(entry.section));

    const gallery = document.querySelector(".cinema-wall");
    if (gallery) {
      const galleryObserver = new IntersectionObserver(entries => {
        const inGallery = entries.some(entry => entry.isIntersecting);
        nav.classList.toggle("nav-hidden-over-gallery", inGallery);
      }, {threshold:.08});
      galleryObserver.observe(gallery);
    }
  }
  const initial = sections.find(entry => entry.section.id === location.hash.slice(1));
  if (initial) setCurrent(initial);
  else if (sections[0]) setCurrent(sections[0]);
})();