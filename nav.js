(() => {
  const nav = document.querySelector(".quick-nav");
  if (!nav) return;

  const closeMenus = () => {
    nav.querySelectorAll(".dock-more[open]").forEach(menu => { menu.open = false; });
  };

  function go(control, event) {
    if (!control || !nav.contains(control)) return;
    const id = control.getAttribute("data-target");
    const section = id && document.getElementById(id);
    if (!section) return;

    if (event) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }

    nav.querySelectorAll(".dock-link").forEach(button => {
      button.classList.toggle("active", button === control);
    });
    closeMenus();

    // Calculate the page position explicitly; this is more reliable than
    // scrollIntoView for a fixed dock in iOS Safari.
    const top = section.getBoundingClientRect().top + window.pageYOffset - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  // Capture the click before gallery/photo handlers can receive it.
  document.addEventListener("click", event => {
    const control = event.target && event.target.closest
      ? event.target.closest(".quick-nav [data-target]")
      : null;
    if (control) go(control, event);
  }, true);

  document.addEventListener("click", event => {
    if (!nav.contains(event.target)) closeMenus();
  }, false);
})();