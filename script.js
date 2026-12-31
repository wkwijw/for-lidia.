
const screens = document.querySelectorAll(".screen");

function navigateTo(id) {
  const current = document.querySelector(".screen.active");
  const next = document.getElementById(id);

  if (!current || !next || current === next) return;

  current.classList.remove("active");
  next.classList.remove("active");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      next.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => {
    navigateTo(button.dataset.next);
  });
});

document.getElementById("replayBtn").addEventListener("click", () => {
  navigateTo("intro");
});

// Twinkling stars
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");
let stars = [];
let animationFrame;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: 110 }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    radius: Math.random() * 1.2 + 0.3,
    opacity: Math.random() * 0.7 + 0.2,
    direction: Math.random() > 0.5 ? 1 : -1
  }));
}

function animateStars() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  stars.forEach(star => {
    star.opacity += star.direction * 0.002;

    if (star.opacity > 0.9) star.direction = -1;
    if (star.opacity < 0.15) star.direction = 1;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(217,167,177,${star.opacity})`;
    ctx.fill();
  });

  animationFrame = requestAnimationFrame(animateStars);
}

window.addEventListener("resize", resize);
resize();
animateStars();

// Original soft background melody
let audio = null;
let musicTimer = null;
let musicOn = false;
let note = 0;

const musicButton = document.getElementById("musicBtn");

const melody = [
  261.63, 329.63, 392, 329.63,
  293.66, 349.23, 440, 349.23,
  261.63, 329.63, 392, 440,
  392, 349.23, 329.63, 261.63
];

function playNote(freq) {
  if (!audio || !musicOn) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const now = audio.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.value = freq;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.025, now + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start(now);
  oscillator.stop(now + 1.6);
}

async function startMusic() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    musicButton.querySelector("span").textContent = "Music unavailable";
    return;
  }

  audio = new AudioContextClass();

  try {
    await audio.resume();
  } catch (error) {
    await audio.close();
    audio = null;
    return;
  }

  musicOn = true;
  note = 0;

  playNote(melody[note++]);

  musicTimer = setInterval(() => {
    playNote(melody[note % melody.length]);
    note++;
  }, 650);

  musicButton.querySelector("span").textContent = "Music ON";
}

async function stopMusic() {
  musicOn = false;
  clearInterval(musicTimer);

  if (audio) {
    const oldAudio = audio;
    audio = null;

    try {
      await oldAudio.close();
    } catch (error) {}
  }

  musicButton.querySelector("span").textContent = "Play music";
}

musicButton.addEventListener("click", () => {
  if (musicOn) stopMusic();
  else startMusic();
});
