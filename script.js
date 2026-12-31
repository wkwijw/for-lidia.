
const screens = document.querySelectorAll(".screen");

function navigateTo(id) {
  const current = document.querySelector(".screen.active");
  const next = document.getElementById(id);

  if (!next || next === current) return;

  current.classList.remove("active");

  // Allow the previous screen to disappear before showing the next.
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


// STAR BACKGROUND

const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d");

let stars = [];

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: 120 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.3 + .3,
    opacity: Math.random(),
    direction: Math.random() > .5 ? 1 : -1
  }));
}

function animateStars() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  stars.forEach(star => {
    star.opacity += star.direction * .002;

    if (star.opacity > .95) star.direction = -1;
    if (star.opacity < .15) star.direction = 1;

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${star.opacity})`;
    ctx.fill();
  });

  requestAnimationFrame(animateStars);
}

window.addEventListener("resize", resize);
resize();
animateStars();


// ORIGINAL BACKGROUND MUSIC

let audio = null;
let musicTimer = null;
let musicOn = false;
let note = 0;

const musicButton = document.getElementById("musicBtn");

const melody = [
  261.63, 329.63, 392.00, 329.63,
  293.66, 349.23, 440.00, 349.23,
  261.63, 329.63, 392.00, 440.00,
  392.00, 349.23, 329.63, 261.63
];

function playNote(freq) {
  if (!audio || !musicOn) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = freq;

  const now = audio.currentTime;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(.025, now + .12);
  gain.gain.exponentialRampToValueAtTime(.0001, now + 1.5);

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
    audio.close();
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
    } catch (error) {
      // Audio may already be closed.
    }
  }

  musicButton.querySelector("span").textContent = "Play music";
}

musicButton.addEventListener("click", () => {
  if (musicOn) {
    stopMusic();
  } else {
    startMusic();
  }
});
