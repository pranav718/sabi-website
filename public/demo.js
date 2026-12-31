const calls = document.querySelectorAll('input[name="query"]');
const rows = document.querySelectorAll("button[data-span]");
const timing = document.querySelector(".comparison summary [role=status]");
const overview = timing?.textContent;

function selectCall(id) {
  for (const call of calls) {
    call.checked = call.value === id;
    if (call.checked) timing.textContent = call.getAttribute("aria-label");
  }
  if (!id) timing.textContent = overview;
  for (const row of rows) {
    row.setAttribute("aria-pressed", String(row.dataset.span === id));
  }
}

for (const call of calls) {
  call.hidden = false;
  call.addEventListener("change", () => selectCall(call.value));
}

for (const row of rows) {
  row.disabled = false;
  row.setAttribute("aria-pressed", "false");
  row.addEventListener("click", () => {
    selectCall(row.getAttribute("aria-pressed") === "true" ? null : row.dataset.span);
  });
}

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
