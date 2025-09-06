// サッカーテトリスゲーム
class SoccerTetris {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.BOARD_WIDTH = 10;
        this.BOARD_HEIGHT = 20;
        this.BLOCK_SIZE = 32;
        
        this.board = [];
        this.currentPiece = null;
        this.nextPiece = null;
        this.score = 0;
        this.level = 1;
        this.lines = 0;
        this.dropTime = 0;
        this.dropInterval = 1000;
        this.gameRunning = false;
        
        this.initBoard();
        this.generateNextPiece();
        this.spawnPiece();
        this.setupControls();
        this.gameLoop();
    }
    
    initBoard() {
        for (let y = 0; y < this.BOARD_HEIGHT; y++) {
            this.board[y] = [];
            for (let x = 0; x < this.BOARD_WIDTH; x++) {
                this.board[y][x] = 0;
            }
        }
        this.gameRunning = true;
    }
    
    // テトリスピースの定義（サッカーボール仕様）
    getPieces() {
        return [
            // I字型
            {
                shape: [
                    [1, 1, 1, 1]
                ],
                color: '#FF6B35'
            },
            // O字型
            {
                shape: [
                    [1, 1],
                    [1, 1]
                ],
                color: '#F7931E'
            },
            // T字型
            {
                shape: [
                    [0, 1, 0],
                    [1, 1, 1]
                ],
                color: '#FFD23F'
            },
            // S字型
            {
                shape: [
                    [0, 1, 1],
                    [1, 1, 0]
                ],
                color: '#06FFA5'
            },
            // Z字型
            {
                shape: [
                    [1, 1, 0],
                    [0, 1, 1]
                ],
                color: '#4ECDC4'
            },
            // J字型
            {
                shape: [
                    [1, 0, 0],
                    [1, 1, 1]
                ],
                color: '#45B7D1'
            },
            // L字型
            {
                shape: [
                    [0, 0, 1],
                    [1, 1, 1]
                ],
                color: '#96CEB4'
            }
        ];
    }
    
    generateNextPiece() {
        const pieces = this.getPieces();
        const randomIndex = Math.floor(Math.random() * pieces.length);
        this.nextPiece = {
            ...pieces[randomIndex],
            x: 0,
            y: 0
        };
    }
    
    spawnPiece() {
        if (this.nextPiece) {
            this.currentPiece = {
                ...this.nextPiece,
                x: Math.floor(this.BOARD_WIDTH / 2) - Math.floor(this.nextPiece.shape[0].length / 2),
                y: 0
            };
            this.generateNextPiece();
            
            // ゲームオーバーチェック
            if (this.checkCollision(this.currentPiece, 0, 0)) {
                this.gameOver();
            }
        }
    }
    
    checkCollision(piece, dx, dy) {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const newX = piece.x + x + dx;
                    const newY = piece.y + y + dy;
                    
                    if (newX < 0 || newX >= this.BOARD_WIDTH || 
                        newY >= this.BOARD_HEIGHT || 
                        (newY >= 0 && this.board[newY][newX])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    rotatePiece() {
        if (!this.currentPiece) return;
        
        const rotated = this.currentPiece.shape[0].map((_, index) =>
            this.currentPiece.shape.map(row => row[index]).reverse()
        );
        
        const originalShape = this.currentPiece.shape;
        this.currentPiece.shape = rotated;
        
        if (this.checkCollision(this.currentPiece, 0, 0)) {
            this.currentPiece.shape = originalShape;
        }
    }
    
    movePiece(dx, dy) {
        if (!this.currentPiece) return false;
        
        if (!this.checkCollision(this.currentPiece, dx, dy)) {
            this.currentPiece.x += dx;
            this.currentPiece.y += dy;
            return true;
        }
        return false;
    }
    
    dropPiece() {
        if (!this.movePiece(0, 1)) {
            this.placePiece();
            this.clearLines();
            this.spawnPiece();
        }
    }
    
    hardDrop() {
        if (!this.currentPiece) return;
        
        while (this.movePiece(0, 1)) {
            // 落下し続ける
        }
        this.placePiece();
        this.clearLines();
        this.spawnPiece();
    }
    
    placePiece() {
        if (!this.currentPiece) return;
        
        for (let y = 0; y < this.currentPiece.shape.length; y++) {
            for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
                if (this.currentPiece.shape[y][x]) {
                    const boardY = this.currentPiece.y + y;
                    const boardX = this.currentPiece.x + x;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.color;
                    }
                }
            }
        }
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let y = this.BOARD_HEIGHT - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                this.board.splice(y, 1);
                this.board.unshift(new Array(this.BOARD_WIDTH).fill(0));
                linesCleared++;
                y++; // 同じ行を再チェック
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += linesCleared * 100 * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            this.updateUI();
            
            // ゴールアニメーションを表示
            this.showGoalAnimation();
        }
    }
    
    showGoalAnimation() {
        const goalScene = document.getElementById('goalScene');
        const goalBall = document.getElementById('goalBall');
        
        // ゴールシーンを表示
        goalScene.classList.add('active');
        
        // サッカーボールのシュートアニメーション
        setTimeout(() => {
            goalBall.classList.add('shooting');
        }, 500);
        
        // アニメーション終了後にクリーンアップ
        setTimeout(() => {
            goalScene.classList.remove('active');
            goalBall.classList.remove('shooting');
        }, 3000);
    }
    
    // サッカーボールを描画
    drawSoccerBall(x, y, size, color) {
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const radius = size / 2 - 2;
        
        // ベースの円
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // サッカーボールの模様
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        
        // 五角形のパターン
        this.ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
            const px = centerX + Math.cos(angle) * radius * 0.3;
            const py = centerY + Math.sin(angle) * radius * 0.3;
            if (i === 0) {
                this.ctx.moveTo(px, py);
            } else {
                this.ctx.lineTo(px, py);
            }
        }
        this.ctx.closePath();
        this.ctx.stroke();
        
        // 六角形のパターン
        for (let j = 0; j < 3; j++) {
            this.ctx.beginPath();
            const startAngle = (j * Math.PI * 2) / 3;
            for (let i = 0; i < 6; i++) {
                const angle = startAngle + (i * Math.PI * 2) / 6;
                const px = centerX + Math.cos(angle) * radius * 0.6;
                const py = centerY + Math.sin(angle) * radius * 0.6;
                if (i === 0) {
                    this.ctx.moveTo(px, py);
                } else {
                    this.ctx.lineTo(px, py);
                }
            }
            this.ctx.closePath();
            this.ctx.stroke();
        }
        
        // ハイライト
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(centerX - radius * 0.3, centerY - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    draw() {
        // キャンバスをクリア
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // ボードを描画
        for (let y = 0; y < this.BOARD_HEIGHT; y++) {
            for (let x = 0; x < this.BOARD_WIDTH; x++) {
                if (this.board[y][x]) {
                    this.drawSoccerBall(
                        x * this.BLOCK_SIZE,
                        y * this.BLOCK_SIZE,
                        this.BLOCK_SIZE,
                        this.board[y][x]
                    );
                }
            }
        }
        
        // 現在のピースを描画
        if (this.currentPiece) {
            for (let y = 0; y < this.currentPiece.shape.length; y++) {
                for (let x = 0; x < this.currentPiece.shape[y].length; x++) {
                    if (this.currentPiece.shape[y][x]) {
                        this.drawSoccerBall(
                            (this.currentPiece.x + x) * this.BLOCK_SIZE,
                            (this.currentPiece.y + y) * this.BLOCK_SIZE,
                            this.BLOCK_SIZE,
                            this.currentPiece.color
                        );
                    }
                }
            }
        }
        
        // 次のピースを描画
        this.drawNextPiece();
    }
    
    drawNextPiece() {
        this.nextCtx.clearRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const offsetX = (this.nextCanvas.width - this.nextPiece.shape[0].length * 20) / 2;
            const offsetY = (this.nextCanvas.height - this.nextPiece.shape.length * 20) / 2;
            
            for (let y = 0; y < this.nextPiece.shape.length; y++) {
                for (let x = 0; x < this.nextPiece.shape[y].length; x++) {
                    if (this.nextPiece.shape[y][x]) {
                        this.drawSoccerBallNext(
                            offsetX + x * 20,
                            offsetY + y * 20,
                            20,
                            this.nextPiece.color
                        );
                    }
                }
            }
        }
    }
    
    drawSoccerBallNext(x, y, size, color) {
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const radius = size / 2 - 1;
        
        this.nextCtx.fillStyle = color;
        this.nextCtx.beginPath();
        this.nextCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.nextCtx.fill();
        
        this.nextCtx.strokeStyle = '#000';
        this.nextCtx.lineWidth = 1;
        this.nextCtx.beginPath();
        this.nextCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        this.nextCtx.stroke();
        
        // 簡単なサッカーボール模様
        this.nextCtx.beginPath();
        this.nextCtx.moveTo(centerX - radius * 0.5, centerY);
        this.nextCtx.lineTo(centerX + radius * 0.5, centerY);
        this.nextCtx.moveTo(centerX, centerY - radius * 0.5);
        this.nextCtx.lineTo(centerX, centerY + radius * 0.5);
        this.nextCtx.stroke();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch(e.code) {
                case 'ArrowLeft':
                    this.movePiece(-1, 0);
                    break;
                case 'ArrowRight':
                    this.movePiece(1, 0);
                    break;
                case 'ArrowDown':
                    this.dropPiece();
                    break;
                case 'ArrowUp':
                    this.rotatePiece();
                    break;
                case 'Space':
                    e.preventDefault();
                    this.hardDrop();
                    break;
            }
        });
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    gameOver() {
        this.gameRunning = false;
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOver').style.display = 'block';
    }
    
    gameLoop() {
        const currentTime = Date.now();
        
        if (this.gameRunning && currentTime - this.dropTime > this.dropInterval) {
            this.dropPiece();
            this.dropTime = currentTime;
        }
        
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// ゲーム開始
let game;

function startGame() {
    game = new SoccerTetris();
}

function restartGame() {
    document.getElementById('gameOver').style.display = 'none';
    startGame();
}

// ページ読み込み時にゲーム開始
window.addEventListener('load', startGame);
