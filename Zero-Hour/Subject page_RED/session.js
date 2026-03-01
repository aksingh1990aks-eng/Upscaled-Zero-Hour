const PK = "366d5261-ca29-4733-9629-5dfd24544bec"; // Your Vapi Public Key
const AID = "2844833b-ad7a-455a-8105-76888a0a5980"; // Your Assistant ID

let vapi = null;
const statusLabel = document.getElementById('statusLabel');
const startBtn = document.getElementById('startBtn');

// 1. Safely Load the Vapi Library
const checkLibrary = setInterval(() => {
    if (window.vapiSDK || window.Vapi) {
        clearInterval(checkLibrary);
        const VapiClass = window.Vapi || window.vapiSDK;
        vapi = new VapiClass(PK);
        statusLabel.innerText = "● LIBRARY_LOADED";
        initHardware();
        setupVapiListeners();
    } else {
        statusLabel.innerText = "● LIBRARY_RETRYING...";
    }
}, 500);

// 2. Initialize Hardware with Fallbacks
async function initHardware() {
    try {
        // Requesting standard video and audio. 
        // Note for AMD Pitch: This is where local NPU noise-cancellation kicks in!
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 1280, height: 720 }, 
            audio: { echoCancellation: true, noiseSuppression: true } 
        });
        document.getElementById('webcam').srcObject = stream;
        statusLabel.innerText = "● HARDWARE_READY";
    } catch (e) {
        console.error("Hardware Error:", e);
        statusLabel.innerText = "● HARDWARE_DENIED";
        statusLabel.style.color = "#ef4444";
        addMsg("ai", "Hardware access denied. Please allow camera and microphone permissions in your browser URL bar and refresh.");
        startBtn.disabled = true;
        startBtn.style.opacity = "0.5";
    }
}

// 3. Robust Event Listeners
function setupVapiListeners() {
    vapi.on('call-start', () => {
        statusLabel.innerText = "● SESSION_ACTIVE";
        statusLabel.style.color = "#22c55e";
        startBtn.style.display = "none";
        addMsg("ai", "Neural Link Established. How are we feeling today?");
    });

    vapi.on('call-end', () => {
        statusLabel.innerText = "● SESSION_ENDED";
        statusLabel.style.color = "#f59e0b";
        startBtn.style.display = "block";
        startBtn.innerText = "RECONNECT";
    });

    vapi.on('error', (e) => {
        console.error("Vapi Error:", e);
        addMsg("ai", "Connection destabilized. Attempting to recover...");
        statusLabel.innerText = "● NETWORK_ERROR";
        statusLabel.style.color = "#ef4444";
    });

    vapi.on('message', (msg) => {
        if (msg.type === 'transcript' && msg.transcriptType === 'final') {
            addMsg(msg.role === 'user' ? 'user' : 'ai', msg.transcript);
        }
    });
}

// 4. Connect Function
function connectAI() {
    if (!vapi) {
        alert("System initializing, please wait a moment...");
        return;
    }
    statusLabel.innerText = "● CONNECTING...";
    statusLabel.style.color = "#f59e0b";
    startBtn.innerText = "CONNECTING...";
    vapi.start(AID);
}

// 5. Chat UI Updater
function addMsg(role, text) {
    const chatLog = document.getElementById('chatLog');
    const div = document.createElement('div');
    div.className = `msg ${role}-msg`;
    div.innerText = text;
    chatLog.appendChild(div);
    
    // Ensure smooth scrolling
    chatLog.scrollTo({ top: chatLog.scrollHeight, behavior: 'smooth' });
}