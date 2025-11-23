document.addEventListener('DOMContentLoaded', () => {
    const piano = document.getElementById('piano');
    const volumeControl = document.getElementById('volume');
    const volumeValue = document.getElementById('volume-value');
    const octaveControl = document.getElementById('octave');
    const octaveValue = document.getElementById('octave-value');
    
    // Audio context for Web Audio API
    let audioContext;
    
    // Track currently playing notes to prevent continuous sound
    const activeNotes = new Set();
    
    // Piano configuration
    const octaves = 2;
    const startOctave = 3;
    
    // Key mappings for computer keyboard
    const keyMap = {
        'a': 'C', 'w': 'C#', 's': 'D', 'e': 'D#', 'd': 'E', 
        'f': 'F', 't': 'F#', 'g': 'G', 'y': 'G#', 'h': 'A', 
        'u': 'A#', 'j': 'B'
    };
    
    // Create piano keys
    function createPiano() {
        for (let o = 0; o < octaves; o++) {
            const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
            
            notes.forEach((note, index) => {
                const key = document.createElement('div');
                key.classList.add('key');
                
                if (note.includes('#')) {
                    key.classList.add('black-key');
                    key.textContent = note;
                    
                    // Position black keys between white keys
                    const leftPosition = (index * 30) + 370 - (o * 3 * 120); // 40px offset for black key
                    key.style.left = `${leftPosition}px`;
                } else {
                    key.classList.add('white-key');
                    key.textContent = note;
                }
                
                // Set octave and note
                const octave = startOctave + o;
                key.dataset.note = `${note}${octave}`;
                key.dataset.key = Object.keys(keyMap).find(k => keyMap[k] === note) || '';
                
                // Add event listeners
                key.addEventListener('mousedown', () => playNote(key.dataset.note));
                key.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    playNote(key.dataset.note);
                });
                
                // Add active state for visual feedback
                key.addEventListener('mousedown', () => key.classList.add('active'));
                key.addEventListener('touchstart', () => key.classList.add('active'));
                
                key.addEventListener('mouseup', () => key.classList.remove('active'));
                key.addEventListener('mouseleave', () => key.classList.remove('active'));
                key.addEventListener('touchend', () => key.classList.remove('active'));
                
                piano.appendChild(key);
            });
        }
        
        // Add keyboard event listeners
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
    }
    
    // Play note using Web Audio API
    function playNote(note) {
        // Prevent playing the same note again if already playing
        if (activeNotes.has(note)) {
            return;
        }
        
        // Initialize audio context on first interaction
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        // Add note to active notes set
        activeNotes.add(note);
        
        // Calculate frequency based on note
        const frequency = getFrequency(note);
        
        // Create oscillator
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        
        // Set volume
        gainNode.gain.value = volumeControl.value;
        
        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Play the note
        oscillator.start();
        
        // Stop the note after a short duration
        setTimeout(() => {
            oscillator.stop();
            activeNotes.delete(note); // Remove from active notes
        }, 300);
    }
    
    // Calculate frequency for a given note
    function getFrequency(note) {
        // A4 = 440Hz
        const A4 = 440;
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        const noteName = note.slice(0, -1);
        const octave = parseInt(note.slice(-1));
        
        const noteIndex = notes.indexOf(noteName);
        const semitonesFromA4 = (octave - 4) * 12 + (noteIndex - 9); // A is at index 9
        
        return A4 * Math.pow(2, semitonesFromA4 / 12);
    }
    
    // Handle computer keyboard input
    function handleKeyDown(e) {
        const key = e.key.toLowerCase();
        if (keyMap[key]) {
            const octave = parseInt(octaveControl.value);
            const note = `${keyMap[key]}${octave}`;
            
            // Find the corresponding key element
            const keyElement = Array.from(document.querySelectorAll('.key')).find(k => 
                k.dataset.key === key
            );
            
            if (keyElement) {
                // Play the note only if it's not already playing
                if (!activeNotes.has(note)) {
                    playNote(note);
                    
                    // Add active class for visual feedback
                    keyElement.classList.add('active');
                }
            }
        }
    }
    
    function handleKeyUp(e) {
        const key = e.key.toLowerCase();
        if (keyMap[key]) {
            const keyElement = Array.from(document.querySelectorAll('.key')).find(k => 
                k.dataset.key === key
            );
            
            if (keyElement) {
                keyElement.classList.remove('active');
            }
        }
    }
    
    // Update volume display
    volumeControl.addEventListener('input', () => {
        volumeValue.textContent = `${Math.round(volumeControl.value * 100)}%`;
    });
    
    // Update octave display
    octaveControl.addEventListener('input', () => {
        octaveValue.textContent = `Octave: ${octaveControl.value}`;
    });
    
    // Initialize the piano
    createPiano();
});




