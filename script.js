// Get the canvas element and its context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set the game dimensions
const GAME_WIDTH = 1400;
const GAME_HEIGHT = 800;
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Player properties
const PLAYER_WIDTH = 40;
const PLAYER_HEIGHT = 80; // Increased player height for better visuals
const PLAYER_SPEED = 3;
const GRAVITY = 0.5; // Adjusted gravity value for smoother jumping
const JUMP_FORCE = 12; // Increased jump force value for smoother jumping
const MAX_HEALTH = 150;
const MAX_STAMINA = 100;
const ATTACK_COST = 10; // Stamina cost for regular attack
const SPECIAL_COST = 20; // Stamina cost for special move
const STAMINA_RECOVERY_RATE = 0.6; // Stamina recovery rate per frame

// Player properties for graphics
const HEAD_RADIUS = 15;
const ARM_WIDTH = 12;
const ARM_HEIGHT = 25;
const LEG_WIDTH = 8;
const LEG_HEIGHT = 40;

// Projectile properties
const PROJECTILE_SPEED = 10;
const PROJECTILE_SIZE = 8;
const PROJECTILE_COLOR = 'black';
const PROJECTILE_DAMAGE = 10; // Damage inflicted by projectile

// Players
let player1 = {
  x: 150,
  y: GAME_HEIGHT - PLAYER_HEIGHT - 50,
  color: 'blue',
  health: MAX_HEALTH,
  stamina: MAX_STAMINA,
  isJumping: false, // Track if player is jumping
  velocityY: 0, // Vertical velocity
  accelerationY: 0, // Vertical acceleration
};

let player2 = {
  x: 1050,
  y: GAME_HEIGHT - PLAYER_HEIGHT - 50,
  color: 'red',
  health: MAX_HEALTH,
  stamina: MAX_STAMINA,
  isJumping: false, // Track if player is jumping
  velocityY: 0, // Vertical velocity
  accelerationY: 0, // Vertical acceleration
};

// Projectiles
let projectiles = [];

// Game loop
function gameLoop() {
  // Clear the canvas
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Draw the players
  drawPlayer(player1);
  drawPlayer(player2);

  // Draw health and stamina bars
  drawBars(player1, 50, 20);
  drawBars(player2, GAME_WIDTH - 350, 20);

  // Draw projectiles
  drawProjectiles();

  // Move the players
  handlePlayerMovement(player1, 'KeyA', 'KeyD', 'KeyW', 'ShiftLeft', 'KeyZ');
  handlePlayerMovement(player2, 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space', 'KeyC');

  // Move projectiles
  moveProjectiles();

  // Check projectile-player collisions
  checkProjectilePlayerCollisions();

  // Request the next frame
  requestAnimationFrame(gameLoop);
}

// Draw a player
function drawPlayer(player) {
  // Body
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y + PLAYER_HEIGHT / 2, PLAYER_WIDTH, PLAYER_HEIGHT / 2);
  // Head
  ctx.beginPath();
  ctx.arc(player.x + PLAYER_WIDTH / 2, player.y + HEAD_RADIUS * 1.5, HEAD_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = 'black';
  ctx.fill();
  // Arms
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x - ARM_WIDTH, player.y + PLAYER_HEIGHT / 2, ARM_WIDTH, ARM_HEIGHT);
  ctx.fillRect(player.x + PLAYER_WIDTH, player.y + PLAYER_HEIGHT / 2, ARM_WIDTH, ARM_HEIGHT);
  // Legs
  ctx.fillRect(player.x + PLAYER_WIDTH / 4, player.y + PLAYER_HEIGHT, LEG_WIDTH, LEG_HEIGHT);
  ctx.fillRect(player.x + (PLAYER_WIDTH / 4) * 3 - LEG_WIDTH, player.y + PLAYER_HEIGHT, LEG_WIDTH, LEG_HEIGHT);
}

// Draw health and stamina bars
function drawBars(player, x, y) {
  // Health bar
  ctx.fillStyle = 'red';
  ctx.fillRect(x, y, player.health * 2, 10);

  // Stamina bar
  ctx.fillStyle = 'blue';
  ctx.fillRect(x, y + 20, player.stamina * 2, 10);
}

// Draw projectiles
function drawProjectiles() {
  ctx.fillStyle = PROJECTILE_COLOR;
  projectiles.forEach((projectile) => {
    ctx.fillRect(projectile.x, projectile.y, PROJECTILE_SIZE, PROJECTILE_SIZE);
  });
}

// Move projectiles
function moveProjectiles() {
  projectiles.forEach((projectile) => {
    projectile.x += projectile.vx;
    projectile.y += projectile.vy;
  });
  // Remove projectiles that have gone off-screen
  projectiles = projectiles.filter((projectile) => {
    return (
      projectile.x >= 0 &&
      projectile.x <= GAME_WIDTH &&
      projectile.y >= 0 &&
      projectile.y <= GAME_HEIGHT
    );
  });
}

// Check projectile-player collisions
function checkProjectilePlayerCollisions() {
  projectiles.forEach((projectile, index) => {
    // Check collision with player 1
    if (checkCollision(projectile, player1)) {
      // Handle collision with player 1
      player1.health -= PROJECTILE_DAMAGE;
      if (player1.health <= 0) {
        alert("Player 2 wins with health!");
        resetGame();
      }
      projectiles.splice(index, 1); // Remove projectile
    }
    // Check collision with player 2
    if (checkCollision(projectile, player2)) {
      // Handle collision with player 2
      player2.health -= PROJECTILE_DAMAGE;      
    if (player2.health <= 0) {
        alert("Player 1 wins with health!");
        resetGame();
      }
      projectiles.splice(index, 1); // Remove projectile
    }
  });
}

// Check collision between projectile and player
function checkCollision(projectile, player) {
  return (
    projectile.x < player.x + PLAYER_WIDTH &&
    projectile.x + PROJECTILE_SIZE > player.x &&
    projectile.y < player.y + PLAYER_HEIGHT &&
    projectile.y + PROJECTILE_SIZE > player.y
  );
}

// Player movement
function handlePlayerMovement(player, leftKey, rightKey, upKey, jumpKey, attackKey) {
  // Move the player
  if (isKeyDown(leftKey) && player.x > 0) {
    player.x -= PLAYER_SPEED;
  }
  if (isKeyDown(rightKey) && player.x + PLAYER_WIDTH < GAME_WIDTH) {
    player.x += PLAYER_SPEED;
  }
  if (isKeyDown(upKey) && !player.isJumping && player.stamina > 0) {
    player.velocityY = -JUMP_FORCE; // Apply jump force
    player.isJumping = true; // Set jumping state
    player.stamina -= 1;
  }

  // Attack
  if (isKeyDown(attackKey) && player.stamina >= ATTACK_COST) {
    // Perform attack logic here
    player.stamina -= ATTACK_COST;
    // Calculate projectile direction based on the position of the other player
    let targetPlayer = player === player1 ? player2 : player1;
    let dx = targetPlayer.x - player.x;
    let dy = targetPlayer.y - player.y;
    let angle = Math.atan2(dy, dx);
    let vx = Math.cos(angle) * PROJECTILE_SPEED;
    let vy = Math.sin(angle) * PROJECTILE_SPEED;
    // Create a projectile
    projectiles.push({
      x: player.x + (player === player1 ? PLAYER_WIDTH : 0), // Adjust starting position based on player
      y: player.y + PLAYER_HEIGHT / 2,
      vx: player === player1 ? PROJECTILE_SPEED : -PROJECTILE_SPEED, // Adjust velocity based on player
      vy: 0
    });
  }

  // Apply gravity
  if (player.isJumping) {
    player.velocityY += GRAVITY; // Apply gravity
    player.y += player.velocityY;
    if (player.y >= GAME_HEIGHT - PLAYER_HEIGHT - 50) { // Check if player reaches bottom border
      player.y = GAME_HEIGHT - PLAYER_HEIGHT - 50; // Set player's y position to bottom border
      player.isJumping = false; // Reset jump status
      player.velocityY = 0; // Reset velocity
    }
  }

  // Recover stamina if no action keys are pressed
  if (!isKeyDown(leftKey) && !isKeyDown(rightKey) && !isKeyDown(upKey) && !isKeyDown(jumpKey) && !isKeyDown(attackKey)) {
    player.stamina = Math.min(player.stamina + STAMINA_RECOVERY_RATE, MAX_STAMINA);
  }
}

// Utility functions
let keysDown = {};

function isKeyDown(key) {
  return keysDown[key];
}

document.addEventListener('keydown', (event) => {
  keysDown[event.code] = true;
});

document.addEventListener('keyup', (event) => {
  keysDown[event.code] = false;
});

// Reset the game
function resetGame() {
  // Reset player health and position
  player1.health = MAX_HEALTH;
  player2.health = MAX_HEALTH;
  player1.x = 50;
  player2.x = 150;
  player1.y = GAME_HEIGHT - PLAYER_HEIGHT - 50;
  player2.y = GAME_HEIGHT - PLAYER_HEIGHT - 50;

  // Clear projectiles
  projectiles = [];
}

// Start the game loop
gameLoop();

