// Side panel JavaScript for Gemini Side Panel Assistant

const GEMINI_API_KEY = ''; // User needs to set this
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent';

// State
let screenshotQueue = [];
let isRecording = false;
let recordingInterval = null;
let apiKey = '';

// DOM Elements
const chatContainer = document.getElementById('chat-container');
const messageInput = document.getElementById('message-input');
const sendBtn = document.getElementById('send-btn');
const screenshotBtn = document.getElementById('screenshot-btn');
const intervalBtn = document.getElementById('interval-btn');
const recordingIndicator = document.getElementById('recording-indicator');
const queueCount = document.getElementById('queue-count');

// Load API key from storage
chrome.storage.sync.get(['geminiApiKey'], (result) => {
  if (result.geminiApiKey) {
    apiKey = result.geminiApiKey;
  } else {
    // Prompt user for API key if not set
    const userKey = prompt('Please enter your Gemini API key:\n\nYou can get one from: https://aistudio.google.com/apikey');
    if (userKey) {
      apiKey = userKey;
      chrome.storage.sync.set({ geminiApiKey: userKey });
    }
  }
});

// Update queue count display
function updateQueueCount() {
  queueCount.textContent = `Screenshots in queue: ${screenshotQueue.length}`;
}

// Add message to chat
function addMessage(content, isUser = false, imageData = null) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${isUser ? 'user-message' : 'gemini-message'}`;
  
  if (typeof content === 'string') {
    messageDiv.textContent = content;
  } else {
    messageDiv.appendChild(content);
  }
  
  if (imageData) {
    const img = document.createElement('img');
    img.src = imageData;
    img.alt = 'Screenshot';
    messageDiv.appendChild(img);
  }
  
  chatContainer.appendChild(messageDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// Add loading indicator
function addLoadingIndicator() {
  const messageDiv = document.createElement('div');
  messageDiv.className = 'message gemini-message';
  messageDiv.id = 'loading-message';
  const spinner = document.createElement('span');
  spinner.className = 'loading';
  messageDiv.appendChild(spinner);
  messageDiv.appendChild(document.createTextNode(' Gemini is thinking...'));
  chatContainer.appendChild(messageDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
  return messageDiv;
}

// Remove loading indicator
function removeLoadingIndicator() {
  const loadingMsg = document.getElementById('loading-message');
  if (loadingMsg) {
    loadingMsg.remove();
  }
}

// Capture screenshot of current tab
async function captureScreenshot() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const dataUrl = await chrome.tabs.captureVisibleTab(null, { format: 'png' });
    return { success: true, dataUrl, tabId: tab.id };
  } catch (error) {
    console.error('Screenshot capture failed:', error);
    return { success: false, error: error.message };
  }
}

// Send data to Gemini API
async function sendToGemini(parts) {
  if (!apiKey) {
    alert('Please set your Gemini API key first.');
    return null;
  }
  
  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: parts
        }]
      })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'API request failed');
    }
    
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response from Gemini';
  } catch (error) {
    console.error('Gemini API error:', error);
    throw error;
  }
}

// Send text message to Gemini
async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text) return;
  
  addMessage(text, true);
  messageInput.value = '';
  
  const loadingMsg = addLoadingIndicator();
  
  try {
    const response = await sendToGemini([{ text }]);
    removeLoadingIndicator();
    if (response) {
      addMessage(response);
    }
  } catch (error) {
    removeLoadingIndicator();
    addMessage(`Error: ${error.message}`);
  }
}

// Send single screenshot to Gemini
async function sendScreenshot() {
  screenshotBtn.disabled = true;
  
  try {
    const result = await captureScreenshot();
    if (!result.success) {
      addMessage(`Failed to capture screenshot: ${result.error}`);
      return;
    }
    
    addMessage('Sending screenshot...', true, result.dataUrl);
    const loadingMsg = addLoadingIndicator();
    
    try {
      // Convert data URL to base64
      const base64Data = result.dataUrl.split(',')[1];
      
      const response = await sendToGemini([
        { text: 'What do you see in this screenshot?' },
        {
          inline_data: {
            mime_type: 'image/png',
            data: base64Data
          }
        }
      ]);
      
      removeLoadingIndicator();
      if (response) {
        addMessage(response);
      }
    } catch (error) {
      removeLoadingIndicator();
      addMessage(`Error sending to Gemini: ${error.message}`);
    }
  } finally {
    screenshotBtn.disabled = false;
  }
}

// Toggle interval recording
async function toggleRecording() {
  if (isRecording) {
    // Stop recording
    stopRecording();
  } else {
    // Start recording
    startRecording();
  }
}

function startRecording() {
  isRecording = true;
  recordingIndicator.classList.add('active');
  intervalBtn.textContent = '⏹ Stop Recording';
  screenshotQueue = [];
  updateQueueCount();
  
  // Capture screenshot every 1 second
  recordingInterval = setInterval(async () => {
    try {
      const result = await captureScreenshot();
      if (result.success) {
        screenshotQueue.push(result.dataUrl);
        updateQueueCount();
      }
    } catch (error) {
      console.error('Interval screenshot failed:', error);
    }
  }, 1000);
}

function stopRecording() {
  isRecording = false;
  recordingIndicator.classList.remove('active');
  intervalBtn.textContent = '⏱ Start Recording';
  
  if (recordingInterval) {
    clearInterval(recordingInterval);
    recordingInterval = null;
  }
}

// Send queued screenshots to Gemini
async function sendQueuedScreenshots() {
  if (screenshotQueue.length === 0) {
    addMessage('No screenshots in queue.');
    return;
  }
  
  intervalBtn.disabled = true;
  
  try {
    addMessage(`Sending ${screenshotQueue.length} screenshot(s)...`, true);
    const loadingMsg = addLoadingIndicator();
    
    // Prepare all screenshots as parts
    const parts = [
      { text: `I have ${screenshotQueue.length} screenshots taken at 1-second intervals. What can you tell me about them?` }
    ];
    
    // Add each screenshot
    for (const dataUrl of screenshotQueue) {
      const base64Data = dataUrl.split(',')[1];
      parts.push({
        inline_data: {
          mime_type: 'image/png',
          data: base64Data
        }
      });
    }
    
    const response = await sendToGemini(parts);
    removeLoadingIndicator();
    if (response) {
      addMessage(response);
    }
    
    // Clear queue after sending
    screenshotQueue = [];
    updateQueueCount();
  } catch (error) {
    removeLoadingIndicator();
    addMessage(`Error sending to Gemini: ${error.message}`);
  } finally {
    intervalBtn.disabled = false;
  }
}

// Event Listeners
sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

screenshotBtn.addEventListener('click', sendScreenshot);

intervalBtn.addEventListener('click', async () => {
  if (isRecording) {
    stopRecording();
    // Send queued screenshots when stopping
    await sendQueuedScreenshots();
  } else {
    startRecording();
  }
});

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'takeScreenshot') {
    // Pressed 'E' key - add to queue
    captureScreenshot().then((result) => {
      if (result.success) {
        screenshotQueue.push(result.dataUrl);
        updateQueueCount();
        addMessage('Screenshot captured! Press R to send.', true, result.dataUrl);
      }
    });
  } else if (request.action === 'sendQueue') {
    // Pressed 'R' key - send queue
    sendQueuedScreenshots();
  }
});

// Initialize
updateQueueCount();
