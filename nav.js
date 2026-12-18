(() => {
  const targets = {
    home: "home",
    moments: "moments",
    puzzle: "puzzle",
    letter: "letter",
    story: "story",
    sky: "sky",
    "little-hug": "little-hug",
    "heart-game": "heart-game",
    scratch: "scratch"
  };
  function navigate(event) {
    const nav = document.querySelector(".quick-nav");
    if (!nav) return;
    const control = event.target && event.target.closest ? event.target.closest("[data-target]") : null;
    if (!control || !nav.contains(control)) return;
    const id = targets[control.getAttribute("data-target")];
    const section = id && document.getElementById(id);
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    if (!section) return;
    nav.querySelectorAll(".dock-link").forEach(button => button.classList.toggle("active", button === control));
    const details = control.closest(".dock-more");
    if (details) details.open = false;
    section.scrollIntoView({behavior:"smooth",block:"start"});
  }
  // Capture before gallery/lightbox handlers so a dock tap can never activate a photo beneath it.
  document.addEventListener("click", navigate, true);
  document.addEventListener("touchend", event => {
    const control = event.target && event.target.closest ? event.target.closest(".quick-nav [data-target]") : null;
    if (!control) return;
    // Let the synthesized click perform the navigation; suppress any underlying touch action.
    event.stopPropagation();
  }, true);
  document.addEventListener("click", event => {
    const menu = document.querySelector(".dock-more");
    if (menu && !menu.contains(event.target)) menu.open = false;
  });
})();