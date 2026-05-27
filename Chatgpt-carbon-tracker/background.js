// Initialize count on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({ promptCount: 0 });
  console.log("ChatGPT Carbon Tracker installed. Count initialized to 0.");
});

// This is the specific API endpoint ChatGPT uses
const CHATGPT_API_URL = "https://chatgpt.com/backend-api/f/conversation*";

console.log("Service worker started. Listening for requests to:", CHATGPT_API_URL);

// Listen for web requests
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    // We only care about POST requests that have a body
    if (details.method === "POST" && details.requestBody && details.requestBody.raw) {
      
      let bodyString = "";
      try {
        // Decode the raw body (which is an ArrayBuffer) into a string
        bodyString = new TextDecoder().decode(details.requestBody.raw[0].bytes);
      } catch (e) {
        console.log("Could not decode request body", e);
        return; // Not a request we can parse
      }

      // A real prompt submission includes a "messages" key in its JSON payload.
      // A click on the bar sends a POST, but its payload is different.
      // We'll filter for requests that are sending message content.
      if (bodyString.includes('"messages"')) {
        console.log("Actual prompt submission captured.");
        
        // Get the current count from storage
        chrome.storage.local.get(["promptCount"], (result) => {
          if (chrome.runtime.lastError) {
            console.error("Error getting promptCount:", chrome.runtime.lastError);
            return;
          }
          
          let currentCount = result.promptCount || 0;
          let newCount = currentCount + 1;
          console.log(`Updating count from ${currentCount} to ${newCount}`);
          
          // Save the new count
          chrome.storage.local.set({ promptCount: newCount }, () => {
            if (chrome.runtime.lastError) {
              console.error("Error setting new promptCount:", chrome.runtime.lastError);
              return;
            }
            console.log("New count saved successfully.");
            
            // Update the badge text on the extension icon
            chrome.action.setBadgeText({ text: newCount.toString() });
          });
        });
      } else {
        console.log("Ignored POST request (no 'messages' in body).");
      }
    }
  },
  {
    urls: [CHATGPT_API_URL], // Filter for the API URL
    types: ["xmlhttprequest", "other"] 
  },
  ["requestBody"] // <-- This is the magic part! It lets us read the body.
);

// Set initial badge text on browser startup
chrome.runtime.onStartup.addListener(() => {
  chrome.storage.local.get(["promptCount"], (result) => {
    if (chrome.runtime.lastError) {
      console.error("Startup error getting promptCount:", chrome.runtime.lastError);
      return;
    }
    let count = result.promptCount || 0;
    console.log(`Browser started. Setting badge to: ${count}`);
    if (count > 0) {
      chrome.action.setBadgeText({ text: count.toString() });
    }
  });
});