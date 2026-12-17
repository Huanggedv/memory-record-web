"use strict";
const $ = id => document.getElementById(id);
const canvas = document.querySelector("canvas");
const dialog = document.querySelector("dialog");
const pad = n => String(n).padStart(3, "0");
const taps = [];
const cache = new Map();
let track = 0;
let cover = -1;
let deck = [];
let previousCover = -1;
let color = false;
let sound = true;
let audio;
let revision = 0;
let previewUrl;
let loading;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function imageFor(path) {
  if (!cache.has(path)) {
    const image = new Image();
    const ready = new Promise((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => {
        cache.delete(path);
        reject(new Error(path));
      };
    });
    cache.set(path, ready);
    image.src = path;
    if (cache.size > 6) cache.delete(cache.keys().next().value);
  }
  return cache.get(path);
}

function shuffle() {
  deck = catalog.covers.map((_, i) => i);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (deck.length > 1 && deck.at(-1) === previousCover) {
    [deck[0], deck[deck.length - 1]] = [deck.at(-1), deck[0]];
  }
}
const photoPath = i => "assets/photos/" + catalog.photos[i];
const coverPath = i => "assets/covers/" + catalog.covers[i];

async function show(direction = 1) {
  const id = ++revision;
  const onCover = cover >= 0;
  const number = onCover ? cover + 1 : track + 1;
  const total = onCover ? catalog.covers.length : catalog.photos.length;
  $("save").disabled = true;
  $("notice").textContent = "";
  clearTimeout(loading);
  loading = setTimeout(() => { $("notice").textContent = "加载中…"; }, 450);
  $("color").hidden = onCover;
  $("hint").hidden = onCover;
  $("coverHint").hidden = !onCover;
  $("stage").setAttribute("aria-describedby", onCover ? "coverHint" : "hint");
  $("stage").setAttribute("aria-label", onCover ? "返回唱片" : "下一张照片，连点三下抽取封面");
  $("back").setAttribute("aria-label", onCover ? "返回唱片" : "上一张照片");
  $("next").setAttribute("aria-label", onCover ? "再抽一张封面" : "下一张照片");
  $("index").textContent = $("serial").textContent = pad(number);
  $("count").textContent = pad(total);
  document.querySelector(".edition b").textContent = onCover ? "SIDE B" : "SIDE A";
  try {
    const image = await imageFor(onCover ? coverPath(cover) : photoPath(track));
    if (id !== revision) return; // A slower previous request must never replace the new track.
    if (onCover) drawCover(canvas, image);
    else drawRecord(canvas, image, color, track + 1);
    document.body.classList.toggle("cover", onCover);
    canvas.style.visibility = "visible";
    clearTimeout(loading);
    $("notice").textContent = "";
    $("save").disabled = false;
    if (!reduced.matches && canvas.animate && direction) {
      canvas.getAnimations().forEach(a => a.cancel());
      canvas.animate([
        { transform: onCover ? "scale(.78) rotate(-7deg)" : "scale(.96) rotate(" + (-8 * direction) + "deg)" },
        { transform: "scale(1) rotate(0deg)" }
      ], {duration: onCover ? 410 : 290, easing: "cubic-bezier(.19,.9,.28,1.12)"});
    }
    if (!onCover) {
      imageFor(photoPath((track+1) % catalog.photos.length)).catch(() => {});
      imageFor(coverPath(deck.at(-1))).catch(() => {});
    }
  } catch (error) {
    if (id !== revision) return;
    clearTimeout(loading);
    canvas.style.visibility = "hidden";
    $("notice").textContent = "图片加载失败，轻点跳过";
    console.warn(error);
  }
}

// Short plucked tones are synthesized locally. Browsing also works without Web Audio.
function chime(special = false) {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    const pitches = [392, 493.88, 587.33, 659.25, 523.25, 440];
    const notes = special ? [392, 493.88, 587.33, 784] : [pitches[track % pitches.length]];
    notes.forEach((hz, i) => {
      const at = audio.currentTime + i * .075;
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.frequency.value = hz;
      vol.gain.setValueAtTime(0, at);
      vol.gain.linearRampToValueAtTime(.075, at + .008);
      vol.gain.exponentialRampToValueAtTime(.0001, at + .48);
      osc.connect(vol).connect(audio.destination);
      osc.start(at);
      osc.stop(at + .5);
    });
  } catch { sound = false; $("sound").setAttribute("aria-pressed", "false"); }
}
function drawNextCover() {
  taps.length = 0;
  if (!deck.length) shuffle();
  previousCover = cover = deck.pop();
  chime(true);
  show();
}
function returnToRecord() {
  taps.length = 0;
  cover = -1;
  if (!deck.length) shuffle();
  show(-1);
}
function changeTrack(step) {
  track = (track + step + catalog.photos.length) % catalog.photos.length;
  chime();
  show(step);
}
function navigate(step) {
  taps.length = 0;
  if (cover < 0) changeTrack(step);
  else if (step > 0) drawNextCover();
  else returnToRecord();
}
function tap() {
  if (cover >= 0) return returnToRecord();
  const now = performance.now();
  while (taps.length && now - taps[0] > 900) taps.shift();
  taps.push(now);
  if (taps.length === 3) drawNextCover();
  else changeTrack(1);
}

// Use click only, so a single touch cannot also fire a second synthetic mouse action.
document.body.addEventListener("click", event => {
  if (dialog.open || event.target.closest("dialog")) return;
  const button = event.target.closest("button");
  if (!button || button.id === "stage") tap();
  else taps.length = 0;
});
$("back").onclick = () => navigate(-1);
$("next").onclick = () => navigate(1);
$("color").onclick = () => {
  color = !color;
  $("color").setAttribute("aria-pressed", String(color));
  show(0);
};
$("sound").onclick = () => {
  sound = !sound;
  $("sound").setAttribute("aria-pressed", String(sound));
  if (sound) chime();
  else if (audio) audio.suspend().catch(() => {});
};
document.addEventListener("keydown", event => {
  if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === "ArrowLeft") navigate(-1);
  else if (event.key === "ArrowRight") navigate(1);
  else if (event.key === "Escape" && cover >= 0) returnToRecord();
  else if (event.code === "Space" && event.target === document.body) {
    event.preventDefault();
    if (!event.repeat) tap();
  }
});
document.addEventListener("visibilitychange", () => { taps.length = 0; });

$("save").onclick = () => {
  const name = cover >= 0 ? "cover-" + pad(cover + 1) : "record-" + pad(track + 1);
  canvas.toBlob(blob => {
    if (!blob) {
      $("notice").textContent = "暂时无法保存，请重试";
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = dialog.querySelector("a");
    link.download = "memory-" + name + ".png";
    link.href = url;
    if (navigator.maxTouchPoints > 0 || !("download" in link)) {
      previewUrl = url;
      dialog.querySelector("img").src = url;
      dialog.showModal();
    } else {
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  }, "image/png");
};
dialog.onclose = () => {
  URL.revokeObjectURL(previewUrl);
  dialog.querySelector("img").removeAttribute("src");
  dialog.querySelector("a").removeAttribute("href");
};
shuffle();
show(0);
