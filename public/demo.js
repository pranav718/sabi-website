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

const playback = document.querySelector(".playback");
if (playback) {
  const button = playback.querySelector("button");
  const slider = playback.querySelector("input");
  const clock = playback.querySelector("span");
  const requests = document.querySelectorAll(".request");
  const intervals = document.querySelectorAll(".call");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const duration = Number(slider.max);
  const slowdown = 32;
  let frame;
  let start;

  function seek(ms) {
    slider.value = ms;
    slider.setAttribute("aria-valuetext", ms + " milliseconds");
    clock.textContent = ms + " ms";
    for (const request of requests) {
      const length = Number(request.dataset.duration);
      request.classList.toggle("running", ms < length);
      request.style.setProperty("--progress", 100 * ms / length + "%");
      request.style.setProperty("--elapsed", 100 * ms / duration + "%");
    }
    for (const interval of intervals) {
      interval.classList.toggle("active", ms >= interval.dataset.start && ms < interval.dataset.end);
    }
    if (!frame) button.textContent = ms === duration ? "Replay" : "Play";
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = null;
    button.classList.remove("playing");
    seek(slider.valueAsNumber);
  }

  function tick(now) {
    const elapsed = Math.max(0, Math.min(duration, Math.floor((now - start) / slowdown)));
    seek(elapsed);
    if (elapsed === duration) pause();
    else frame = requestAnimationFrame(tick);
  }

  button.addEventListener("click", () => {
    if (frame) return pause();
    if (slider.valueAsNumber === duration) seek(0);
    start = performance.now() - slider.valueAsNumber * slowdown;
    button.textContent = "Pause";
    button.classList.add("playing");
    frame = requestAnimationFrame(tick);
  });

  function updateMotion() {
    pause();
    button.hidden = reduced.matches;
  }

  slider.addEventListener("input", pause);
  reduced.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", pause);
  updateMotion();
  playback.hidden = false;
}

const steps = document.querySelectorAll(".guide");
if (steps.length > 1) {
  const links = document.querySelectorAll(".reading li a");
  let active;
  function markStep() {
    let current = 0;
    steps.forEach((step, index) => {
      if (step.getBoundingClientRect().top <= 64) current = index;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 1) current = steps.length - 1;
    if (active === links[current]) return;
    active?.removeAttribute("aria-current");
    active = links[current];
    active.setAttribute("aria-current", "location");
  }
  window.addEventListener("scroll", markStep);
  window.addEventListener("resize", markStep);
  markStep();
}
