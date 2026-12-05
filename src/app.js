import { createId, validateEntry } from "./utils/helpers.js";
import { loadEntries, saveEntries } from "./data/state.js";
import { renderEntries } from "./ui/render.js";

const form = document.querySelector("#registration-form");
const contributorInput = document.querySelector("#contributor-name");
const modelInput = document.querySelector("#model-name");
const descriptionInput = document.querySelector("#model-description");
const descriptionCount = document.querySelector("#description-count");
const searchInput = document.querySelector("#model-search");
const modelList = document.querySelector("#model-list");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = emptyState.querySelector("h3");
const emptyDescription = emptyState.querySelector("p");
const totalCount = document.querySelector("#registered-count");
const catalogCount = document.querySelector("#catalog-count");
const formMessage = document.querySelector("#form-message");
const storageWarning = document.querySelector("#storage-warning");

let entries = [];
let storageReady = true;

const setFormMessage = (message, isError = false) => {
    formMessage.textContent = message;
    formMessage.classList.toggle("is-error", isError);
};

const refresh = () => {
    const term = searchInput.value.trim().toLocaleLowerCase();
    const visible = entries
        .filter((entry) =>
            [entry.name, entry.contributor, entry.description].some((value) =>
                value.toLocaleLowerCase().includes(term),
            ),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    totalCount.textContent = entries.length.toLocaleString();
    catalogCount.textContent = `${visible.length} of ${entries.length} ${
        entries.length === 1 ? "entry" : "entries"
    }`;
    renderEntries(visible, list);
    empty.hidden = visible.length !== 0;

    const noMatches = term.length > 0 && entries.length > 0;
    emptyTitle.textContent = noMatches ? "No matching models" : "No models registered yet";
    emptyDescription.textContent = noMatches
        ? "Try another model, contributor, or search term."
        : "Be the first to add a model to this catalog.";
};

descriptionInput.addEventListener("input", () => {
    descriptionCount.textContent = `${descriptionInput.value.length} / 500`;
});
searchInput.addEventListener("input", refresh);

form.addEventListener("submit", (event) => {
    event.preventDefault();
    setFormMessage("");

    const contributor = contributorInput.value.trim();
    const name = modelInput.value.trim();
    const description = descriptionInput.value.trim();
    const validationMessage = validateEntry(contributor, name, description);
    if (validationMessage) {
        setFormMessage(validationMessage, true);
        return;
    }

    if (!storageReady) {
        setFormMessage("The saved catalog could not be loaded, so this entry was not saved.", true);
        return;
    }

    const nextEntries = [
        { id: createId(), contributor, name, description, createdAt: new Date().toISOString() },
        ...entries,
    ];

    try {
        saveEntries(nextEntries);
        entries = nextEntries;
    } catch (error) {
        setFormMessage(error.message || "The entry could not be saved.", true);
        return;
    }

    form.reset();
    searchInput.value = "";
    descriptionCount.textContent = "0 / 500";
    setFormMessage("Your model has been added to this browser's catalog.");
    refresh();
});

try {
    entries = loadEntries();
} catch (error) {
    storageReady = false;
    storageWarning.textContent = error.message || "Saved catalog data could not be loaded.";
    storageWarning.hidden = false;
}

refresh();