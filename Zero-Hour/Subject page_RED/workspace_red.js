document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const videoBtn = document.getElementById('videoBtn');
    const chatContainer = document.getElementById('chatContainer');
    const chatArea = document.getElementById('chatArea');
    const displaySubject = document.getElementById('displaySubject');
    const sidebar = document.getElementById('sidebar');
    
    // NEW Elements for PDF Upload
    const attachBtn = document.getElementById('attachBtn');
    const pdfUpload = document.getElementById('pdfUpload');
    let selectedFile = null;

    let chatHistory = []; 
    const converter = new showdown.Converter();

    // 1. URL Setup
    const urlParams = new URLSearchParams(window.location.search);
    const subject = urlParams.get('subject') || "GENERAL STUDY";
    if(displaySubject) displaySubject.innerText = subject.toUpperCase();

    // 2. Sidebar Toggle
    window.toggleSidebar = () => {
        sidebar.style.marginLeft = (sidebar.style.marginLeft === '0px' || sidebar.style.marginLeft === '') ? '-270px' : '0px';
    };

    // 3. Link to Session.html
    if (videoBtn) {
        videoBtn.onclick = () => {
            videoBtn.style.transform = "scale(0.9)";
            setTimeout(() => window.location.href = 'session.html', 150);
        };
    }

    // --- NEW: PDF Attachment Handling ---
    if (attachBtn && pdfUpload) {
        attachBtn.onclick = () => pdfUpload.click();
        
        pdfUpload.onchange = (e) => {
            if(e.target.files.length > 0) {
                selectedFile = e.target.files[0];
                attachBtn.classList.add('file-attached');
                attachBtn.title = `Attached: ${selectedFile.name}`;
                userInput.placeholder = `Ask about ${selectedFile.name}...`;
            }
        };
    }

    // 4. Chat Logic
    async function handleSend() {
        const msg = userInput.value.trim();
        if (!msg && !selectedFile) return; // Allow sending if just a file is attached

        // UI Updates for User Message
        let displayMsg = msg;
        if (selectedFile) displayMsg = `📄 <b>[PDF Attached: ${selectedFile.name}]</b><br>` + msg;
        
        chatContainer.innerHTML += `<div style="align-self: flex-end; background: #450a0a; padding: 12px 20px; border-radius: 15px 15px 0 15px; border: 1px solid #991b1b; max-width: 80%; margin-bottom: 10px;">${displayMsg}</div>`;
        
        userInput.value = "";
        chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });

        // AI "Processing" UI
        const tempId = "ai-" + Date.now();
        chatContainer.innerHTML += `
            <div id="${tempId}" class="bot-msg">
                <div class="avatar">ZH</div>
                <div class="bubble" style="color: #991b1b; font-style: italic;">Analyzing data streams...</div>
            </div>`;

        try {
            const apiUrlBase = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') 
                ? 'http://localhost:5000' 
                : 'https://your-production-backend-url.com';

            let response;

            // --- ROUTING LOGIC: File vs Text ---
            if (selectedFile) {
                // We have a file! Use FormData to send it
                const formData = new FormData();
                formData.append('document', selectedFile);
                formData.append('prompt', msg || "Summarize the key points of this document.");
                formData.append('theme', 'red');

                response = await fetch(`${apiUrlBase}/api/upload-and-chat`, {
                    method: 'POST',
                    body: formData // Note: FormData automatically sets the correct multipart headers
                });

                // Reset file state after sending
                selectedFile = null;
                attachBtn.classList.remove('file-attached');
                attachBtn.title = "Attach PDF Syllabus/PYQ";
                pdfUpload.value = "";
                userInput.placeholder = "Ask Zero Hour...";

            } else {
                // Standard text chat
                response = await fetch(`${apiUrlBase}/api/chat`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        messages: chatHistory.concat({ role: "user", content: msg }), 
                        subject: subject, 
                        theme: 'red' 
                    })
                });
            }

            const data = await response.json();
            const aiText = data.text || "Connection lost.";
            
            // Render Response
            const botBubble = document.getElementById(tempId).querySelector('.bubble');
            botBubble.style.color = "#fef2f2";
            botBubble.style.fontStyle = "normal";
            botBubble.innerHTML = converter.makeHtml(aiText);

            chatHistory.push({ role: "user", content: msg }, { role: "assistant", content: aiText });
            
        } catch (e) {
            console.error(e);
            document.getElementById(tempId).querySelector('.bubble').innerText = "System Error. Node disconnected.";
        }
        chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
    }

    sendBtn.onclick = handleSend;
    userInput.onkeydown = (e) => { if(e.key === 'Enter') handleSend(); };
});