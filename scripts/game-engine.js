/**
 * Piano Tiles Game Engine
 * Manages the falling tiles game mechanics
 */

class PianoTilesGame {
    constructor() {
        this.isPlaying = false;
        this.isPaused = false;
        this.score = 0;
        this.combo = 0;
        this.streak = 0;
        this.maxCombo = 0;
        this.missedTiles = 0;
        this.perfectHits = 0;
        this.difficulty = 'medium';
        this.tileSpeed = 2;
        this.spawnInterval = 1000;
        this.activeTiles = new Map();
        this.gameLoop = null;
        this.spawnTimer = null;
        this.startTime = 0;
        
        this.difficultySettings = {
            easy: { speed: 1.5, interval: 1200, trackWidth: 4 },
            medium: { speed: 2, interval: 1000, trackWidth: 4 },
            hard: { speed: 2.5, interval: 800, trackWidth: 5 },
            expert: { speed: 3, interval: 600, trackWidth: 6 }
        };
        
        this.noteMapping = {
            0: 'C4', 1: 'D4', 2: 'E4', 3: 'F4', 4: 'G4', 5: 'A4'
        };
        
        this.init();
    }
    
    /**
     * Initialize game
     */
    init() {
        this.setupEventListeners();
        this.setupGameArea();
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        document.getElementById('start-game')?.addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('pause-game')?.addEventListener('click', () => {
            this.togglePause();
        });
        
        document.getElementById('difficulty-select')?.addEventListener('change', (e) => {
            this.setDifficulty(e.target.value);
        });
        
        // Keyboard controls for game
        document.addEventListener('keydown', (e) => {
            if (!this.isPlaying || this.isPaused) return;
            
            const keyMap = {
                'a': 0, 's': 1, 'd': 2, 'f': 3, 'g': 4, 'h': 5
            };
            
            const track = keyMap[e.key.toLowerCase()];
            if (track !== undefined) {
                this.checkTileHit(track);
            }
        });
    }
    
    /**
     * Setup game area
     */
    setupGameArea() {
        const gameArea = document.querySelector('.game-area');
        if (!gameArea) return;
        
        const tilesTrack = gameArea.querySelector('.tiles-track');
        const gameKeyboard = gameArea.querySelector('.game-keyboard');
        
        if (!tilesTrack || !gameKeyboard) return;
        
        // Clear existing content
        tilesTrack.innerHTML = '';
        gameKeyboard.innerHTML = '';
        
        // Get current difficulty settings
        const settings = this.difficultySettings[this.difficulty];
        
        // Create track lanes
        for (let i = 0; i < settings.trackWidth; i++) {
            const lane = document.createElement('div');
            lane.className = 'track-lane';
            lane.style.position = 'absolute';
            lane.style.left = `${(i * 100) / settings.trackWidth}%`;
            lane.style.width = `${100 / settings.trackWidth}%`;
            lane.style.height = '100%';
            lane.style.borderRight = '1px solid var(--border-color)';
            tilesTrack.appendChild(lane);
        }
        
        // Create game keyboard keys
        for (let i = 0; i < settings.trackWidth; i++) {
            const key = document.createElement('div');
            key.className = 'game-key';
            key.dataset.track = i;
            key.textContent = ['A', 'S', 'D', 'F', 'G', 'H'][i];
            gameKeyboard.appendChild(key);
        }
        
        // Add click handlers to game keys
        gameKeyboard.querySelectorAll('.game-key').forEach(key => {
            key.addEventListener('click', () => {
                if (this.isPlaying && !this.isPaused) {
                    const track = parseInt(key.dataset.track);
                    this.checkTileHit(track);
                    
                    // Visual feedback
                    key.classList.add('active');
                    setTimeout(() => {
                        key.classList.remove('active');
                    }, 100);
                }
            });
        });
    }
    
    /**
     * Start game
     */
    startGame() {
        // Reset game state
        this.score = 0;
        this.combo = 0;
        this.streak = 0;
        this.maxCombo = 0;
        this.missedTiles = 0;
        this.perfectHits = 0;
        this.isPlaying = true;
        this.isPaused = false;
        this.startTime = Date.now();
        
        // Clear existing tiles
        this.activeTiles.clear();
        document.querySelectorAll('.game-tile').forEach(tile => tile.remove());
        
        // Update UI
        this.updateDisplay();
        document.getElementById('start-game').disabled = true;
        document.getElementById('pause-game').disabled = false;
        document.getElementById('difficulty-select').disabled = true;
        
        // Apply difficulty settings
        const settings = this.difficultySettings[this.difficulty];
        this.tileSpeed = settings.speed;
        this.spawnInterval = settings.interval;
        
        // Start game loops
        this.startGameLoop();
        this.startTileSpawning();
        
        Utils.showNotification('Game Started!', 'success', 1500);
    }
    
    /**
     * Start main game loop
     */
    startGameLoop() {
        this.gameLoop = requestAnimationFrame(() => this.updateGame());
    }
    
    /**
     * Update game state
     */
    updateGame() {
        if (!this.isPlaying || this.isPaused) return;
        
        const currentTime = Date.now();
        const deltaTime = 16; // Approximate 60 FPS
        
        // Update tile positions
        this.activeTiles.forEach((tileData, tileId) => {
            const tile = tileData.element;
            const currentTop = parseFloat(tile.style.top) || 0;
            const newTop = currentTop + this.tileSpeed;
            
            tile.style.top = `${newTop}px`;
            
            // Check if tile reached bottom
            const trackHeight = document.querySelector('.tiles-track').offsetHeight;
            if (newTop > trackHeight - 100) {
                if (newTop > trackHeight) {
                    this.missTile(tileId);
                }
            }
        });
        
        // Continue game loop
        this.gameLoop = requestAnimationFrame(() => this.updateGame());
    }
    
    /**
     * Start tile spawning
     */
    startTileSpawning() {
        const spawn = () => {
            if (!this.isPlaying || this.isPaused) return;
            
            this.spawnTile();
            
            // Schedule next spawn
            this.spawnTimer = setTimeout(spawn, this.spawnInterval);
        };
        
        // Start spawning
        spawn();
    }
    
    /**
     * Spawn a new tile
     */
    spawnTile() {
        const settings = this.difficultySettings[this.difficulty];
        const track = Math.floor(Math.random() * settings.trackWidth);
        
        const tile = document.createElement('div');
        tile.className = 'game-tile';
        tile.textContent = this.noteMapping[track] || '?';
        
        // Position tile
        const trackWidth = 100 / settings.trackWidth;
        tile.style.position = 'absolute';
        tile.style.left = `${track * trackWidth}%`;
        tile.style.width = `${trackWidth - 2}%`;
        tile.style.top = '-80px';
        
        // Add to track
        document.querySelector('.tiles-track').appendChild(tile);
        
        // Store tile data
        const tileId = Utils.generateId();
        this.activeTiles.set(tileId, {
            element: tile,
            track: track,
            spawned: Date.now()
        });
    }
    
    /**
     * Check if tile was hit
     */
    checkTileHit(track) {
        // Find tiles in the hit zone
        let hitTile = null;
        let hitTileId = null;
        
        this.activeTiles.forEach((tileData, tileId) => {
            if (tileData.track === track) {
                const tile = tileData.element;
                const currentTop = parseFloat(tile.style.top) || 0;
                const trackHeight = document.querySelector('.tiles-track').offsetHeight;
                
                // Check if tile is in hit zone (bottom 100px)
                if (currentTop > trackHeight - 100 && currentTop < trackHeight - 20) {
                    hitTile = tile;
                    hitTileId = tileId;
                }
            }
        });
        
        if (hitTile) {
            this.hitTile(hitTileId, track);
        } else {
            // Missed - no tile in hit zone
            this.breakCombo();
        }
        
        // Play corresponding note
        const note = this.noteMapping[track];
        if (note) {
            audioEngine.playNote(note, 0.6);
        }
    }
    
    /**
     * Handle successful tile hit
     */
    hitTile(tileId, track) {
        const tileData = this.activeTiles.get(tileId);
        if (!tileData) return;
        
        const tile = tileData.element;
        const currentTop = parseFloat(tile.style.top) || 0;
        const trackHeight = document.querySelector('.tiles-track').offsetHeight;
        
        // Calculate accuracy
        const distanceFromBottom = trackHeight - 100 - currentTop;
        const isPerfect = Math.abs(distanceFromBottom) < 10;
        const isGood = Math.abs(distanceFromBottom) < 25;
        
        let points = 10;
        if (isPerfect) {
            points = 30;
            this.perfectHits++;
        } else if (isGood) {
            points = 20;
        }
        
        // Visual feedback
        tile.classList.add('hit');
        if (isPerfect) {
            tile.classList.add('perfect');
        }
        
        // Update score and combo
        this.score += points;
        this.combo++;
        this.streak++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        
        // Combo multiplier
        if (this.combo >= 10) {
            this.score += Math.floor(this.combo / 10) * 10;
        }
        
        // Update display
        this.updateDisplay();
        
        // Show hit effect
        this.showHitEffect(tile, points, isPerfect);
        
        // Remove tile after animation
        setTimeout(() => {
            this.removeTile(tileId);
        }, 300);
    }
    
    /**
     * Miss a tile
     */
    missTile(tileId) {
        const tileData = this.activeTiles.get(tileId);
        if (tileData) {
            tileData.element.classList.add('missed');
            this.missedTiles++;
            this.breakCombo();
            
            setTimeout(() => {
                this.removeTile(tileId);
            }, 300);
        }
    }
    
    /**
     * Remove tile from game
     */
    removeTile(tileId) {
        const tileData = this.activeTiles.get(tileId);
        if (tileData) {
            tileData.element.remove();
            this.activeTiles.delete(tileId);
        }
    }
    
    /**
     * Break combo chain
     */
    breakCombo() {
        this.combo = 0;
        this.streak = 0;
        this.updateDisplay();
    }
    
    /**
     * Show hit effect
     */
    showHitEffect(tile, points, isPerfect) {
        const effect = document.createElement('div');
        effect.className = 'hit-effect';
        effect.textContent = `+${points}`;
        effect.style.left = tile.offsetLeft + 'px';
        effect.style.top = tile.offsetTop + 'px';
        
        if (isPerfect) {
            effect.classList.add('perfect');
        }
        
        tile.parentElement.appendChild(effect);
        
        // Animate and remove effect
        setTimeout(() => {
            effect.style.transform = 'translateY(-50px) scale(1.5)';
            effect.style.opacity = '0';
        }, 10);
        
        setTimeout(() => {
            effect.remove();
        }, 1000);
    }
    
    /**
     * Update game display
     */
    updateDisplay() {
        document.getElementById('game-score').textContent = this.score;
        document.getElementById('game-combo').textContent = this.combo;
        document.getElementById('game-streak').textContent = this.streak;
    }
    
    /**
     * Toggle pause
     */
    togglePause() {
        if (!this.isPlaying) return;
        
        this.isPaused = !this.isPaused;
        const pauseBtn = document.getElementById('pause-game');
        
        if (this.isPaused) {
            pauseBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            clearTimeout(this.spawnTimer);
            Utils.showNotification('Game Paused', 'info', 1500);
        } else {
            pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
            this.startGameLoop();
            this.startTileSpawning();
            Utils.showNotification('Game Resumed', 'info', 1500);
        }
    }
    
    /**
     * Set difficulty
     */
    setDifficulty(difficulty) {
        this.difficulty = difficulty;
        this.setupGameArea();
    }
    
    /**
     * End game
     */
    endGame() {
        this.isPlaying = false;
        this.isPaused = false;
        
        // Cancel timers
        if (this.gameLoop) {
            cancelAnimationFrame(this.gameLoop);
        }
        clearTimeout(this.spawnTimer);
        
        // Update UI
        document.getElementById('start-game').disabled = false;
        document.getElementById('pause-game').disabled = true;
        document.getElementById('difficulty-select').disabled = false;
        
        // Show game over
        this.showGameOver();
    }
    
    /**
     * Show game over screen
     */
    showGameOver() {
        const duration = ((Date.now() - this.startTime) / 1000).toFixed(1);
        const accuracy = this.perfectHits > 0 ? 
            ((this.perfectHits / (this.perfectHits + this.missedTiles)) * 100).toFixed(1) : 0;
        
        const message = `
            <div class="game-over-modal">
                <h3>Game Over!</h3>
                <div class="game-stats-final">
                    <div class="stat-final">
                        <span>Final Score</span>
                        <strong>${this.score}</strong>
                    </div>
                    <div class="stat-final">
                        <span>Max Combo</span>
                        <strong>${this.maxCombo}</strong>
                    </div>
                    <div class="stat-final">
                        <span>Accuracy</span>
                        <strong>${accuracy}%</strong>
                    </div>
                    <div class="stat-final">
                        <span>Time</span>
                        <strong>${duration}s</strong>
                    </div>
                </div>
                <button onclick="pianoTilesGame.startGame()" class="btn-primary">
                    <i class="fas fa-redo"></i> Play Again
                </button>
            </div>
        `;
        
        // Create modal
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                ${message}
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Auto-remove modal after clicking outside or on button
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('.btn-primary')) {
                modal.remove();
            }
        });
    }
}

// Initialize game
const pianoTilesGame = new PianoTilesGame();
