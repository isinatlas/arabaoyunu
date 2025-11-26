// Oyun Değişkenleri
const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const enemiesContainer = document.getElementById('enemies');
const scoreDisplay = document.getElementById('score');
const livesDisplay = document.getElementById('lives');
const gameStatus = document.getElementById('gameStatus');

let currentLane = 1; // 0 = sol, 1 = orta, 2 = sağ
const lanes = [80, 180, 280]; // 3 şerit
const gameWidth = 400;
const gameHeight = 500;
const playerWidth = 40;
const playerHeight = 60;
const enemyWidth = 40;
const enemyHeight = 60;

let score = 0;
let lastScore = 0;
let lives = 3;
let gameRunning = true;
let gameSpeed = 3;
let spawnRate = 2500;
let maxEnemies = 5;
let enemies = [];

// Oyuncu Hareketi
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    if (e.key === 'ArrowLeft') {
        if (currentLane > 0) {
            currentLane--;
            updatePlayerPosition();
        }
    } else if (e.key === 'ArrowRight') {
        if (currentLane < 2) {
            currentLane++;
            updatePlayerPosition();
        }
    }
});

// Dokunmatik kontrol için (mobil cihazlar)
let touchStartX = 0;
gameArea.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
});

gameArea.addEventListener('touchmove', (e) => {
    if (!gameRunning) return;
    e.preventDefault();
    
    const touchCurrentX = e.touches[0].clientX;
    const diff = touchCurrentX - touchStartX;

    if (diff < -30 && currentLane > 0) {
        currentLane--;
        touchStartX = touchCurrentX;
        updatePlayerPosition();
    } else if (diff > 30 && currentLane < 2) {
        currentLane++;
        touchStartX = touchCurrentX;
        updatePlayerPosition();
    }
});

// Oyuncu Pozisyon Güncelle
function updatePlayerPosition() {
    player.style.left = lanes[currentLane] + 'px';
}

// Düşman Oluştur
function createEnemy() {
    const enemy = document.createElement('div');
    enemy.className = 'enemy';
    
    // Rastgele şerit (3 şerit var)
    const lanes = [80, 180, 280];
    const randomLane = lanes[Math.floor(Math.random() * lanes.length)];
    
    enemy.style.left = randomLane + 'px';
    enemy.style.top = '-60px';
    
    enemiesContainer.appendChild(enemy);
    
    enemies.push({
        element: enemy,
        x: randomLane,
        y: -60
    });
}

// Oyun Döngüsü
function gameLoop() {
    if (!gameRunning) return;

    // Düşmanları Güncelle
    enemies.forEach((enemy, index) => {
        enemy.y += gameSpeed;
        enemy.element.style.top = enemy.y + 'px';

        // Oyuncuyla Çarpışma Kontrolü
        if (checkCollision(lanes[currentLane], 440, enemy.x, enemy.y)) {
            lives--;
            livesDisplay.textContent = lives;
            
            // Çarpışma Animasyonu - her seferinde çalışsın diye animasyonu resetle
            player.classList.remove('hit');
            void player.offsetWidth; // DOM reflow zorlayarak animasyonu resetle
            player.classList.add('hit');
            
            enemy.element.remove();
            enemies.splice(index, 1);

            if (lives <= 0) {
                endGame();
                return;
            }
        }

        // Düşman Ekrandan Çıktı Mı
        if (enemy.y > gameHeight) {
            score += 10;
            scoreDisplay.textContent = score;
            enemy.element.remove();
            enemies.splice(index, 1);

            // Zorluk Seviyesini Artır (Her 50 puanda)
            if (score - lastScore >= 50) {
                lastScore = score;
                gameSpeed += 1.5;
                spawnRate = Math.max(1500, spawnRate - 150);
                maxEnemies = Math.min(7, maxEnemies + 1); // Maksimum 7 düşman
                clearInterval(spawnInterval);
                startSpawning();
            }
        }
    });

    requestAnimationFrame(gameLoop);
}

// Çarpışma Kontrolü (Daha doğru hesaplama)
function checkCollision(playerX, playerY, enemyX, enemyY) {
    // Oyuncu arabası
    const playerLeft = playerX;
    const playerRight = playerX + playerWidth;
    const playerTop = playerY;
    const playerBottom = playerY + playerHeight;

    // Düşman arabası
    const enemyLeft = enemyX;
    const enemyRight = enemyX + enemyWidth;
    const enemyTop = enemyY;
    const enemyBottom = enemyY + enemyHeight;

    // AABB (Axis-Aligned Bounding Box) çarpışma testi
    return !(playerRight < enemyLeft || 
             playerLeft > enemyRight || 
             playerBottom < enemyTop || 
             playerTop > enemyBottom);
}

// Oyun Bitti
function endGame() {
    gameRunning = false;
    
    // Patlama Animasyonu
    player.classList.remove('hit');
    player.classList.add('explosion');
    
    setTimeout(() => {
        gameArea.innerHTML += `
            <div class="game-over">
                <h2>OYUN BİTTİ! 💥</h2>
                <p>Son Puanınız: <strong>${score}</strong></p>
                <button onclick="location.reload()">Tekrar Oyna</button>
            </div>
        `;
    }, 600);
}

// Düşman Spawn Döngüsü
let spawnInterval;
function startSpawning() {
    spawnInterval = setInterval(() => {
        if (gameRunning && enemies.length < maxEnemies) {
            createEnemy();
        }
    }, spawnRate);
}

// Oyunu Başlat
function startGame() {
    gameStatus.textContent = '▶️ Oyun başladı! Onu ezmekten kaçın!';
    startSpawning();
    gameLoop();
}

// Sayfa Yüklendiğinde
window.addEventListener('load', () => {
    setTimeout(startGame, 500);
});

// Sayfa Kapatıldığında
window.addEventListener('beforeunload', () => {
    clearInterval(spawnInterval);
});
