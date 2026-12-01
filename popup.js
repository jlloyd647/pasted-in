const urlInput = document.getElementById("linkedin-url");
const saveButton = document.getElementById("save-url");
const copyButton = document.getElementById("copy-url");
const status = document.getElementById("status");

// Load the previously saved URL.
async function loadUrl() {
    const { linkedinUrl } = await chrome.storage.local.get("linkedinUrl");

    urlInput.value = linkedinUrl || "";
    copyButton.disabled = !linkedinUrl;
}

// Validate the LinkedIn profile URL.
function isValidUrl(value) {
    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" &&
            ["linkedin.com", "www.linkedin.com"].includes(url.hostname) &&
            /^\/in\/[^/]+\/?$/.test(url.pathname)
        );
    } catch {
        return false;
    }
}

// Save the URL locally.
saveButton.addEventListener("click", async () => {
    const linkedinUrl = urlInput.value.trim();

    if (!isValidUrl(linkedinUrl)) {
        status.textContent = "Please enter a valid LinkedIn profile URL.";
        return;
    }

    try {
        await chrome.storage.local.set({ linkedinUrl });

        status.textContent = "URL saved!";
        copyButton.disabled = false;
    } catch {
        status.textContent = "Unable to save URL.";
    }
});

// Copy the saved URL to the clipboard.
copyButton.addEventListener("click", async () => {
    try {
        const { linkedinUrl } = await chrome.storage.local.get("linkedinUrl");

        if (!linkedinUrl) {
            status.textContent = "Save your URL first.";
            return;
        }

        await navigator.clipboard.writeText(linkedinUrl);
        status.textContent = "Copied!";
    } catch {
        status.textContent = "Unable to copy URL.";
    }
});

loadUrl();