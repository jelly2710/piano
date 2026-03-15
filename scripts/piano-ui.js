/**
 * Piano UI Manager - Handles keyboard rendering and user interactions
 */

class PianoUI {
    constructor() {
        this.keys = [];
        this.octave = 4;
        this.octaveCount = 4;
        this.keySize = 100; // Percentage
        this.showLabels = true;
        this.isRecording = false;
        this.recordedNotes = [];
        this.recordingStartTime = 0;
        this.keyboardMap = {
            'a': 'C', 'w': 'C#', 's': 'D', 'e': 'D#',
            'd': 'E', 'f': 'F', 't': 'F#', 'g': 'G',
            'y': 'G#', 'h': 'A', 'u': 'A#', 'j': 'B',
            'k': 'C5', 'o': 'C#5', 'l': 'D5', 'p': 'D#5',
            ';': 'E5'
        };
        
        this.init();
    }
    
    /**
     * Initialize piano UI
     */
    init() {
        this.renderKeyboard();
        this.setupEventListeners();
        this.setupKeyboardControls();
        this.updateDisplay();
    }
    
    /**
     * Render piano keyboard
     */
    renderKeyboard() {
        const keyboard = document.getElementById('piano-keyboard');
        if (!keyboard) return;
        
        keyboard.innerHTML = '';
        this.keys = [];
        
        const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const blackKeyPositions = {
            'C#': 0, 'D#': 1, 'F#': 3, 'G#': 4, 'A#': 5
        };
        
        // Calculate key dimensions based on size setting
        const whiteKeyWidth = (60 * this.keySize / 100) + 'px';
        const blackKeyWidth = (36 * this.keySize / 100) + 'px';
        const whiteKeyHeight = (180 * this.keySize / 100) + 'px';
        const blackKeyHeight = (110 * this.keySize / 100) + 'px';
        
        // Create white keys
        whiteKeys.forEach((note, index) => {
            const key = document.createElement('div');
            key.className = 'white-key';
            key.dataset.note = note + this.octave;
            key.style.width = whiteKeyWidth;
            key.style.height = whiteKeyHeight;
            
            if (this.showLabels) {
                const label = document.createElement('div');
                label.className = 'white-key-label';
                label.textContent = note + this.octave;
                key.appendChild(label);
            }
            
            keyboard.appendChild(key);
            this.keys.push(key);
        });
        
        // Create black keys
        Object.entries(blackKeyPositions).forEach(([note, position]) => {
            const key = document.createElement('div');
            key.className = 'black-key';
            key.dataset.note = note + this.octave;
            key.style.width = blackKeyWidth;
            key.style.height = blackKeyHeight;
            
            // Position black key (offset from white key)
            const leftOffset = (position * parseFloat(whiteKeyWidth)) + 
                             (parseFloat(whiteKeyWidth) * 0.65);
            key.style.left = leftOffset + 'px';
            
            if (this.showLabels) {
                const label = document.createElement('div');
                label.className = 'black-key-label';
                label.textContent = note + this.octave;
                key.appendChild(label);
            }
            
            keyboard.appendChild(key);
            this.keys.push(key);
        });
        
        // Add additional octaves
        for (let i = 1; i < this.octaveCount; i++) {
            this.addOctave(this.octave + i);
        }
    }
    
    /**
     * Add additional octave to keyboard
     */
    addOctave(octave) {
        const keyboard = document.getElementById('piano-keyboard');
        const whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        const blackKeyPositions = {
            'C#': 0, 'D#': 1, 'F#': 3, 'G#': 4, 'A#': 5
        };
        
        const whiteKeyWidth = (60 * this.keySize / 100) + 'px';
        const blackKeyWidth = (36 * this.keySize / 100) + 'px';
        
        // Calculate starting position
        const existingKeys = keyboard.querySelectorAll('.white-key').length;
        const startPosition = existingKeys * parseFloat(whiteKeyWidth);
        
        // Add white keys for new octave
        whiteKeys.forEach((note, index) => {
            const key = document.createElement('div');
            key.className = 'white-key';
            key.dataset.note = note + octave;
            key.style.width = whiteKeyWidth;
            key.style.height = (180 * this.keySize / 100) + 'px';
            key.style.position = 'relative';
            key.style.display = 'inline-block';
            
            if (this.showLabels) {
                const label = document.createElement('div');
                label.className = 'white-key-label';
                label.textContent = note + octave;
                key.appendChild(label);
            }
            
            keyboard.appendChild(key);
            this.keys.push(key);
        });
        
        // Add black keys for new octave
        Object.entries(blackKeyPositions).forEach(([note, position]) => {
            const key = document.createElement('div');
            key.className = 'black-key';
            key.dataset.note = note + octave;
            key.style.width = blackKeyWidth;
            key.style.height = (110 * this.keySize / 100) + 'px';
            
            const leftOffset = startPosition + 
                             (position * parseFloat(whiteKeyWidth)) + 
                             (parseFloat(whiteKeyWidth) * 0.65);
            key.style.left = leftOffset + 'px';
            
            if (this.showLabels) {
                const label = document.createElement('div');
                label.className = 'black-key-label';
                label.textContent = note + octave;
                key.appendChild(label);
            }
            
            keyboard.appendChild(key);
            this.keys.push(key);
        });
    }
    
    /**
     * Setup event listeners for piano interaction
     */
    setupEventListeners() {
        const keyboard = document.getElementById('piano-keyboard');
        
        // Mouse events
        keyboard.addEventListener('mousedown', (e) => {
            const key = e.target.closest('.white-key, .black-key');
            if (key) {
                this.pressKey(key);
            }
        });
        
        keyboard.addEventListener('mouseup', (e) => {
            const key = e.target.closest('.white-key, .black-key');
            if (key) {
                this.releaseKey(key);
            }
        });
        
        keyboard.addEventListener('mouseleave', () => {
            this.releaseAllKeys();
        });
        
        // Touch events for mobile
        keyboard.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            const key = element.closest('.white-key, .black-key');
            if (key) {
                this.pressKey(key);
            }
        });
        
        keyboard.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.releaseAllKeys();
        });
        
        keyboard.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            const key = element.closest('.white-key, .black-key');
            
            // Release all keys first
            this.releaseAllKeys();
            
            // Press new key if different
            if (key && !key.classList.contains('active')) {
                this.pressKey(key);
            }
        });
        
        // Octave controls
        document.getElementById('octave-up')?.addEventListener('click', () => {
            this.changeOctave(1);
        });
        
        document.getElementById('octave-down')?.addEventListener('click', () => {
            this.changeOctave(-1);
        });
        
        // Recording controls
        document.getElementById('record-btn')?.addEventListener('click', () => {
            this.toggleRecording();
        });
        
        document.getElementById('playback-btn')?.addEventListener('click', () => {
            this.playbackRecording();
        });
        
        document.getElementById('clear-btn')?.addEventListener('click', () => {
            this.clearRecording();
        });
        
        // Sustain control
        document.getElementById('sustain-btn')?.addEventListener('click', (e) => {
            const isActive = audioEngine.toggleSustain();
            e.target.classList.toggle('active', isActive);
        });
        
        // Metronome control
        document.getElementById('metronome-btn')?.addEventListener('click', (e) => {
            const controls = document.querySelector('.metronome-controls');
            controls.classList.toggle('hidden');
            e.target.classList.toggle('active', !controls.classList.contains('hidden'));
        });
        
        document.getElementById('tempo-slider')?.addEventListener('input', (e) => {
            const tempo = e.target.value;
            document.getElementById('tempo-display').textContent = `${tempo} BPM`;
        });
    }
    
    /**
     * Setup computer keyboard controls
     */
    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            
            const note = this.keyboardMap[e.key.toLowerCase()];
            if (note) {
                e.preventDefault();
                const key = this.keys.find(k => k.dataset.note === note);
                if (key && !key.classList.contains('active')) {
                    this.pressKey(key);
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            const note = this.keyboardMap[e.key.toLowerCase()];
            if (note) {
                e.preventDefault();
                const key = this.keys.find(k => k.dataset.note === note);
                if (key) {
                    this.releaseKey(key);
                }
            }
        });
    }
    
    /**
     * Press a piano key
     */
    pressKey(key) {
        if (!key || key.classList.contains('active')) return;
        
        const note = key.dataset.note;
        
        // Visual feedback
        key.classList.add('active');
        
        // Play sound
        audioEngine.playNote(note);
        
        // Record if recording is active
        if (this.isRecording) {
            const timestamp = Date.now() - this.recordingStartTime;
            this.recordedNotes.push({
                note,
                timestamp,
                action: 'press',
                velocity: 0.8
            });
        }
        
        // Dispatch custom event for other modules
        document.dispatchEvent(new CustomEvent('keyPlayed', {
            detail: { note, action: 'press' }
        }));
    }
    
    /**
     * Release a piano key
     */
    releaseKey(key) {
        if (!key) return;
        
        const note = key.dataset.note;
        
        // Visual feedback
        key.classList.remove('active');
        
        // Stop sound
        audioEngine.stopNote(note);
        
        // Record if recording is active
        if (this.isRecording) {
            const timestamp = Date.now() - this.recordingStartTime;
            this.recordedNotes.push({
                note,
                timestamp,
                action: 'release'
            });
        }
        
        // Dispatch custom event for other modules
        document.dispatchEvent(new CustomEvent('keyPlayed', {
            detail: { note, action: 'release' }
        }));
    }
    
    /**
     * Release all keys
     */
    releaseAllKeys() {
        this.keys.forEach(key => {
            if (key.classList.contains('active')) {
                this.releaseKey(key);
            }
        });
    }
    
    /**
     * Change octave
     */
    changeOctave(direction) {
        const newOctave = this.octave + direction;
        if (newOctave >= 1 && newOctave <= 7) {
            this.octave = newOctave;
            this.renderKeyboard();
            this.updateDisplay();
        }
    }
    
    /**
     * Update display
     */
    updateDisplay() {
        const display = document.getElementById('octave-display');
        if (display) {
            display.textContent = `Octave ${this.octave}`;
        }
    }
    
    /**
     * Toggle recording
     */
    toggleRecording() {
        const recordBtn = document.getElementById('record-btn');
        const playbackBtn = document.getElementById('playback-btn');
        const recordingDisplay = document.getElementById('recording-display');
        
        if (!this.isRecording) {
            // Start recording
            this.isRecording = true;
            this.recordedNotes = [];
            this.recordingStartTime = Date.now();
            
            recordBtn.innerHTML = '<i class="fas fa-stop"></i> Stop';
            recordBtn.classList.add('recording');
            playbackBtn.disabled = true;
            recordingDisplay.classList.remove('hidden');
            
            // Start visualizer animation
            this.startRecordingVisualizer();
        } else {
            // Stop recording
            this.isRecording = false;
            
            recordBtn.innerHTML = '<i class="fas fa-circle"></i> Record';
            recordBtn.classList.remove('recording');
            playbackBtn.disabled = this.recordedNotes.length === 0;
            recordingDisplay.classList.add('hidden');
            
            // Stop visualizer
            this.stopRecordingVisualizer();
        }
    }
    
    /**
     * Start recording visualizer
     */
    startRecordingVisualizer() {
        const visualizer = document.querySelector('.recording-visualizer');
        if (visualizer) {
            visualizer.style.animation = 'wave 2s linear infinite';
        }
    }
    
    /**
     * Stop recording visualizer
     */
    stopRecordingVisualizer() {
        const visualizer = document.querySelector('.recording-visualizer');
        if (visualizer) {
            visualizer.style.animation = 'none';
        }
    }
    
    /**
     * Playback recording
     */
    playbackRecording() {
        if (this.recordedNotes.length === 0) return;
        
        const playbackBtn = document.getElementById('playback-btn');
        playbackBtn.disabled = true;
        playbackBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Playing...';
        
        // Sort notes by timestamp
        const sortedNotes = [...this.recordedNotes].sort((a, b) => a.timestamp - b.timestamp);
        
        // Play notes with timing
        sortedNotes.forEach(noteData => {
            setTimeout(() => {
                if (noteData.action === 'press') {
                    const key = this.keys.find(k => k.dataset.note === noteData.note);
                    if (key) {
                        this.pressKey(key);
                        // Auto-release after a short time
                        setTimeout(() => {
                            this.releaseKey(key);
                        }, 200);
                    }
                }
            }, noteData.timestamp);
        });
        
        // Re-enable button after playback
        const totalDuration = sortedNotes[sortedNotes.length - 1].timestamp;
        setTimeout(() => {
            playbackBtn.disabled = false;
            playbackBtn.innerHTML = '<i class="fas fa-play"></i> Play';
        }, totalDuration + 500);
    }
    
    /**
     * Clear recording
     */
    clearRecording() {
        this.recordedNotes = [];
        document.getElementById('playback-btn').disabled = true;
        
        // Show notification
        Utils.showNotification('Recording cleared', 'info', 2000);
    }
    
    /**
     * Set key size
     */
    setKeySize(size) {
        this.keySize = size;
        this.renderKeyboard();
    }
    
    /**
     * Set octave count
     */
    setOctaveCount(count) {
        this.octaveCount = count;
        this.renderKeyboard();
    }
    
    /**
     * Toggle key labels
     */
    toggleKeyLabels(show) {
        this.showLabels = show;
        this.renderKeyboard();
    }
    
    /**
     * Highlight key for learning mode
     */
    highlightKey(note, duration = 2000) {
        const key = this.keys.find(k => k.dataset.note === note);
        if (key) {
            key.classList.add('guide-highlight');
            setTimeout(() => {
                key.classList.remove('guide-highlight');
            }, duration);
        }
    }
}

// Initialize piano UI
const pianoUI = new PianoUI();
