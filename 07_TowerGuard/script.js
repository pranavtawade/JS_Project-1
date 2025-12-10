let coins = Number(localStorage.getItem("td-coins")) || 100;
let lives = Number(localStorage.getItem("td-lives")) || 10;
let wave = Number(localStorage.getItem("td-wave")) || 1;

document.getElementById("coins").innerText = "Coins: " + coins;
document.getElementById("lives").innerText = "Lives: " + lives;
document.getElementById("wave").innerText = "Wave: " + wave;

// GRID INIT
const grid = document.getElementById("grid");
const size = 12;
let cells = [];

const path = [
  12, 24, 36, 48, 60, 72, 73, 74, 75, 87, 99, 111, 123, 135
]; // U-shaped path

// MAP building
for (let i = 0; i < size * size; i++) {
  const cell = document.createElement("div");
  cell.className = "cell";
  if (path.includes(i)) cell.classList.add("path");

  cell.dataset.index = i;

  // Place tower
  cell.onclick = () => {
    if (cell.classList.contains("path")) return;
    if (cell.classList.contains("tower")) return;
    if (coins < 40) return alert("Not enough coins!");

    cell.classList.add("tower");
    towers.push({
      pos: i,
      type: "sniper",
      range: 4,
      damage: 15,
      speed: 600,
      lastShot: 0
    });

    coins -= 40;
    updateHUD();
  };

  grid.appendChild(cell);
  cells.push(cell);
}

// ENEMY TYPES
const enemyTypes = {
  normal:   { hp: 50,  speed: 400 },
  fast:     { hp: 30,  speed: 250 },
  tank:     { hp: 120, speed: 600 }
};
const enemyOrder = ["normal", "fast", "tank"];


let towers = [];

// ENEMY ENGINE
function spawnWave() {
  let enemies = wave + 2;
  let count = 0;

  function spawnEnemy() {
    if (count >= enemies) return;

    const type = enemyOrder[count % enemyOrder.length];
    createEnemy(type);

    count++;
    setTimeout(spawnEnemy, 800); // stagger spawn
  }

  spawnEnemy();
}

function createEnemy(type) {
  let idx = 0;

  const stats = { ...enemyTypes[type] };
  let hp = stats.hp;

  const moveInterval = setInterval(() => {
    if (idx > 0) cells[path[idx - 1]].innerHTML = "";

    if (idx >= path.length) {
      clearInterval(moveInterval);
      lives--;
      updateHUD();
      checkGameOver();
      return;
    }

    // Draw enemy
    const cell = cells[path[idx]];
    cell.innerHTML = "";
    const enemy = document.createElement("div");
    enemy.className = "enemy";
    cell.appendChild(enemy);

    // HP bar
    const hpBar = document.createElement("div");
    hpBar.className = "hp";
    cell.appendChild(hpBar);

    hpBar.style.width = (hp / stats.hp) * 100 + "%";

    // Tower damage
    towers.forEach(t => {
      const dx = Math.abs((t.pos % size) - (path[idx] % size));
      const dy = Math.abs(Math.floor(t.pos / size) - Math.floor(path[idx] / size));
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist <= t.range) {
        const now = Date.now();
        if (now - t.lastShot >= t.speed) {
          hp -= t.damage;
          hpBar.style.width = (hp / stats.hp) * 100 + "%";
          t.lastShot = now;

          if (hp <= 0) {
            cell.innerHTML = "";
            clearInterval(moveInterval);
            coins += 15;
            updateHUD();
          }
        }
      }
    });

    idx++;  
  }, stats.speed);

  // Ii all enemies cleared then next wave
  setTimeout(() => {
    if (document.querySelectorAll(".enemy").length === 0) {
      wave++;
      updateHUD();
      saveState();
      spawnWave();
    }
  }, 2000);
}

function updateHUD() {
  document.getElementById("coins").innerText = "Coins: " + coins;
  document.getElementById("lives").innerText = "Lives: " + lives;
  document.getElementById("wave").innerText = "Wave: " + wave;
}

function saveState() {
  localStorage.setItem("td-coins", coins);
  localStorage.setItem("td-lives", lives);
  localStorage.setItem("td-wave", wave);
}

function checkGameOver() {
  if (lives <= 0) {
    alert("Game Over! Refresh to restart.");
    localStorage.clear();
    location.reload();
  }
}

// START GAME
spawnWave();
