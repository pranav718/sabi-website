const layers = document.querySelectorAll(".layer");
const stages = document.querySelectorAll(".write-path li button");
const packet = document.querySelector(".packet");
const follow = document.querySelector(".follow");
const stageName = document.querySelector(".storage [role=status]");
const overview = stageName.textContent;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let current = -1;
let timer;

function showStage(index) {
  current = index;
  stages.forEach((stage, i) => {
    stage.setAttribute("aria-pressed", String(i === current));
    layers[i].classList.toggle("selected", i === current);
  });
  const position = layers[Math.max(0, index)].transform.baseVal[0].matrix.f;
  packet.style.transform = `translateY(${position}px)`;
  stageName.textContent = index < 0 ? overview : stages[index].querySelector("strong").textContent;
}

function pauseWalk() {
  clearTimeout(timer);
  timer = null;
  follow.textContent = current < 0 ? "Follow a write" : current === stages.length - 1 ? "Replay" : "Continue";
}

function advance() {
  showStage((current + 1) % stages.length);
  if (current === stages.length - 1) return pauseWalk();
  follow.textContent = "Pause";
  timer = setTimeout(advance, 2200);
}

stages.forEach((stage, index) => {
  stage.disabled = false;
  stage.addEventListener("click", () => {
    showStage(current === index ? -1 : index);
    pauseWalk();
  });
});

function updateMotion() {
  pauseWalk();
  follow.hidden = motion.matches;
}

follow.addEventListener("click", () => timer ? pauseWalk() : advance());
motion.addEventListener("change", updateMotion);
document.addEventListener("visibilitychange", pauseWalk);
showStage(-1);
updateMotion();
