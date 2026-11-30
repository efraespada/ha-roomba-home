const assert = require("node:assert/strict");
const { test } = require("node:test");
const { routineReadout, controlReason, displayNumber, issuePriority } = require("../../custom_components/roomba_home/frontend/roomba-home-presentation.js");
const { translate } = require("../../custom_components/roomba_home/frontend/roomba-home-localization.js");
const es = require("../../custom_components/roomba_home/frontend/locales/es.json");
const t = (key, ...values) => translate(es, key, ...values);

test("a routine preview names the ordered destinations, mode and approximate duration without exposing IDs", () => {
  const routine = { region_settings: [{ id: "private:kitchen", mode: "vacuum" }, { id: "private:hall", mode: "mop" }],
    area_names: ["Cocina", "Entrada"], estimate: { duration_minutes: 47.2 }, ordered: false };
  const readout = routineReadout(routine, t, "es");
  assert.match(readout, /Cocina, Entrada/);
  assert.match(readout, /Aspirar \/ Fregar/);
  assert.match(readout, /Roomba elige el orden/);
  assert.match(readout, /48 min/);
  assert.doesNotMatch(readout, /private/);
  assert.match(routineReadout({ ...routine, area_names: [null, null] }, t, "es"), /2 áreas/);
  assert.equal(displayNumber(21.42, "es"), "21,42");
});

test("control restrictions distinguish permissions, cloud freshness and the robot connection", () => {
  assert.match(controlReason({ control_access: "read_only", robot_status: { connected: true } }, t), /solo lectura/);
  assert.match(controlReason({ control_reason: "cloud_unavailable" }, t), /actualizados/);
  assert.match(controlReason({ robot_status: { connected: false } }, t), /sin conexión/);
  assert.match(controlReason({ robot_status: { connected: null } }, t), /Esperando/);
  assert.equal(controlReason({ robot_status: { connected: true } }, t), "");
  assert.ok(issuePriority({ blocking: true }) < issuePriority({ source: "mission" }));
});
