// Canvas Setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
const canvasSize = 500;
canvas.width = canvasSize;
canvas.height = canvasSize;

// Game Variables
const gridSize = 20;
const tileCount = canvasSize / gridSize;
let snake = [{ x: 10, y: 10 }];
let food = { x: 15, y: 15 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let gameRunning = false;
let gameSpeed = 150; // Faster initial speed
let lastRenderTime = 0;
let speedIncreaseInterval = null;

// Colors for glowing effect
const snakeColors = ['#00ff88', '#00ffff', '#00ff88'];
const foodColor = '#ff00ff';

// Initialize high score display
document.getElementById('highScore').textContent = highScore;

// Game Loop
function gameLoop(currentTime) {
    if (!gameRunning) return;

    window.requestAnimationFrame(gameLoop);

    const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
    if (secondsSinceLastRender < 1 / (gameSpeed / 100)) return;

    lastRenderTime = currentTime;

    update();
    draw();
}

// Update Game State
function update() {
    // Move snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }

    // Check self collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    // Add new head
    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score++;
        document.getElementById('score').textContent = score;
        generateFood();
        // Don't remove tail - snake grows by keeping the tail
    } else {
        // Remove tail if no food eaten - keeps snake same length
        snake.pop();
    }
}

// Draw Everything
function draw() {
    // Clear canvas completely (no trail effect)
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw food with glow
    drawFood();

    // Draw snake with glow
    drawSnake();
}

// Draw snake with glowing effect
function drawSnake() {
    snake.forEach((segment, index) => {
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;

        // Enhanced glow effect - more intense
        const glowIntensity = index === 0 ? 40 : 30;
        ctx.shadowBlur = glowIntensity;
        ctx.shadowColor = snakeColors[index % snakeColors.length];

        // Snake segment with gradient
        const gradient = ctx.createRadialGradient(
            x + gridSize / 2, 
            y + gridSize / 2, 
            0,
            x + gridSize / 2, 
            y + gridSize / 2, 
            gridSize
        );
        
        if (index === 0) {
            // Head - brighter with white core
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.3, '#00ffff');
            gradient.addColorStop(0.6, '#00ff88');
            gradient.addColorStop(1, 'rgba(0, 255, 136, 0.3)');
        } else {
            // Body - glowing colors
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.2, snakeColors[index % snakeColors.length]);
            gradient.addColorStop(0.6, snakeColors[(index + 1) % snakeColors.length]);
            gradient.addColorStop(1, 'rgba(0, 255, 136, 0.2)');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, y + 1, gridSize - 2, gridSize - 2);

        // Glowing border for head
        if (index === 0) {
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#ffffff';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, gridSize - 2, gridSize - 2);
        }
    });

    ctx.shadowBlur = 0;
}

// Draw food with glowing effect
function drawFood() {
    const x = food.x * gridSize;
    const y = food.y * gridSize;

    // Animated glow
    const pulse = Math.sin(Date.now() / 200) * 10 + 20;
    ctx.shadowBlur = pulse;
    ctx.shadowColor = foodColor;

    // Food gradient
    const gradient = ctx.createRadialGradient(
        x + gridSize / 2, 
        y + gridSize / 2, 
        0,
        x + gridSize / 2, 
        y + gridSize / 2, 
        gridSize
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, foodColor);
    gradient.addColorStop(0.6, '#ff00ff');
    gradient.addColorStop(1, 'rgba(255, 0, 255, 0.1)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x + gridSize / 2, y + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
}

// Generate new food position
function generateFood() {
    let newFood;
    let validPosition = false;

    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        // Check if food is not on snake
        validPosition = !snake.some(segment => 
            segment.x === newFood.x && segment.y === newFood.y
        );
    }

    food = newFood;
}

// Game Over
function gameOver() {
    gameRunning = false;
    
    // Stop speed increase interval
    if (speedIncreaseInterval) {
        clearInterval(speedIncreaseInterval);
        speedIncreaseInterval = null;
    }

    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
        document.getElementById('highScore').textContent = highScore;
    }

    // Show game over screen
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').classList.remove('hidden');
}

// Reset Game
function resetGame() {
    snake = [{ x: 10, y: 10 }]; // Only head initially
    dx = 0;
    dy = 0;
    score = 0;
    gameSpeed = 150; // Reset to faster speed
    
    // Clear speed increase interval if exists
    if (speedIncreaseInterval) {
        clearInterval(speedIncreaseInterval);
        speedIncreaseInterval = null;
    }
    
    document.getElementById('score').textContent = score;
    generateFood();
    document.getElementById('gameOver').classList.add('hidden');
}

// Start Game
function startGame() {
    if (!gameRunning && (dx !== 0 || dy !== 0)) {
        gameRunning = true;
        
        // Start speed increase interval - 1% every 10 seconds
        speedIncreaseInterval = setInterval(() => {
            if (gameRunning) {
                gameSpeed = gameSpeed * 1.01;
            }
        }, 10000); // 10 seconds
        
        window.requestAnimationFrame(gameLoop);
    }
}

// Change Direction
function changeDirection(newDx, newDy) {
    // Prevent reversing direction
    if ((newDx !== 0 && newDx !== -dx) || (newDy !== 0 && newDy !== -dy)) {
        dx = newDx;
        dy = newDy;
        startGame();
    }
}

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    switch(e.key) {
        case 'ArrowUp':
            if (dy === 0) changeDirection(0, -1);
            e.preventDefault();
            break;
        case 'ArrowDown':
            if (dy === 0) changeDirection(0, 1);
            e.preventDefault();
            break;
        case 'ArrowLeft':
            if (dx === 0) changeDirection(-1, 0);
            e.preventDefault();
            break;
        case 'ArrowRight':
            if (dx === 0) changeDirection(1, 0);
            e.preventDefault();
            break;
    }
});

// Button Controls
document.getElementById('upBtn').addEventListener('click', () => {
    if (dy === 0) changeDirection(0, -1);
});

document.getElementById('downBtn').addEventListener('click', () => {
    if (dy === 0) changeDirection(0, 1);
});

document.getElementById('leftBtn').addEventListener('click', () => {
    if (dx === 0) changeDirection(-1, 0);
});

document.getElementById('rightBtn').addEventListener('click', () => {
    if (dx === 0) changeDirection(1, 0);
});

// Restart Button
document.getElementById('restartBtn').addEventListener('click', () => {
    resetGame();
});

// Touch support for mobile
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
    if (!touchStartX || !touchStartY) return;

    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;

    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;

    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal swipe
        if (diffX > 0 && dx === 0) {
            changeDirection(-1, 0); // Left
        } else if (diffX < 0 && dx === 0) {
            changeDirection(1, 0); // Right
        }
    } else {
        // Vertical swipe
        if (diffY > 0 && dy === 0) {
            changeDirection(0, -1); // Up
        } else if (diffY < 0 && dy === 0) {
            changeDirection(0, 1); // Down
        }
    }

    touchStartX = 0;
    touchStartY = 0;
    e.preventDefault();
});

// Initial draw
draw();
