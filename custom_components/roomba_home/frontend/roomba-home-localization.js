const SUPPORTED = new Set(["en", "es", "fr", "de", "it"]);
const catalogs = new Map();
const MAINTENANCE_UNITS = {
  minutes: "min", missions: "missions", combo_missions: "combo missions",
  evacs: "emptying cycles", pad_washes_used: "wash cycles", sqft: "m²",
};

export function historyLabel(value) {
  return value ? value.replaceAll("_", " ").replace(/^./, (first) => first.toUpperCase()) : "Unknown";
}

export function maintenanceRemaining(part, t) {
  const unit = MAINTENANCE_UNITS[part.count_type];
  if (part.remaining == null || !unit) return null;
  return `${part.remaining} ${t(unit)}`;
}

export function profileLanguage(hass) {
  const language = hass?.language ?? hass?.locale?.language ?? "en";
  const base = language.toLowerCase().split(/[-_]/)[0];
  return SUPPORTED.has(base) ? base : "en";
}

export function translate(messages, message, ...values) {
  if (message == null) return message;
  const pattern = Object.hasOwn(messages ?? {}, message) ? messages[message] : message;
  return values.length ? pattern.replace(/\{(\d+)\}/g, (token, index) => values[index] ?? token) : pattern;
}

function loadCatalog(language) {
  if (!catalogs.has(language)) {
    const url = new URL(`locales/${language}.json`, import.meta.url);
    const pending = fetch(url).then((response) => {
      if (!response.ok) throw new Error("Could not load the Roomba translation catalog.");
      return response.json();
    }).catch(() => {
      catalogs.delete(language);
      return null;
    });
    catalogs.set(language, pending);
  }
  return catalogs.get(language);
}

export class CardLocale {
  constructor(root) {
    this.root = root;
    this.initialLabels = [];
    this.capture(root);
  }

  capture(element) {
    if (element.nodeName === "STYLE") return;
    for (const name of ["aria-label", "title", "placeholder"]) {
      const original = element.getAttribute?.(name);
      if (original) this.initialLabels.push([element, name, original, original]);
    }
    for (const child of element.childNodes ?? []) {
      if (child.nodeType === 3) {
        const original = child.nodeValue.trim();
        if (original) this.initialLabels.push([child, null, original, child.nodeValue]);
      } else if (child.nodeType === 1) this.capture(child);
    }
  }

  update(hass, apply) {
    const language = profileLanguage(hass);
    if (this.language === language) return;
    this.language = language;
    const finish = (messages) => {
      this.messages = messages;
      for (const entry of this.initialLabels) {
        const [node, attribute, original, previous] = entry;
        if (!this.root.contains(node)) continue;
        const current = attribute ? node.getAttribute(attribute) : node.nodeValue;
        // Attribute values assigned by the card belong to the live view.
        if (current !== previous) continue;
        const translated = current.replace(previous.trim(), () => translate(messages, original));
        if (attribute) node.setAttribute(attribute, translated);
        else node.nodeValue = translated;
        entry[3] = translated;
      }
      apply();
    };
    const request = {};
    this.request = request;
    if (language === "en") finish(null);
    else {
      void loadCatalog(language).then((messages) => {
        if (request === this.request) finish(messages);
      });
    }
  }
}
