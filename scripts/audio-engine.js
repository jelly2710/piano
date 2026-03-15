/**
 * Audio Engine - Handles all audio processing and playback
 * Uses Web Audio API for high-performance, low-latency audio
 */

class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.samples = new Map();
        this.activeSources = new Map();
        this.reverbNode = null;
        this.gainNode = null;
        this.sustain = false;
        this.sustainedNotes = new Set();
        this.isInitialized = false;
        this.currentInstrument = 'grand';
        this.volume = 0.8;
        this.reverbLevel = 0.3;
        this.loadedSamples = new Set();
        
        // Note frequency mapping (A4 = 440Hz)
        this.noteFrequencies = {
            'C': 261.63, 'C#': 277.18, 'D': 293.66, 'D#': 311.13,
            'E': 329.63, 'F': 349.23, 'F#': 369.99, 'G': 392.00,
            'G#': 415.30, 'A': 440.00, 'A#': 466.16, 'B': 493.88
        };
        
        // Initialize audio context on user interaction
        this.initAudioContext();
    }
    
    /**
     * Initialize Web Audio Context (requires user interaction)
     */
    initAudioContext() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
            
            // Create audio nodes
            this.gainNode = this.audioContext.createGain();
            this.gainNode.gain.value = this.volume;
            
            this.reverbNode = this.createReverb();
            
            // Connect nodes
            this.gainNode.connect(this.reverbNode);
            this.reverbNode.connect(this.audioContext.destination);
            
            this.isInitialized = true;
            console.log('Audio Engine initialized');
        } catch (error) {
            console.error('Failed to initialize audio context:', error);
            this.showAudioWarning();
        }
    }
    
    /**
     * Create reverb effect using convolution
     */
    createReverb() {
        const convolver = this.audioContext.createConvolver();
        const reverbGain = this.audioContext.createGain();
        reverbGain.gain.value = this.reverbLevel;
        
        // Create impulse response for reverb
        const duration = 3;
        const decay = 2;
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * duration;
        const impulse = this.audioContext.createBuffer(2, length, sampleRate);
        const leftChannel = impulse.getChannelData(0);
        const rightChannel = impulse.getChannelData(1);
        
        for (let i = 0; i < length; i++) {
            leftChannel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
            rightChannel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
        }
        
        convolver.buffer = impulse;
        convolver.connect(reverbGain);
        reverbGain.connect(this.audioContext.destination);
        
        return convolver;
    }
    
    /**
     * Load piano samples for a specific instrument
     * @param {string} instrument - Instrument type
     * @param {Array} notes - Array of notes to load
     */
    async loadSamples(instrument, notes) {
        if (!this.isInitialized) {
            await this.resumeAudioContext();
        }
        
        const samplePromises = notes.map(note => 
            this.loadSample(instrument, note)
        );
        
        await Promise.all(samplePromises);
        console.log(`Loaded ${notes.length} samples for ${instrument}`);
    }
    
    /**
     * Load individual sample
     */
    async loadSample(instrument, note) {
        const sampleKey = `${instrument}-${note}`;
        
        if (this.loadedSamples.has(sampleKey)) {
            return;
        }
        
        try {
            // In a real implementation, this would load actual audio files
            // For this example, we'll generate synthetic tones
            const buffer = this.generateTone(note);
            this.samples.set(sampleKey, buffer);
            this.loadedSamples.add(sampleKey);
        } catch (error) {
            console.error(`Failed to load sample ${sampleKey}:`, error);
            // Fallback to generated tone
            const buffer = this.generateTone(note);
            this.samples.set(sampleKey, buffer);
        }
    }
    
    /**
     * Generate synthetic tone for demonstration
     * In production, replace with actual sample loading
     */
    generateTone(note) {
        const frequency = this.getFrequency(note);
        const duration = 2;
        const sampleRate = this.audioContext.sampleRate;
        const length = sampleRate * duration;
        const buffer = this.audioContext.createBuffer(2, length, sampleRate);
        
        const leftChannel = buffer.getChannelData(0);
        const rightChannel = buffer.getChannelData(1);
        
        // Create ADSR envelope
        const attackTime = 0.01;
        const decayTime = 0.1;
        const sustainLevel = 0.7;
        const releaseTime = 1.5;
        
        for (let i = 0; i < length; i++) {
            const time = i / sampleRate;
            let envelope = 0;
            
            if (time < attackTime) {
                envelope = time / attackTime;
            } else if (time < attackTime + decayTime) {
                envelope = 1 - (1 - sustainLevel) * ((time - attackTime) / decayTime);
            } else if (time < duration - releaseTime) {
                envelope = sustainLevel;
            } else {
                envelope = sustainLevel * (1 - (time - (duration - releaseTime)) / releaseTime);
            }
            
            // Generate harmonic-rich piano-like tone
            let sample = 0;
            for (let harmonic = 1; harmonic <= 6; harmonic++) {
                const harmonicGain = 1 / (harmonic * 1.2);
                sample += Math.sin(2 * Math.PI * frequency * harmonic * time) * harmonicGain;
            }
            
            // Apply envelope and slight randomization for realism
            sample *= envelope * (0.95 + Math.random() * 0.1);
            
            leftChannel[i] = sample;
            rightChannel[i] = sample * 0.9; // Slight stereo difference
        }
        
        return buffer;
    }
    
    /**
     * Play a specific note
     * @param {string} note - Note name (e.g., 'C4')
     * @param {number} velocity - Note velocity (0-1)
     */
    playNote(note, velocity = 0.8) {
        if (!this.isInitialized) {
            this.resumeAudioContext();
            return;
        }
        
        const sampleKey = `${this.currentInstrument}-${note}`;
        let buffer = this.samples.get(sampleKey);
        
        // If sample not loaded, generate tone
        if (!buffer) {
            buffer = this.generateTone(note);
            this.samples.set(sampleKey, buffer);
        }
        
        // Create source node
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        
        // Create gain node for velocity
        const noteGain = this.audioContext.createGain();
        noteGain.gain.value = velocity;
        
        // Connect nodes
        source.connect(noteGain);
        noteGain.connect(this.gainNode);
        
        // Store reference for stopping
        this.activeSources.set(note, { source, gain: noteGain });
        
        // Start playback
        source.start();
        
        // If sustain is off, schedule stop
        if (!this.sustain) {
            source.stop(this.audioContext.currentTime + 2);
        } else {
            this.sustainedNotes.add(note);
        }
        
        // Clean up after playback
        source.onended = () => {
            this.activeSources.delete(note);
            this.sustainedNotes.delete(note);
        };
        
        return source;
    }
    
    /**
     * Stop playing a note
     */
    stopNote(note) {
        const sourceInfo = this.activeSources.get(note);
        if (sourceInfo) {
            // Fade out to avoid clicks
            sourceInfo.gain.gain.exponentialRampToValueAtTime(
                0.001,
                this.audioContext.currentTime + 0.1
            );
            sourceInfo.source.stop(this.audioContext.currentTime + 0.1);
            this.activeSources.delete(note);
            this.sustainedNotes.delete(note);
        }
    }
    
    /**
     * Stop all playing notes
     */
    stopAllNotes() {
        this.activeSources.forEach((sourceInfo, note) => {
            sourceInfo.source.stop();
        });
        this.activeSources.clear();
        this.sustainedNotes.clear();
    }
    
    /**
     * Toggle sustain pedal
     */
    toggleSustain() {
        this.sustain = !this.sustain;
        
        if (!this.sustain) {
            // Release all sustained notes
            this.sustainedNotes.forEach(note => {
                const sourceInfo = this.activeSources.get(note);
                if (sourceInfo) {
                    sourceInfo.source.stop(this.audioContext.currentTime + 0.5);
                }
            });
            this.sustainedNotes.clear();
        }
        
        return this.sustain;
    }
    
    /**
     * Set reverb level
     */
    setReverb(level) {
        this.reverbLevel = level / 100;
        if (this.reverbNode) {
            // Update reverb gain
            this.reverbNode.nextSibling.gain.value = this.reverbLevel;
        }
    }
    
    /**
     * Set master volume
     */
    setVolume(volume) {
        this.volume = volume / 100;
        if (this.gainNode) {
            this.gainNode.gain.value = this.volume;
        }
    }
    
    /**
     * Change instrument
     */
    setInstrument(instrument) {
        this.currentInstrument = instrument;
        // In production, this would trigger sample loading
    }
    
    /**
     * Get frequency for a note
     */
    getFrequency(note) {
        const noteName = note.replace(/[0-9]/g, '');
        const octave = parseInt(note.match(/\d+/)?.[0]) || 4;
        const baseFrequency = this.noteFrequencies[noteName];
        
        if (!baseFrequency) {
            return 440; // Default to A4
        }
        
        return baseFrequency * Math.pow(2, octave - 4);
    }
    
    /**
     * Resume audio context (required after user interaction)
     */
    async resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
            this.isInitialized = true;
        }
    }
    
    /**
     * Show audio warning modal
     */
    showAudioWarning() {
        const warningModal = document.getElementById('audio-warning');
        if (warningModal) {
            warningModal.classList.add('active');
        }
    }
    
    /**
     * Get audio latency
     */
    getLatency() {
        return this.audioContext ? this.audioContext.baseLatency : 0;
    }
}

// Export singleton instance
const audioEngine = new AudioEngine();
