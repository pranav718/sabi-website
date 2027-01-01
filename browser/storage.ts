export {};

const diagram = document.querySelector(".layers")!;
const layers = diagram.querySelectorAll<SVGGElement>(".layer");
const stages = document.querySelectorAll<HTMLButtonElement>(".write-path li button");
const packet = diagram.querySelector<SVGCircleElement>(".packet")!;
const follow = document.querySelector<HTMLButtonElement>(".follow")!;
const stageName = document.querySelector(".storage [role=status]")!;
const overview = stageName.textContent;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let current = -1;
let preview: number | null = null;
let playing = false;
let timer: number | undefined;

function render() {
  const index = preview ?? current;
  diagram.classList.toggle("playing", playing && preview === null);
  diagram.classList.toggle("preview", preview !== null);
  stages.forEach((stage, i) => {
    stage.setAttribute("aria-pressed", String(i === current));
    stage.classList.toggle("selected", i === index);
    layers[i].classList.toggle("selected", i === index);
  });
  const position = layers[Math.max(0, index)].transform.baseVal[0].matrix.f;
  packet.style.transform = `translateY(${position}px)`;
  stageName.textContent = index < 0 ? overview : stages[index].querySelector("strong")!.textContent;

  clearTimeout(timer);
  if (playing) {
    follow.textContent = "Pause";
    if (preview === null) timer = window.setTimeout(advance, 2200);
  } else {
    follow.textContent = current < 0 ? "Follow a write" : current === stages.length - 1 ? "Replay" : "Continue";
  }
}

function advance() {
  current = (current + 1) % stages.length;
  playing = current < stages.length - 1;
  render();
}

function pauseWalk() {
  playing = false;
  preview = null;
  render();
}

function clearPreview() {
  if (preview === null) return;
  preview = null;
  render();
}

stages.forEach((stage, index) => {
  stage.disabled = false;
  for (const target of [stage, layers[index]]) {
    target.addEventListener("pointerenter", event => {
      if (!(event instanceof PointerEvent) || event.pointerType !== "mouse") return;
      preview = index;
      render();
    });
    target.addEventListener("pointerleave", clearPreview);
    target.addEventListener("click", () => {
      current = !playing && current === index ? -1 : index;
      pauseWalk();
    });
  }
});

function updateMotion() {
  pauseWalk();
  follow.hidden = motion.matches;
}

follow.addEventListener("click", () => {
  preview = null;
  if (playing) pauseWalk();
  else advance();
});
motion.addEventListener("change", updateMotion);
document.addEventListener("visibilitychange", pauseWalk);
window.addEventListener("blur", clearPreview);
document.addEventListener("keydown", clearPreview);
updateMotion();
