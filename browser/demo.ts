const calls = document.querySelectorAll<HTMLInputElement>('input[name="query"]');
const rows = document.querySelectorAll<HTMLButtonElement>("button[data-span]");
const timing = document.querySelector(".comparison summary [role=status]");
const lookup = document.querySelector<HTMLAnchorElement>("[data-lookup]");
const overview = timing?.textContent ?? "";

function selectCall(id: string | null) {
  if (!timing) return;
  for (const call of calls) {
    call.checked = call.value === id;
    if (call.checked) timing.textContent = call.getAttribute("aria-label");
  }
  if (!id) timing.textContent = overview;
  if (lookup) {
    const url = new URL(lookup.href);
    if (id) url.searchParams.set("span", id);
    else url.searchParams.delete("span");
    lookup.href = url.href;
  }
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
    selectCall(row.getAttribute("aria-pressed") === "true" ? null : row.dataset.span!);
  });
}

const span = new URLSearchParams(location.search).get("span");
if (Array.from(calls).some(call => call.value === span)) selectCall(span);

for (const block of document.querySelectorAll(".commands")) {
  const button = block.querySelector("button");
  const status = block.querySelector('[role="status"]');
  const code = block.querySelector("pre");
  if (!button || !status || !code) continue;
  let reset: number;
  button.hidden = false;
  button.addEventListener("click", async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      status.textContent = "Copied";
    } catch {
      window.getSelection()?.selectAllChildren(code);
      status.textContent = "Copy the selection";
    }
    reset = window.setTimeout(() => { status.textContent = ""; }, 2500);
  });
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const tools = document.querySelector<HTMLElement>(".comparison-tools");
if (tools) {
  const toggle = tools.querySelector("button")!;
  const annotation = tools.querySelector<HTMLElement>("[role=status]")!;
  const overlap = document.querySelector<HTMLElement>(".overlap")!;
  const baseline = document.querySelector<HTMLElement>(".request .call")!;
  const [summary, equation] = document.querySelectorAll<HTMLElement>(".bracket span");
  function stopOverlay() {
    for (const animation of overlap.getAnimations()) animation.cancel();
  }
  reduced.addEventListener("change", stopOverlay);
  toggle.addEventListener("click", () => {
    const enabled = overlap.hidden;
    toggle.setAttribute("aria-pressed", String(enabled));
    summary.hidden = enabled;
    annotation.hidden = equation.hidden = overlap.hidden = !enabled;
    stopOverlay();
    if (enabled && !reduced.matches) {
      const delta = baseline.getBoundingClientRect().top - overlap.getBoundingClientRect().top;
      overlap.animate([{ transform: `translateY(${delta}px)` }, { transform: "none" }], {
        duration: 340, easing: "ease-out",
      });
    }
  });
  tools.hidden = false;
}

const playback = document.querySelector<HTMLElement>(".playback");
if (playback && timing) {
  const readout = timing;
  const button = playback.querySelector("button")!;
  const slider = playback.querySelector("input")!;
  const clock = playback.querySelector("span")!;
  const requests = document.querySelectorAll<HTMLElement>(".request");
  const intervals = document.querySelectorAll<HTMLElement>(".call");
  const duration = Number(slider.max);
  const slowdown = 32;
  let frame: number | null = null;
  let start: number;
  let preview: { position: number; playing: boolean } | null = null;

  function seek(ms: number) {
    slider.valueAsNumber = ms;
    slider.setAttribute("aria-valuetext", ms + " milliseconds");
    clock.textContent = ms + " ms";
    for (const request of requests) {
      const length = Number(request.dataset.duration);
      request.classList.toggle("running", ms < length);
      request.style.setProperty("--progress", 100 * ms / length + "%");
      request.style.setProperty("--elapsed", 100 * ms / duration + "%");
    }
    for (const interval of intervals) {
      interval.classList.toggle("active", ms >= Number(interval.dataset.start) && ms < Number(interval.dataset.end));
    }
    if (!frame && !preview) button.textContent = ms === duration ? "Replay" : "Play";
  }

  function pause() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    button.classList.remove("playing");
    seek(slider.valueAsNumber);
  }

  function tick(now: number) {
    const elapsed = Math.max(0, Math.min(duration, Math.floor((now - start) / slowdown)));
    seek(elapsed);
    if (elapsed === duration) pause();
    else frame = requestAnimationFrame(tick);
  }

  function play() {
    if (slider.valueAsNumber === duration) seek(0);
    start = performance.now() - slider.valueAsNumber * slowdown;
    button.textContent = "Pause";
    button.classList.add("playing");
    frame = requestAnimationFrame(tick);
  }

  function endPreview() {
    if (!preview) return;
    const { position, playing } = preview;
    preview = null;
    seek(position);
    if (playing) play();
    readout.textContent = document.querySelector('input[name="query"]:checked')?.getAttribute("aria-label") ?? overview;
  }

  for (const plot of document.querySelectorAll<HTMLElement>(".plot")) {
    plot.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || event.buttons) return;
      if (!preview) {
        preview = { position: slider.valueAsNumber, playing: Boolean(frame) };
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
      }
      const { left, width } = plot.getBoundingClientRect();
      const ms = Math.floor((event.clientX - left) * duration / width);
      if (ms !== slider.valueAsNumber) seek(ms);
      const call = plot.querySelector<HTMLElement>(".call.active");
      let text = overview;
      if (call && event.target instanceof Element && !event.target.closest(".retry")) {
        text = call.querySelector("input")?.getAttribute("aria-label")
          ?? `SELECT order · ${call.dataset.start} to ${call.dataset.end} ms`;
      }
      if (readout.textContent !== text) readout.textContent = text;
    });
    plot.addEventListener("pointerleave", endPreview);
  }
  window.addEventListener("blur", endPreview);
  document.addEventListener("keydown", endPreview);

  function updateMotion() {
    endPreview();
    pause();
    button.hidden = reduced.matches;
  }

  button.addEventListener("click", () => frame ? pause() : play());
  slider.addEventListener("input", pause);
  reduced.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);
  updateMotion();
  playback.hidden = false;
}

const steps = document.querySelectorAll(".guide");
if (steps.length > 1) {
  const links = document.querySelectorAll(".reading li a");
  let active: Element | undefined;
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
