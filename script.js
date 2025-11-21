// Game variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');
const restartMessage = document.getElementById('restartMessage');
const hackButton = document.getElementById('hackButton');

// Game state
let gameRunning = false;
let score = 0;
let gameSpeed = 5;
let isHacked = false; // Hack state
let particles = []; // For visual effects

// Ball properties
const ball = {
    x: 50,
    y: canvas.height - 50,
    radius: 20,
    velocityY: 0,
    jumping: false,
    grounded: true,
    color: '#FF0000'
};

// Physics constants
const gravity = 0.6;
const jumpForce = -12;

// Obstacles array
let obstacles = [];

// Ground level
const groundLevel = canvas.height - 20;

// Game loop
function gameLoop() {
    update();
    render();
    if (gameRunning) {
        requestAnimationFrame(gameLoop);
    }
}

// Update game state
function update() {
    // Apply gravity to ball
    ball.velocityY += gravity;
    ball.y += ball.velocityY;
    
    // Check if ball is on the ground
    if (ball.y >= groundLevel - ball.radius) {
        ball.y = groundLevel - ball.radius;
        ball.velocityY = 0;
        ball.jumping = false;
        ball.grounded = true;
        
        // Create landing particles
        if (Math.abs(ball.velocityY) > 5) {
            createParticles(ball.x, ball.y, 10, '#FFFFFF');
        }
    } else {
        ball.grounded = false;
    }
    
    // Move obstacles and remove off-screen ones
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed;
        
        // Remove obstacles that are off-screen
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
        }
    }
    
    // Spawn new obstacles (unless hacked)
    if (!isHacked && Math.random() < 0.015) {
        spawnObstacle();
    }
    
    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].x += particles[i].velocityX;
        particles[i].y += particles[i].velocityY;
        particles[i].life--;
        
        if (particles[i].life <= 0) {
            particles.splice(i, 1);
        }
    }
    
    // Increase score
    score++;
    scoreElement.textContent = Math.floor(score / 5);
    
    // Increase game speed over time (faster when hacked)
    if (score % 500 === 0) {
        gameSpeed += isHacked ? 1.0 : 0.5;
    }
    
    // Check collisions (unless hacked)
    if (!isHacked) {
        checkCollisions();
    }
}

// Render everything
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0c1445');
    gradient.addColorStop(1, '#1a0a2e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw stars in background
    drawStars();
    
    // Draw ground line
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, groundLevel, canvas.width, 2);
    
    // Draw particles
    for (let particle of particles) {
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw ball
    drawBall();
    
    // Draw obstacles
    for (let obstacle of obstacles) {
        drawObstacle(obstacle);
    }
    
    // Draw clouds in background
    drawClouds();
    
    // Draw hack indicator
    if (isHacked) {
        ctx.fillStyle = 'rgba(0, 255, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#00FF00';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('HACK MODE ACTIVATED', canvas.width / 2, 30);
        ctx.textAlign = 'left';
    }
}

// Draw ball character with enhanced visuals
function drawBall() {
    // Main ball with gradient
    const ballGradient = ctx.createRadialGradient(
        ball.x - 5, ball.y - 5, 1,
        ball.x, ball.y, ball.radius
    );
    ballGradient.addColorStop(0, '#FF6B6B');
    ballGradient.addColorStop(1, ball.color);
    
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = ballGradient;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // Ball highlight
    ctx.beginPath();
    ctx.arc(ball.x - 5, ball.y - 5, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fill();
    
    // Ball shadow
    if (ball.grounded) {
        ctx.beginPath();
        ctx.ellipse(ball.x, groundLevel + 5, ball.radius - 5, 5, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();
    }
}

// Draw obstacle with enhanced visuals
function drawObstacle(obstacle) {
    // Main obstacle
    const obstacleGradient = ctx.createLinearGradient(
        obstacle.x, obstacle.y, 
        obstacle.x, obstacle.y + obstacle.height
    );
    obstacleGradient.addColorStop(0, '#4CAF50');
    obstacleGradient.addColorStop(1, '#2E7D32');
    
    ctx.fillStyle = obstacleGradient;
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    
    // Obstacle highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, 5);
    
    // Add obstacle details
    if (obstacle.type === 'double') {
        ctx.fillStyle = obstacleGradient;
        ctx.fillRect(obstacle.x - 10, obstacle.y + 10, 8, 20);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(obstacle.x - 10, obstacle.y + 10, 8, 3);
    } else if (obstacle.type === 'triple') {
        ctx.fillStyle = obstacleGradient;
        ctx.fillRect(obstacle.x - 10, obstacle.y + 10, 8, 20);
        ctx.fillRect(obstacle.x + obstacle.width + 2, obstacle.y + 15, 8, 15);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(obstacle.x - 10, obstacle.y + 10, 8, 3);
        ctx.fillRect(obstacle.x + obstacle.width + 2, obstacle.y + 15, 8, 3);
    }
}

// Draw stars in background
function drawStars() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 100; i++) {
        const x = (i * 37) % canvas.width;
        const y = (i * 57) % (canvas.height / 2);
        const size = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Draw clouds in background
function drawClouds() {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    // Static clouds for simplicity
    ctx.beginPath();
    ctx.arc(200, 80, 20, 0, Math.PI * 2);
    ctx.arc(225, 75, 25, 0, Math.PI * 2);
    ctx.arc(250, 80, 20, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(600, 60, 20, 0, Math.PI * 2);
    ctx.arc(625, 55, 25, 0, Math.PI * 2);
    ctx.arc(650, 60, 20, 0, Math.PI * 2);
    ctx.fill();
}

// Create particles for visual effects
function createParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            size: Math.random() * 3 + 1,
            velocityX: (Math.random() - 0.5) * 6,
            velocityY: (Math.random() - 0.5) * 6,
            color: color,
            life: Math.random() * 20 + 10
        });
    }
}

// Spawn a new obstacle
function spawnObstacle() {
    const types = ['single', 'double', 'triple'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let height, width;
    switch (type) {
        case 'single':
            height = 40 + Math.random() * 20;
            width = 15 + Math.random() * 10;
            break;
        case 'double':
            height = 50 + Math.random() * 20;
            width = 20 + Math.random() * 10;
            break;
        case 'triple':
            height = 45 + Math.random() * 15;
            width = 25 + Math.random() * 10;
            break;
    }
    
    const obstacle = {
        x: canvas.width,
        y: groundLevel - height,
        width: width,
        height: height,
        type: type
    };
    
    // Make sure obstacles aren't too close together
    if (obstacles.length === 0 || obstacles[obstacles.length - 1].x < canvas.width - 150) {
        obstacles.push(obstacle);
        // Create spawn particles
        createParticles(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height, 5, '#4CAF50');
    }
}

// Check for collisions
function checkCollisions() {
    for (let obstacle of obstacles) {
        // Circle-rectangle collision detection
        let closestX = Math.max(obstacle.x, Math.min(ball.x, obstacle.x + obstacle.width));
        let closestY = Math.max(obstacle.y, Math.min(ball.y, obstacle.y + obstacle.height));
        
        let distanceX = ball.x - closestX;
        let distanceY = ball.y - closestY;
        
        let distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
        
        if (distance < ball.radius) {
            // Create collision particles
            createParticles(ball.x, ball.y, 20, '#FF0000');
            gameOver();
        }
    }
}

// Handle jump
function jump() {
    if (ball.grounded) {
        ball.velocityY = jumpForce;
        ball.jumping = true;
        ball.grounded = false;
        // Create jump particles
        createParticles(ball.x, ball.y + ball.radius, 8, '#FFFFFF');
    }
}

// Toggle hack mode
function toggleHack() {
    isHacked = !isHacked;
    hackButton.classList.toggle('active', isHacked);
    
    // When hack is activated, remove all obstacles
    if (isHacked) {
        obstacles = [];
        gameSpeed = 15; // Fast speed when hacked
        ball.color = '#00FF00'; // Change ball color
        // Create hack activation particles
        createParticles(canvas.width/2, canvas.height/2, 50, '#00FF00');
    } else {
        gameSpeed = 5; // Reset speed when hack is deactivated
        ball.color = '#FF0000'; // Reset ball color
    }
}

// Game over function
function gameOver() {
    gameRunning = false;
    gameOverElement.classList.remove('hidden');
    // Create game over particles
    createParticles(ball.x, ball.y, 30, '#FF0000');
}

// Start game
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        score = 0;
        gameSpeed = isHacked ? 15 : 5;
        ball.y = groundLevel - ball.radius;
        ball.velocityY = 0;
        ball.jumping = false;
        ball.grounded = true;
        ball.color = isHacked ? '#00FF00' : '#FF0000';
        obstacles = [];
        particles = [];
        gameOverElement.classList.add('hidden');
        gameLoop();
    }
}

// Event listeners for keyboard
document.addEventListener('keydown', (event) => {
    if ((event.code === 'Space' || event.code === 'ArrowUp') && !gameRunning) {
        startGame();
    } else if ((event.code === 'Space' || event.code === 'ArrowUp') && gameRunning) {
        jump();
    }
    
    // Prevent spacebar from scrolling page
    if (event.code === 'Space') {
        event.preventDefault();
    }
});

// Touch controls for mobile
let touchStartY = 0;

canvas.addEventListener('touchstart', (event) => {
    touchStartY = event.touches[0].clientY;
    
    // For starting the game on mobile
    if (!gameRunning) {
        startGame();
    }
    
    // Prevent default touch behavior
    event.preventDefault();
}, { passive: false });

canvas.addEventListener('touchend', (event) => {
    // Jump on touch end
    if (gameRunning) {
        jump();
    }
    
    event.preventDefault();
}, { passive: false });

// Also allow mouse to jump/start
canvas.addEventListener('click', () => {
    if (!gameRunning) {
        startGame();
    } else {
        jump();
    }
});

// Hack button event listener
hackButton.addEventListener('click', toggleHack);
hackButton.addEventListener('touchstart', (event) => {
    toggleHack();
    event.preventDefault();
}, { passive: false });

// Initial start message
restartMessage.textContent = "Press SPACE or UP ARROW to restart";