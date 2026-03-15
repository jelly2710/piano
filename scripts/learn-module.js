/**
 * Piano Learning Module
 */

class LearnModule {
    constructor() {
        this.currentLesson = 1;
        this.lessons = {
            1: {
                title: "Notes & Keys",
                description: "Learn the names and positions of piano keys",
                exercises: [
                    { type: 'identify', note: 'C4', prompt: "Find and play Middle C" },
                    { type: 'identify', note: 'G4', prompt: "Find and play G above Middle C" },
                    { type: 'sequence', notes: ['C4', 'D4', 'E4'], prompt: "Play the sequence: C, D, E" }
                ],
                completed: false
            },
            2: {
                title: "Basic Scales",
                description: "Learn major and minor scales",
                exercises: [
                    { type: 'scale', scale: 'C Major', notes: ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'] },
                    { type: 'scale', scale: 'A Minor', notes: ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'] }
                ],
                completed: false
            },
            3: {
                title: "Chords",
                description: "Learn basic chords and progressions",
                exercises: [
                    { type: 'chord', chord: 'C Major', notes: ['C4', 'E4', 'G4'] },
                    { type: 'chord', chord: 'G Major', notes: ['G4', 'B4', 'D5'] },
                    { type: 'progression', chords: ['C', 'G', 'Am', 'F'], prompt: "Play the progression: C - G - Am - F" }
                ],
                completed: false
            },
            4: {
                title: "Simple Songs",
                description: "Play your first complete songs",
                exercises: [
                    { type: 'song', name: "Twinkle Twinkle", notes: ['C4', 'C4', 'G4', 'G4', 'A4', 'A4', 'G4'] },
                    { type: 'song', name: "Happy Birthday", notes: ['C4', 'C4', 'D4', 'C4', 'F4', 'E4'] }
                ],
                completed: false
            }
        };
        
        this.currentExercise = 0;
        this.exerciseHistory = [];
        this.isPracticing = false;
        this.currentNotes = [];
        this.noteIndex = 0;
        this.correctNotes = 0;
        
        this.init();
    }
    
    /**
     * Initialize learning module
     */
    init() {
        this.setupEventListeners();
        this.loadLesson(1);
    }
    
    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Lesson navigation
        document.querySelectorAll('.lesson-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const lessonId = parseInt(e.currentTarget.dataset.lesson);
                this.loadLesson(lessonId);
                
                // Update active state
                document.querySelectorAll('.lesson-item').forEach(i => {
                    i.classList.remove('active');
                });
                e.currentTarget.classList.add('active');
            });
        });
        
        // Practice button
        document.querySelector('.practice-btn')?.addEventListener('click', () => {
            this.startPractice();
        });
        
        // Piano key events for learning
        document.addEventListener('keyPlayed', (e) => {
            if (this.isPracticing) {
                this.checkPracticeNote(e.detail.note);
            }
        });
    }
    
    /**
     * Load a lesson
     */
    loadLesson(lessonId) {
        this.currentLesson = lessonId;
        this.currentExercise = 0;
        this.isPracticing = false;
        
        const lesson = this.lessons[lessonId];
        if (!lesson) return;
        
        const lessonContent = document.querySelector('.lesson-content');
        if (!lessonContent) return;
        
        // Update lesson content
        lessonContent.innerHTML = `
            <div class="lesson-view">
                <h3>Lesson ${lessonId}: ${lesson.title}</h3>
                <p>${lesson.description}</p>
                
                <div class="lesson-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                    <span>Progress: 0%</span>
                </div>
                
                <div class="exercise-area">
                    <h4>Exercise ${this.currentExercise + 1} of ${lesson.exercises.length}</h4>
                    <div class="exercise-prompt" id="exercise-prompt">
                        ${this.getExercisePrompt(lesson.exercises[0])}
                    </div>
                    
                    <div class="key-guide" id="key-guide">
                        ${this.generateKeyGuide(lesson.exercises[0])}
                    </div>
                    
                    <div class="exercise-feedback" id="exercise-feedback"></div>
                    
                    <div class="exercise-controls">
                        <button class="btn-secondary" id="prev-exercise">Previous</button>
                        <button class="btn-primary" id="start-exercise">Start Exercise</button>
                        <button class="btn-secondary" id="next-exercise">Next</button>
                    </div>
                </div>
            </div>
        `;
        
        // Setup exercise controls
        this.setupExerciseControls();
    }
    
    /**
     * Get exercise prompt text
     */
    getExercisePrompt(exercise) {
        switch (exercise.type) {
            case 'identify':
                return `<p>${exercise.prompt}</p>`;
            case 'sequence':
                return `<p>${exercise.prompt}</p>`;
            case 'scale':
                return `<p>Play the ${exercise.scale} scale</p>`;
            case 'chord':
                return `<p>Play the ${exercise.chord} chord</p>`;
            case 'song':
                return `<p>Play "${exercise.name}"</p>`;
            default:
                return '<p>Follow the highlighted keys</p>';
        }
    }
    
    /**
     * Generate visual key guide
     */
    generateKeyGuide(exercise) {
        let guideHTML = '<div class="key-guide-container">';
        
        if (exercise.notes) {
            exercise.notes.forEach(note => {
                const isBlack = note.includes('#');
                guideHTML += `
                    <div class="guide-key ${isBlack ? 'black' : 'white'}" data-note="${note}">
                        <span class="guide-note">${note}</span>
                    </div>
                `;
            });
        }
        
        guideHTML += '</div>';
        return guideHTML;
    }
    
    /**
     * Setup exercise controls
     */
    setupExerciseControls() {
        document.getElementById('start-exercise')?.addEventListener('click', () => {
            this.startExercise();
        });
        
        document.getElementById('prev-exercise')?.addEventListener('click', () => {
            this.previousExercise();
        });
        
        document.getElementById('next-exercise')?.addEventListener('click', () => {
            this.nextExercise();
        });
    }
    
    /**
     * Start an exercise
     */
    startExercise() {
        const lesson = this.lessons[this.currentLesson];
        const exercise = lesson.exercises[this.currentExercise];
        
        this.isPracticing = true;
        this.currentNotes = exercise.notes || [];
        this.noteIndex = 0;
        this.correctNotes = 0;
        
        // Highlight first note
        this.highlightCurrentNote();
        
        // Update button
        const startBtn = document.getElementById('start-exercise');
        startBtn.textContent = 'Restart Exercise';
        startBtn.onclick = () => this.restartExercise();
        
        // Show instructions
        const feedback = document.getElementById('exercise-feedback');
        feedback.innerHTML = '<p class="instruction">Play the highlighted note</p>';
        feedback.className = 'exercise-feedback instruction';
    }
    
    /**
     * Highlight current note in guide
     */
    highlightCurrentNote() {
        // Remove previous highlights
        document.querySelectorAll('.guide-key').forEach(key => {
            key.classList.remove('active', 'correct', 'incorrect');
        });
        
        if (this.noteIndex < this.currentNotes.length) {
            const currentNote = this.currentNotes[this.noteIndex];
            const guideKey = document.querySelector(`.guide-key[data-note="${currentNote}"]`);
            if (guideKey) {
                guideKey.classList.add('active');
                
                // Also highlight on actual piano
                this.highlightPianoKey(currentNote);
            }
        }
    }
    
    /**
     * Highlight corresponding piano key
     */
    highlightPianoKey(note) {
        if (pianoUI) {
            pianoUI.highlightKey(note, 2000);
        }
    }
    
    /**
     * Check if played note is correct
     */
    checkPracticeNote(playedNote) {
        if (!this.isPracticing || this.noteIndex >= this.currentNotes.length) return;
        
        const expectedNote = this.currentNotes[this.noteIndex];
        const isCorrect = playedNote === expectedNote;
        
        // Update guide key appearance
        const guideKey = document.querySelector(`.guide-key[data-note="${expectedNote}"]`);
        if (guideKey) {
            guideKey.classList.remove('active');
            guideKey.classList.add(isCorrect ? 'correct' : 'incorrect');
        }
        
        // Provide feedback
        const feedback = document.getElementById('exercise-feedback');
        if (isCorrect) {
            this.correctNotes++;
            feedback.innerHTML = `<p class="correct">✓ Correct! Play next note</p>`;
            feedback.className = 'exercise-feedback correct';
            
            // Play correct sound
            audioEngine.playNote(playedNote, 0.6);
            
            // Move to next note
            this.noteIndex++;
            
            if (this.noteIndex < this.currentNotes.length) {
                setTimeout(() => {
                    this.highlightCurrentNote();
                    feedback.innerHTML = '<p class="instruction">Play the highlighted note</p>';
                    feedback.className = 'exercise-feedback instruction';
                }, 500);
            } else {
                // Exercise completed
                this.completeExercise();
            }
        } else {
            feedback.innerHTML = `<p class="incorrect">✗ Try again. Expected: ${expectedNote}</p>`;
            feedback.className = 'exercise-feedback incorrect';
            
            // Play incorrect sound (lower pitch)
            audioEngine.playNote(expectedNote, 0.4);
        }
    }
    
    /**
     * Complete current exercise
     */
    completeExercise() {
        this.isPracticing = false;
        
        const lesson = this.lessons[this.currentLesson];
        const totalNotes = this.currentNotes.length;
        const accuracy = Math.round((this.correctNotes / totalNotes) * 100);
        
        // Update feedback
        const feedback = document.getElementById('exercise-feedback');
        feedback.innerHTML = `
            <div class="exercise-complete">
                <h4>Exercise Complete!</h4>
                <p>Accuracy: ${accuracy}%</p>
                <p>${this.correctNotes} out of ${totalNotes} notes correct</p>
            </div>
        `;
        feedback.className = 'exercise-feedback complete';
        
        // Update progress
        this.updateProgress();
        
        // Record exercise history
        this.exerciseHistory.push({
            lesson: this.currentLesson,
            exercise: this.currentExercise,
            accuracy: accuracy,
            timestamp: new Date().toISOString()
        });
        
        // Show notification
        Utils.showNotification(`Exercise completed! Accuracy: ${accuracy}%`, 'success', 3000);
    }
    
    /**
     * Update lesson progress
     */
    updateProgress() {
        const lesson = this.lessons[this.currentLesson];
        const totalExercises = lesson.exercises.length;
        const completed = this.currentExercise + 1; // +1 because we just completed current
        
        const progressPercent = Math.round((completed / totalExercises) * 100);
        
        // Update progress bar
        const progressFill = document.querySelector('.lesson-progress .progress-fill');
        const progressText = document.querySelector('.lesson-progress span');
        
        if (progressFill) {
            progressFill.style.width = `${progressPercent}%`;
        }
        if (progressText) {
            progressText.textContent = `Progress: ${progressPercent}%`;
        }
        
        // Mark lesson as completed if all exercises done
        if (completed >= totalExercises) {
            lesson.completed = true;
            this.updateOverallProgress();
        }
    }
    
    /**
     * Update overall learning progress
     */
    updateOverallProgress() {
        const totalLessons = Object.keys(this.lessons).length;
        const completedLessons = Object.values(this.lessons).filter(l => l.completed).length;
        const overallProgress = Math.round((completedLessons / totalLessons) * 100);
        
        // Update main progress tracker
        const progressFill = document.querySelector('.progress-tracker .progress-fill');
        if (progressFill) {
            progressFill.style.width = `${overallProgress}%`;
        }
        
        const progressText = document.querySelector('.progress-tracker span');
        if (progressText) {
            progressText.textContent = `Progress: ${overallProgress}%`;
        }
    }
    
    /**
     * Move to next exercise
     */
    nextExercise() {
        const lesson = this.lessons[this.currentLesson];
        if (this.currentExercise < lesson.exercises.length - 1) {
            this.currentExercise++;
            this.loadLesson(this.currentLesson); // Reload with new exercise
        }
    }
    
    /**
     * Move to previous exercise
     */
    previousExercise() {
        if (this.currentExercise > 0) {
            this.currentExercise--;
            this.loadLesson(this.currentLesson);
        }
    }
    
    /**
     * Restart current exercise
     */
    restartExercise() {
        this.startExercise();
    }
    
    /**
     * Start practice session
     */
    startPractice() {
        // This would initiate a guided practice session
        console.log('Starting practice session...');
        
        // For now, just start the first exercise
        this.startExercise();
    }
    
    /**
     * Get learning statistics
     */
    getStats() {
        const totalExercises = Object.values(this.lessons)
            .reduce((sum, lesson) => sum + lesson.exercises.length, 0);
        
        const completedExercises = this.exerciseHistory.length;
        const averageAccuracy = this.exerciseHistory.length > 0 ?
            this.exerciseHistory.reduce((sum, ex) => sum + ex.accuracy, 0) / this.exerciseHistory.length : 0;
        
        return {
            totalLessons: Object.keys(this.lessons).length,
            completedLessons: Object.values(this.lessons).filter(l => l.completed).length,
            totalExercises: totalExercises,
            completedExercises: completedExercises,
            averageAccuracy: Math.round(averageAccuracy),
            totalPracticeTime: this.calculateTotalPracticeTime()
        };
    }
    
    /**
     * Calculate total practice time
     */
    calculateTotalPracticeTime() {
        // This would calculate from exercise history timestamps
        return '15 min'; // Placeholder
    }
}

// Initialize learning module
const learnModule = new LearnModule();
