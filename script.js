// ==========================================
// 1. BIO LINKS DATA & INTERACTION
// ==========================================
const bioItems = [
  { label: "DISCORD", value: "! 𝑜̄𝒿𝒾", copyText: "super_macy" },
  { label: "GITHUB", value: "𝑜̄𝒿𝒾", url: "https://github.com/KingOji-dev" },
  { label: "INSTARGRAM", value: "𝑜̄𝒿𝒾", url: "https://www.instagram.com/super._oji/" },
  { label: "ROBLOX", value: "𝑜̄𝒿𝒾", url: "https://www.roblox.com/users/156270618/profile" },
  { label: "TWITTER", value: "@𝑜̄𝒿𝒾", url: "https://x.com/oj1great" },
  { label: "COMMUNITY", value: "The Founding GPO", copyText: "In Progress" }
];

const bioListEl = document.getElementById("bio-links");
const toastEl = document.getElementById("toast-msg");
let toastTimeout = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("opacity-0");
  toastEl.classList.add("opacity-100");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("opacity-100");
    toastEl.classList.add("opacity-0");
  }, 2500);
}

function fallbackCopy(text) {
  const tempInput = document.createElement("textarea");
  tempInput.value = text;
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand("copy");
    showToast(`COPIED: ${text}`);
  } catch (err) {
    showToast("COPY FAILED");
  }
  document.body.removeChild(tempInput);
}

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(`COPIED: ${text}`))
      .catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

bioItems.forEach((item) => {
  const li = document.createElement("li");
  li.className = "bio-row";

  if (item.url) {
    li.innerHTML = `
      <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between py-3.5 px-1">
        <span class="row-label font-mono-code text-[10px] tracking-[0.16em] text-neutral-400 uppercase">${item.label}</span>
        <span class="row-value font-serif-display text-[17px] text-white">${item.value}</span>
      </a>
    `;
  } else {
    li.innerHTML = `
      <button type="button" class="w-full flex items-center justify-between py-3.5 px-1 text-left cursor-pointer">
        <span class="row-label font-mono-code text-[10px] tracking-[0.16em] text-neutral-400 uppercase">${item.label}</span>
        <span class="row-value font-serif-display text-[17px] text-white">${item.value}</span>
      </button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      copyToClipboard(item.copyText || item.value);
    });
  }
  bioListEl.appendChild(li);
});

// Subtle Mouse Parallax on Arcane Sigil
const sigilContainer = document.getElementById("sigil-container");
document.addEventListener("mousemove", (e) => {
  const xRatio = (e.clientX / window.innerWidth - 0.5) * 14;
  const yRatio = (e.clientY / window.innerHeight - 0.5) * 14;
  sigilContainer.style.transform = `translate3d(${xRatio}px, ${yRatio}px, 0)`;
});

function triggerSigilPulse() {
  sigilContainer.classList.add("active-beat");
  setTimeout(() => sigilContainer.classList.remove("active-beat"), 350);
}

// ==========================================
// 2. MP3 AUDIO PLAYER
// ==========================================

// ใส่เพลง: วางไฟล์ .mp3 ไว้ในโฟลเดอร์ songs แล้วแก้รายการด้านล่าง
// src ต้องตรงกับชื่อไฟล์ทุกตัวอักษร (ตัวพิมพ์เล็ก/ใหญ่มีผล)
const playlist = [
  { title: "Pdiddy x P9D", artist: "KingOji", src: "songs/pdiddy.mp3" },
  { title: "Panama Remix", artist: "KingOji", src: "songs/panama.mp3" },
  { title: "FuckMuslim", artist: "KingOji", src: "songs/muslim.mp3" }
];

let currentTrackIdx = 0;
let failedCount = 0;      // กันการข้ามเพลงวนไม่จบเมื่อเปิดไม่ได้ทุกเพลง
let wantsToPlay = false;

const audio = new Audio();
audio.preload = "metadata";
audio.volume = 0.65;

// UI Elements
const playPauseBtn = document.getElementById("play-pause-btn");
const iconPlay = document.getElementById("icon-play");
const iconPause = document.getElementById("icon-pause");
const trackTitleEl = document.getElementById("track-title");
const trackArtistEl = document.getElementById("track-artist");
const timeDisplayEl = document.getElementById("time-display");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const soundBtn = document.getElementById("sound-btn");
const volumeSlider = document.getElementById("volume-slider");
const progressBar = document.getElementById("progress-bar");
const progressContainer = document.getElementById("progress-container");

const addSongBtn = document.getElementById("add-song-btn");
const fileInput = document.getElementById("file-input");


function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function updatePlayerUI() {
  const track = playlist[currentTrackIdx];
  trackTitleEl.textContent = track.title;
  trackArtistEl.textContent = track.artist;

  const current = audio.currentTime || 0;
  const total = Number.isFinite(audio.duration) ? audio.duration : 0;
  timeDisplayEl.textContent = `${formatSeconds(current)} / ${formatSeconds(total)}`;
  const pct = total > 0 ? Math.min(100, (current / total) * 100) : 0;
  progressBar.style.width = `${pct}%`;

  iconPlay.classList.toggle("hidden", !audio.paused);
  iconPause.classList.toggle("hidden", audio.paused);

  soundBtn.textContent = audio.muted || audio.volume === 0 ? "MUTED" : "SOUND";
}

function playAudio() {
  wantsToPlay = true;
  audio.play().catch((err) => {
    // ไฟล์เสียจะถูกจัดการที่ event "error"
    if (err.name === "NotAllowedError") showToast("กดปุ่มเล่นอีกครั้ง");
    updatePlayerUI();
  });
}

function loadTrack(index, autoplay) {
  currentTrackIdx = (index + playlist.length) % playlist.length;
  const track = playlist[currentTrackIdx];
  wantsToPlay = autoplay;
  // #t= คือให้เริ่มเล่นที่วินาทีที่กำหนด
  audio.src = track.startSeconds ? `${track.src}#t=${track.startSeconds}` : track.src;
  updatePlayerUI();
  if (autoplay) {
    triggerSigilPulse();
    playAudio();
  }
}

function switchTrack(direction) {
  failedCount = 0;
  loadTrack(currentTrackIdx + direction, wantsToPlay);
}

["play", "pause", "timeupdate", "loadedmetadata", "volumechange"].forEach((name) => {
  audio.addEventListener(name, updatePlayerUI);
});
audio.addEventListener("playing", () => { failedCount = 0; });
audio.addEventListener("ended", () => loadTrack(currentTrackIdx + 1, true));
audio.addEventListener("error", () => {
  showToast(`เปิดไฟล์ไม่ได้: ${playlist[currentTrackIdx].title}`);
  updatePlayerUI();
  failedCount++;
  if (wantsToPlay && failedCount < playlist.length) {
    const failedIdx = currentTrackIdx;
    setTimeout(() => {
      if (currentTrackIdx === failedIdx) loadTrack(failedIdx + 1, true);
    }, 1200);
  } else {
    wantsToPlay = false;
  }
});

playPauseBtn.addEventListener("click", () => {
  triggerSigilPulse();
  if (audio.paused) {
    failedCount = 0;
    if (audio.error) loadTrack(currentTrackIdx, true);
    else playAudio();
  } else {
    wantsToPlay = false;
    audio.pause();
  }
});

prevBtn.addEventListener("click", () => switchTrack(-1));
nextBtn.addEventListener("click", () => switchTrack(1));

soundBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
});

volumeSlider.addEventListener("input", (e) => {
  audio.volume = parseFloat(e.target.value);
  if (audio.volume > 0) audio.muted = false;
});

progressContainer.addEventListener("click", (e) => {
  if (!Number.isFinite(audio.duration)) return;
  const rect = progressContainer.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * audio.duration;
});

// ปุ่ม + MP3: เลือกไฟล์จากเครื่อง (อยู่จนกว่าจะรีเฟรชหน้า)
addSongBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  const files = Array.from(fileInput.files).filter((f) => /\.mp3$/i.test(f.name));
  fileInput.value = "";
  if (!files.length) {
    showToast("กรุณาเลือกไฟล์ .mp3");
    return;
  }
  const firstNew = playlist.length;
  files.forEach((file) => {
    playlist.push({
      title: file.name.replace(/\.mp3$/i, ""),
      artist: "ไฟล์จากเครื่อง",
      src: URL.createObjectURL(file)
    });
  });
  failedCount = 0;
  loadTrack(firstNew, true);
  showToast(`เพิ่มแล้ว ${files.length} เพลง`);
});

// Initialize
loadTrack(0, false);
