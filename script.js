const circle = document.querySelector('.progress-ring__circle');
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;

const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const customTimeInput = document.getElementById('custom-time');

// Setup Ring
circle.style.strokeDasharray = `${circumference} ${circumference}`;
circle.style.strokeDashoffset = 0; // Start full

function setProgress(percent) {
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

// Timer State
let totalTime = 25 * 60; // default 25 mins in seconds
let timeLeft = totalTime;
let timerId = null;
let isRunning = false;

// Audio Context for "Pleasant Chime"
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function playSound() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    // Nice chord-like arpeggio
    const now = audioCtx.currentTime;
    
    // First note
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(523.25, now); // C5
    oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1); // A5
    
    // Envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.1); // Volume ramp up
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1.5); // Fade out
    
    oscillator.start(now);
    oscillator.stop(now + 1.5);
}

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    minutesEl.textContent = minutes.toString().padStart(2, '0');
    secondsEl.textContent = seconds.toString().padStart(2, '0');
    
    // Update progress ring: Starts with offset 0 (FULL) and goes to circumference (EMPTY)
    // Percent remaining
    const percent = (timeLeft / totalTime) * 100;
    
    // We want the ring to depletes, so we set the offset based on `percent` (remaining).
    // If percent is 100 (full time), offset should be 0.
    // If percent is 0 (no time), offset should be circumference.
    // The previously used `setProgress` logic derived from the KI was:
    // offset = circumference - (percent / 100) * circumference -> This makes it 0 at 100%, and C at 0%. Correct.
    setProgress(percent);
}

function startTimer() {
    if (isRunning) {
        clearInterval(timerId);
        isRunning = false;
        startBtn.textContent = 'Start';
        return;
    }
    
    if (timeLeft === 0) {
        // If restarting from 0, reset to initial state first
        timeLeft = totalTime;
    }
    
    // Initialize audio context on user gesture
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    isRunning = true;
    startBtn.textContent = 'Pause';
    
    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerId);
            timeLeft = 0;
            isRunning = false;
            startBtn.textContent = 'Start';
            updateDisplay();
            playSound();
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerId);
    isRunning = false;
    startBtn.textContent = 'Start';
    
    const customMinutes = parseInt(customTimeInput.value);
    if (!isNaN(customMinutes) && customMinutes > 0) {
        totalTime = customMinutes * 60;
    } else {
        totalTime = 25 * 60;
    }
    
    timeLeft = totalTime;
    updateDisplay();
    // Reset ring visually
    setProgress(100);
}

function handleInputChange() {
    const val = parseInt(this.value);
    if (val && val > 0) {
        totalTime = val * 60;
        timeLeft = totalTime; 
        
        if (isRunning) {
            clearInterval(timerId);
            isRunning = false;
            startBtn.textContent = 'Start';
        }
        
        updateDisplay();
        setProgress(100);
    }
}

// Initialize
updateDisplay();
setProgress(100);

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);
customTimeInput.addEventListener('change', handleInputChange);
