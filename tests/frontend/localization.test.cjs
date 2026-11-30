const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join, resolve } = require("node:path");
const { test } = require("node:test");

const root = resolve(__dirname, "../../custom_components/roomba_home");
const frontend = join(root, "frontend");
const { CardLocale, profileLanguage, translate } = require(join(frontend, "roomba-home-localization.js"));
const languages = ["es", "fr", "de", "it"];

function json(path) {
  return JSON.parse(readFileSync(join(root, path), "utf8"));
}

function leaves(data, prefix = "") {
  return Object.entries(data).flatMap(([key, value]) => {
    const path = prefix + key;
    return typeof value === "string" ? [[path, value]] : leaves(value, path + ".");
  });
}

function placeholders(text) {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

test("profile language takes priority, handles regional variants and falls back to English", () => {
  assert.equal(profileLanguage({ language:"es-ES", locale:{ language: "fr" } }), "es");
  assert.equal(profileLanguage({ locale: { language: "DE_at" } }), "de");
  assert.equal(profileLanguage({ language: "fr-CA" }), "fr");
  assert.equal(profileLanguage({ language: "it" }), "it");
  assert.equal(profileLanguage({ language: "nl" }), "en");
  assert.equal(profileLanguage(), "en");
  assert.equal(translate({ "{0}: {1}": "{1} pour {0}" }, "{0}: {1}", "Étage", 0), "0 pour Étage");
  assert.equal(translate({}, "Charge {0}%", 0), "Charge 0%");
  assert.equal(translate({}, "Unknown message"), "Unknown message");
});

test("service and entity locale files preserve keys and named placeholders", () => {
  const english = new Map(leaves(json("translations/en.json")));
  for (const [path] of leaves(json("strings.json"))) assert.ok(english.has(path), path);
  for (const language of languages) {
    const actual = new Map(leaves(json(`translations/${language}.json`)));
    assert.deepEqual([...actual.keys()].sort(), [...english.keys()].sort());
    for (const [key, message] of english) {
      assert.ok(actual.get(key).trim(), `${language} missing ${key}`);
      assert.deepEqual(placeholders(actual.get(key)), placeholders(message), `${language}: ${key}`);
    }
  }
});

test("all localized dashboard messages and their placeholders ship for each language", () => {
  const source = ["roomba-home-map-card.js", "roomba-home-robot-card.js", "roomba-home-presentation.js"]
    .map((file) => readFileSync(join(frontend, file), "utf8")).join("\n");
  const used = new Set(Array.from(source.matchAll(/\bt\(("(?:[^"\\]|\\.)+")[,)]/g), ([, key]) => JSON.parse(key)));
  const catalogKeys = Object.keys(json("frontend/locales/es.json"));
  const english = new Set([...catalogKeys, ...used]);
  for (const language of languages) {
    const messages = json(`frontend/locales/${language}.json`);
    assert.deepEqual(Object.keys(messages), catalogKeys);
    assert.notEqual(messages.Map, "Map");
    for (const message of english) {
      assert.ok(Object.hasOwn(messages, message), `${language} missing “${message}”`);
      assert.ok(messages[message].trim(), `${language} has an empty translation for “${message}”`);
      assert.deepEqual(placeholders(messages[message]), placeholders(message), `${language}: ${message}`);
    }
  }
});

test("localization ignores stale responses and preserves live attribute text and user names", async (context) => {
  const loads = new Map();
  context.mock.method(globalThis, "fetch", (url) => new Promise((resolve) => {
    loads.set(url.pathname.split("/").at(-1), (messages) => resolve({ ok: true, json: async () => messages }));
  }));
  const label = { nodeType: 3, nodeValue: " Map " };
  const name = { nodeType: 3, nodeValue: "Étage Démo" };
  let title = "Floor plan";
  const control = {
    nodeType: 1, nodeName: "BUTTON",
    getAttribute: (key) => key === "title" ? title : null,
    setAttribute: (_key, value) => { title = value; },
    childNodes: [label, name],
  };
  const root = { childNodes: [control], contains: () => true };
  const card = new CardLocale(root);
  const calls = [];
  card.update({ language: "es" }, () => calls.push("es"));
  card.update({ language: "fr" }, () => calls.push("fr"));
  control.setAttribute("title", "Dynamic title assigned by the map");
  loads.get("fr.json")({ Map: "Carte", "Floor plan": "Plan" });
  loads.get("es.json")({ Map: "Mapa", "Floor plan": "Plano" });
  await new Promise(setImmediate);
  assert.deepEqual(calls, ["fr"]);
  assert.equal(label.nodeValue, " Carte ");
  assert.equal(name.nodeValue, "Étage Démo");
  assert.equal(title, "Dynamic title assigned by the map");

  card.update({ language: "en" }, () => calls.push("en"));
  assert.equal(label.nodeValue, " Map ");
  assert.deepEqual(calls, ["fr", "en"]);
});
