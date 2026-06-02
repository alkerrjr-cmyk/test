# Gemini Side Panel Assistant

A Chrome extension that provides a side panel interface for interacting with Gemini 2.0 Flash Lite (formerly known as Gemini 3.1 Flash Lite).

## Features

- **Side Panel Interface**: Click the extension icon to open a side panel chat interface
- **Text Messaging**: Send text messages to Gemini and get responses
- **Screenshot Analysis**: Capture and send screenshots to Gemini for analysis
- **Interval Recording**: Record screenshots every 1 second and send them as a batch
- **Keyboard Shortcuts**:
  - Press **E** to capture a screenshot (adds to queue)
  - Press **R** to send all queued screenshots to Gemini

## Installation

1. **Get a Gemini API Key**:
   - Visit [Google AI Studio](https://aistudio.google.com/apikey)
   - Create an API key (free tier available)

2. **Load the Extension**:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" in the top right corner
   - Click "Load unpacked"
   - Select the folder containing these files

3. **Set Your API Key**:
   - Click the extension icon to open the side panel
   - You'll be prompted to enter your Gemini API key
   - The key will be saved in Chrome's storage for future use

## Usage

### Sending Messages
1. Type your message in the input box at the bottom
2. Click "Send Message" or press Enter

### Sending a Single Screenshot
1. Click the "📸 Send Screenshot" button
2. The extension will capture the current visible tab
3. Gemini will analyze and describe what it sees

### Recording Screenshots (Interval Mode)
1. Click "⏱ Start Recording" to begin capturing screenshots every 1 second
2. A red indicator will show that recording is active
3. Click "⏹ Stop Recording" to stop and automatically send all captured screenshots to Gemini

### Using Keyboard Shortcuts
- **Press E**: Capture a screenshot of the current webpage (adds to queue without sending)
- **Press R**: Send all queued screenshots to Gemini for analysis

## Important Notes

- The extension uses `gemini-2.0-flash-lite` model (the latest name for what was referred to as Gemini 3.1 Flash Lite)
- Screenshots are captured using Chrome's `tabs.captureVisibleTab` API
- The extension does not capture audio - it only captures visual content
- All API calls are made directly from your browser to Google's servers

## File Structure

```
├── manifest.json      # Extension configuration
├── background.js      # Service worker for handling events
├── sidepanel.html     # Side panel UI
├── sidepanel.js       # Side panel logic
└── README.md          # This file
```

## Troubleshooting

- **"Failed to capture screenshot"**: Make sure you're on a regular webpage (not chrome:// pages or the extensions page)
- **API errors**: Verify your API key is valid and you haven't exceeded rate limits
- **Side panel not opening**: Make sure you're using Chrome 114+ which supports the sidePanel API

## Privacy

- Your API key is stored locally in Chrome's sync storage
- Screenshots are sent directly to Google's Gemini API
- No data is collected or stored by this extension beyond what's necessary for functionality
