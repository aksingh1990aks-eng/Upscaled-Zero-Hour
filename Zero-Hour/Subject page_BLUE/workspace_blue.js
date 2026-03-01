document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatContainer = document.getElementById('chatContainer');
    const chatArea = document.getElementById('chatArea');
    const displaySubject = document.getElementById('displaySubject');
    const sidebar = document.getElementById('sidebar');
    const converter = new showdown.Converter();

    // --- 1. Global History Array ---
    let chatHistory = [];

    // --- 2. Setup Subject ---
    const params = new URLSearchParams(window.location.search);
    const subject = params.get('subject') || "Engineering Physics";
    if(displaySubject) displaySubject.innerText = subject.toUpperCase();

    // --- 3. Sidebar Toggle ---
    window.toggleSidebar = () => {
        if (sidebar.style.marginLeft === '0px' || sidebar.style.marginLeft === '') {
            sidebar.style.marginLeft = '-270px';
        } else {
            sidebar.style.marginLeft = '0px';
        }
    };

    // --- 4. Send Function ---
    async function handleSend() {
        const msg = userInput.value.trim();
        if (!msg) return;

        chatHistory.push({ role: "user", content: msg });

        // UI: User Bubble
        chatContainer.innerHTML += `
            <div style="align-self: flex-end; background: #1e3a8a; border: 1px solid #3b82f6; padding: 12px 24px; border-radius: 20px 20px 4px 20px; color: white; max-width: 80%; margin-bottom: 15px; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
                ${msg}
            </div>
        `;
        
        userInput.value = "";
        
        const tempId = "ai-" + Date.now();
        chatContainer.innerHTML += `
            <div id="${tempId}" class="bot-msg" style="margin-bottom: 25px; display: flex; gap: 15px;">
                <div class="avatar" style="background: #2563eb; width: 35px; height: 35px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 900; color: white; flex-shrink: 0;">ZH</div>
                <div class="bubble" style="color: #64748b; font-style: italic; padding-top: 8px;">Consulting the Wise Mentor...</div>
            </div>
        `;
        
        chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });

        try {
            // --- 5. POST with THEME logic ---
            const res = await fetch('http://localhost:5000/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    messages: chatHistory, 
                    subject: subject,
                    theme: 'blue' // Change to 'red' in your workspace_red.js file
                })
            });

            const data = await res.json();
            const aiText = data.text || "I'm having trouble connecting.";

            chatHistory.push({ role: "assistant", content: aiText });

            const botElement = document.getElementById(tempId);
            const bubble = botElement.querySelector('.bubble');
            bubble.style.color = "#e4e4e7";
            bubble.style.fontStyle = "normal";
            bubble.innerHTML = converter.makeHtml(aiText);

        } catch (e) {
            console.error("Fetch Error:", e);
            document.getElementById(tempId).querySelector('.bubble').innerText = "Server Error.";
        }
        
        chatArea.scrollTo({ top: chatArea.scrollHeight, behavior: 'smooth' });
    }

    sendBtn.onclick = handleSend;
    userInput.onkeydown = (e) => { 
        if(e.key === 'Enter') {
            e.preventDefault();
            handleSend(); 
        }
    };
});