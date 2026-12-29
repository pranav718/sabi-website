const details = document.querySelector("figure details");
const buttons = document.querySelectorAll("button[data-span]");

function highlight(id) {
  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.span === id));
  }
  for (const bar of document.querySelectorAll(".call")) {
    bar.dataset.selected = String(bar.dataset.span === id);
  }
}

for (const button of buttons) {
  button.disabled = false;
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    highlight(button.getAttribute("aria-pressed") === "true" ? null : button.dataset.span);
  });
}

details?.addEventListener("toggle", () => {
  if (!details.open) highlight(null);
});
