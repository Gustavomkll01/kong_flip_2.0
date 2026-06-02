// Definindo variáveis globais e constantes
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const GRAVITY = 0.6;
const JUMP_FORCE = -13.6;
const MONKEY_SIZE = 50;
const MIN_DISTANCE_BETWEEN_OBSTACLES = 300; // Distância mínima entre obstáculos
canvas.width = 800;
canvas.height = 600;
let monkeyY = canvas.height - MONKEY_SIZE;
let monkeyDY = 0;
let score = 0;
let gameSpeed = 4;
let gameOver = true; // Começa com game over para não iniciar o jogo diretamente
let jumping = false;
let obstacles = [];
let backgroundX = 0;
let lastObstacleTime = 0;
let lastDifficultyIncreaseTime = 0;

// Carregando imagens
const monkeyImg = new Image();
monkeyImg.src = "macaco.png";

const obstacleImg = new Image();
obstacleImg.src = "obstaculo.jpg";

const backgroundImg = new Image();
backgroundImg.src = "background.jpg";

// Classe para obstáculos
class Obstacle {
  constructor() {
    this.width = 50 + Math.random() * 0; // Largura variável entre 50 e 100
    this.height = 50 + Math.random() * 0; // Altura variável entre 50 e 100
    this.x = canvas.width;
    this.y = canvas.height - this.height; // Posição vertical ajustada pela altura do obstáculo
    this.speed = gameSpeed;
  }

  draw() {
    ctx.drawImage(obstacleImg, this.x, this.y, this.width, this.height);
  }

  update() {
    this.x -= this.speed;
  }
}

// Função para criar obstáculos com espaçamento consistente
function createObstacle() {
  let obstacle = new Obstacle();
  if (obstacles.length === 0 || (canvas.width - obstacles[obstacles.length - 1].x) > MIN_DISTANCE_BETWEEN_OBSTACLES) {
    obstacles.push(obstacle);
  }
}

// Função para fazer o macaco pular
function jump() {
  if (!jumping) {
    monkeyDY = JUMP_FORCE;
    jumping = true;
  }
}

// Verifica se houve colisão entre dois retângulos
function isColliding(rect1, rect2) {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

// Função principal de atualização do jogo
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Desenhar plano de fundo
  ctx.drawImage(backgroundImg, backgroundX, 0, canvas.width, canvas.height);
  ctx.drawImage(backgroundImg, backgroundX + canvas.width, 0, canvas.width, canvas.height);

  // Atualizar posição do plano de fundo para criar o movimento
  backgroundX -= gameSpeed;
  if (backgroundX <= -canvas.width) {
    backgroundX = 0;
  }

  // Atualizar posição do macaco
  monkeyY += monkeyDY;
  monkeyDY += GRAVITY;

  // Limitar a posição do macaco ao chão
  if (monkeyY > canvas.height - MONKEY_SIZE) {
    monkeyY = canvas.height - MONKEY_SIZE;
    monkeyDY = 0;
    jumping = false;
  }

  // Desenhar o macaco
  ctx.drawImage(monkeyImg, 50, monkeyY, MONKEY_SIZE, MONKEY_SIZE);

  // Criar e atualizar obstáculos
  obstacles.forEach((obstacle, index) => {
    obstacle.draw();
    obstacle.update();

    // Verificar colisão com obstáculos
    if (isColliding({ x: 50, y: monkeyY, width: MONKEY_SIZE, height: MONKEY_SIZE }, obstacle)) {
      gameOver = true;
    }

    // Remover obstáculos que saíram da tela
    if (obstacle.x + obstacle.width < 0) {
      obstacles.splice(index, 1);
    }
  });

  // Aumentar a velocidade do jogo gradualmente
  if (Date.now() - lastDifficultyIncreaseTime > 5000) { // Aumenta a cada 5 segundos
    gameSpeed += 0.5;
    lastDifficultyIncreaseTime = Date.now();
  }

  // Atualizar pontuação e criar novos obstáculos
  score += 0.01 * gameSpeed;
  if (Date.now() - lastObstacleTime > 1500 / gameSpeed) {
    createObstacle();
    lastObstacleTime = Date.now();
  }

  // Desenhar pontuação na tela
  ctx.fillStyle = "#000";
  ctx.font = "20px Arial";
  ctx.fillText("Pontuação: " + Math.floor(score), 10, 30);

  // Verificar se o jogo acabou e exibir tela de game over
  if (gameOver) {
    ctx.fillStyle = "#000";
    ctx.font = "40px Arial";
    ctx.fillText("", canvas.width / 2 - 100, canvas.height / 2);
    document.getElementById("gameOver").style.display = "flex";
    document.getElementById("scoreDisplay").textContent = Math.floor(score);

    // Exibir mensagem adicional "Tente novamente!"
    const retryMessage = document.createElement("p");
    retryMessage.style.fontSize = "30px";
    retryMessage.style.color = "white";
    retryMessage.style.marginTop = "20px";
    retryMessage.setAttribute("id", "retryMessage");
    document.getElementById("gameOver").appendChild(retryMessage);

    return;
  }

  // Continuar atualizando o jogo
  requestAnimationFrame(update);
}

// Reiniciar o jogo
function startGame() {
  document.getElementById("menu").style.display = "none";
  document.getElementById("game").style.display = "block";
  document.getElementById("instructions").style.display = "none";
  document.getElementById("gameOver").style.display = "none";

  // Remover a mensagem adicional "Tente novamente!" se existir
  const retryMessage = document.getElementById("retryMessage");
  if (retryMessage) {
    retryMessage.remove();
  }

  obstacles = [];
  monkeyY = canvas.height - MONKEY_SIZE;
  monkeyDY = 0;
  score = 0;
  gameSpeed = 4;
  gameOver = false;
  jumping = false;

  update();
}

// Função para voltar ao menu inicial
function backToMenu() {
  document.getElementById("gameOver").style.display = "none";
  document.getElementById("game").style.display = "none";
  document.getElementById("menu").style.display = "block";

  // Remover a mensagem adicional "Tente novamente!" se existir
  const retryMessage = document.getElementById("retryMessage");
  if (retryMessage) {
    retryMessage.remove();
  }
}

// Event listeners para os botões
document.getElementById("startButton").addEventListener("click", startGame);
document.getElementById("instructionsButton").addEventListener("click", () => {
  document.getElementById("menu").style.display = "none";
  document.getElementById("instructions").style.display = "block";
});
document.getElementById("backToMenu").addEventListener("click", () => {
  document.getElementById("menu").style.display = "block";
  document.getElementById("instructions").style.display = "none";
});
document.getElementById("restartButton").addEventListener("click", () => {
  document.getElementById("gameOver").style.display = "none";
  startGame();
});
document.getElementById("backToMenuGameOver").addEventListener("click", backToMenu);

// Event listener para o pulo do macaco
document.addEventListener("keydown", (event) => {
  if (event.code === "Space" && !gameOver) {
    jump();
  }
});

// Iniciar o jogo quando a página carregar
window.onload = function() {
  document.getElementById("game").style.display = "none"; // Esconde o jogo
  document.getElementById("instructions").style.display = "none"; // Esconde as instruções
  document.getElementById("gameOver").style.display = "none"; // Esconde a tela de game over
  document.getElementById("menu").style.display = "block"; // Mostra o menu inicial
  update(); // Inicia o loop de atualização (inicialmente sem a tela do jogo visível)
};
