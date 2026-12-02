
chrome.commands.onCommand.addListener(async (command) => {
    console.log("PastedIn: Command received", command);

    if (command !== "paste-linkedin") return;

    try {
        const { linkedinUrl } =
            await chrome.storage.local.get("linkedinUrl");

        if (!linkedinUrl) return;

        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab?.id) return;

        const results = await chrome.scripting.executeScript({
            target: {
                tabId: tab.id,
                allFrames: true
            },
            func: insertUrl,
            args: [linkedinUrl]
        });

console.log("PastedIn: Injection results", results);
    } catch (error) {
        console.error("PastedIn:", error);
    }
});

function insertUrl(url) {
    console.log("PastedIn: Frame details", {
        origin: window.location.origin,
        hasFocus: document.hasFocus(),
        isTopFrame: window === window.top
    });

    if (!document.hasFocus()) return;

    const element = document.activeElement;

    console.log("PastedIn: Active element", {
        tag: element?.tagName,
        type: element?.type,
        id: element?.id
    });

    if (!element) return;

    // Only allow supported input types.
    if (element instanceof HTMLInputElement) {
        const allowedTypes = ["text", "url", "search"];

        if (!allowedTypes.includes(element.type)) {
            return;
        }
    }

    // Handle standard inputs and textareas.
    if (
        element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement
    ) {
        if (element.readOnly || element.disabled) return;

        const prototype = element instanceof HTMLInputElement
            ? HTMLInputElement.prototype
            : HTMLTextAreaElement.prototype;

        const setter = Object.getOwnPropertyDescriptor(
            prototype,
            "value"
        ).set;

        const start = element.selectionStart ?? element.value.length;
        const end = element.selectionEnd ?? start;

        const value =
            element.value.slice(0, start) +
            url +
            element.value.slice(end);

        setter.call(element, value);

        if (element.selectionStart !== null) {
            element.setSelectionRange(
                start + url.length,
                start + url.length
            );
        }

        element.dispatchEvent(
            new Event("input", { bubbles: true })
        );
    } else if (element.isContentEditable) {
        document.execCommand("insertText", false, url);
    }
}
