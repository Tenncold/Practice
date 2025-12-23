
document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.querySelector('.grid-container');
    const tileContainer = document.querySelector('.tile-container');
    const scoreElement = document.getElementById('score');
    const bestScoreElement = document.getElementById('best-score');
    const newGameButton = document.getElementById('new-game-button');

    const GRID_SIZE = 4;
    let score = 0;
    let bestScore = localStorage.getItem('bestScore') || 0;
    let grid = [];
    let beforeGrid = [];
    let lastRandomTiles = [];

    // 初始化游戏
    function setupGame() {
        // 创建背景网格
        gridContainer.innerHTML = '';
        for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            gridContainer.appendChild(cell);
        }
        newGame();
    }

    // 开始新游戏
    function newGame() {
        score = 0;
        grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
        lastRandomTiles = [];
        addRandomTile();
        addRandomTile();
        updateView();
        updateScores();
    }

    // 更新视图
    function updateView() {
        tileContainer.innerHTML = '';
        const gridCells = document.querySelectorAll('.grid-cell');
        const containerRect = tileContainer.getBoundingClientRect();

        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (grid[r][c] !== 0) {
                    const cellIndex = r * GRID_SIZE + c;
                    const cell = gridCells[cellIndex];
                    const cellRect = cell.getBoundingClientRect();

                    const tile = document.createElement('div');
                    const value = grid[r][c];
                    tile.classList.add('tile', `tile-${value}`);

                    if (lastRandomTiles.some(t => t.r === r && t.c === c)) {
                        tile.classList.add('new-tile');
                    } else if (beforeGrid.length > 0 && beforeGrid[r][c] !== 0 && beforeGrid[r][c] !== value) {
                        tile.classList.add('merged-tile');
                    }

                    tile.textContent = value;
                    tile.style.width = `${cellRect.width}px`;
                    tile.style.height = `${cellRect.height}px`;
                    tile.style.top = `${cellRect.top - containerRect.top}px`;
                    tile.style.left = `${cellRect.left - containerRect.left}px`;
                    
                    // 调整字体大小
                    if (value > 1000) {
                        tile.style.fontSize = '35px';
                    } else if (value > 100) {
                        tile.style.fontSize = '45px';
                    } else {
                        tile.style.fontSize = '55px';
                    }

                    tileContainer.appendChild(tile);
                }
            }
        }
    }

    // 更新分数
    function updateScores() {
        scoreElement.textContent = score;
        bestScoreElement.textContent = bestScore;
        if (score > bestScore) {
            bestScore = score;
            localStorage.setItem('bestScore', bestScore);
            bestScoreElement.textContent = bestScore;
        }
    }

    // 添加随机方块
    function addRandomTile() {
        let emptyTiles = [];
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (grid[r][c] === 0) {
                    emptyTiles.push({ r, c });
                }
            }
        }
        if (emptyTiles.length > 0) {
            const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
            grid[r][c] = Math.random() > 0.9 ? 4 : 2;
            lastRandomTiles.push({ r, c });
        }
    }

    // 处理键盘输入
    function handleInput(e) {
        let moved = false;
        beforeGrid = JSON.parse(JSON.stringify(grid)); // 保存移动前的状态
        lastRandomTiles = [];
        switch (e.key) {
            case 'ArrowUp':
                moved = moveUp();
                break;
            case 'ArrowDown':
                moved = moveDown();
                break;
            case 'ArrowLeft':
                moved = moveLeft();
                break;
            case 'ArrowRight':
                moved = moveRight();
                break;
        }
        if (moved) {
            addRandomTile();
            updateView();
            updateScores();
            if (isGameOver()) {
                setTimeout(() => alert('游戏结束!'), 200);
            }
        }
    }

    // 滑动和合并逻辑
    function slide(row) {
        let arr = row.filter(val => val);
        for (let i = 0; i < arr.length - 1; i++) {
            if (arr[i] === arr[i + 1]) {
                arr[i] *= 2;
                score += arr[i];
                arr.splice(i + 1, 1);
            }
        }
        let result = Array(GRID_SIZE).fill(0);
        arr.forEach((val, index) => result[index] = val);
        return result;
    }

    // 移动操作
    function moveLeft() {
        let moved = false;
        for (let r = 0; r < GRID_SIZE; r++) {
            const originalRow = [...grid[r]];
            const newRow = slide(grid[r]);
            grid[r] = newRow;
            if (JSON.stringify(originalRow) !== JSON.stringify(newRow)) {
                moved = true;
            }
        }
        return moved;
    }

    function moveRight() {
        let moved = false;
        for (let r = 0; r < GRID_SIZE; r++) {
            const originalRow = [...grid[r]];
            const reversedRow = grid[r].reverse();
            const newReversedRow = slide(reversedRow);
            grid[r] = newReversedRow.reverse();
            if (JSON.stringify(originalRow) !== JSON.stringify(grid[r])) {
                moved = true;
            }
        }
        return moved;
    }

    function moveUp() {
        let moved = false;
        for (let c = 0; c < GRID_SIZE; c++) {
            let col = [];
            for (let r = 0; r < GRID_SIZE; r++) col.push(grid[r][c]);
            const originalCol = [...col];
            const newCol = slide(col);
            for (let r = 0; r < GRID_SIZE; r++) grid[r][c] = newCol[r];
            if (JSON.stringify(originalCol) !== JSON.stringify(newCol)) {
                moved = true;
            }
        }
        return moved;
    }

    function moveDown() {
        let moved = false;
        for (let c = 0; c < GRID_SIZE; c++) {
            let col = [];
            for (let r = 0; r < GRID_SIZE; r++) col.push(grid[r][c]);
            const originalCol = [...col];
            const reversedCol = col.reverse();
            const newReversedCol = slide(reversedCol);
            const newCol = newReversedCol.reverse();
            for (let r = 0; r < GRID_SIZE; r++) grid[r][c] = newCol[r];
            if (JSON.stringify(originalCol) !== JSON.stringify(newCol)) {
                moved = true;
            }
        }
        return moved;
    }

    // 检查游戏是否结束
    function isGameOver() {
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                if (grid[r][c] === 0) return false; // 还有空格
                if (r < GRID_SIZE - 1 && grid[r][c] === grid[r + 1][c]) return false; // 可以垂直合并
                if (c < GRID_SIZE - 1 && grid[r][c] === grid[r][c + 1]) return false; // 可以水平合并
            }
        }
        return true;
    }

    // 事件监听
    document.addEventListener('keydown', handleInput);
    newGameButton.addEventListener('click', newGame);
    window.addEventListener('resize', updateView); // 窗口大小改变时重新渲染

    // 触摸事件处理
    let touchStartX = 0;
    let touchStartY = 0;

    document.querySelector('.game-container').addEventListener('touchstart', e => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    document.querySelector('.game-container').addEventListener('touchmove', e => {
        e.preventDefault(); // 防止滚动页面
    }, { passive: false });

    document.querySelector('.game-container').addEventListener('touchend', e => {
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
    });

    function handleSwipe(startX, startY, endX, endY) {
        const diffX = endX - startX;
        const diffY = endY - startY;
        let moved = false;
        beforeGrid = JSON.parse(JSON.stringify(grid)); // 保存移动前的状态
        lastRandomTiles = [];

        // 确定是水平滑动还是垂直滑动
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // 水平
            if (Math.abs(diffX) > 30) { // 设置最小滑动距离阈值
                if (diffX > 0) {
                    moved = moveRight();
                } else {
                    moved = moveLeft();
                }
            }
        } else {
            // 垂直
            if (Math.abs(diffY) > 30) { // 设置最小滑动距离阈值
                if (diffY > 0) {
                    moved = moveDown();
                } else {
                    moved = moveUp();
                }
            }
        }

        if (moved) {
            addRandomTile();
            updateView();
            updateScores();
            if (isGameOver()) {
                setTimeout(() => alert('游戏结束!'), 200);
            }
        }
    }

    // 监听窗口大小变化，重新渲染以适应布局
    window.addEventListener('resize', () => {
        updateView();
    });

    // 初始化游戏
    setupGame();
});
