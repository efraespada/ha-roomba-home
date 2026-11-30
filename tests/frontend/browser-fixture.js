// Real web components and synthetic responses. This fixture never authenticates or opens a socket.
class FixtureCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>:host{display:block;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:12px;color:var(--primary-text-color)}</style><slot></slot>`;
  }
}
customElements.define("ha-card", FixtureCard);
customElements.define("ha-icon", class extends HTMLElement {
  connectedCallback() { this.style.cssText = "display:inline-block;width:var(--mdc-icon-size,20px);height:var(--mdc-icon-size,20px);flex:none"; }
});
await import("/frontend/roomba-home-map-card.js");

const room = (id, name, x) => ({ id: `floor:rid:${id}`, name, kind: "room", polygons: [[[[x, 0], [x + 4, 0], [x + 4, 4], [x, 4], [x, 0]]]] });
const regions = [room("kitchen", "Cocina", 0), room("living", "Salón", 4)];
const geometry = { regions, selection_id: "areas-v1", keep_out: [], virtual_walls: [], no_mop: [], unlinked_zone_count: 0,
  presentation: { walls: [], carpets: [], docks: [[0, 0]] }, furniture: { items: [], destinations: [] } };
const routine = { id: "routine", name: "Normal", editable: true, ordered: true, regions: regions.map(({ id }) => id),
  area_names: regions.map(({ name }) => name), region_settings: regions.map(({ id }) => ({ id, mode: "vacuum_mop", suction_level: 2, wetness_level: 1 })), estimate: { duration_minutes: 47, confidence: "good" } };
const base = (name, classic = false) => ({ robot: name, robot_status: { activity: "docked", connected: true, battery_pct: 100 },
  control_access: "control", control_reason: null, current_mission: null, mission_controls: null, dock_controls: classic ? {} : { wash_mop: { entity_id: "button.fixture_wash", active: false }, dry_mop: { entity_id: "button.fixture_dry", active: false }, empty_bin: { entity_id: "button.fixture_empty", active: false } },
  can_clean_everywhere: true, can_select_routine: !classic, ...(classic ? { classic_actions: ["start"] } : {}),
  dock_supplies: classic ? {} : { clean_water: "no_alert", dirty_water: "no_alert", dust_bag: "no_alert" }, active_errors: [], maintenance_reminders: [],
  map_preview: classic ? null : { key: "floor-v1", name: "Planta principal", orientation: 0,
    geometry: { rooms: regions, docks: [[0, 0]] }, position: { x: 1, y: 1, expires_at: Date.now() / 1000 + 3600 } } });
const report = { mission: { id: "report", started_at: "2026-11-29T10:00:00Z", finished_at: "2026-11-29T10:47:00Z", duration_minutes: 47, area_m2: 21.42, outcome: "incomplete", error_code: 654, map_count: 0, target: "rooms" },
  active_minutes: 2, pause_minutes: 0, charge_minutes: 0, recharges: 0, evacuations: 1, started_at_dock: true, initiator: "rmtApp", modes: { vacuum_mop: { duration_minutes: 47, area_m2: 21.42 } }, rooms: [], zones: [], timeline: [], geometry: null, map_index: 0 };
const stage = document.querySelector("#stage");
const state = window.fixture = { commands: [], overviews: {}, scenario: "fleet" };
const clone = (value) => structuredClone(value);
const snapshot = (overview) => ({ ...clone(overview), map: { id: "floor", version: "v1" }, maps: [{ id: "floor", version: "v1", name: "Planta principal" }],
  inventory_id: "areas-v1", floor_settings: { id: "settings-v1", name: "Planta principal", orientation: 0 }, geometry: clone(geometry),
  cleaning: { modes: ["vacuum", "mop", "vacuum_mop"], default_mode: "vacuum_mop", suction_level: 4, wetness_level: 3, two_pass: true, smart_scrub: true },
  can_manage_schedules: true, can_edit_rooms: false, live: null, live_plan: null, skip_review: null });
const hass = {
  user: { id: "ui-fixture" }, language: "es", locale: { language: "es" },
  states: Object.fromEntries(["juani", "aida", "r2_d2", "gonk"].map((id, index) =>
    [`vacuum.${id}`, { attributes: { friendly_name: ["Juani", "Aida", "R2-D2", "Gonk"][index] } }])),
  connection: { subscribeMessage: async () => () => {} },
  async callWS(query) {
    if (state.scenario === "loading") return new Promise(() => {});
    if (state.scenario === "failure") throw Error("Synthetic read failure");
    const overview = state.overviews[query.entity_id] ?? state.overviews["vacuum.juani"];
    if (query.type === "roomba_home/robot_overview") return { ...clone(overview), ...(!query.include_preview ? { map_preview: null } : {}) };
    if (query.type === "roomba_home/floor_plan") return snapshot(overview);
    if (query.type === "call_service") {
      if (state.scenario === "routine-failure") throw Error("Synthetic routine read failure");
      return { response: { [query.target.entity_id]: { routines: [clone(routine)], schedules: [] } } };
    }
    if (query.type === "roomba_home/mission_history") return query.report_id ? clone(report) : { missions: [clone(report.mission)] };
    if (query.type === "roomba_home/maintenance") return { robot: overview.robot, counters_available: true, parts: [
      { part: "mop_washing_system", part_description: "The system removes dirty water from the roller during mopping. Clean the scraper and dirty-water channel as shown in the guide.", usage: 100, remaining: 0, count_type: "sqft", can_reset: true, maintenance_guide_url: "https://homesupport.irobot.com/" },
      { part: "filter", usage: 12, remaining: 100, count_type: "minutes", can_reset: true },
    ] };
    if (query.type === "roomba_home/robot_help") return { robot: overview.robot, device_guides: {}, manual_url: "https://homesupport.irobot.com/", articles: [{ family: "error", code: 517, url: "https://homesupport.irobot.com/" }], current_articles: [] };
    if (query.type === "roomba_home/mission_route_settings") return { enabled: false, count: 0, can_manage: false };
    return { rooms: [], targets: [], saved: [], routines: [], map_id: "floor", version: "v1" };
  },
  async callService(domain, service, data, target) {
    state.commands.push({ domain, service, data, target });
    document.querySelector("#commands").textContent = JSON.stringify(state.commands, null, 2);
    if (state.scenario === "command-failure") throw Error("Synthetic command failure");
    const overview = state.overviews[target.entity_id];
    const command = data.command ?? service;
    overview.robot_status.activity = command === "pause" ? "paused" : ["dock", "return_to_base"].includes(command) ? "returning" : command === "stop" ? "idle" : "cleaning";
    overview.can_clean_everywhere = false;
    if (overview.classic_actions) overview.classic_actions = command === "pause" ? ["resume", "stop", "return_to_base"] : command === "stop" ? ["start", "return_to_base"] : ["pause", "stop", "return_to_base"];
    else {
      overview.current_mission = { activity: overview.robot_status.activity, mode: "vacuum_mop", elapsed_seconds: 240, cleaned_area_m2: 3.42 };
      overview.mission_controls = { review_id: "mission-v1", commands: command === "pause" ? ["resume", "stop", "dock"] : ["pause", "stop", "dock"] };
    }
    return {};
  },
};

state.show = (scenario) => {
  state.scenario = scenario;
  stage.replaceChildren();
  state.commands = [];
  document.querySelector("#commands").textContent = "";
  state.overviews = Object.fromEntries(["juani", "aida", "r2_d2", "gonk"].map((id, index) => [`vacuum.${id}`, base(["Juani", "Aida", "R2-D2", "Gonk"][index], id === "gonk")]));
  const overview = state.overviews["vacuum.juani"];
  if (scenario === "readonly") Object.assign(overview, { control_access: "read_only", control_reason: "read_only", can_clean_everywhere: false, can_select_routine: false });
  if (scenario === "offline") { overview.robot_status.connected = false; overview.robot_status.battery_pct = null; overview.control_reason = "offline"; overview.can_clean_everywhere = false; }
  if (scenario === "mission") { overview.robot_status.activity = "cleaning"; overview.current_mission = { activity: "cleaning", mode: "vacuum_mop", elapsed_seconds: 600, cleaned_area_m2: 7.2 }; overview.mission_controls = { review_id: "mission-v1", commands: ["pause", "stop", "dock"] }; overview.can_clean_everywhere = false; }
  if (scenario === "alerts" || scenario === "fleet") {
    const fault = scenario === "fleet" ? state.overviews["vacuum.aida"] : overview;
    fault.active_errors = [{ source: "pad_wash", code: 517, reason: "sluice_overflow" }, { source: "refill", code: 451, reason: "dock_tank_level_too_low" }];
    fault.maintenance_reminders = [{ part: "mop_washing_system", category: "maintenance", remaining: 0, count_type: "sqft" }, { part: "filter", category: "replacement", remaining: 0, count_type: "minutes" }];
    state.overviews["vacuum.r2_d2"].maintenance_reminders = [{ part: "mop_roller", category: "replacement", remaining: 0, count_type: "combo_missions" }];
  }
  if (scenario.startsWith("classic")) {
    const classic = state.overviews["vacuum.gonk"];
    classic.robot_status.activity = scenario.endsWith("paused") ? "paused" : "cleaning";
    classic.classic_actions = [scenario.endsWith("paused") ? "resume" : "pause", "stop", "return_to_base"];
  }
  stage.className = scenario === "fleet" ? "fleet" : "";
  const requestedEntity = new URLSearchParams(location.search).get("roomba_entity")?.replace(/^vacuum\./, "");
  const requested = ["juani", "aida", "r2_d2"].includes(requestedEntity) ? requestedEntity : "juani";
  for (const id of scenario === "fleet" ? ["juani", "aida", "r2_d2", "gonk"] : [scenario.startsWith("classic") ? "gonk" : requested]) {
    const workspace = scenario === "workspace";
    const card = document.createElement(workspace ? "roomba-home-map-card" : "roomba-home-robot-card");
    card.setConfig({ entity: `vacuum.${id}`, ...(workspace ? { view: "map" } : { quick_start: id !== "gonk", ...(id !== "gonk" ? { details_path: "/?scenario=workspace" } : {}) }) });
    card.hass = hass;
    stage.append(card);
    state.card = card;
  }
};
document.querySelector("#scenario").onchange = ({ target }) => {
  const url = new URL(location.href); url.search = ""; url.searchParams.set("scenario", target.value); location.assign(url);
};
const scenario = new URLSearchParams(location.search).get("scenario") ?? "fleet";
document.querySelector("#scenario").value = scenario;
state.show(scenario);

// Read-only geometry probes for the manual/browser regression checklist.
state.checkLayout = () => {
  const overflow = [];
  const visit = (root) => {
    for (const element of root.querySelectorAll("*")) {
      const rect = element.getBoundingClientRect();
      if (rect.width && rect.height && ["BUTTON", "A", "SELECT", "INPUT", "SUMMARY"].includes(element.tagName) &&
          (rect.left < -1 || rect.right > innerWidth + 1)) overflow.push({ tag: element.tagName, id: element.id, text: element.textContent.trim().slice(0, 80), x: rect.x, width: rect.width });
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(stage);
  return { width: innerWidth, overflow, commands: state.commands.length };
};
