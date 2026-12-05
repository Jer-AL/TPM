import { formatDate } from "../utils/helpers.js";

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function createEntryCard(entry, index) {
    const article = makeElement("article", "model-card", "");
    const indexLabel = makeElement(
        "span",
        "model-index",
        String(index + 1).padStart(2, "0"),
    );
    indexLabel.setAttribute("aria-hidden", "true");

    const body = makeElement("div", "model-card-body", "");
    const title = makeElement("h3", "model-name", entry.name);
    const description = makeElement("p", "model-description", entry.description);
    const meta = makeElement("div", "model-meta", "");
    const contributor = makeElement(
        "span",
        "model-contributor",
        `Submitted by ${entry.contributor}`,
    );
    const date = makeElement("time", "model-date", formatDate(entry.createdAt));
    date.dateTime = entry.createdAt;

    meta.append(contributor, date);
    body.append(title, description, meta);
    article.append(indexLabel, body);
    return article;
}

export function renderEntries(entries, listElement) {
    listElement.textContent = "";

    for (let i = 0; i < entries.length; i++) {
        listElement.append(createEntryCard(entries[i], i));
    }
}
