/**
 * Customization Manager - Handles user preferences and settings
 */

class CustomizationManager {
    constructor() {
        this.settings = {
            theme: 'light',
            pianoType: 'grand',
            keySize: 100,
            octaveRange: 4,
            showKeyLabels: true,
            reverbLevel: 30,
            masterVolume: 80,
            latencyCompensation: 50,
            midiEnabled: false
        };
        
        this.init();
    }
    
    /**
     * Initialize customization manager
     */
    init() {
        this.loadSettings();
        this.setupEventListeners();
        this.applySettings();
    }
    
    /**
     * Load settings from localStorage
     */
    loadSettings() {
        const saved = Utils.loadFromStorage('pianoSettings', {});
        this.settings = { ...this.settings, ...saved };
    }
    
    /**
     * Save settings to localStorage
     */
    saveSettings() {
        Utils.saveToStorage('pianoSettings', this.settings);
    }
    
    /**
     * Setup event listeners for settings controls
     */
    setupEventListeners() {
        // Theme toggle
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Piano type
        document.getElementById('piano-type')?.addEventListener('change', (e) => {
            this.setPianoType(e.target.value);
        });
        
        // Key size
        document.getElementById('key-size-slider')?.addEventListener('input', (e) => {
            this.setKeySize(parseInt(e.target.value));
        });
        
        // Octave range
        document.getElementById('octave-range')?.addEventListener('change', (e) => {
            this.setOctaveRange(parseInt(e.target.value));
        });
        
        // Key labels toggle
        document.getElementById('key-labels-toggle')?.addEventListener('change', (e) => {
            this.setKeyLabels(e.target.checked);
        });
        
        // Reverb level
        document.getElementById('reverb-slider')?.addEventListener('input', (e) => {
            this.setReverbLevel(parseInt(e.target.value));
        });
        
        // Master volume
        document.getElementById('volume-slider')?.addEventListener('input', (e) => {
            this.setMasterVolume(parseInt(e.target.value));
        });
        
        // Latency compensation
        document.getElementById('latency-slider')?.addEventListener('input', (e) => {
            this.setLatencyCompensation(parseInt(e.target.value));
        });
        
        // MIDI toggle
        document.getElementById('midi-toggle')?.addEventListener('change', (e) => {
            this.setMidiEnabled(e.target.checked);
        });
        
        // Reset settings
        document.getElementById('reset-settings')?.addEventListener('click', () => {
            this.resetSettings();
        });
        
        // Enable audio button
        document.getElementById('enable-audio')?.addEventListener('click', () => {
            this.enableAudio();
        });
    }
    
    /**
     * Apply all current settings
     */
    applySettings() {
        // Apply theme
        document.documentElement.setAttribute('data-theme', this.settings.theme);
        
        // Update theme toggle icon
        const themeIcon = document.querySelector('#theme-toggle i');
        if (themeIcon) {
            themeIcon.className = this.settings.theme === 'dark' ? 
                'fas fa-sun' : 'fas fa-moon';
        }
        
        // Apply piano type
        const pianoTypeSelect = document.getElementById('piano-type');
        if (pianoTypeSelect) {
            pianoTypeSelect.value = this.settings.pianoType;
        }
        if (audioEngine) {
            audioEngine.setInstrument(this.settings.pianoType);
        }
        
        // Apply key size
        const keySizeSlider = document.getElementById('key-size-slider');
        if (keySizeSlider) {
            keySizeSlider.value = this.settings.keySize;
        }
        if (pianoUI) {
            pianoUI.setKeySize(this.settings.keySize);
        }
        
        // Apply octave range
        const octaveRangeSelect = document.getElementById('octave-range');
        if (octaveRangeSelect) {
            octaveRangeSelect.value = this.settings.octaveRange;
        }
        if (pianoUI) {
            pianoUI.setOctaveCount(this.settings.octaveRange);
        }
        
        // Apply key labels
        const keyLabelsToggle = document.getElementById('key-labels-toggle');
        if (keyLabelsToggle) {
            keyLabelsToggle.checked = this.settings.showKeyLabels;
        }
        if (pianoUI) {
            pianoUI.toggleKeyLabels(this.settings.showKeyLabels);
        }
        
        // Apply reverb level
        const reverbSlider = document.getElementById('reverb-slider');
        if (reverbSlider) {
            reverbSlider.value = this.settings.reverbLevel;
        }
        if (audioEngine) {
            audioEngine.setReverb(this.settings.reverbLevel);
        }
        
        // Apply master volume
        const volumeSlider = document.getElementById('volume-slider');
        if (volumeSlider) {
            volumeSlider.value = this.settings.masterVolume;
        }
        if (audioEngine) {
            audioEngine.setVolume(this.settings.masterVolume);
        }
        
        // Apply latency compensation
        const latencySlider = document.getElementById('latency-slider');
        if (latencySlider) {
            latencySlider.value = this.settings.latencyCompensation;
        }
        
        // Apply MIDI setting
        const midiToggle = document.getElementById('midi-toggle');
        if (midiToggle) {
            midiToggle.checked = this.settings.midiEnabled;
        }
        if (this.settings.midiEnabled) {
            this.setupMidi();
        }
    }
    
    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        this.settings.theme = this.settings.theme === 'light' ? 'dark' : 'light';
        this.applySettings();
        this.saveSettings();
        
        Utils.showNotification(`Theme changed to ${this.settings.theme}`, 'success', 2000);
    }
    
    /**
     * Set piano type
     */
    setPianoType(type) {
        this.settings.pianoType = type;
        if (audioEngine) {
            audioEngine.setInstrument(type);
        }
        this.saveSettings();
        
        Utils.showNotification(`Piano type changed to ${type}`, 'success', 2000);
    }
    
    /**
     * Set key size
     */
    setKeySize(size) {
        this.settings.keySize = size;
        if (pianoUI) {
            pianoUI.setKeySize(size);
        }
        this.saveSettings();
    }
    
    /**
     * Set octave range
     */
    setOctaveRange(range) {
        this.settings.octaveRange = range;
        if (pianoUI) {
            pianoUI.setOctaveCount(range);
        }
        this.saveSettings();
        
        Utils.showNotification(`Octave range set to ${range} octaves`, 'success', 2000);
    }
    
    /**
     * Toggle key labels
     */
    setKeyLabels(show) {
        this.settings.showKeyLabels = show;
        if (pianoUI) {
            pianoUI.toggleKeyLabels(show);
        }
        this.saveSettings();
        
        Utils.showNotification(`Key labels ${show ? 'enabled' : 'disabled'}`, 'success', 2000);
    }
    
    /**
     * Set reverb level
     */
    setReverbLevel(level) {
        this.settings.reverbLevel = level;
        if (audioEngine) {
            audioEngine.setReverb(level);
        }
        this.saveSettings();
    }
    
    /**
     * Set master volume
     */
    setMasterVolume(volume) {
        this.settings.masterVolume = volume;
        if (audioEngine) {
            audioEngine.setVolume(volume);
        }
        this.saveSettings();
    }
    
    /**
     * Set latency compensation
     */
    setLatencyCompensation(latency) {
        this.settings.latencyCompensation = latency;
        // In a real implementation, this would adjust audio timing
        this.saveSettings();
    }
    
    /**
     * Enable/disable MIDI support
     */
    setMidiEnabled(enabled) {
        this.settings.midiEnabled = enabled;
        if (enabled) {
            this.setupMidi();
        }
        this.saveSettings();
        
        Utils.showNotification(`MIDI ${enabled ? 'enabled' : 'disabled'}`, 'success', 2000);
    }
    
    /**
     * Setup MIDI input
     */
    async setupMidi() {
        if (!navigator.requestMIDIAccess) {
            Utils.showNotification('Web MIDI API not supported in this browser', 'error', 3000);
            return;
        }
        
        try {
            const midiAccess = await navigator.requestMIDIAccess();
            this.setupMidiListeners(midiAccess);
            Utils.showNotification('MIDI devices connected', 'success', 2000);
        } catch (error) {
            console.error('Failed to access MIDI devices:', error);
            Utils.showNotification('Failed to connect MIDI devices', 'error', 3000);
        }
    }
    
    /**
     * Setup MIDI event listeners
     */
    setupMidiListeners(midiAccess) {
        // Listen for MIDI devices
        midiAccess.onstatechange = (event) => {
            console.log('MIDI device state changed:', event.port);
        };
        
        // Get all inputs
        const inputs = midiAccess.inputs.values();
        for (const input of inputs) {
            input.onmidimessage = this.handleMidiMessage.bind(this);
        }
    }
    
    /**
     * Handle MIDI messages
     */
    handleMidiMessage(event) {
        const [command, note, velocity] = event.data;
        const isNoteOn = (command & 0xf0) === 0x90;
        const isNoteOff = (command & 0xf0) === 0x80;
        
        if (isNoteOn && velocity > 0) {
            // Convert MIDI note number to note name
            const noteName = this.midiNoteToName(note);
            const key = document.querySelector(`[data-note="${noteName}"]`);
            if (key && pianoUI) {
                pianoUI.pressKey(key);
            }
        } else if (isNoteOff || (isNoteOn && velocity === 0)) {
            const noteName = this.midiNoteToName(note);
            const key = document.querySelector(`[data-note="${noteName}"]`);
            if (key && pianoUI) {
                pianoUI.releaseKey(key);
            }
        }
    }
    
    /**
     * Convert MIDI note number to note name
     */
    midiNoteToName(midiNote) {
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const octave = Math.floor(midiNote / 12) - 1;
        const noteIndex = midiNote % 12;
        return notes[noteIndex] + octave;
    }
    
    /**
     * Reset all settings to defaults
     */
    resetSettings() {
        if (confirm('Reset all settings to defaults?')) {
            this.settings = {
                theme: 'light',
                pianoType: 'grand',
                keySize: 100,
                octaveRange: 4,
                showKeyLabels: true,
                reverbLevel: 30,
                masterVolume: 80,
                latencyCompensation: 50,
                midiEnabled: false
            };
            
            this.applySettings();
            this.saveSettings();
            
            Utils.showNotification('Settings reset to defaults', 'success', 2000);
        }
    }
    
    /**
     * Enable audio context
     */
    enableAudio() {
        if (audioEngine) {
            audioEngine.resumeAudioContext();
        }
        
        // Hide warning modal
        const warningModal = document.getElementById('audio-warning');
        if (warningModal) {
            warningModal.classList.remove('active');
        }
        
        Utils.showNotification('Audio enabled', 'success', 2000);
    }
    
    /**
     * Export settings
     */
    exportSettings() {
        const dataStr = JSON.stringify(this.settings, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'piano-settings.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        Utils.showNotification('Settings exported', 'success', 2000);
    }
    
    /**
     * Import settings
     */
    importSettings(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedSettings = JSON.parse(e.target.result);
                this.settings = { ...this.settings, ...importedSettings };
                this.applySettings();
                this.saveSettings();
                
                Utils.showNotification('Settings imported successfully', 'success', 2000);
            } catch (error) {
                Utils.showNotification('Failed to import settings', 'error', 3000);
            }
        };
        reader.readAsText(file);
    }
    
    /**
     * Get current settings
     */
    getSettings() {
        return { ...this.settings };
    }
    
    /**
     * Get system information
     */
    getSystemInfo() {
        return {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            screenSize: `${window.innerWidth}x${window.innerHeight}`,
            audioContext: audioEngine ? (audioEngine.isInitialized ? 'Active' : 'Inactive') : 'Not Available',
            webAudio: !!window.AudioContext || !!window.webkitAudioContext,
            midi: !!navigator.requestMIDIAccess,
            touch: Utils.isTouchDevice(),
            mobile: Utils.isMobile()
        };
    }
}

// Initialize customization manager
const customizationManager = new CustomizationManager();
