// ========== BLIND VOICE WITH GOOGLE SPEECH (COMPLETE) ==========
let currentStep = 1;
let isRecordingVoice = false;
let mediaRecorderVoice = null;
let audioChunks = [];

async function startGoogleVoiceRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderVoice = new MediaRecorder(stream);
        audioChunks = [];
        
        mediaRecorderVoice.ondataavailable = (event) => {
            if (event.data.size > 0) audioChunks.push(event.data);
        };
        
        mediaRecorderVoice.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const formData = new FormData();
            formData.append('audio', audioBlob);
            
            document.getElementById('blindVoiceStatus').innerHTML = '🔄 Processing your voice with Google...';
            
            try {
                const response = await fetch('http://localhost:8080/api/voice/recognize', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                
                if (result.success) {
                    document.getElementById('blindVoiceStatus').innerHTML = `🗣️ You said: "${result.transcript}"`;
                    processResponse(currentStep, result.transcript);
                } else {
                    throw new Error(result.error || "Recognition failed");
                }
            } catch (err) {
                console.log("Google Speech error, falling back to Web Speech:", err);
                document.getElementById('blindVoiceStatus').innerHTML = `⚠️ Using fallback mode. ${getQuestionText(currentStep)}`;
                // Fallback to Web Speech API
                startListeningWithFallback(currentStep);
            }
            
            stream.getTracks().forEach(track => track.stop());
        };
        
        mediaRecorderVoice.start();
        isRecordingVoice = true;
        
        // Show recording indicator
        document.getElementById('blindVoiceStatus').innerHTML = '🔴 Recording... Please speak clearly (5 seconds)';
        
        // Auto-stop after 5 seconds
        setTimeout(() => {
            if (mediaRecorderVoice && mediaRecorderVoice.state === 'recording') {
                mediaRecorderVoice.stop();
                isRecordingVoice = false;
            }
        }, 5000);
        
    } catch (err) {
        console.error("Microphone error:", err);
        document.getElementById('blindVoiceStatus').innerHTML = '❌ Microphone access denied. Please allow microphone.';
        // Fallback to Web Speech
        setTimeout(() => startListeningWithFallback(currentStep), 2000);
    }
}

// Fallback Web Speech API (if Google fails)
function startListeningWithFallback(step) {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        document.getElementById('blindVoiceStatus').innerHTML = '❌ Voice not supported. Please type manually.';
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const fallbackRecognition = new SpeechRecognition();
    fallbackRecognition.continuous = false;
    fallbackRecognition.interimResults = false;
    fallbackRecognition.lang = 'en-US';
    
    document.getElementById('blindVoiceStatus').innerHTML = `🎤 ${getQuestionText(step)} (Fallback mode)`;
    
    try {
        fallbackRecognition.start();
        
        fallbackRecognition.onresult = (event) => {
            const text = event.results[0][0].transcript.trim();
            document.getElementById('blindVoiceStatus').innerHTML = `🗣️ You said: "${text}"`;
            processResponse(step, text);
        };
        
        fallbackRecognition.onerror = () => {
            document.getElementById('blindVoiceStatus').innerHTML = `❌ Could not hear. ${getQuestionText(step)}`;
            setTimeout(() => startListeningWithFallback(step), 2000);
        };
    } catch(e) {
        document.getElementById('blindVoiceStatus').innerHTML = `❌ Error. ${getQuestionText(step)}`;
        setTimeout(() => startListeningWithFallback(step), 2000);
    }
}

// Modified askQuestion for Google Speech
function askQuestionWithGoogle(step) {
    currentStep = step;
    
    document.getElementById('blindVoiceStatus').innerHTML = `
        🎤 ${getQuestionText(step)}
        <br><button id="speakNowBtn" class="voice-action-btn">🎙️ Click & Speak</button>
    `;
    speakText(getQuestionText(step));
    
    const speakBtn = document.getElementById('speakNowBtn');
    if (speakBtn) {
        // Remove old listener to avoid duplicates
        const newBtn = speakBtn.cloneNode(true);
        speakBtn.parentNode.replaceChild(newBtn, speakBtn);
        newBtn.onclick = () => {
            document.getElementById('blindVoiceStatus').innerHTML = `🔴 Listening... ${getQuestionText(step)}`;
            startGoogleVoiceRecording();
        };
    }
}

// Helper function for question text
function getQuestionText(step) {
    switch(step) {
        case 1: return "Please say your full name.";
        case 2: return "Please say your age.";
        case 3: return "Please say your 10-digit phone number.";
        case 4: return "Please describe your symptoms.";
        case 5: return "Is this an emergency? Say yes or no.";
        case 6: return "Confirm details. Say submit or restart.";
        default: return "";
    }
}

// Override the original startBlindAssistant to use Google Speech
function startBlindAssistant() {
    blindStep = 1;
    blindData = { name: '', age: '', phone: '', symptoms: '', isEmergency: false };
    updateBlindDisplay();
    updateBlindProgress();
    askQuestionWithGoogle(1);
}