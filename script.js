document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('game-board');
    const scoreElement = document.getElementById('score');
    const gameOverElement = document.getElementById('game-over');
    const restartButton = document.getElementById('restart-button');
    const nextPieceBoard = document.getElementById('next-piece-board');
    const pauseOverlay = document.getElementById('pause-overlay');

    const COLS = 10;
    const ROWS = 20;
    const NEXT_COLS = 4;
    const NEXT_ROWS = 4;

    const LINE_POINTS = [0, 100, 300, 500, 800]; // Points for 0, 1, 2, 3, 4 lines

    let board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let score = 0;
    let gameOver = false;
    let isPaused = false;

    let playerPiece = { name: '', shape: [], color: '', row: 0, col: 0, rotation: 0 };
    let nextPiece = { name: '', shape: [], color: '' };

    const TETROMINOES = {
        'T': { color: 'T', shapes: [[[1, 1, 1], [0, 1, 0]], [[0, 1, 0], [1, 1, 0], [0, 1, 0]], [[0, 1, 0], [1, 1, 1]], [[0, 1, 0], [0, 1, 1], [0, 1, 0]]] },
        'L': { color: 'L', shapes: [[[0, 0, 1], [1, 1, 1]], [[0, 1, 0], [0, 1, 0], [0, 1, 1]], [[1, 1, 1], [1, 0, 0]], [[1, 1, 0], [0, 1, 0], [0, 1, 0]]] },
        'J': { color: 'J', shapes: [[[1, 0, 0], [1, 1, 1]], [[0, 1, 1], [0, 1, 0], [0, 1, 0]], [[1, 1, 1], [0, 0, 1]], [[0, 1, 0], [0, 1, 0], [1, 1, 0]]] },
        'S': { color: 'S', shapes: [[[0, 1, 1], [1, 1, 0]], [[0, 1, 0], [0, 1, 1], [0, 0, 1]], [[0, 1, 1], [1, 1, 0]], [[0, 1, 0], [0, 1, 1], [0, 0, 1]]] },
        'Z': { color: 'Z', shapes: [[[1, 1, 0], [0, 1, 1]], [[0, 0, 1], [0, 1, 1], [0, 1, 0]], [[1, 1, 0], [0, 1, 1]], [[0, 0, 1], [0, 1, 1], [0, 1, 0]]] },
        'I': { color: 'I', shapes: [[[1, 1, 1, 1]], [[1], [1], [1], [1]], [[1, 1, 1, 1]], [[1], [1], [1], [1]]] },
        'O': { color: 'O', shapes: [[[1, 1], [1, 1]], [[1, 1], [1, 1]], [[1, 1], [1, 1]], [[1, 1], [1, 1]]] }
    };
    const TETROMINO_KEYS = Object.keys(TETROMINOES);

    const keysPressed = {};

    function generateRandomPiece() {
        const name = TETROMINO_KEYS[Math.floor(Math.random() * TETROMINO_KEYS.length)];
        const tetromino = TETROMINOES[name];
        return { name, shape: tetromino.shapes[0], color: tetromino.color };
    }

    function createNewTetromino() {
        playerPiece = { ...nextPiece, row: 0, col: Math.floor((COLS - nextPiece.shape[0].length) / 2), rotation: 0 };
        nextPiece = generateRandomPiece();
        drawNextPiece();

        if (checkCollision(playerPiece.shape, playerPiece.row, playerPiece.col)) {
            gameOver = true;
        }
    }

    function draw() {
        gameBoard.innerHTML = '';
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                if (board[row][col]) {
                    cell.classList.add(board[row][col], 'tetromino');
                }
                gameBoard.appendChild(cell);
            }
        }
        if (playerPiece.shape) {
            for (let row = 0; row < playerPiece.shape.length; row++) {
                for (let col = 0; col < playerPiece.shape[row].length; col++) {
                    if (playerPiece.shape[row][col]) {
                        const boardRow = playerPiece.row + row;
                        const boardCol = playerPiece.col + col;
                        const cellIndex = boardRow * COLS + boardCol;
                        if (gameBoard.children[cellIndex]) {
                            gameBoard.children[cellIndex].classList.add(playerPiece.color, 'tetromino');
                        }
                    }
                }
            }
        }
    }

    function drawNextPiece() {
        nextPieceBoard.innerHTML = '';
        const shape = nextPiece.shape;
        const color = nextPiece.color;
        const offsetX = Math.floor((NEXT_COLS - shape[0].length) / 2);
        const offsetY = Math.floor((NEXT_ROWS - shape.length) / 2);

        for (let r = 0; r < NEXT_ROWS; r++) {
            for (let c = 0; c < NEXT_COLS; c++) {
                const cell = document.createElement('div');
                cell.classList.add('next-cell');
                nextPieceBoard.appendChild(cell);
            }
        }

        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const cellIndex = (r + offsetY) * NEXT_COLS + (c + offsetX);
                    if (nextPieceBoard.children[cellIndex]) {
                        nextPieceBoard.children[cellIndex].classList.add(color, 'tetromino');
                    }
                }
            }
        }
    }

    function checkCollision(shape, row, col) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    const newRow = row + r;
                    const newCol = col + c;
                    if (newRow >= ROWS || newCol < 0 || newCol >= COLS || (newRow >= 0 && board[newRow][newCol])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    function lockTetromino() {
        for (let r = 0; r < playerPiece.shape.length; r++) {
            for (let c = 0; c < playerPiece.shape[r].length; c++) {
                if (playerPiece.shape[r][c]) {
                    board[playerPiece.row + r][playerPiece.col + c] = playerPiece.color;
                }
            }
        }
    }

    function clearLines() {
        let linesCleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r].every(cell => cell !== 0)) {
                linesCleared++;
                board.splice(r, 1);
                board.unshift(Array(COLS).fill(0));
                r++;
            }
        }
        if (linesCleared > 0) {
            score += LINE_POINTS[linesCleared] || 0;
            scoreElement.innerText = score;

            // Effects
            if (navigator.vibrate) {
                navigator.vibrate(200);
            }
            gameBoard.classList.add('shake');
            setTimeout(() => gameBoard.classList.remove('shake'), 200);
        }
    }

    function moveDown() {
        if (gameOver || isPaused) return;
        if (!checkCollision(playerPiece.shape, playerPiece.row + 1, playerPiece.col)) {
            playerPiece.row++;
        } else {
            lockTetromino();
            clearLines();
            createNewTetromino();
        }
        draw();
    }

    function hardDrop() {
        if (gameOver || isPaused) return;
        while (!checkCollision(playerPiece.shape, playerPiece.row + 1, playerPiece.col)) {
            playerPiece.row++;
        }
        moveDown();
    }

    function moveHorizontal(direction) {
        if (gameOver || isPaused) return;
        if (!checkCollision(playerPiece.shape, playerPiece.row, playerPiece.col + direction)) {
            playerPiece.col += direction;
        }
        draw();
    }

    function moveDiagonal(direction) {
        if (gameOver || isPaused) return;
        if (!checkCollision(playerPiece.shape, playerPiece.row + 1, playerPiece.col + direction)) {
            playerPiece.row++;
            playerPiece.col += direction;
        }
        draw();
    }

    function rotate() {
        if (gameOver || isPaused) return;
        const nextRotation = (playerPiece.rotation + 1) % TETROMINOES[playerPiece.name].shapes.length;
        const nextShape = TETROMINOES[playerPiece.name].shapes[nextRotation];
        let kick = 0;
        if (checkCollision(nextShape, playerPiece.row, playerPiece.col)) {
            kick = 1;
            if (checkCollision(nextShape, playerPiece.row, playerPiece.col + kick)) {
                kick = -1;
                if (checkCollision(nextShape, playerPiece.row, playerPiece.col + kick)) {
                    kick = 0;
                }
            }
        }
        if (kick !== 0 || !checkCollision(nextShape, playerPiece.row, playerPiece.col)) {
            playerPiece.rotation = nextRotation;
            playerPiece.shape = nextShape;
            playerPiece.col += kick;
        }
        draw();
    }

    function togglePause() {
        isPaused = !isPaused;
        pauseOverlay.classList.toggle('hidden', !isPaused);
        if (!isPaused) {
            gameLoop(); // Resume game loop
        }
    }

    document.addEventListener('keydown', (e) => {
        keysPressed[e.key] = true;
        if (gameOver) return;
        if (e.key === 'p' || e.key === 'P') {
            togglePause();
            return;
        }
        if (isPaused) return;
        switch (e.key) {
            case 'ArrowUp': rotate(); break;
            case ' ': hardDrop(); break; // Spacebar
        }
    });

    document.addEventListener('keyup', (e) => {
        keysPressed[e.key] = false;
    });

    function handlePlayerMovement() {
        if (gameOver || isPaused) return;

        if (keysPressed['ArrowDown'] && keysPressed['ArrowRight']) {
            moveDiagonal(1);
        } else if (keysPressed['ArrowDown'] && keysPressed['ArrowLeft']) {
            moveDiagonal(-1);
        } else if (keysPressed['ArrowDown']) {
            moveDown();
        } else if (keysPressed['ArrowRight']) {
            moveHorizontal(1);
        } else if (keysPressed['ArrowLeft']) {
            moveHorizontal(-1);
        }
    }

    function showGameOver() {
        gameOverElement.classList.remove('hidden');
    }

    function startGame() {
        board.forEach(row => row.fill(0));
        score = 0;
        scoreElement.innerText = score;
        gameOver = false;
        isPaused = false;
        gameOverElement.classList.add('hidden');
        pauseOverlay.classList.add('hidden');
        nextPiece = generateRandomPiece();
        createNewTetromino();
        gameLoop();
    }

    restartButton.addEventListener('click', startGame);

    let lastTime = 0;
    let dropCounter = 0;
    const dropInterval = 1000;
    let moveCounter = 0;
    const moveInterval = 100; // milliseconds

    function gameLoop(time = 0) {
        if (isPaused) {
            return; // Stop the loop if paused
        }
        if (gameOver) {
            showGameOver();
            return;
        }
        const deltaTime = time - lastTime;
        lastTime = time;
        dropCounter += deltaTime;
        moveCounter += deltaTime;

        if (moveCounter > moveInterval) {
            handlePlayerMovement();
            moveCounter = 0;
        }

        if (dropCounter > dropInterval) {
            if (!keysPressed['ArrowDown']) { // only auto drop if not holding down
                moveDown();
            }
            dropCounter = 0;
        }
        draw();
        requestAnimationFrame(gameLoop);
    }

    startGame();
});