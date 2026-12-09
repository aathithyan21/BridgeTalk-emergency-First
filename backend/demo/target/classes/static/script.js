// ========== STATE ==========
let selectedUserType = null;

// Video recording variables
let mediaStream = null;
let mediaRecorder = null;
let recordedChunks = [];
let recordedBlob = null;

// Blind voice variables
let blindRecognition = null;
let blindStep = 1;
let blindData = {
    name: '',
    age: '',
    phone: '',
    symptoms: '',
    isEmergency: false
};
let isListening = false;

// DOM Elements
const step1 = document.getElementById('step1');
const normalForm = document.getElementById('normalForm');
const deafForm = document.getElementById('deafForm');
const blindForm = document.getElementById('blindForm');
const continueBtn = document.getElementById('continueBtn');

// ========== USER SELECTION ==========
document.querySelectorAll('.user-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.user-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedUserType = btn.dataset.type;
    });
});

continueBtn.addEventListener('click', () => {
    if (!selectedUserType) {
        alert('Please select who you are');
        return;
    }
    
    step1.classList.add('hidden');
    
    if (selectedUserType === 'normal') {
        normalForm.classList.remove('hidden');
        document.getElementById('normalDate').min = new Date().toISOString().split('T')[0];
    } else if (selectedUserType === 'deaf') {
        deafForm.classList.remove('hidden');
    } else if (selectedUserType === 'blind') {
        blindForm.classList.remove('hidden');
        setTimeout(() => startBlindAssistant(), 500);
    }
});

// Back buttons
document.getElementById('backNormal')?.addEventListener('click', () => {
    normalForm.classList.add('hidden');
    step1.classList.remove('hidden');
    document.getElementById('normalBookingForm').reset();
});

document.getElementById('backDeaf')?.addEventListener('click', () => {
    deafForm.classList.add('hidden');
    step1.classList.remove('hidden');
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
    }
    recordedBlob = null;
});

document.getElementById('backBlind')?.addEventListener('click', () => {
    blindForm.classList.add('hidden');
    step1.classList.remove('hidden');
    if (blindRecognition) {
        try { blindRecognition.abort(); } catch(e) {}
        blindRecognition = null;
    }
    isListening = false;
    blindStep = 1;
    blindData = { name: '', age: '', phone: '', symptoms: '', isEmergency: false };
    updateBlindDisplay();
    updateBlindProgress();
});

// ========== BLIND VOICE ASSISTANT ==========
function startBlindAssistant() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        document.getElementById('blindVoiceStatus').innerHTML = '❌ Voice recognition not supported. Please use Google Chrome.';
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    blindRecognition = new SpeechRecognition();
    blindRecognition.continuous = false;
    blindRecognition.interimResults = false;
    blindRecognition.lang = 'en-US';
    
    blindStep = 1;
    blindData = { name: '', age: '', phone: '', symptoms: '', isEmergency: false };
    updateBlindDisplay();
    updateBlindProgress();
    
    askQuestion(1);
}

function askQuestion(step) {
    if (blindRecognition) {
        try { blindRecognition.abort(); } catch(e) {}
    }
    
    let question = '';
    switch(step) {
        case 1: question = "Please tell me your full name."; break;
        case 2: question = "Please tell me your age."; break;
        case 3: question = "Please tell me your 10 digit phone number."; break;
        case 4: question = "Please tell me your symptoms or reason for visit."; break;
        case 5: question = "Is this an emergency? Please say yes or no."; break;
        case 6: question = `Please confirm. Name: ${blindData.name}. Age: ${blindData.age}. Phone: ${blindData.phone}. Symptoms: ${blindData.symptoms.substring(0, 50)}. Emergency: ${blindData.isEmergency ? 'Yes' : 'No'}. Say SUBMIT to book, or say RESTART.`; break;
    }
    
    document.getElementById('blindVoiceStatus').innerHTML = `🎤 ${question}`;
    speakText(question);
    
    setTimeout(() => startListening(step), 500);
}

function startListening(step) {
    if (!blindRecognition) return;
    isListening = true;
    
    try {
        blindRecognition.start();
    } catch(e) {
        console.log("Recognition already started");
    }
    
    const timeout = setTimeout(() => {
        if (isListening) {
            try { blindRecognition.abort(); } catch(e) {}
            document.getElementById('blindVoiceStatus').innerHTML = `⏰ No response. ${getQuestionText(step)}`;
            speakText("I didn't hear you. " + getQuestionText(step));
            setTimeout(() => askQuestion(step), 2000);
        }
    }, 10000);
    
    blindRecognition.onresult = (event) => {
        clearTimeout(timeout);
        isListening = false;
        let spokenText = event.results[0][0].transcript.trim();
        document.getElementById('blindVoiceStatus').innerHTML = `🗣️ You said: "${spokenText}"<br>✅ Processing...`;
        processResponse(step, spokenText);
    };
    
    blindRecognition.onerror = (event) => {
        clearTimeout(timeout);
        isListening = false;
        if (event.error !== 'aborted') {
            document.getElementById('blindVoiceStatus').innerHTML = `❌ Could not hear. ${getQuestionText(step)}`;
            speakText("I couldn't understand. " + getQuestionText(step));
            setTimeout(() => askQuestion(step), 2000);
        }
    };
}

function getQuestionText(step) {
    switch(step) {
        case 1: return "Please tell me your full name.";
        case 2: return "Please tell me your age.";
        case 3: return "Please tell me your phone number.";
        case 4: return "Please tell me your symptoms.";
        case 5: return "Is this an emergency? Say yes or no.";
        case 6: return "Say SUBMIT to book, or RESTART.";
        default: return "";
    }
}

function processResponse(step, text) {
    const lowerText = text.toLowerCase();
    
    switch(step) {
        case 1:
            blindData.name = text.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            updateBlindDisplay();
            speakText(`Name saved as ${blindData.name}.`);
            setTimeout(() => { blindStep = 2; updateBlindProgress(); askQuestion(2); }, 1000);
            break;
        case 2:
            let ageMatch = text.match(/\d+/);
            blindData.age = ageMatch ? ageMatch[0] : text;
            updateBlindDisplay();
            speakText(`Age saved as ${blindData.age}.`);
            setTimeout(() => { blindStep = 3; updateBlindProgress(); askQuestion(3); }, 1000);
            break;
        case 3:
            let phoneMatch = text.match(/\d{10}/);
            blindData.phone = phoneMatch ? phoneMatch[0] : text.replace(/\D/g, '').substring(0, 10);
            updateBlindDisplay();
            speakText(`Phone saved as ${blindData.phone}.`);
            setTimeout(() => { blindStep = 4; updateBlindProgress(); askQuestion(4); }, 1000);
            break;
        case 4:
            blindData.symptoms = text;
            updateBlindDisplay();
            speakText(`Symptoms recorded.`);
            setTimeout(() => { blindStep = 5; updateBlindProgress(); askQuestion(5); }, 1000);
            break;
        case 5:
            blindData.isEmergency = lowerText.includes('yes') || lowerText.includes('emergency');
            updateBlindDisplay();
            speakText(blindData.isEmergency ? "Emergency marked Yes." : "Emergency marked No.");
            setTimeout(() => { blindStep = 6; updateBlindProgress(); askQuestion(6); }, 1000);
            break;
        case 6:
            if (lowerText.includes('submit') || lowerText.includes('book')) {
                submitBlindAppointment();
            } else if (lowerText.includes('restart')) {
                blindStep = 1;
                blindData = { name: '', age: '', phone: '', symptoms: '', isEmergency: false };
                updateBlindDisplay();
                updateBlindProgress();
                speakText("Restarting. Let's begin.");
                setTimeout(() => askQuestion(1), 1500);
            } else {
                speakText("Say SUBMIT or RESTART.");
                setTimeout(() => askQuestion(6), 2000);
            }
            break;
    }
}

function updateBlindProgress() {
    const steps = ['stepName', 'stepAge', 'stepPhone', 'stepSymptoms', 'stepEmergency', 'stepConfirm'];
    steps.forEach((stepId, index) => {
        const element = document.getElementById(stepId);
        if (element) {
            element.classList.remove('active', 'completed');
            if (blindStep === index + 1) element.classList.add('active');
            else if (blindStep > index + 1) element.classList.add('completed');
        }
    });
}

function updateBlindDisplay() {
    const nameSpan = document.querySelector('#summaryName span');
    const ageSpan = document.querySelector('#summaryAge span');
    const phoneSpan = document.querySelector('#summaryPhone span');
    const symptomsSpan = document.querySelector('#summarySymptoms span');
    const emergencySpan = document.querySelector('#summaryEmergency span');
    
    if (nameSpan) nameSpan.innerHTML = blindData.name || '--';
    if (ageSpan) ageSpan.innerHTML = blindData.age || '--';
    if (phoneSpan) phoneSpan.innerHTML = blindData.phone || '--';
    if (symptomsSpan) symptomsSpan.innerHTML = blindData.symptoms.substring(0, 50) || '--';
    if (emergencySpan) emergencySpan.innerHTML = blindData.isEmergency ? '✅ YES' : '❌ No';
}

function speakText(text) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
    }
}

// ========== FIXED: BLIND SUBMISSION WITH BETTER ERROR HANDLING ==========
async function submitBlindAppointment() {
    // Validate all fields
    if (!blindData.name || blindData.name === '--') {
        speakText("Name is missing. Please restart.");
        blindStep = 1;
        updateBlindProgress();
        setTimeout(() => askQuestion(1), 2000);
        return;
    }
    
    if (!blindData.age || blindData.age === '--') {
        speakText("Age is missing. Please restart.");
        blindStep = 2;
        updateBlindProgress();
        setTimeout(() => askQuestion(2), 2000);
        return;
    }
    
    if (!blindData.phone || blindData.phone.length < 10) {
        speakText("Phone number is missing or invalid. Please restart.");
        blindStep = 3;
        updateBlindProgress();
        setTimeout(() => askQuestion(3), 2000);
        return;
    }
    
    if (!blindData.symptoms || blindData.symptoms === '--') {
        speakText("Symptoms are missing. Please restart.");
        blindStep = 4;
        updateBlindProgress();
        setTimeout(() => askQuestion(4), 2000);
        return;
    }
    
    document.getElementById('blindVoiceStatus').innerHTML = '📤 Submitting your appointment...';
    
    const appointmentData = {
        fullName: blindData.name,
        age: parseInt(blindData.age),
        phone: blindData.phone,
        email: '',
        symptoms: blindData.symptoms,
        doctor: '',
        appointmentDate: new Date().toISOString().split('T')[0],
        emergency: blindData.isEmergency
    };
    
    console.log("Submitting blind appointment:", appointmentData);
    
    try {
        // Try multiple possible endpoints
        let response;
        let endpoints = [
            'http://localhost:8080/api/appointments/book',
            'http://localhost:8080/api/appointments/normal',
            'http://localhost:8080/api/book'
        ];
        
        for (let endpoint of endpoints) {
            try {
                console.log("Trying endpoint:", endpoint);
                response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(appointmentData)
                });
                
                if (response.ok) {
                    console.log("Success with endpoint:", endpoint);
                    break;
                }
            } catch(e) {
                console.log("Failed endpoint:", endpoint, e.message);
                continue;
            }
        }
        
        if (!response || !response.ok) {
            throw new Error('Server not responding. Make sure backend is running on port 8080');
        }
        
        const result = await response.json();
        
        speakText(`Appointment confirmed! Your ID is ${result.id}. Thank you.`);
        document.getElementById('blindMessage').className = 'message success';
        document.getElementById('blindMessage').innerHTML = `✅ Appointment Confirmed!<br>ID: ${result.id}<br>${blindData.isEmergency ? '🚨 Emergency priority activated' : 'Confirmation sent'}`;
        
        setTimeout(() => {
            document.getElementById('backBlind').click();
        }, 4000);
        
    } catch (err) {
        console.error("Submission error:", err);
        document.getElementById('blindMessage').className = 'message error';
        document.getElementById('blindMessage').innerHTML = `⚠️ Network Error<br><br>1. Make sure Spring Boot is running:<br>   mvn spring-boot:run<br><br>2. Check backend is on port 8080<br><br>3. Error: ${err.message}`;
        speakText("Network error. Please make sure the backend server is running.");
    }
}

// ========== DEAF VIDEO RECORDING ==========
const videoElement = document.getElementById('videoPreview');
const startCameraBtn = document.getElementById('startCameraBtn');
const startRecordBtn = document.getElementById('startRecordBtn');
const stopRecordBtn = document.getElementById('stopRecordBtn');
const previewRecordBtn = document.getElementById('previewRecordBtn');
const recordStatus = document.getElementById('recordStatus');

async function startCamera() {
    try {
        recordStatus.innerHTML = 'Requesting camera...';
        mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        videoElement.srcObject = mediaStream;
        recordStatus.innerHTML = '✅ Camera ready! Click Record to start.';
        startCameraBtn.disabled = true;
        startRecordBtn.disabled = false;
    } catch (error) {
        recordStatus.innerHTML = '❌ Camera access denied.';
    }
}

function startRecording() {
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'video/webm' });
    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
        recordedBlob = new Blob(recordedChunks, { type: 'video/webm' });
        recordStatus.innerHTML = '✅ Video recorded! Ready to submit.';
        if (previewRecordBtn) previewRecordBtn.disabled = false;
    };
    mediaRecorder.start();
    startRecordBtn.disabled = true;
    stopRecordBtn.disabled = false;
    recordStatus.innerHTML = '🔴 RECORDING...';
}

function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        startRecordBtn.disabled = false;
        stopRecordBtn.disabled = true;
    }
}

function previewRecording() {
    if (recordedBlob) {
        const videoURL = URL.createObjectURL(recordedBlob);
        videoElement.srcObject = null;
        videoElement.src = videoURL;
        videoElement.controls = true;
        recordStatus.innerHTML = '👁️ Preview mode.';
    }
}

if (startCameraBtn) {
    startCameraBtn.addEventListener('click', startCamera);
    startRecordBtn.addEventListener('click', startRecording);
    stopRecordBtn.addEventListener('click', stopRecording);
    if (previewRecordBtn) previewRecordBtn.addEventListener('click', previewRecording);
}

// ========== DEAF FORM SUBMISSION ==========
document.getElementById('submitDeafBtn')?.addEventListener('click', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('deafName').value;
    const age = document.getElementById('deafAge').value;
    const phone = document.getElementById('deafPhone').value;
    const symptoms = document.getElementById('deafSymptoms').value;
    const isEmergency = document.getElementById('deafEmergency').checked;
    
    if (!name || !age || !phone || !symptoms) {
        showDeafMessage('Please fill all fields', 'error');
        return;
    }
    
    if (!recordedBlob) {
        showDeafMessage('Please record video first', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('video', recordedBlob, 'sign-language.webm');
    formData.append('fullName', name);
    formData.append('age', age);
    formData.append('phone', phone);
    formData.append('symptoms', symptoms);
    formData.append('emergency', isEmergency);
    
    try {
        const response = await fetch('http://localhost:8080/api/deaf/request', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const result = await response.json();
            showDeafMessage(`✅ Video submitted! ID: ${result.id}`, 'success');
            setTimeout(() => document.getElementById('backDeaf').click(), 3000);
        } else {
            throw new Error('Submission failed');
        }
    } catch (err) {
        showDeafMessage(`⚠️ Error: ${err.message}`, 'error');
    }
});

function showDeafMessage(msg, type) {
    const msgDiv = document.getElementById('deafMessage');
    msgDiv.innerHTML = msg;
    msgDiv.className = `message ${type}`;
    msgDiv.classList.remove('hidden');
    setTimeout(() => msgDiv.classList.add('hidden'), 5000);
}

// ========== NORMAL FORM SUBMISSION ==========
document.getElementById('normalBookingForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        fullName: document.getElementById('normalName').value,
        age: parseInt(document.getElementById('normalAge').value),
        phone: document.getElementById('normalPhone').value,
        email: document.getElementById('normalEmail').value,
        symptoms: document.getElementById('normalSymptoms').value,
        doctor: document.getElementById('normalDoctor').value,
        appointmentDate: document.getElementById('normalDate').value,
        emergency: document.getElementById('normalEmergency').checked
    };
    
    const msgDiv = document.getElementById('normalMessage');
    
    if (!formData.fullName || !formData.age || !formData.phone || !formData.symptoms) {
        msgDiv.innerHTML = 'Please fill all fields';
        msgDiv.className = 'message error';
        msgDiv.classList.remove('hidden');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8080/api/appointments/book', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            const result = await response.json();
            msgDiv.innerHTML = `✅ Appointment Confirmed! ID: ${result.id}`;
            msgDiv.className = 'message success';
            msgDiv.classList.remove('hidden');
            setTimeout(() => document.getElementById('backNormal').click(), 3000);
        } else {
            throw new Error('Booking failed');
        }
    } catch (err) {
        msgDiv.innerHTML = `⚠️ Error: ${err.message}`;
        msgDiv.className = 'message error';
        msgDiv.classList.remove('hidden');
    }
});