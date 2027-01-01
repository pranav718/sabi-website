export {};

const figure = document.querySelector<HTMLElement>("#lookup")!;
const choices = figure.querySelectorAll<HTMLButtonElement>(".requests button");
const marks = figure.querySelectorAll<SVGGElement>("[data-marks]");
const traces = figure.querySelectorAll<SVGGElement>("[data-trace]");
const results = figure.querySelectorAll<HTMLElement>("[data-result]");
const number = figure.querySelector("[data-number]")!;
const traceId = figure.querySelector("[data-id]")!;
const sources = figure.querySelectorAll<HTMLButtonElement>(".sources button");
const notes = figure.querySelectorAll<HTMLElement>(".source-notes p");
const archiveFlag = figure.querySelector<HTMLElement>("[data-flag]")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const query = new URLSearchParams(location.search);
const requested = Array.from(traces).findIndex(trace => trace.dataset.trace === query.get("trace"));
let selected = requested >= 0 ? requested : Array.from(choices).findIndex(button => button.getAttribute("aria-pressed") === "true");

function stopDrawing() {
  for (const animation of figure.getAnimations({ subtree: true })) animation.cancel();
}

reduced.addEventListener("change", stopDrawing);

function show(index: number, animate = false) {
  stopDrawing();
  choices.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(selected === i));
    marks[i].classList.toggle("lit", index === i);
    traces[i].classList.toggle("hidden", index !== i);
    results[i].hidden = index !== i;
  });
  traceId.textContent = traces[index].dataset.trace!;
  number.textContent = String(index + 1);
  if (animate && !reduced.matches) {
    traces[index].querySelectorAll(".threads path").forEach((path, i) => {
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
        duration: 480, delay: i * 13, easing: "ease-out", fill: "backwards",
      });
    });
  }
}

function choose(index: number) {
  selected = (index + choices.length) % choices.length;
  show(selected, true);
}

choices.forEach((button, i) => {
  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") show(i);
  });
  button.addEventListener("click", () => choose(i));
  button.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    choose(i + (event.key === "ArrowLeft" ? -1 : 1));
    choices[selected].focus();
  });
});

for (const button of figure.querySelectorAll<HTMLButtonElement>("[data-step]")) {
  button.addEventListener("click", () => choose(selected + Number(button.dataset.step)));
}

function restore() {
  if (results[selected].hidden) show(selected);
}

figure.querySelector(".requests")!.addEventListener("pointerleave", restore);
window.addEventListener("blur", restore);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") restore();
});
for (const control of figure.querySelectorAll<HTMLElement>("[data-controls]")) control.hidden = false;

function setSource(index: number) {
  sources.forEach((source, i) => {
    source.setAttribute("aria-pressed", String(index === i));
    notes[i].hidden = index !== i;
  });
  archiveFlag.hidden = index !== 2;
}

sources.forEach((source, i) => {
  source.disabled = false;
  source.addEventListener("click", () => {
    setSource(i);
    show(selected, true);
  });
});
setSource(0);

if (requested >= 0) {
  const calls = Array.from(traces[requested].querySelectorAll<SVGRectElement>("[data-call]"));
  const index = calls.findIndex(call => call.dataset.call === query.get("span"));
  const comparison = results[requested].querySelector("a");
  if (comparison && index >= 0 && calls.length > 1) {
    const url = new URL(comparison.href);
    url.searchParams.set("span", calls[index].dataset.call!);
    comparison.href = url.href;
    comparison.textContent = `Back to call ${index + 1} →`;
    calls[index].classList.add("selected-call");
    for (const mark of figure.querySelectorAll<SVGElement>("[data-span]")) {
      if (mark.dataset.span === calls[index].dataset.call) mark.classList.add("selected-span");
    }
  }
  show(requested, true);
}
