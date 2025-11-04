// -----------------------------------------------------------------------------
// Lava Boy Grammar Quest — Final (Semua Diamond Sama Warna)
// -----------------------------------------------------------------------------

alert("Game loaded!");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Load assets
const bgImage = new Image();
bgImage.src = "assets/bg.png";
const characterImg = new Image();
characterImg.src = "assets/ms2.png";

// Player
const player = {
  x: 60,
  y: 400,
  w: 75,
  h: 50,
  dy: 0,
  grounded: false,
  speed: 3.5,
  jump: -11,
  lives: 3,
  keys: 0,
};

// State
let gravity = 0.6;
let onQuestion = false;
let gameOver = false;
let gameWin = false;
let currentLevel = 0;
let keysPressed = {};
let transitioning = false;
let transition = 0;
let transitionText = "";
let diamondSpin = 0;

// Level Data — tiap level punya 3 diamond berhadiah + 2 zonk
const levels = [
  {
    name: "Easy",
    platforms: [
      { x: 0, y: 450, w: 900, h: 50 },
      { x: 250, y: 380, w: 100, h: 10 },
      { x: 450, y: 320, w: 120, h: 10 },
      { x: 650, y: 260, w: 100, h: 10 },
    ],
    lava: [],
    water: [],
    diamonds: [
      { x: 180, y: 350, question: true, givesKey: true },
      { x: 320, y: 320, question: true, givesKey: true },
      { x: 500, y: 290, question: true, givesKey: true },
      { x: 700, y: 230, question: true, givesKey: false },
      { x: 760, y: 230, question: true, givesKey: false },
    ],
    questions: [
      { q: "She ___ to school every day.", o: ["go", "goes", "going"], a: 1 },
      { q: "I ___ a book now.", o: ["am reading", "reads", "read"], a: 0 },
      { q: "They ___ happy.", o: ["is", "are", "am"], a: 1 },
      { q: "__ is handsomme", o: ["you", "she", "he"], a: 2 },
    ],
  },
  {
    name: "Medium",
    platforms: [
      { x: 0, y: 450, w: 900, h: 50 },
      { x: 150, y: 400, w: 120, h: 10 },
      { x: 300, y: 350, w: 120, h: 10 },
      { x: 480, y: 300, w: 100, h: 10 },
      { x: 650, y: 250, w: 120, h: 10 },
    ],
    lava: [],
    water: [],
    diamonds: [
      { x: 180, y: 370, question: true, givesKey: true },
      { x: 320, y: 320, question: true, givesKey: true },
      { x: 660, y: 220, question: true, givesKey: true },
      { x: 550, y: 250, question: true, givesKey: false },
      { x: 720, y: 200, question: true, givesKey: false },
    ],
    questions: [
      { q: "He ___ his homework yesterday.", o: ["did", "do", "does"], a: 0 },
      {
        q: "We ___ soccer every Sunday.",
        o: ["plays", "play", "played"],
        a: 1,
      },
      { q: "I ___ my friend tomorrow.", o: ["see", "will see", "saw"], a: 1 },
      {
        q: "I ________ like getting up early.",
        o: ["am not", "don't ", "doesn't"],
        a: 1,
      },
    ],
  },
  {
    name: "Hard",
    platforms: [
      { x: 0, y: 450, w: 900, h: 50 },
      { x: 100, y: 400, w: 120, h: 10 },
      { x: 260, y: 350, w: 100, h: 10 },
      { x: 400, y: 300, w: 100, h: 10 },
      { x: 580, y: 250, w: 100, h: 10 },
      { x: 750, y: 200, w: 100, h: 10 },
    ],
    lava: [],
    water: [],
    diamonds: [
      { x: 280, y: 320, question: true, givesKey: true },
      { x: 600, y: 220, question: true, givesKey: true },
      { x: 770, y: 170, question: true, givesKey: true },
      { x: 350, y: 340, question: true, givesKey: false },
      { x: 520, y: 280, question: true, givesKey: false },
    ],
    questions: [
      { q: "If I ___ time, I will help you.", o: ["have", "had", "has"], a: 0 },
      {
        q: "She ___ to the party if invited.",
        o: ["will go", "would go", "goes"],
        a: 1,
      },
      {
        q: "He has been ___ for two hours.",
        o: ["sleep", "slept", "sleeping", "sleper"],
        a: 2,
      },
      {
        q: "How long have they ________ there?",
        o: ["waited", "been waiting", "waited", "been waited"],
        a: 1,
      },
    ],
  },
  {
    name: "Expert",
    platforms: [
      { x: 0, y: 450, w: 900, h: 50 },
      { x: 150, y: 400, w: 80, h: 10 },
      { x: 300, y: 350, w: 80, h: 10 },
      { x: 450, y: 300, w: 80, h: 10 },
      { x: 600, y: 250, w: 80, h: 10 },
      { x: 750, y: 200, w: 80, h: 10 },
    ],
    lava: [],
    water: [],
    diamonds: [
      { x: 320, y: 320, question: true, givesKey: true },
      { x: 470, y: 270, question: true, givesKey: true },
      { x: 750, y: 170, question: true, givesKey: true },
      { x: 680, y: 240, question: true, givesKey: false },
      { x: 500, y: 300, question: true, givesKey: false },
    ],
    questions: [
      {
        q: "Had I known, I ___ have helped you.",
        o: ["will", "would", "should", "want"],
        a: 1,
      },
      {
        q: "The book ___ on the table yesterday.",
        o: ["are", "were", "is", "was"],
        a: 3,
      },
      {
        q: "No sooner ___ he arrived than it rained.",
        o: ["had", "has", "have", "been"],
        a: 0,
      },
      {
        q: "But they ________be away – I saw them this morning!",
        o: ["do not have to", "does not", "must not", "cannot"],
        a: 3,
      },
    ],
  },
];

// Door
const door = { x: 820, y: 410, w: 50, h: 40, open: false };

// Popups
const qPopup = document.getElementById("questionPopup");
const qText = document.getElementById("questionText");
const qOptions = document.getElementById("options");
const gameOverPopup = document.getElementById("gameOverPopup");
const winPopup = document.getElementById("winPopup");
document.getElementById("restartBtn").onclick = restartGame;
document.getElementById("restartWinBtn").onclick = restartGame;

// Keyboard
document.addEventListener(
  "keydown",
  (e) => (keysPressed[e.key.toLowerCase()] = true)
);
document.addEventListener(
  "keyup",
  (e) => (keysPressed[e.key.toLowerCase()] = false)
);

// -----------------------------------------------------------------------------
// MAIN LOOP
// -----------------------------------------------------------------------------
function gameLoop() {
  if (gameOver || onQuestion || gameWin) return;

  const lvl = levels[currentLevel];
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  if (bgImage.complete)
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
  else {
    ctx.fillStyle = "#3e352b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (transitioning) {
    drawTransition();
    requestAnimationFrame(gameLoop);
    return;
  }

  // Physics
  player.dy += gravity;
  player.y += player.dy;
  if (keysPressed["a"]) player.x -= player.speed;
  if (keysPressed["d"]) player.x += player.speed;
  if (keysPressed["w"] && player.grounded) {
    player.dy = player.jump;
    player.grounded = false;
  }

  // Boundary
  if (player.x < 0) player.x = 0;
  if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;
  if (player.y + player.h > canvas.height) {
    player.y = canvas.height - player.h;
    player.dy = 0;
    player.grounded = true;
  }

  // Platforms
  player.grounded = false;
  ctx.fillStyle = "#8B5A2B";
  lvl.platforms.forEach((p) => {
    ctx.fillRect(p.x, p.y, p.w, p.h);
    if (
      player.x < p.x + p.w &&
      player.x + player.w > p.x &&
      player.y + player.h > p.y &&
      player.y + player.h < p.y + 20 &&
      player.dy >= 0
    ) {
      player.y = p.y - player.h;
      player.dy = 0;
      player.grounded = true;
    }
  });

  // Diamond — semua warna sama
  diamondSpin += 0.05;
  lvl.diamonds.forEach((d, i) => {
    const floatY = Math.sin(Date.now() / 400 + i) * 4;
    drawDiamond(d.x, d.y + floatY, "#00ffff"); // semua warna sama
    const dRect = { x: d.x - 10, y: d.y - 12, w: 20, h: 24 };
    if (rectIntersect(player, dRect)) {
      lvl.diamonds.splice(i, 1);
      if (d.question) showQuestionPopup(d.givesKey);
    }
  });

  // Door
  if (player.keys >= 3) door.open = true;
  drawDoor();
  if (door.open && rectIntersect(player, door)) {
    startTransition("LEVEL COMPLETE!");
    setTimeout(advanceLevel, 2000);
    return;
  }

  // Player
  if (characterImg.complete)
    ctx.drawImage(characterImg, player.x, player.y, player.w, player.h);
  else {
    ctx.fillStyle = "#FFA500";
    ctx.fillRect(player.x, player.y, player.w, player.h);
  }

  // HUD
  ctx.fillStyle = "#fff";
  ctx.font = "16px Arial";
  ctx.fillText(`Lives: ${player.lives}`, 20, 25);
  ctx.fillText(`Keys: ${player.keys}/3`, 120, 25);
  ctx.fillText(`Level: ${lvl.name}`, 230, 25);

  requestAnimationFrame(gameLoop);
}

// -----------------------------------------------------------------------------
// DRAW FUNCTIONS
// -----------------------------------------------------------------------------
function drawDiamond(x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(diamondSpin);
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 12);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(-8, -12, 8, 12);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "white");
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.restore();
}

function rectIntersect(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

function drawDoor() {
  ctx.fillStyle = door.open ? "#3cb371" : "#4b2e1e";
  ctx.fillRect(door.x, door.y, door.w, door.h);
  if (door.open) {
    ctx.fillStyle = "#fff";
    ctx.font = "14px Arial";
    ctx.fillText("OPEN", door.x - 4, door.y - 6);
  }
}

// -----------------------------------------------------------------------------
// POPUPS & LEVEL FLOW
// -----------------------------------------------------------------------------
function showQuestionPopup(givesKey) {
  onQuestion = true;
  const lvl = levels[currentLevel];
  const qObj = lvl.questions[Math.floor(Math.random() * lvl.questions.length)];
  qText.textContent = qObj.q;
  qOptions.innerHTML = "";

  qObj.o.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => {
      if (i === qObj.a && givesKey) player.keys = Math.min(player.keys + 1, 3);
      else if (i !== qObj.a) handleDamage();
      closeQuestionPopup();
    };
    qOptions.appendChild(btn);
  });

  qPopup.style.display = "flex";
}

function closeQuestionPopup() {
  onQuestion = false;
  qPopup.style.display = "none";
  requestAnimationFrame(gameLoop);
}

function handleDamage() {
  player.lives--;
  if (player.lives <= 0) {
    gameOver = true;
    gameOverPopup.style.display = "flex";
  } else respawnPlayer();
}

function respawnPlayer() {
  player.x = 60;
  player.y = 400;
  player.dy = 0;
}

function startTransition(text) {
  transitioning = true;
  transition = 1;
  transitionText = text;
}

function drawTransition() {
  ctx.fillStyle = `rgba(0,0,0,${transition})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  ctx.font = "32px Arial";
  ctx.fillText(transitionText, canvas.width / 2 - 130, canvas.height / 2);
  transition -= 0.02;
  if (transition <= 0) transitioning = false;
}

function advanceLevel() {
  currentLevel++;
  if (currentLevel >= levels.length) {
    gameWin = true;
    winPopup.style.display = "flex";
    return;
  }
  restartLevel();
}

function restartLevel() {
  player.keys = 0;
  door.open = false;
  respawnPlayer();
  requestAnimationFrame(gameLoop);
}

function restartGame() {
  currentLevel = 0;
  player.lives = 3;
  gameOver = false;
  gameWin = false;
  onQuestion = false;
  door.open = false;
  player.keys = 0;
  respawnPlayer();
  qPopup.style.display = "none";
  gameOverPopup.style.display = "none";
  winPopup.style.display = "none";
  requestAnimationFrame(gameLoop);
}

// -----------------------------------------------------------------------------
// START GAME
// -----------------------------------------------------------------------------
qPopup.style.display = "none";
gameOverPopup.style.display = "none";
winPopup.style.display = "none";
requestAnimationFrame(gameLoop);
