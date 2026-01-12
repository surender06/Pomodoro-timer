class PomodoroTimer {
    constructor() {
        this.modes = {
            focus: 25 * 60,
            short: 5 * 60,
            long: 15 * 60
        };
        this.currentMode = 'focus';
        this.timeLeft = this.modes.focus;
        this.totalTime = this.modes.focus;
        this.isRunning = false;
        this.timerId = null;

        // DOM Elements
        this.timeDisplay = document.getElementById('time');
        this.statusDisplay = document.getElementById('status');
        this.toggleBtn = document.getElementById('toggle-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.toggleIcon = this.toggleBtn.querySelector('i');
        this.circle = document.querySelector('.progress-ring__circle');
        this.modeButtons = document.querySelectorAll('.mode-btn');

        // Ring Props
        this.radius = 140;
        this.circumference = 2 * Math.PI * this.radius;

        // Init
        this.circle.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.circle.style.strokeDashoffset = 0;

        this.addEventListeners();
        this.updateDisplay();
    }

    addEventListeners() {
        this.toggleBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());

        this.modeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mode = e.target.dataset.mode;
                this.switchMode(mode);
            });
        });
    }

    switchMode(mode) {
        this.currentMode = mode;
        this.totalTime = this.modes[mode];
        this.timeLeft = this.totalTime;

        // Update active button
        this.modeButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        // Update status text
        const modeLabels = {
            focus: 'FOCUS',
            short: 'SHORT BREAK',
            long: 'LONG BREAK'
        };
        this.statusDisplay.textContent = modeLabels[mode];

        // Reset timer
        this.pauseTimer();
        this.updateDisplay();
        this.setProgress(0);

        // Optional: Change accent color based on mode (could be added later)
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }

    startTimer() {
        this.isRunning = true;
        this.updateControls();

        this.timerId = setInterval(() => {
            if (this.timeLeft > 0) {
                this.timeLeft--;
                this.updateDisplay();
                this.setProgress();
            } else {
                this.completeTimer();
            }
        }, 1000);
    }

    pauseTimer() {
        this.isRunning = false;
        clearInterval(this.timerId);
        this.updateControls();
    }

    resetTimer() {
        this.pauseTimer();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
        this.setProgress(0); // 0 offset = full circle
    }

    completeTimer() {
        this.pauseTimer();
        // Optional: Play sound or notification
        alert("Focus session complete!");
        this.resetTimer();
    }

    updateControls() {
        if (this.isRunning) {
            this.toggleIcon.classList.replace('ph-play', 'ph-pause');
            this.toggleBtn.setAttribute('aria-label', 'Pause Timer');
        } else {
            this.toggleIcon.classList.replace('ph-pause', 'ph-play');
            this.toggleBtn.setAttribute('aria-label', 'Start Timer');
        }
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        this.timeDisplay.textContent = formattedTime;
        document.title = `${formattedTime} - Focus Flow`;
    }

    setProgress(offsetValue) {
        // defined offset or calculate based on time left
        // stroke-dashoffset: 0 = full, circumference = empty
        // We want it to "deplete" like a pie chart losing a slice or specific path?
        // Usually full -> empty means offset goes from 0 to circumference.

        let offset;
        if (typeof offsetValue === 'number') {
            offset = offsetValue;
        } else {
            const progress = 1 - (this.timeLeft / this.totalTime); // 0 at start, 1 at end
            offset = progress * this.circumference;
        }

        this.circle.style.strokeDashoffset = offset;
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
