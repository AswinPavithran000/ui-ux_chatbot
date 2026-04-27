document.addEventListener('DOMContentLoaded', () => {
    // Initialize Particles.js
    particlesJS('particles-js', {
        particles: {
            number: { value: 80, density: { enable: true, value_area: 800 } },
            color: { value: '#3b82f6' },
            shape: { type: 'circle' },
            opacity: { value: 0.5, random: false, anim: { enable: false } },
            size: { value: 3, random: true, anim: { enable: false } },
            line_linked: {
                enable: true,
                distance: 150,
                color: '#3b82f6',
                opacity: 0.4,
                width: 1
            },
            move: {
                enable: true,
                speed: 2,
                direction: 'none',
                random: false,
                straight: false,
                out_mode: 'out',
                bounce: false,
                attract: { enable: false, rotateX: 600, rotateY: 1200 }
            }
        },
        interactivity: {
            detect_on: 'canvas',
            events: {
                onhover: { enable: true, mode: 'grab' },
                onclick: { enable: true, mode: 'push' },
                resize: true
            },
            modes: {
                grab: { distance: 140, line_linked: { opacity: 1 } },
                bubble: { distance: 400, size: 40, duration: 2, opacity: 8, speed: 3 },
                repulse: { distance: 200, duration: 0.4 },
                push: { particles_nb: 4 },
                remove: { particles_nb: 2 }
            }
        },
        retina_detect: true
    });

    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatWindow = document.getElementById('chat-window');

    let chatHistory = [];

    // Make sure marked uses github flavored markdown
    marked.setOptions({
        gfm: true,
        breaks: true
    });

    function addMessage(content, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';

        if (type === 'bot' || type === 'system') {
            messageContent.innerHTML = marked.parse(content);
        } else {
            messageContent.textContent = content; // User input should be safe text
        }

        messageDiv.appendChild(messageContent);
        chatWindow.appendChild(messageDiv);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    function addTypingIndicator() {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message bot-message typing-container`;
        messageDiv.id = 'typing-indicator';

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content typing-indicator';

        messageContent.innerHTML = `
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        `;

        messageDiv.appendChild(messageContent);
        chatWindow.appendChild(messageDiv);
        chatWindow.scrollTop = chatWindow.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const message = userInput.value.trim();
        if (!message) return;

        // Add user message to chat
        addMessage(message, 'user');
        chatHistory.push({ role: "user", parts: [{ text: message }] });
        userInput.value = '';

        // Show typing indicator
        addTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message, history: chatHistory })
            });

            removeTypingIndicator();

            if (!response.ok) {
                const data = await response.json();
                addMessage(`**Error**: ${data.error}`, 'bot');
                chatHistory.pop();
                return;
            }

            // Create an empty message for the incoming stream
            const messageDiv = document.createElement('div');
            messageDiv.className = `message bot-message`;
            const messageContent = document.createElement('div');
            messageContent.className = 'message-content';
            messageDiv.appendChild(messageContent);
            chatWindow.appendChild(messageDiv);
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let fullResponse = "";
            let buffer = "";

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                buffer += decoder.decode(value, { stream: true });
                let lines = buffer.split('\n');
                buffer = lines.pop(); // Keep incomplete line in buffer
                
                for (let line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.substring(6));
                            if (data.error) {
                                fullResponse += `\n**Error**: ${data.error}`;
                            } else if (data.text) {
                                fullResponse += data.text;
                            }
                            messageContent.innerHTML = marked.parse(fullResponse);
                            chatWindow.scrollTop = chatWindow.scrollHeight;
                        } catch (e) {
                            console.error("Parse error:", e);
                        }
                    }
                }
            }
            
            chatHistory.push({ role: "model", parts: [{ text: fullResponse }] });

        } catch (error) {
            removeTypingIndicator();
            addMessage(`**Connection Error**: Failed to connect to the server.`, 'bot');
        }
    });
});
