/**
 * Main Application Controller
 * Coordinates between all modules
 */

class PianoApp {
    constructor() {
        this.currentTab = 'piano';
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * Initialize application
     */
    init() {
        this.setupTabNavigation();
        this.setupGlobalEventListeners();
        this.preloadAssets();
        this.setupErrorHandling();
        this.isInitialized = true;
        
        console.log('Harmony Piano initialized');
        
        // Show welcome message
        Utils.showNotification('Welcome to Harmony Piano! Click anywhere to enable audio.', 'info', 4000);
    }
    
    /**
     * Setup tab navigation
     */
    setupTabNavigation() {
        const tabButtons = document.querySelectorAll('.nav-btn');
        
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
                
                // Update active state
                tabButtons.forEach(btn => btn.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });
    }
    
    /**
     * Switch between tabs
     */
    switchTab(tab) {
        this.currentTab = tab;
        
        // Hide all tab contents
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        
        // Show selected tab
        const tabContent = document.getElementById(`${tab}-tab`);
        if (tabContent) {
            tabContent.classList.add('active');
        }
        
        // Handle tab-specific initialization
        switch (tab) {
            case 'game':
                if (pianoTilesGame) {
                    pianoTilesGame.setupGameArea();
                }
                break;
            case 'learn':
                if (learnModule) {
                    learnModule.loadLesson(learnModule.currentLesson);
                }
                break;
            case 'settings':
                if (customizationManager) {
                    customizationManager.applySettings();
                }
                break;
        }
    }
    
    /**
     * Setup global event listeners
     */
    setupGlobalEventListeners() {
        // Global keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Escape key stops all sounds
            if (e.key === 'Escape') {
                if (audioEngine) {
                    audioEngine.stopAllNotes();
                }
                if (pianoUI) {
                    pianoUI.releaseAllKeys();
                }
            }
            
            // Tab switching shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.switchTab('piano');
                        break;
                    case '2':
                        e.preventDefault();
                        this.switchTab('learn');
                        break;
                    case '3':
                        e.preventDefault();
                        this.switchTab('game');
                        break;
                    case '4':
                        e.preventDefault();
                        this.switchTab('settings');
                        break;
                }
            }
            
            // Help shortcut
            if (e.key === 'F1') {
                e.preventDefault();
                this.showHelp();
            }
        });
        
        // Window resize handling
        window.addEventListener('resize', Utils.debounce(() => {
            this.handleResize();
        }, 250));
        
        // Before unload - save state
        window.addEventListener('beforeunload', () => {
            this.saveAppState();
        });
        
        // Click anywhere to enable audio (first interaction)
        document.addEventListener('click', () => {
            if (audioEngine && !audioEngine.isInitialized) {
                audioEngine.resumeAudioContext();
            }
        }, { once: true });
        
        // Handle visibility change (pause/resume)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseApp();
            } else {
                this.resumeApp();
            }
        });
    }
    
    /**
     * Handle window resize
     */
    handleResize() {
        // Re-render piano keyboard if needed
        if (pianoUI) {
            pianoUI.renderKeyboard();
        }
        
        // Adjust game area if in game tab
        if (this.currentTab === 'game' && pianoTilesGame) {
            pianoTilesGame.setupGameArea();
        }
    }
    
    /**
     * Preload essential assets
     */
    preloadAssets() {
        // Preload audio samples for first octave
        const firstOctaveNotes = [
            'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 
            'G4', 'G#4', 'A4', 'A#4', 'B4'
        ];
        
        if (audioEngine) {
            audioEngine.loadSamples('grand', firstOctaveNotes);
        }
        
        // Show loading progress
        this.showLoadingProgress();
    }
    
    /**
     * Show loading progress
     */
    showLoadingProgress() {
        const loadingIndicator = document.createElement('div');
        loadingIndicator.id = 'loading-indicator';
        loadingIndicator.innerHTML = `
            <div class="loading-content">
                <div class="loading-spinner"></div>
                <p>Loading piano samples...</p>
                <div class="loading-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        `;
        
        // Style loading indicator
        Object.assign(loadingIndicator.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100%',
            height: '100%',
            background: 'var(--background-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '9999'
        });
        
        // Add spinner styles
        const style = document.createElement('style');
        style.textContent = `
            .loading-spinner {
                width: 40px;
                height: 40px;
                border: 4px solid var(--border-color);
                border-top: 4px solid var(--primary-color);
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto 1rem;
            }
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            .loading-content {
                text-align: center;
                padding: 2rem;
                background: var(--surface-color);
                border-radius: 16px;
                box-shadow: 0 8px 32px var(--shadow-color);
            }
            .loading-progress {
                margin-top: 1rem;
            }
            .loading-progress .progress-bar {
                height: 6px;
                background: var(--border-color);
                border-radius: 3px;
                overflow: hidden;
            }
            .loading-progress .progress-fill {
                height: 100%;
                background: linear-gradient(90deg, var(--primary-color), var(--accent-color));
                transition: width 0.3s ease;
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(loadingIndicator);
        
        // Simulate loading progress
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            const progressFill = loadingIndicator.querySelector('.progress-fill');
            if (progressFill) {
                progressFill.style.width = `${progress}%`;
            }
            
            if (progress >= 100) {
                clearInterval(interval);
                setTimeout(() => {
                    loadingIndicator.style.opacity = '0';
                    loadingIndicator.style.transition = 'opacity 0.5s ease';
                    setTimeout(() => {
                        loadingIndicator.remove();
                    }, 500);
                }, 500);
            }
        }, 200);
    }
    
    /**
     * Setup error handling
     */
    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
            Utils.showNotification('An error occurred. Please refresh the page.', 'error', 5000);
        });
        
        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
            Utils.showNotification('A system error occurred.', 'error', 5000);
        });
    }
    
    /**
     * Save application state
     */
    saveAppState() {
        const appState = {
            currentTab: this.currentTab,
            pianoOctave: pianoUI?.octave || 4,
            gameScore: pianoTilesGame?.score || 0,
            currentLesson: learnModule?.currentLesson || 1,
            timestamp: new Date().toISOString()
        };
        
        Utils.saveToStorage('pianoAppState', appState);
    }
    
    /**
     * Load application state
     */
    loadAppState() {
        const saved = Utils.loadFromStorage('pianoAppState', {});
        
        // Restore tab
        if (saved.currentTab && saved.currentTab !== this.currentTab) {
            this.switchTab(saved.currentTab);
            
            // Update nav buttons
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.dataset.tab === saved.currentTab) {
                    btn.classList.add('active');
                }
            });
        }
        
        // Restore piano octave
        if (saved.pianoOctave && pianoUI) {
            pianoUI.octave = saved.pianoOctave;
            pianoUI.updateDisplay();
            pianoUI.renderKeyboard();
        }
        
        console.log('App state loaded:', saved);
    }
    
    /**
     * Pause app (when tab is hidden)
     */
    pauseApp() {
        // Pause game if playing
        if (pianoTilesGame && pianoTilesGame.isPlaying && !pianoTilesGame.isPaused) {
            pianoTilesGame.togglePause();
        }
        
        // Stop any playing notes
        if (audioEngine) {
            audioEngine.stopAllNotes();
        }
    }
    
    /**
     * Resume app (when tab becomes visible)
     */
    resumeApp() {
        // Resume audio context if needed
        if (audioEngine && audioEngine.audioContext && audioEngine.audioContext.state === 'suspended') {
            audioEngine.resumeAudioContext();
        }
    }
    
    /**
     * Show help modal
     */
    showHelp() {
        const helpModal = document.createElement('div');
        helpModal.className = 'modal active';
        helpModal.innerHTML = `
            <div class="modal-content">
                <h3>Harmony Piano - Quick Help</h3>
                <div class="help-content">
                    <h4>🎹 Playing the Piano:</h4>
                    <ul>
                        <li><strong>Mouse/Touch:</strong> Click or tap piano keys</li>
                        <li><strong>Keyboard:</strong> Use A,S,D,F,G,H,J,K for white keys</li>
                        <li><strong>Black Keys:</strong> Use W,E,T,Y,U,O,P for black keys</li>
                        <li><strong>Octave:</strong> Use +/- buttons to change octaves</li>
                    </ul>
                    
                    <h4>⌨️ Keyboard Shortcuts:</h4>
                    <ul>
                        <li><strong>ESC:</strong> Stop all sounds</li>
                        <li><strong>Ctrl+1-4:</strong> Switch between tabs</li>
                        <li><strong>F1:</strong> Show this help</li>
                    </ul>
                    
                    <h4>🎮 Game Controls:</h4>
                    <ul>
                        <li><strong>A,S,D,F:</strong> Hit tiles in corresponding lanes</li>
                        <li><strong>Click:</strong> Click on-screen keys or tiles</li>
                    </ul>
                    
                    <h4>📚 Learning Mode:</h4>
                    <ul>
                        <li><strong>Follow:</strong> Play the highlighted notes</li>
                        <li><strong>Progress:</strong> Complete exercises to advance</li>
                    </ul>
                    
                    <h4>⚙️ Settings:</h4>
                    <ul>
                        <li><strong>Theme:</strong> Toggle light/dark mode</li>
                        <li><strong>Sound:</strong> Adjust volume and reverb</li>
                        <li><strong>MIDI:</strong> Connect external MIDI keyboard</li>
                    </ul>
                </div>
                <button class="btn-primary" onclick="this.closest('.modal').remove()">Got it!</button>
            </div>
        `;
        
        // Add help modal styles
        const helpStyle = document.createElement('style');
        helpStyle.textContent = `
            .help-content {
                text-align: left;
                max-height: 60vh;
                overflow-y: auto;
                margin: 1rem 0;
            }
            .help-content h4 {
                color: var(--primary-color);
                margin: 1rem 0 0.5rem 0;
                font-size: 1rem;
            }
            .help-content ul {
                margin: 0 0 1rem 0;
                padding-left: 1.5rem;
            }
            .help-content li {
                margin: 0.3rem 0;
                font-size: 0.9rem;
            }
            .help-content strong {
                color: var(--text-primary);
            }
        `;
        document.head.appendChild(helpStyle);
        
        document.body.appendChild(helpModal);
    }
    
    /**
     * Get application version
     */
    getVersion() {
        return '1.0.0';
    }
    
    /**
     * Get system information
     */
    getSystemInfo() {
        return {
            app: {
                name: 'Harmony Piano',
                version: this.getVersion(),
                initialized: this.isInitialized
            },
            browser: {
                userAgent: navigator.userAgent,
                platform: navigator.platform,
                language: navigator.language,
                screenSize: `${window.innerWidth}x${window.innerHeight}`,
                online: navigator.onLine
            },
            features: {
                webAudio: !!window.AudioContext || !!window.webkitAudioContext,
                midi: !!navigator.requestMIDIAccess,
                touch: Utils.isTouchDevice(),
                mobile: Utils.isMobile()
            },
            modules: {
                audioEngine: audioEngine ? 'loaded' : 'not loaded',
                pianoUI: pianoUI ? 'loaded' : 'not loaded',
                gameEngine: pianoTilesGame ? 'loaded' : 'not loaded',
                learnModule: learnModule ? 'loaded' : 'not loaded',
                customization: customizationManager ? 'loaded' : 'not loaded'
            }
        };
    }
    
    /**
     * Perform health check
     */
    async healthCheck() {
        const issues = [];
        
        // Check audio context
        if (!audioEngine || !audioEngine.isInitialized) {
            issues.push('Audio engine not initialized');
        }
        
        // Check essential DOM elements
        const essentialElements = ['piano-keyboard', 'theme-toggle'];
        essentialElements.forEach(id => {
            if (!document.getElementById(id)) {
                issues.push(`Missing element: ${id}`);
            }
        });
        
        // Check browser compatibility
        if (!window.AudioContext && !window.webkitAudioContext) {
            issues.push('Web Audio API not supported');
        }
        
        return {
            healthy: issues.length === 0,
            issues: issues,
            timestamp: new Date().toISOString()
        };
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.pianoApp = new PianoApp();
    
    // Load saved app state
    setTimeout(() => {
        pianoApp.loadAppState();
    }, 1000);
});

// Make app globally available for debugging
window.pianoApp = pianoApp;
window.audioEngine = audioEngine;
window.pianoUI = pianoUI;
window.pianoTilesGame = pianoTilesGame;
window.learnModule = learnModule;
window.customizationManager = customizationManager;
