// Background service worker for the Gemini Side Panel Assistant

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Allow opening side panel from any page
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener((command) => {
  if (command === 'take-screenshot') {
    // Notify side panel to take a screenshot
    chrome.runtime.sendMessage({ action: 'takeScreenshot' });
  } else if (command === 'send-queue') {
    // Notify side panel to send queued screenshots
    chrome.runtime.sendMessage({ action: 'sendQueue' });
  }
});

// Handle messages from side panel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'captureTab') {
    captureTabScreenshot(request.tabId).then(sendResponse);
    return true; // Keep message channel open for async response
  }
});

async function captureTabScreenshot(tabId) {
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab(null, {
      format: 'png'
    });
    return { success: true, dataUrl };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
