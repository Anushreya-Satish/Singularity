const UI = {
    orbit: document.getElementById('orbit-container'),
    dialogue: document.getElementById('dialogue'),
    mainMask: document.getElementById('center-mask'),
    webcam: document.getElementById('webcam'),
    overlay: document.getElementById('mask-input-overlay'),
    textArea: document.getElementById('mask-description'),
    submitBtn: document.getElementById('submit-mask'),
    vignette: document.getElementById('vignette')
};

let sessionID = localStorage.getItem('singularity_id') || "SING-" + Math.random().toString(36).substr(2, 5).toUpperCase();
localStorage.setItem('singularity_id', sessionID);

let history = JSON.parse(localStorage.getItem(sessionID)) || [];
let revealActive = false;
let currentTarget = null;

const childMessages = [
    "The ice is melting. You are safe now.",
    "The world is ready for your true face.",
    "Every flower on the ground is a truth reclaimed.",
    "The ringing stops when you speak your name.",
    "You are reclaiming your singularity."
];

function init() {
    // Restore history flowers
    history.forEach(() => spawnFlowerAtGround(true));
    
    // Create Precise Orbit
    const radius = 320;
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * (Math.PI * 2);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const m = document.createElement('div');
        m.className = 'mask small-mask';
        m.style.left = `calc(50% + ${x}px - 37px)`;
        m.style.top = `calc(50% + ${y}px - 47px)`;
        
        m.onclick = () => {
            if(revealActive) {
                currentTarget = m;
                UI.overlay.style.display = 'flex';
                UI.textArea.focus();
            }
        };
        UI.orbit.appendChild(m);
    }

    syncVisuals();
    setTimeout(startTypewriter, 1000);
}

function startTypewriter() {
    const lines = ["It's ringing again...", "A crack on this frozen lake.", "Did I lose myself?", "Or did I gain another face?"];
    let l = 0, c = 0;

    function type() {
        if (l < lines.length) {
            if (c < lines[l].length) {
                UI.dialogue.textContent += lines[l][c++];
                setTimeout(type, 80);
            } else {
                setTimeout(() => { UI.dialogue.textContent = ""; c = 0; l++; type(); }, 2000);
            }
        } else {
            activateExperience();
        }
    }
    type();
}

function activateExperience() {
    revealActive = true;
    UI.dialogue.textContent = "THE MASKS ARE HEAVY. NAME THEM TO BLOOM.";
    
    navigator.mediaDevices.getUserMedia({video: true, audio: true}).then(stream => {
        UI.webcam.srcObject = stream;
        setupVoiceRipple(stream);
    }).catch(() => {
        UI.dialogue.textContent = "Webcam required to see your soul.";
    });
}

UI.submitBtn.onclick = () => {
    const val = UI.textArea.value.trim();
    if(!val) return;

    history.push({ text: val, time: new Date().toLocaleTimeString() });
    localStorage.setItem(sessionID, JSON.stringify(history));
    
    UI.overlay.style.display = 'none';
    UI.textArea.value = "";
    
    currentTarget.style.display = 'none';
    spawnFlowerAtGround(false, currentTarget.getBoundingClientRect());
    syncVisuals();
};

function syncVisuals() {
    const progress = history.length / 8;
    UI.mainMask.style.opacity = (0.8 - (progress * 0.8)).toString();
    UI.webcam.style.opacity = (0.2 + (progress * 0.8)).toString();
    UI.webcam.style.filter = `grayscale(${(1 - progress) * 100}%) contrast(1.1)`;
    
    if (history.length > 0) {
        UI.dialogue.textContent = childMessages[Math.floor(Math.random() * childMessages.length)];
    }

    if (history.length >= 8) {
        renderFinale();
    }
}

function renderFinale() {
    UI.dialogue.innerHTML = `
        <div style="animation: pulseGlow 2s infinite;">SINGULARITY RECLAIMED</div>
        <div style="font-size:0.7rem; opacity:0.5; margin-top:5px;">SESSION: ${sessionID}</div>
        <div style="margin-top:15px;">
            <button onclick="viewArchive()">View Archive</button>
            <button onclick="resetSoul()" style="border-color: #444; color: #444;">Return to Void</button>
        </div>
    `;
}

window.viewArchive = () => {
    const log = history.map(h => `[${h.time}] ${h.text}`).join('\n\n');
    alert(`Your Singularities:\n\n${log || "No history found."}`);
};

window.resetSoul = () => {
    if(confirm("This will erase your journey and reset your session. Continue?")) {
        localStorage.clear();
        location.reload();
    }
};

function spawnFlowerAtGround(isInstant, rect = null) {
    const f = document.createElement('div');
    f.className = 'flower-petal';
    const drift = (Math.random() - 0.5) * 450;
    const finalLeft = (window.innerWidth / 2) + drift;
    const finalTop = window.innerHeight * 0.82;

    if(isInstant) {
        f.style.left = finalLeft + 'px';
        f.style.top = finalTop + 'px';
        f.style.opacity = "0.6";
    } else {
        f.style.left = rect.left + 'px';
        f.style.top = rect.top + 'px';
        setTimeout(() => {
            f.style.left = finalLeft + 'px';
            f.style.top = finalTop + 'px';
            f.style.transform = `rotate(${Math.random() * 360}deg)`;
        }, 50);
    }
    document.body.appendChild(f);
}

function setupVoiceRipple(stream) {
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buffer = new Uint8Array(analyser.frequencyBinCount);
    
    function ripple() {
        analyser.getByteFrequencyData(buffer);
        const avg = buffer.reduce((a, b) => a + b) / buffer.length;
        UI.mainMask.style.transform = `translate(-50%, -50%) scale(${1 + avg / 320})`;
        requestAnimationFrame(ripple);
    }
    ripple();
}

document.addEventListener('mousemove', (e) => {
    UI.vignette.style.background = `radial-gradient(circle at ${e.clientX}px ${e.clientY}px, transparent 20%, rgba(0,0,0,0.98) 80%)`;
});

init();