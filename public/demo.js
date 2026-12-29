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

for (const block of document.querySelectorAll(".commands")) {
  const button = block.querySelector("button");
  const status = block.querySelector('[role="status"]');
  const code = block.querySelector("pre");
  let reset;
  button.hidden = false;
  button.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = "Copied";
    } catch {
      window.getSelection().selectAllChildren(code);
      status.textContent = "Copy the selection";
    }
    reset = setTimeout(() => { status.textContent = ""; }, 2500);
  });
}
