export {};

const figure = document.querySelector<HTMLElement>("#lookup")!;
const choices = figure.querySelectorAll<HTMLButtonElement>(".requests button");
const marks = figure.querySelectorAll<SVGGElement>("[data-marks]");
const traces = figure.querySelectorAll<SVGGElement>("[data-trace]");
const results = figure.querySelectorAll<HTMLElement>("[data-result]");
const number = figure.querySelector("[data-number]")!;
let selected = Array.from(choices).findIndex(button => button.getAttribute("aria-pressed") === "true");

function show(index: number, animate = false) {
  figure.classList.toggle("draw", animate);
  choices.forEach((button, i) => {
    button.setAttribute("aria-pressed", String(selected === i));
    marks[i].classList.toggle("lit", index === i);
    traces[i].classList.toggle("hidden", index !== i);
    results[i].hidden = index !== i;
  });
  number.textContent = String(index + 1);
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
  show(selected);
}

figure.querySelector(".requests")!.addEventListener("pointerleave", restore);
window.addEventListener("blur", restore);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") restore();
});
for (const control of figure.querySelectorAll<HTMLElement>("[data-controls]")) control.hidden = false;
