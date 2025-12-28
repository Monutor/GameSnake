// Получение элементов DOM
const canvas = document.getElementById('gameCanvas');
if (!canvas) {
    console.error('Canvas элемент не найден!');
}

const ctx = canvas ? canvas.getContext('2d') : null;
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

// Проверка наличия всех необходимых элементов
if (!canvas || !ctx || !scoreElement || !highScoreElement || !gameOverElement || !finalScoreElement || !restartBtn) {
    console.error('Не все необходимые элементы найдены в DOM!');
}

// Настройки игры
const gridSize = 20;
const tileCount = canvas ? canvas.width / gridSize : 20;

// Состояние игры
let snake = [
    { x: 10, y: 10 }
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameRunning = false;
let gameLoop;

// Инициализация
if (highScoreElement) {
    highScoreElement.textContent = highScore;
}

// Генерация случайной еды
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Проверка, чтобы еда не появилась на змейке
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Отрисовка игры
function drawGame() {
    if (!gameRunning) return;
    
    clearCanvas();
    moveSnake();
    checkCollision();
    drawSnake();
    drawFood();
}

// Очистка canvas
function clearCanvas() {
    if (!ctx || !canvas) return;
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Отрисовка змейки
function drawSnake() {
    if (!ctx) return;
    // Тело змейки - яркий зеленый цвет
    ctx.fillStyle = '#2ecc71';
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        // Увеличиваем размер сегментов для лучшей видимости
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
        
        // Добавляем обводку для каждого сегмента
        ctx.strokeStyle = '#27ae60';
        ctx.lineWidth = 1;
        ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
    }
    
    // Голова змейки - более яркий цвет с обводкой
    if (snake.length > 0) {
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(snake[0].x * gridSize, snake[0].y * gridSize, gridSize, gridSize);
        
        // Обводка головы для лучшей видимости
        ctx.strokeStyle = '#1e8449';
        ctx.lineWidth = 2;
        ctx.strokeRect(snake[0].x * gridSize, snake[0].y * gridSize, gridSize, gridSize);
    }
}

// Отрисовка еды
function drawFood() {
    if (!ctx) return;
    if (!food.x && food.x !== 0 || !food.y && food.y !== 0) return;
    
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    
    // Обводка еды для лучшей видимости
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 2;
    ctx.strokeRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);
    
    // Добавляем внутренний круг для лучшей видимости
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 3,
        0,
        2 * Math.PI
    );
    ctx.fill();
}

// Движение змейки
function moveSnake() {
    // Если змейка не двигается, не обновляем позицию
    if (dx === 0 && dy === 0) return;
    
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Проверка поедания еды
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        if (scoreElement) {
            scoreElement.textContent = score;
        }
        generateFood();
        
        // Обновление рекорда
        if (score > highScore) {
            highScore = score;
            if (highScoreElement) {
                highScoreElement.textContent = highScore;
            }
            localStorage.setItem('snakeHighScore', highScore);
        }
        // Не удаляем хвост, змейка растет
    } else {
        snake.pop();
    }
    
    snake.unshift(head);
}

// Проверка столкновений
function checkCollision() {
    const head = snake[0];
    
    // Столкновение со стенами
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Столкновение с собой
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
}

// Окончание игры
function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    if (finalScoreElement) {
        finalScoreElement.textContent = score;
    }
    if (gameOverElement) {
        gameOverElement.classList.remove('hidden');
    }
}

// Начало новой игры
function startGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    if (scoreElement) {
        scoreElement.textContent = score;
    }
    if (gameOverElement) {
        gameOverElement.classList.add('hidden');
    }
    generateFood();
    gameRunning = true;
    gameLoop = setInterval(drawGame, 100);
}

// Управление с клавиатуры
document.addEventListener('keydown', (e) => {
    // Предотвращаем прокрутку страницы при использовании стрелок
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    
    switch(e.key) {
        case 'ArrowUp':
            changeDirection(0, -1);
            break;
        case 'ArrowDown':
            changeDirection(0, 1);
            break;
        case 'ArrowLeft':
            changeDirection(-1, 0);
            break;
        case 'ArrowRight':
            changeDirection(1, 0);
            break;
    }
});

// Управление кнопками
const btnUp = document.getElementById('btnUp');
const btnDown = document.getElementById('btnDown');
const btnLeft = document.getElementById('btnLeft');
const btnRight = document.getElementById('btnRight');

// Кнопка перезапуска
if (restartBtn) {
    restartBtn.addEventListener('click', startGame);
}

// Определение типа устройства
function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (window.matchMedia && window.matchMedia('(max-width: 600px)').matches) ||
           ('ontouchstart' in window);
}

// Обновление подсказок в зависимости от устройства
function updateControlHints() {
    const desktopHint = document.getElementById('desktopHint');
    const mobileHint = document.getElementById('mobileHint');
    const mobileControls = document.getElementById('mobileControls');
    
    if (isMobileDevice()) {
        if (desktopHint) desktopHint.classList.add('hidden');
        if (mobileHint) mobileHint.classList.remove('hidden');
        if (mobileControls) mobileControls.style.display = 'flex';
    } else {
        if (desktopHint) desktopHint.classList.remove('hidden');
        if (mobileHint) mobileHint.classList.add('hidden');
        if (mobileControls) mobileControls.style.display = 'none';
    }
}

// Функция изменения направления движения
function changeDirection(newDx, newDy) {
    if (!gameRunning) {
        startGame();
        // Небольшая задержка перед первым движением
        setTimeout(() => {
            dx = newDx;
            dy = newDy;
        }, 50);
        return;
    }
    
    // Предотвращение движения в противоположном направлении
    if ((newDx !== 0 && dx === -newDx) || (newDy !== 0 && dy === -newDy)) {
        return;
    }
    
    dx = newDx;
    dy = newDy;
}

// Сенсорное управление (свайпы)
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    const minSwipeDistance = 30; // Минимальное расстояние для свайпа
    
    // Определяем направление свайпа
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Горизонтальный свайп
        if (Math.abs(deltaX) > minSwipeDistance) {
            if (deltaX > 0) {
                // Свайп вправо
                changeDirection(1, 0);
            } else {
                // Свайп влево
                changeDirection(-1, 0);
            }
        }
    } else {
        // Вертикальный свайп
        if (Math.abs(deltaY) > minSwipeDistance) {
            if (deltaY > 0) {
                // Свайп вниз
                changeDirection(0, 1);
            } else {
                // Свайп вверх
                changeDirection(0, -1);
            }
        }
    }
}

// Обработчики touch событий для canvas и всего контейнера
if (canvas) {
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
    }, { passive: false });
    
    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (e.changedTouches.length > 0) {
            const touch = e.changedTouches[0];
            touchEndX = touch.clientX;
            touchEndY = touch.clientY;
            handleSwipe();
        }
    }, { passive: false });
    
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    // Также добавляем обработчики для всего контейнера игры для удобства
    const gameWrapper = canvas.closest('.game-wrapper');
    if (gameWrapper) {
        gameWrapper.addEventListener('touchstart', (e) => {
            if (e.target === canvas || e.target.closest('#gameCanvas')) {
                e.preventDefault();
                const touch = e.touches[0];
                touchStartX = touch.clientX;
                touchStartY = touch.clientY;
            }
        }, { passive: false });
        
        gameWrapper.addEventListener('touchend', (e) => {
            if (e.target === canvas || e.target.closest('#gameCanvas')) {
                e.preventDefault();
                if (e.changedTouches.length > 0) {
                    const touch = e.changedTouches[0];
                    touchEndX = touch.clientX;
                    touchEndY = touch.clientY;
                    handleSwipe();
                }
            }
        }, { passive: false });
    }
}

// Обновляем обработчики кнопок для использования новой функции
if (btnUp) {
    btnUp.addEventListener('click', () => {
        changeDirection(0, -1);
    });
}

if (btnDown) {
    btnDown.addEventListener('click', () => {
        changeDirection(0, 1);
    });
}

if (btnLeft) {
    btnLeft.addEventListener('click', () => {
        changeDirection(-1, 0);
    });
}

if (btnRight) {
    btnRight.addEventListener('click', () => {
        changeDirection(1, 0);
    });
}

// Обновление подсказок при загрузке и изменении размера окна
updateControlHints();
window.addEventListener('resize', updateControlHints);

// Начальная генерация еды
generateFood();

// Начальная отрисовка
function initialDraw() {
    clearCanvas();
    drawSnake();
    drawFood();
}

initialDraw();

