const storageKey = "model-register.entries.v1";

function isEntry(entry) {
    return (
        entry &&
        typeof entry.id === "string" &&
        typeof entry.name === "string" &&
        typeof entry.contributor === "string" &&
        typeof entry.description === "string" &&
        typeof entry.createdAt === "string"
    );
}

export function loadEntries() {
    const stored = window.localStorage.getItem(storageKey);
    if (stored === null) {
        return [];
    }

    const entries = JSON.parse(stored);
    if (!Array.isArray(entries)) {
        throw new Error("Stored catalog data is invalid.");
    }

    return entries.filter(isEntry);
}

export function saveEntries(entries) {
    window.localStorage.setItem(storageKey, JSON.stringify(entries));
}
