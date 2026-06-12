// Get canvas and context
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game variables
const paddleWidth = 10;
const paddleHeight = 80;
const ballSize = 8;
const gameSpeed = 5;

let gameActive = false;
let playerScore = 0;
let computerScore = 0;

// Player paddle (left side)
const player = {
    x: 15,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    maxSpeed: 7,
    draw() {
        ctx.fillStyle = '#00FF00';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    },
    update() {
        // Boundary collision
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > canvas.height) this.y = canvas.height - this.height;
        this.y += this.dy;
    }
};

// Computer paddle (right side)
const computer = {
    x: canvas.width - 15 - paddleWidth,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    speed: 5,
    draw() {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    },
    update() {
        // AI logic - follow the ball
        const computerCenterY = this.y + this.height / 2;
        if (computerCenterY < ball.y - 35) {
            this.dy = this.speed;
        } else if (computerCenterY > ball.y + 35) {
            this.dy = -this.speed;
        } else {
            this.dy = 0;
        }
        // Boundary collision
        if (this.y < 0) this.y = 0;
        if (this.y + this.height > canvas.height) this.y = canvas.height - this.height;
        this.y += this.dy;
    }
};

// Ball object
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    dx: gameSpeed,
    dy: gameSpeed,
    size: ballSize,
    draw() {
        ctx.fillStyle = '#FFFF00';
        ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    },
    update() {
        this.x += this.dx;
        this.y += this.dy;

        // Wall collision (top and bottom)
        if (this.y - this.size / 2 <= 0 || this.y + this.size / 2 >= canvas.height) {
            this.dy *= -1;
            this.y = this.y - this.size / 2 <= 0 ? this.size / 2 : canvas.height - this.size / 2;
        }

        // Paddle collision - Player paddle
        if (
            this.x - this.size / 2 <= player.x + player.width &&
            this.y >= player.y &&
            this.y <= player.y + player.height
        ) {
            this.dx *= -1;
            this.x = player.x + player.width + this.size / 2;
            // Add spin based on where ball hits paddle
            const hitPos = (this.y - player.y) / player.height - 0.5;
            this.dy += hitPos * 3;
        }

        // Paddle collision - Computer paddle
        if (
            this.x + this.size / 2 >= computer.x &&
            this.y >= computer.y &&
            this.y <= computer.y + computer.height
        ) {
            this.dx *= -1;
            this.x = computer.x - this.size / 2;
            // Add spin based on where ball hits paddle
            const hitPos = (this.y - computer.y) / computer.height - 0.5;
            this.dy += hitPos * 3;
        }

        // Scoring - Left side (computer scores)
        if (this.x - this.size / 2 < 0) {
            computerScore++;
            updateScore();
            resetBall();
        }

        // Scoring - Right side (player scores)
        if (this.x + this.size / 2 > canvas.width) {
            playerScore++;
            updateScore();
            resetBall();
        }
    }
};

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = gameSpeed * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = gameSpeed * (Math.random() * 2 - 1);
}

// Update score display
function updateScore() {
    document.getElementById('playerScore').textContent = playerScore;
    document.getElementById('computerScore').textContent = computerScore;
}

// Draw center line
function drawCenterLine() {
    ctx.strokeStyle = '#FFF';
    ctx.setLineDash([5, 15]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameActive) {
        // Update game objects
        player.update();
        computer.update();
        ball.update();
    }

    // Draw game objects
    drawCenterLine();
    player.draw();
    computer.draw();
    ball.draw();

    // Draw border
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);

    requestAnimationFrame(gameLoop);
}

// Keyboard events
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'ArrowUp') e.preventDefault();
    if (e.key === 'ArrowDown') e.preventDefault();
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Update player paddle with keyboard input
function updatePlayerInput() {
    if (keys['ArrowUp'] || keys['w']) {
        player.dy = -player.maxSpeed;
    } else if (keys['ArrowDown'] || keys['s']) {
        player.dy = player.maxSpeed;
    } else {
        player.dy = 0;
    }
}

// Mouse tracking for player paddle
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    const paddleCenter = player.y + player.height / 2;
    
    // Smooth follow
    const diff = mouseY - paddleCenter;
    if (Math.abs(diff) > 5) {
        player.dy = diff > 0 ? player.maxSpeed : -player.maxSpeed;
    } else {
        player.dy = 0;
    }
});

// Game control buttons
document.getElementById('startBtn').addEventListener('click', () => {
    gameActive = !gameActive;
    const btn = document.getElementById('startBtn');
    btn.textContent = gameActive ? 'Pause' : 'Resume';
});

document.getElementById('resetBtn').addEventListener('click', () => {
    gameActive = false;
    playerScore = 0;
    computerScore = 0;
    updateScore();
    resetBall();
    player.y = canvas.height / 2 - paddleHeight / 2;
    computer.y = canvas.height / 2 - paddleHeight / 2;
    document.getElementById('startBtn').textContent = 'Start Game';
});

// Start game loop
gameLoop();

// Update player input continuously
setInterval(updatePlayerInput, 1000 / 60);