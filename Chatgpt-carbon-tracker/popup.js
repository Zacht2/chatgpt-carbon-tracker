// This is our estimated carbon emission per query in grams.
// --- YOU CAN CHANGE THIS VALUE ---
const EMISSIONS_PER_QUERY_G = 0.3;

document.addEventListener("DOMContentLoaded", () => {
  const promptCountEl = document.getElementById("prompt-count");
  const carbonCountEl = document.getElementById("carbon-count");
  const resetButton = document.getElementById("reset-button");

  // Function to update the popup UI
  function updatePopup() {
    chrome.storage.local.get(["promptCount"], (result) => {
      let count = result.promptCount || 0;
      let emissions = count * EMISSIONS_PER_QUERY_G;

      promptCountEl.textContent = count;
      carbonCountEl.textContent = emissions.toFixed(2); // Show 2 decimal places
    });
  }

  // Update the popup when it's first opened
  updatePopup();

  // Add click listener for the reset button
  resetButton.addEventListener("click", () => {
    // Reset count in storage
    chrome.storage.local.set({ promptCount: 0 }, () => {
      // Update the UI
      promptCountEl.textContent = "0";
      carbonCountEl.textContent = "0.0";
      
      // Clear the badge on the extension icon
      chrome.action.setBadgeText({ text: "" });
      
      console.log("Prompt count reset.");
    });
  });
});