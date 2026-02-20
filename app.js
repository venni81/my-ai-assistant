// AI Assistant Application
class AIAssistant {
    constructor() {
        this.synth = window.speechSynthesis;
        this.recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        this.recognition.continuous = true;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';
        
        this.isListening = false;
        this.isSpeaking = false;
        this.currentChat = null;
        this.chats = JSON.parse(localStorage.getItem('chats')) || [];
        this.settings = JSON.parse(localStorage.getItem('settings')) || {
            name: 'My AI',
            voice: null,
            background: 'dark'
        };
        
        this.wakeWord = 'hey assistant';
        this.emotions = {
            happy: { emoji: '😊', words: ['happy', 'great', 'awesome', 'excellent', 'good', 'love', 'wonderful'] },
            sad: { emoji: '😢', words: ['sad', 'cry', 'upset', 'depressed', 'unhappy', 'sorry'] },
            angry: { emoji: '😠', words: ['angry', 'mad', 'furious', 'hate', 'annoyed'] },
            surprised: { emoji: '😲', words: ['wow', 'amazing', 'unbelievable', 'shocked', 'surprised'] },
            neutral: { emoji: '😐', words: [] }
        };
        
        this.init();
    }
    
    init() {
        this.loadSettings();
        this.loadChats();
        this.setupVoiceRecognition();
        this.setupSpeechSynthesis();
        
        // Start wake word detection
        this.startWakeWordDetection();
    }
    
    loadSettings() {
        document.getElementById('aiName').textContent = this.settings.name;
        document.getElementById('settingName').value = this.settings.name;
        document.body.style.background = this.getBackground(this.settings.background);
        
        // Load voices
        this.loadVoices();
    }
    
    getBackground(type) {
        const backgrounds = {
            dark: 'linear-gradient(135deg, #0a0a1a, #1a1a2e)',
            blue: 'linear-gradient(135deg, #1e3c72, #2a5298)',
            purple: 'linear-gradient(135deg, #2d1b4e, #1a1a2e)',
            ocean: 'linear-gradient(135deg, #0f2027, #203a43, #2c5364)'
        };
        return backgrounds[type] || backgrounds.dark;
    }
    
    loadVoices() {
        const voiceSelect = document.getElementById('voiceSelect');
        const voices = this.synth.getVoices();
        
        voiceSelect.innerHTML = voices.map((voice, i) => 
            `<option value="${i}">${voice.name} (${voice.lang})</option>`
        ).join('');
        
        if (this.settings.voice !== null) {
            voiceSelect.value = this.settings.voice;
        }
    }
    
    setupVoiceRecognition() {
        this.recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
            console.log('Heard:', transcript);
            
            if (transcript.includes(this.wakeWord)) {
                this.respondToWakeWord();
            } else if (this.isListening) {
                document.getElementById('userInput').value = transcript;
                this.processMessage(transcript);
                this.stopListening();
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                this.startWakeWordDetection();
            }
        };
        
        this.recognition.onend = () => {
            if (!this.isListening) {
                this.startWakeWordDetection();
            }
        };
    }
    
    setupSpeechSynthesis() {
        this.synth.onvoiceschanged = () => this.loadVoices();
    }
    
    startWakeWordDetection() {
        try {
            this.recognition.start();
            console.log('Listening for wake word...');
        } catch (e) {
            console.log('Recognition already started');
        }
    }
    
    respondToWakeWord() {
        this.isListening = true;
        document.getElementById('aiAvatar').classList.add('listening');
        document.getElementById('aiStatus').textContent = 'Listening...';
        this.speak('Yes, I\'m listening. How can I help you?');
    }
    
    stopListening() {
        this.isListening = false;
        document.getElementById('aiAvatar').classList.remove('listening');
        document.getElementById('aiStatus').textContent = 'Online';
    }
    
    toggleVoice() {
        const btn = document.getElementById('voiceBtn');
        if (this.isListening) {
            this.stopListening();
            btn.classList.remove('active');
        } else {
            this.isListening = true;
            btn.classList.add('active');
            document.getElementById('aiAvatar').classList.add('listening');
            document.getElementById('aiStatus').textContent = 'Listening...';
        }
    }
    
    detectEmotion(text) {
        for (const [emotion, data] of Object.entries(this.emotions)) {
            if (emotion === 'neutral') continue;
            for (const word of data.words) {
                if (text.toLowerCase().includes(word)) {
                    return { emotion, emoji: data.emoji };
                }
            }
        }
        return { emotion: 'neutral', emoji: '😐' };
    }
    
    processMessage(text) {
        const emotion = this.detectEmotion(text);
        document.getElementById('emotionBadge').textContent = `${emotion.emoji} ${emotion.emotion.charAt(0).toUpperCase() + emotion.emotion.slice(1)}`;
        
        this.addMessage(text, true);
        
        // Generate AI response
        const response = this.generateResponse(text, emotion);
        
        setTimeout(() => {
            this.addMessage(response, false);
            this.speak(response);
        }, 500);
        
        this.saveChat(text, response);
    }
    
    generateResponse(input, emotion) {
        const text = input.toLowerCase();
        
        // Time
        if (text.includes('time')) {
            return `The current time is ${new Date().toLocaleTimeString()}`;
        }
        
        // Date
        if (text.includes('date') || text.includes('day')) {
            return `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`;
        }
        
        // Emotion responses
        if (emotion.emotion === 'happy') {
            return "I'm glad you're feeling happy! That's wonderful to hear!";
        }
        if (emotion.emotion === 'sad') {
            return "I'm sorry you're feeling sad. I'm here for you if you want to talk.";
        }
        if (emotion.emotion === 'angry') {
            return "I can sense you're upset. Take a deep breath. How can I help?";
        }
        
        // Greetings
        if (text.includes('hello') || text.includes('hi')) {
            return `Hello! I'm ${this.settings.name}. How can I assist you today?`;
        }
        
        // Name
        if (text.includes('your name')) {
            return `My name is ${this.settings.name}. You can change it in settings!`;
        }
        
        // Joke
        if (text.includes('joke')) {
            const jokes = [
                "Why don't scientists trust atoms? Because they make up everything!",
                "Why did the scarecrow win an award? He was outstanding in his field!",
                "What do you call a fake noodle? An impasta!",
                "Why don't eggs tell jokes? They'd crack each other up!"
            ];
            return jokes[Math.floor(Math.random() * jokes.length)];
        }
        
        // Calculator
        if (text.match(/[\d\+\-\*\/\(\)]+/)) {
            try {
                const expression = text.replace(/[^\d\+\-\*\/\(\)\.]/g, '');
                const result = eval(expression);
                return `The result is ${result}`;
            } catch {
                return "I couldn't calculate that. Please try again.";
            }
        }
        
        // Weather
        if (text.includes('weather')) {
            return "I don't have live weather data, but you can check weather.com for accurate forecasts!";
        }
        
        // Help
        if (text.includes('help')) {
            return "I can tell you the time and date, do calculations, tell jokes, detect your emotions, and chat with you. Just ask!";
        }
        
        // Default response
        const defaults = [
            "That's interesting! Tell me more.",
            "I understand. What else would you like to talk about?",
            "I'm here to help. What can I do for you?",
            "Thanks for sharing that with me!"
        ];
        return defaults[Math.floor(Math.random() * defaults.length)];
    }
    
    speak(text) {
        if (this.synth.speaking) {
            this.synth.cancel();
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = this.synth.getVoices();
        
        if (this.settings.voice !== null && voices[this.settings.voice]) {
            utterance.voice = voices[this.settings.voice];
        }
        
        utterance.rate = 1;
        utterance.pitch = 1;
        
        utterance.onstart = () => {
            this.isSpeaking = true;
            document.getElementById('aiAvatar').classList.add('speaking');
        };
        
        utterance.onend = () => {
            this.isSpeaking = false;
            document.getElementById('aiAvatar').classList.remove('speaking');
        };
        
        this.synth.speak(utterance);
    }
    
    addMessage(text, isUser) {
        const container = document.getElementById('chatContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user' : 'ai'}`;
        
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        messageDiv.innerHTML = `
            ${text}
            <div class="message-time">${time}</div>
        `;
        
        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }
    
    saveChat(userMsg, aiMsg) {
        if (!this.currentChat) {
            this.currentChat = {
                id: Date.now(),
                title: userMsg.substring(0, 30) + '...',
                date: new Date().toISOString(),
                messages: []
            };
            this.chats.unshift(this.currentChat);
        }
        
        this.currentChat.messages.push(
            { role: 'user', text: userMsg, time: new Date().toISOString() },
            { role: 'ai', text: aiMsg, time: new Date().toISOString() }
        );
        
        localStorage.setItem('chats', JSON.stringify(this.chats));
        this.loadChats();
    }
    
    loadChats() {
        const list = document.getElementById('chatList');
        list.innerHTML = this.chats.map(chat => `
            <div class="chat-item ${chat.id === this.currentChat?.id ? 'active' : ''}" onclick="loadChat(${chat.id})">
                <div class="chat-item-title">${chat.title}</div>
                <div class="chat-item-date">${new Date(chat.date).toLocaleDateString()}</div>
            </div>
        `).join('');
    }
    
    handleFileUpload(event) {
        const files = event.target.files;
        const preview = document.getElementById('filePreview');
        
        for (const file of files) {
            const tag = document.createElement('div');
            tag.className = 'file-tag';
            tag.innerHTML = `📎 ${file.name} <span onclick="this.parentElement.remove()">✕</span>`;
            preview.appendChild(tag);
        }
    }
}

// Global functions
let assistant;

document.addEventListener('DOMContentLoaded', () => {
    assistant = new AIAssistant();
    
    // Register Service Worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker registered'))
            .catch(err => console.log('Service Worker failed', err));
    }
});

function sendMessage() {
    const input = document.getElementById('userInput');
    const text = input.value.trim();
    if (text) {
        assistant.processMessage(text);
        input.value = '';
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function toggleVoice() {
    assistant.toggleVoice();
}

function handleFileUpload(event) {
    assistant.handleFileUpload(event);
}

function startNewChat() {
    assistant.currentChat = null;
    document.getElementById('chatContainer').innerHTML = `
        <div class="welcome-message">
            <h2>New Conversation</h2>
            <p>Say "Hey Assistant" or type your message</p>
        </div>
    `;
    document.getElementById('filePreview').innerHTML = '';
    assistant.loadChats();
}

function loadChat(chatId) {
    const chat = assistant.chats.find(c => c.id === chatId);
    if (chat) {
        assistant.currentChat = chat;
        const container = document.getElementById('chatContainer');
        container.innerHTML = '';
        
        for (const msg of chat.messages) {
            assistant.addMessage(msg.text, msg.role === 'user');
        }
        
        assistant.loadChats();
    }
}

function openSettings() {
    document.getElementById('settingsModal').classList.add('active');
}

function closeSettings() {
    document.getElementById('settingsModal').classList.remove('active');
}

function setBackground(type) {
    document.querySelectorAll('.bg-option').forEach(opt => opt.classList.remove('selected'));
    event.target.classList.add('selected');
    assistant.settings.background = type;
    document.body.style.background = assistant.getBackground(type);
}

function saveSettings() {
    assistant.settings.name = document.getElementById('settingName').value;
    assistant.settings.voice = document.getElementById('voiceSelect').value;
    
    localStorage.setItem('settings', JSON.stringify(assistant.settings));
    
    document.getElementById('aiName').textContent = assistant.settings.name;
    
    closeSettings();
    assistant.speak('Settings saved!');
}
