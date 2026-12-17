const startDate = new Date("2026-06-14T00:00:00");
const ids = ["days", "hours", "minutes", "seconds"];

function updateCounter() {
  const now = new Date();
  const elapsed = Math.max(0, now - startDate);
  const values = [
    Math.floor(elapsed / 86400000),
    Math.floor(elapsed / 3600000) % 24,
    Math.floor(elapsed / 60000) % 60,
    Math.floor(elapsed / 1000) % 60
  ];
  ids.forEach((id, index) => {
    const node = document.getElementById(id);
    if (node) node.textContent = index === 0 ? values[index] : String(values[index]).padStart(2, "0");
  });
}

updateCounter();
setInterval(updateCounter, 1000);

const lightbox = document.getElementById("lightbox");
const openPhoto = document.getElementById("photoOpen");
const closePhoto = document.getElementById("photoClose");

function showPhoto() {
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function hidePhoto() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

openPhoto.addEventListener("click", showPhoto);
closePhoto.addEventListener("click", hidePhoto);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) hidePhoto();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hidePhoto();
});