/**
 * CYBER-SCRAP IDLE: ENGINE LOGIC WITH PERSISTENCE & VISUAL JUICE
 */

// 1. STATE VARIABLES
let gold = 0;
let currentStage = 1;
let enemiesDefeatedInStage = 0;
let playerMaxHealth = 100;
let playerHealth = 100;
let playerAttack = 10;
let playerRegen = 1;
let enemyMaxHealth = 50;
let enemyHealth = 50;
let enemyAttack = 5;
let enemyIsBoss = false;

// 2. DOM REFERENCES
const heroHpInner = document.getElementById('hero-hp-inner');
const enemyHpInner = document.getElementById('enemy-hp-inner');
const goldDisplay = document.getElementById('gold-display');
const killsDisplay = document.getElementById('kills-display');
const stageDisplay = document.getElementById('stage-display');
const combatLog = document.getElementById('combat-log');
const enemyNameLabel = document.getElementById('enemy-name-label');
const damageTextLayer = document.getElementById('damage-text-layer');

// 3. STORAGE LOGIC (META-LOOP RETENTION) [1]
function saveGame() {
  const gameState = {
    gold: gold,
    currentStage: currentStage,
    playerAttack: playerAttack,
    playerMaxHealth: playerMaxHealth,
    playerRegen: playerRegen,
  };
  localStorage.setItem('cyber_scrap_save', JSON.stringify(gameState));
}

function loadGame() {
  const savedData = JSON.parse(localStorage.getItem('cyber_scrap_save'));
  if (savedData) {
    gold = savedData.gold || 0;
    currentStage = savedData.currentStage || 1;
    playerAttack = savedData.playerAttack || 10;
    playerMaxHealth = savedData.playerMaxHealth || 100;
    playerRegen = savedData.playerRegen || 1;
  }
  playerHealth = playerMaxHealth;
}

// 4. FLOATING TEXT ENGINE (MEMORY-SAFE RENDERING) [1]
function spawnDamageText(amount, color, side) {
  if (!damageTextLayer) return;

  const textNode = document.createElement('span');
  textNode.className = 'floating-dmg';
  textNode.innerText = `-${amount}`;
  textNode.style.color = color;
  textNode.style.shadowColor = color;

  // Position alignment based on who took the damage
  if (side === 'hero') {
    textNode.style.left = '25%';
    textNode.style.top = '40%';
  } else {
    textNode.style.left = '70%';
    textNode.style.top = '40%';
  }

  damageTextLayer.appendChild(textNode);

  // Memory cleanup boundary: Exactly matches animation cycle [1]
  setTimeout(() => {
    textNode.remove();
  }, 800);
}

// 5. DATA LOG STREAMS
function addLog(message) {
  if (!combatLog) return;
  const entry = document.createElement('div');
  entry.textContent = `> ${message}`;
  combatLog.appendChild(entry);
  combatLog.scrollTop = combatLog.scrollHeight;
}

function updateUI() {
  if (goldDisplay) goldDisplay.textContent = Math.floor(gold);
  if (killsDisplay) killsDisplay.textContent = enemiesDefeatedInStage;
  if (stageDisplay)
    stageDisplay.textContent = `STAGE ${currentStage}-${enemiesDefeatedInStage}`;

  if (heroHpInner)
    heroHpInner.style.width = `${Math.max(
      0,
      (playerHealth / playerMaxHealth) * 100
    )}%`;
  if (enemyHpInner)
    enemyHpInner.style.width = `${Math.max(
      0,
      (enemyHealth / enemyMaxHealth) * 100
    )}%`;
}

function spawnEnemy() {
  if (enemiesDefeatedInStage >= 10) {
    enemyIsBoss = true;
    enemyMaxHealth = currentStage * 40 * 3;
    enemyAttack = currentStage * 8;
    if (enemyNameLabel) enemyNameLabel.textContent = 'BOSS';
    addLog('!!! BOSS UNIT DETECTED !!!');
  } else {
    enemyIsBoss = false;
    enemyMaxHealth = currentStage * 40;
    enemyAttack = currentStage * 4;
    if (enemyNameLabel) enemyNameLabel.textContent = 'DRONE';
  }
  enemyHealth = enemyMaxHealth;
}

// 6. CORE MECHANICAL TIMERS [1]
function startLoops() {
  // Game Tick Loop (1500ms Automated Engagements) [1]
  setInterval(() => {
    // --- HERO ATTACKS ---
    enemyHealth -= playerAttack;
    addLog(`Hero deals ${playerAttack} DMG.`);
    spawnDamageText(playerAttack, '#ff00ff', 'enemy'); // Target: Enemy (Neon Pink) [1]

    if (enemyHealth <= 0) {
      let reward = enemyIsBoss ? currentStage * 50 : currentStage * 10;
      gold += reward;
      addLog(`Target crushed! Found +${reward} Gold.`);

      if (enemyIsBoss) {
        currentStage++;
        enemiesDefeatedInStage = 0;
      } else {
        enemiesDefeatedInStage++;
      }
      spawnEnemy();
    } else {
      // --- ENEMY ATTACKS ---
      playerHealth -= enemyAttack;
      addLog(`Drone counters for ${enemyAttack} DMG.`);
      spawnDamageText(enemyAttack, '#39ff14', 'hero'); // Target: Hero (Neon Green) [1]

      if (playerHealth <= 0) {
        addLog('HERO DEFEATED! System rebooting at stage base...');
        playerHealth = playerMaxHealth;
        enemiesDefeatedInStage = 0;
        spawnEnemy();
      }
    }
    updateUI();
  }, 1500);

  // Regeneration Loop (1000ms Cycle Base) [1]
  setInterval(() => {
    if (playerHealth < playerMaxHealth && playerHealth > 0) {
      playerHealth = Math.min(playerMaxHealth, playerHealth + playerRegen);
      updateUI();
    }
  }, 1000);

  // Persistence Auto-Save Loop (5000ms Execution Base) [1]
  setInterval(() => {
    saveGame();
  }, 5000);
}

// 7. BALANCING UPGRADES
function setupUpgrades() {
  document.getElementById('upgrade-atk-btn').addEventListener('click', () => {
    let cost = playerAttack * 5;
    if (gold >= cost) {
      gold -= cost;
      playerAttack += 5;
      addLog(`Weapon modules upgraded! Attack is now ${playerAttack}.`);
      updateUI();
    }
  });

  document.getElementById('upgrade-hp-btn').addEventListener('click', () => {
    let cost = playerMaxHealth * 2;
    if (gold >= cost) {
      gold -= cost;
      playerMaxHealth += 25;
      playerHealth = playerMaxHealth;
      addLog(`Chassis reinforced! Max HP is now ${playerMaxHealth}.`);
      updateUI();
    }
  });

  document.getElementById('upgrade-regen-btn').addEventListener('click', () => {
    let cost = (playerRegen + 1) * 20;
    if (gold >= cost) {
      gold -= cost;
      playerRegen += 1;
      addLog(`Nano-repair matrix enhanced! Regen is now ${playerRegen}/s.`);
      updateUI();
    }
  });
}

// START ENGINE INTERACTION PIPELINE [1]
window.addEventListener('load', () => {
  loadGame(); // Pull save object state initialization first [1]
  spawnEnemy();
  updateUI();
  startLoops();
  setupUpgrades();
  addLog('SYSTEM ONLINE...');
});
