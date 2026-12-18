(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav) return;
  const launcher = nav.querySelector(".nav-launcher");
  const panel = nav.querySelector(".nav-panel");
  const closeButton = nav.querySelector(".nav-close");
  if (!launcher || !panel) return;

  function setOpen(open) {
    panel.hidden = !open;
    nav.classList.toggle("menu-open", open);
    launcher.setAttribute("aria-expanded", String(open));
  }
  launcher.addEventListener("click", () => setOpen(panel.hidden));
  if (closeButton) closeButton.addEventListener("click", () => setOpen(false));

  nav.addEventListener("click", event => {
    const item = event.target.closest(".nav-item[data-target]");
    if (!item || !nav.contains(item)) return;
    const section = document.getElementById(item.dataset.target);
    if (!section) return;
    event.preventDefault();
    event.stopPropagation();
    nav.querySelectorAll(".nav-item").forEach(link => link.classList.toggle("active", link === item));
    setOpen(false);
    const top = section.getBoundingClientRect().top + window.pageYOffset - 14;
    window.scrollTo({top: Math.max(0, top), behavior: "smooth"});
  });

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") setOpen(false);
  });
})();