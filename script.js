(() => {
  const h = document.getElementById("hours");
  const m = document.getElementById("minutes");
  const s = document.getElementById("seconds");
  const ms = document.getElementById("millis");

  const startPauseBtn = document.getElementById("startPauseBtn");
  const lapBtn = document.getElementById("lapBtn");
  const resetBtn = document.getElementById("resetBtn");
  const clearLapsBtn = document.getElementById("clearLapsBtn");
  const lapsList = document.getElementById("lapsList");

  let running = false;
  let startTs = 0;
  let elapsed = 0;
  let rafId = null;
  let lastLapTotal = 0;
  let lapCount = 0;

  const fmt = (n, digits) => String(n).padStart(digits, "0");

  function render(totalMs){
    const hours   = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const millis  = Math.floor(totalMs % 1000);

    h.textContent  = fmt(hours, 2);
    m.textContent  = fmt(minutes, 2);
    s.textContent  = fmt(seconds, 2);
    ms.textContent = fmt(millis, 3);
  }

  function tick(){
    const now = performance.now();
    const total = (now - startTs) + elapsed;
    render(total);
    rafId = requestAnimationFrame(tick);
  }

  function start(){
    if (running) return;
    running = true;
    startTs = performance.now();
    startPauseBtn.textContent = "PAUSE";
    startPauseBtn.classList.add("running");
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    clearLapsBtn.disabled = false;
    rafId = requestAnimationFrame(tick);
  }

  function pause(){
    if (!running) return;
    running = false;
    cancelAnimationFrame(rafId);
    elapsed += performance.now() - startTs;
    startPauseBtn.textContent = "RESUME";
    startPauseBtn.classList.remove("running");
  }

  function reset(){
    running = false;
    cancelAnimationFrame(rafId);
    startTs = 0;
    elapsed = 0;
    lastLapTotal = 0;
    lapCount = 0;
    render(0);
    startPauseBtn.textContent = "START";
    startPauseBtn.classList.remove("running");
    lapBtn.disabled = true;
    resetBtn.disabled = true;
    if (lapsList.firstChild) clearLaps();
  }

  function getTotalMs(){
    return running ? (performance.now() - startTs) + elapsed : elapsed;
  }

  function addLap(){
    const total = getTotalMs();
    const split = total - lastLapTotal;
    lastLapTotal = total;
    lapCount += 1;

    const li = document.createElement("li");
    li.className = "laps__item";

    const idx = document.createElement("div");
    idx.className = "laps__idx";
    idx.textContent = `#${fmt(lapCount, 2)}`;

    const splitEl = document.createElement("div");
    splitEl.className = "laps__split";
    splitEl.textContent = formatMs(split);

    const totalEl = document.createElement("div");
    totalEl.className = "laps__total";
    totalEl.textContent = formatMs(total);

    li.append(idx, splitEl, totalEl);
    lapsList.prepend(li);
  }

  function clearLaps(){
    lapsList.innerHTML = "";
    lastLapTotal = running ? getTotalMs() : 0;
  }

  function formatMs(totalMs){
    const hours   = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const millis  = Math.floor(totalMs % 1000);
    if (hours > 0){
      return `${fmt(hours,2)}:${fmt(minutes,2)}:${fmt(seconds,2)}.${fmt(millis,3)}`;
    }
    return `${fmt(minutes,2)}:${fmt(seconds,2)}.${fmt(millis,3)}`;
  }

  startPauseBtn.addEventListener("click", () => (running ? pause() : start()));
  lapBtn.addEventListener("click", addLap);
  resetBtn.addEventListener("click", reset);
  clearLapsBtn.addEventListener("click", clearLaps);

  window.addEventListener("keydown", (e) => {
    if (["INPUT","TEXTAREA","SELECT"].includes(e.target.tagName)) return;
    if (e.code === "Space"){
      e.preventDefault();
      running ? pause() : start();
    } else if (e.key.toLowerCase() === "l"){
      if (!lapBtn.disabled) addLap();
    } else if (e.key.toLowerCase() === "r"){
      if (!resetBtn.disabled) reset();
    }
  });

  render(0);
})();
