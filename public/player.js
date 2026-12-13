const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];

const dialog = $("dialog");
for (const button of all(".qr")) {
  button.onclick = () => dialog.showModal();
}
dialog.onclick = (event) => {
  if (event.target === dialog && !dialog.matches(":hover")) dialog.close();
};

const menu = $("#menu");
const nav = $("nav");
function showMenu(open) {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
}
menu.onclick = () => showMenu(!nav.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) showMenu(false);
});

// Mean energy in 37 equal intervals of each MP3, normalized to the
// loudest interval with the same RMS blend as the Android player.
const tracks = [
  {
    id: "dusk",
    title: "Dusk",
    duration: 52.36,
    levels: [
      93, 73, 82, 82, 93, 92, 87, 88, 93, 89, 79, 86, 95, 82, 85, 90, 93, 71, 80, 77, 94, 85, 90, 89, 84,
      93, 79, 89, 83, 100, 77, 95, 74, 71, 12, 0, 0,
    ],
  },
  {
    id: "tide",
    title: "Slow Tide",
    duration: 53.45,
    levels: [
      50, 60, 46, 52, 70, 57, 46, 66, 48, 55, 65, 72, 62, 57, 77, 73, 55, 65, 77, 55, 59, 74, 76, 70, 90,
      92, 83, 89, 83, 100, 76, 90, 73, 83, 43, 3, 0,
    ],
  },
  {
    id: "orbit",
    title: "Orbit",
    duration: 57.15,
    levels: [
      86, 87, 88, 86, 86, 91, 96, 96, 98, 96, 93, 100, 96, 98, 96, 96, 92, 55, 53, 40, 39, 52, 52, 98, 97,
      98, 96, 100, 93, 99, 97, 96, 94, 100, 52, 0, 0,
    ],
  },
];
const stage = $(".stage");
const audio = $("audio");
const slider = $(".progress input");
const play = $("#play");
const hint = $(".hint");
const overlay = $(".overlay");
const liked = new Set();
const art = all(".art img");
const choices = all("#queue button");
const bars = tracks[0].levels.map(() => $("#bars").appendChild(document.createElement("i")));
const time = (seconds) => "0:" + String(Math.floor(seconds)).padStart(2, "0");
let index = 0;
let shuffle = false;
let opener;

function progress(position) {
  const track = tracks[index];
  slider.value = position;
  slider.setAttribute("aria-valuetext", time(position));
  $("#now").textContent = time(position);
  const count = (position / track.duration) * bars.length;
  bars.forEach((bar, i) => bar.classList.toggle("played", i < count));
}

function updateScreen() {
  const track = tracks[index];
  stage.dataset.track = index;
  art.forEach((image, i) => (image.hidden = i !== index));
  choices.forEach((choice, i) => {
    if (i === index) choice.setAttribute("aria-current", "true");
    else choice.removeAttribute("aria-current");
  });
  $(".title").textContent = track.title;
  $("#track-name").textContent = track.title + " · Hello Res";
  $("#duration").textContent = time(track.duration);
  $("#like").setAttribute("aria-pressed", liked.has(index));
  slider.max = track.duration;
  // Expand the peaks so loud, mastered tracks have visible contrast.
  bars.forEach((bar, i) => {
    const size = 18 + 73 * (track.levels[i] / 100) ** 3.6;
    bar.style.setProperty("--bar", size + "%");
  });
  progress(audio.currentTime);
}

function start() {
  $("#error").textContent = "";
  audio.play().catch((error) => {
    if (error.name !== "AbortError")
      $("#error").textContent = "Couldn’t play the preview. Tap play to retry.";
  });
}

function selectTrack(next, resume = !audio.paused) {
  index = (next + tracks.length) % tracks.length;
  audio.src = "media/" + tracks[index].id + ".mp3";
  $("#error").textContent = "";
  updateScreen();
  if (resume) start();
}

function skip(direction, resume) {
  const step = shuffle ? (Math.random() < 0.5 ? 1 : 2) : direction;
  selectTrack(index + step, resume);
}

function updatePlayState() {
  stage.classList.toggle("playing", !audio.paused);
  play.setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  hint.inert = !audio.paused;
}

play.onclick = () => (audio.paused ? start() : audio.pause());
hint.onclick = () => {
  play.focus({ preventScroll: true });
  start();
};
$("#next").onclick = () => skip(1);
$("#previous").onclick = () => skip(-1);
$("#like").onclick = (event) => {
  if (liked.has(index)) liked.delete(index);
  else liked.add(index);
  event.currentTarget.setAttribute("aria-pressed", liked.has(index));
};
$("#repeat").onclick = (event) => {
  audio.loop = !audio.loop;
  event.currentTarget.setAttribute("aria-pressed", audio.loop);
};
$("#shuffle").onclick = (event) => {
  shuffle = !shuffle;
  event.currentTarget.setAttribute("aria-pressed", shuffle);
};

slider.oninput = () => {
  audio.currentTime = slider.valueAsNumber;
  progress(slider.valueAsNumber);
};
slider.onkeydown = (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  slider.valueAsNumber += event.key === "ArrowLeft" ? -2 : 2;
  slider.oninput();
};
audio.onplay = audio.onpause = updatePlayState;
audio.ontimeupdate = () => progress(audio.currentTime);
audio.onended = () => skip(1, true);
// Cue the first preview in the middle of the song without autoplay.
audio.currentTime = 16;
updateScreen();

let pointer;
const artwork = $(".art");
artwork.onpointerdown = (event) => {
  artwork.setPointerCapture(event.pointerId);
  pointer = event.clientX;
};
artwork.onpointerup = (event) => {
  const dx = event.clientX - pointer;
  if (Math.abs(dx) > artwork.clientWidth * 0.22) skip(dx < 0 ? 1 : -1);
};

function closePanel() {
  overlay.hidden = true;
  for (const el of all(".player-top,.controls")) el.inert = false;
  opener?.focus({ preventScroll: true });
}
for (const button of all("[data-pane]")) {
  button.onclick = () => {
    opener = button;
    for (const panel of all(".sheet > div")) panel.hidden = panel.id !== button.dataset.pane;
    for (const el of all(".player-top,.controls")) el.inert = true;
    overlay.hidden = false;
    $(".dismiss").focus({ preventScroll: true });
  };
}
$(".dismiss").onclick = closePanel;
overlay.onclick = (event) => {
  if (event.target === overlay) closePanel();
};
for (const choice of choices) {
  choice.onclick = () => {
    closePanel();
    selectTrack(Number(choice.dataset.index), true);
  };
}
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!overlay.hidden) closePanel();
  if (nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
