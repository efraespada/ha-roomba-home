import { CardLocale, historyLabel, maintenanceRemaining, translate } from "./roomba-home-localization.js";
import { floorProjection, mapBounds } from "./roomba-home-geometry.js";

const ACTIVITIES = {
  idle: "Idle", docked: "At dock", cleaning: "Cleaning", paused: "Paused",
  returning: "Returning to dock", error: "Needs attention", mapping: "Mapping",
};

const CLASSIC_ACTIONS = {
  start: ["Start cleaning", "start"],
  resume: ["Resume mission", "start"],
  pause: ["Pause mission", "pause"],
  stop: ["Stop cleaning", "stop"],
  return_to_base: ["Return to dock", "return_to_base"],
};

const DOCK_SUPPLIES = [
  { key: "clean_water", label: "Clean water", icon: "mdi:water" },
  { key: "dirty_water", label: "Dirty water", icon: "mdi:water-opacity" },
  { key: "dust_bag", label: "Dust bag", icon: "mdi:sack" },
];
const SUPPLY_STATES = {
  no_alert: "No alert",
  unknown: "No reading",
  low: "Water low",
  full: "Tank full",
  missing: "Missing",
  empty_or_missing: "Empty or missing",
  full_or_missing: "Full or missing",
  sensor_issue: "Sensor issue",
  refill_incomplete: "Refill incomplete",
  check_bag: "Check bag",
  possibly_full: "Possibly full",
};

const ERROR_GUIDANCE = {
  dock_tank_level_too_low: ["Clean water is low", "Refill the dock’s clean water tank before mopping."],
  clear_fluid_dock_tank_level_too_low: ["Clean water is low", "Refill the dock’s clean water tank before mopping."],
  grey_water_dock_tank_level_too_full: ["Dirty water tank is full", "Empty the dock’s dirty water tank."],
  bag_full: ["Dust bag is full", "Replace the dust bag in the dock."],
  path_blocked: ["Path blocked", "Check the robot’s path and clear any obstacles."],
  robot_stuck: ["Robot stuck", "Free the robot and clear the area around it."],
  wheel_off_ground: ["Wheel off the ground", "Place the robot on a flat surface and check the wheels for debris."],
  main_brush_stalled: ["Brushes blocked", "Remove hair and debris from the main brushes so they can turn freely."],
  wheels_jammed: ["Wheels blocked", "Check both drive wheels and remove anything that prevents them from turning."],
  cliff_sensor: ["Cliff sensor alert", "Move the robot away from steps and wipe the cliff sensors with a dry cloth."],
  bumper_jammed: ["Bumper stuck", "Check for debris around the front bumper and make sure it moves freely."],
  vacuum_failed: ["Vacuum problem", "Check the bin and filter. If the error persists, consult iRobot support."],
  bin_missing: ["Bin missing", "Reinstall the dust bin and make sure it is seated securely."],
  robot_tilted: ["Robot tilted", "Put the robot on a level surface and check that the bumper is seated correctly."],
  mission_incomplete: ["Cleaning could not finish", "Check for closed doors, obstacles, and poor lighting along the robot’s route."],
  docking_failed: ["Could not reach the dock", "Check the dock's power and clear the path in front of it."],
};
const PART_ICONS = {
  side_brush: "mdi:brush", main_brushes: "mdi:brush", filter: "mdi:air-filter", dust_bag: "mdi:sack",
  mop_roller: "mdi:format-paint", mop_washing_system: "mdi:water-sync", dock_washing_system: "mdi:water-sync",
};
const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = 132;
const ROUTINE_REFRESH_MS = 60_000;
const SVG = "http://www.w3.org/2000/svg";

const template = document.createElement("template");
template.innerHTML = `
  <style>
    :host { display:block; min-width:0; }
    :host(:not([data-ready])) { visibility:hidden; }
    ha-card {
      display:grid; gap:10px;
      padding:12px; color:var(--primary-text-color,#202124);
      container-type:inline-size;
    }
    .header { display:grid; grid-template-columns:40px minmax(0,1fr) auto; gap:8px; align-items:center; }
    .robot-icon {
      display:grid; place-items:center; width:40px; height:40px; border-radius:12px;
      color:var(--primary-color,#147863);
      background:color-mix(in srgb, currentColor 11%, transparent);
    }
    h2, p { margin:0; overflow-wrap:anywhere; }
    h2 { font-size:var(--ha-font-size-m,16px); font-weight:650; line-height:1.25; }
    .secondary { font-size:12px; color:var(--secondary-text-color,#62666a); line-height:1.4; }
    #status { margin-top:2px; }
    #battery { display:inline-flex; align-items:center; gap:4px; white-space:nowrap; font-size:13px; font-variant-numeric:tabular-nums; }
    #battery ha-icon { --mdc-icon-size:16px; color:var(--primary-color,#147863); }
    #alerts { display:grid; gap:6px; }
    #alerts vyp-ha-feedback { font-size:13px; --ha-border-radius-sm:10px; --ha-alert-padding:9px; }
    a { color:inherit; text-decoration:none; }
    a:focus-visible { outline:2px solid var(--primary-color,#147863); outline-offset:2px; }
    #maintenance-alert { display:block; position:relative; border-radius:10px; }
    #maintenance-alert vyp-ha-feedback { --warning-color:var(--error-color,#c03e4b); }
    #maintenance-alert ha-icon[slot=action] { --mdc-icon-size:18px; }
    #details {
      display:grid; gap:3px; padding:7px 9px; min-height:44px; border-radius:10px;
      background:color-mix(in srgb, var(--info-color,#2695c1) 9%, transparent);
    }
    #details:hover, #maintenance-alert:hover { box-shadow:inset 0 0 0 1px var(--divider-color,#ccd4da); }
    .map-title { display:flex; justify-content:space-between; gap:4px; align-items:center; }
    .map-title strong { min-width:0; overflow-wrap:anywhere; font-size:12px; }
    .map-title ha-icon { --mdc-icon-size:16px; color:var(--secondary-text-color,#62666a); }
    #floor-preview { display:block; width:100%; height:clamp(108px,39vw,140px); }
    .rooms path {
      fill:color-mix(in srgb,var(--info-color,#2695c1) 19%,transparent);
      stroke:color-mix(in srgb,var(--primary-text-color,#202124) 55%,transparent);
      stroke-width:1; stroke-linejoin:round; fill-rule:evenodd;
    }
    .rooms path:nth-child(even) { fill:color-mix(in srgb,var(--info-color,#2695c1) 29%,transparent); }
    .room-labels text {
      fill:var(--primary-text-color,#202124); font-size:13px; text-anchor:middle;
      dominant-baseline:central; font-weight:600;
    }
    .docks rect, #map-position {
      stroke:var(--info-color,#2695c1); fill:var(--card-background-color,#fff); stroke-width:1.7;
    }
    #map-position { fill:var(--info-color,#2695c1); stroke:var(--card-background-color,#fff); }
    #dock-supplies {
      --grid-card-gap:4px;
    }
    .supply-tile {
      min-inline-size:0; display:grid; justify-items:center; align-content:start; gap:2px; padding:5px 3px;
      border-radius:6px; text-align:center;
      overflow-wrap:anywhere;
    }
    .supply-tile ha-icon {
      margin-bottom:2px; color:var(--supply-color); --mdc-icon-size:18px;
    }
    #clean_water { --supply-color:var(--info-color,#1976a2); }
    #dirty_water { --supply-color:var(--secondary-text-color,#566470); }
    #dust_bag { --supply-color:var(--secondary-text-color,#566470); }
    .supply-label { font-size:12px; font-weight:600; line-height:1.25; }
    .supply-status { font-size:12px; line-height:1.25; color:var(--secondary-text-color,#62666a); }
    .supply-tile[data-attention] {
      box-shadow:inset 0 -2px 0 var(--warning-color,#b8730e);
      background:color-mix(in srgb, var(--warning-color,#b8730e) 12%, transparent);
    }
    .supply-tile[data-attention] .supply-status { color:inherit; font-weight:650; }
    @container (max-width:235px) {
      #dock-supplies::part(grid) { grid-template-columns:repeat(auto-fit,minmax(86px,1fr)); }
    }
    #quick-actions { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:6px; }
    #classic-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
    #classic-primary { grid-column:1/-1; }
    :is(#quick-actions,#classic-actions) vyp-ha-button { min-width:0; --vyp-ha-button-height:46px; }
    :is(#quick-actions,#classic-actions) vyp-ha-button::part(button),
    :is(#quick-actions,#classic-actions) vyp-ha-button::part(surface) { width:100%; }
    #quick-start {
      display:flex; min-width:0; min-height:46px; align-items:center; justify-content:center; gap:5px; padding:5px 7px;
      border:0; border-radius:var(--ha-button-border-radius,10px);
      background:color-mix(in srgb,var(--primary-color,#147863) 56%,#101820);
      color:#fff; font:inherit; font-size:13px; font-weight:600; line-height:1.25; cursor:pointer;
    }
    #quick-start ha-icon { flex:none; --mdc-icon-size:17px; }
    #quick-start span { min-width:0; overflow-wrap:anywhere; }
    #quick-start small { display:block; font-size:12px; font-weight:400; }
    #quick-start:focus-visible { outline:2px solid var(--primary-color,#147863); outline-offset:2px; }
    #quick-start:disabled { opacity:.55; cursor:default; }
    #routine-panel { display:grid; gap:6px; min-width:0; }
    #routine-picker { min-width:0; }
    #routine-native {
      max-width:100%; width:100%; min-height:44px; padding-inline:6px; font:inherit;
      color:inherit; background:var(--card-background-color,#fff);
    }
    .footer {
      display:flex; align-items:center; justify-content:space-between; gap:6px; border-top:1px solid var(--divider-color,#ddd);
    }
    #maintenance-link { display:inline-flex; gap:5px; align-items:center; min-height:44px; padding-inline:4px; font-size:13px; font-weight:600; }
    #maintenance-link:hover { text-decoration:underline; }
    #maintenance-link ha-icon { --mdc-icon-size:16px; color:var(--primary-color,#147863); }
    @container (max-width:222px) {
      #quick-actions, #classic-actions { grid-template-columns:minmax(0,1fr); }
    }
    [hidden] { display:none !important; }
  </style>
  <ha-card>
    <div class="header">
      <span class="robot-icon" aria-hidden="true"><ha-icon icon="mdi:robot-vacuum"></ha-icon></span>
      <div><h2 id="name">Roomba</h2><p class="secondary" id="status"></p></div>
      <span id="battery" role="img" hidden><ha-icon icon="mdi:battery" aria-hidden="true"></ha-icon> <span id="charge"></span></span>
    </div>
    <div id="alerts" hidden>
      <vyp-ha-feedback id="error-alert" hidden></vyp-ha-feedback>
      <a id="maintenance-alert" hidden>
        <vyp-ha-feedback id="maintenance-notice">
          <ha-icon id="maintenance-icon" slot="icon" aria-hidden="true"></ha-icon>
          <ha-icon slot="action" icon="mdi:chevron-right" aria-hidden="true"></ha-icon>
        </vyp-ha-feedback>
      </a>
    </div>
    <a id="details" hidden>
      <span class="map-title"><strong id="floor-name"></strong><ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon></span>
      <svg id="floor-preview" viewBox="0 0 ${PREVIEW_WIDTH} ${PREVIEW_HEIGHT}" aria-hidden="true" hidden>
        <g class="rooms" id="floor-rooms"></g><g class="room-labels" id="floor-labels"></g><g class="docks" id="floor-docks"></g>
        <circle id="map-position" r="4" hidden></circle>
      </svg>
    </a>
    <vyp-ha-grid id="dock-supplies" hidden>
      ${DOCK_SUPPLIES.map(({ key, icon }) => `
        <div class="supply-tile" id="${key}" hidden>
          <ha-icon icon="${icon}" aria-hidden="true"></ha-icon>
          <span class="supply-label"></span>
          <span class="supply-status"></span>
        </div>`).join("")}
    </vyp-ha-grid>
    <div id="classic-actions" hidden>
      <vyp-ha-button id="classic-primary"></vyp-ha-button>
      <vyp-ha-button id="classic-stop"></vyp-ha-button>
      <vyp-ha-button id="classic-dock"></vyp-ha-button>
    </div>
    <vyp-ha-feedback id="classic-feedback" hidden></vyp-ha-feedback>
    <div id="quick-actions" hidden>
      <button type="button" id="quick-start">
        <ha-icon icon="mdi:play" aria-hidden="true"></ha-icon>
        <span><span id="quick-label"></span><small id="quick-routine" hidden></small></span>
      </button>
      <vyp-ha-button id="choose-routine"></vyp-ha-button>
    </div>
    <div id="routine-panel" hidden>
      <vyp-ha-select id="routine-picker" hidden></vyp-ha-select>
      <select id="routine-native" hidden></select>
      <p id="routine-status" class="secondary" role="status" hidden></p>
    </div>
    <vyp-ha-feedback id="quick-feedback" hidden></vyp-ha-feedback>
    <div class="footer" id="maintenance-footer" hidden>
      <a id="maintenance-link"><ha-icon icon="mdi:wrench" aria-hidden="true"></ha-icon><span id="maintenance-label"></span></a>
      <span class="secondary" id="maintenance-count" hidden></span>
    </div>
  </ha-card>
`;

function detailsUrl(path) {
  if (typeof path !== "string" || !path.startsWith("/") || /^\/[\/\\]/.test(path) || /[\\\x00-\x20]/.test(path)) {
    throw new Error("Set a dashboard path to the robot details.");
  }
  return path;
}

function svgElement(tag, values) {
  const element = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(values)) element.setAttribute(key, value);
  return element;
}

class RoombaHomeRobotCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
    this.locale = new CardLocale(this.shadowRoot);
    this.$("quick-start").addEventListener("click", () => this.startOnce());
    this.$("choose-routine").addEventListener("ha-press-request", () =>
      this.showRoutines(!this.routines?.open));
    this.$("routine-picker").addEventListener("ha-select-request", ({ detail }) => this.selectRoutine(detail.value));
    this.$("routine-native").addEventListener("change", ({ target }) => this.selectRoutine(target.value));
    this.$("classic-primary").addEventListener("ha-press-request", () => this.runClassicAction(this.classicPrimary));
    this.$("classic-stop").addEventListener("ha-press-request", () => this.runClassicAction("stop"));
    this.$("classic-dock").addEventListener("ha-press-request", () => this.runClassicAction("return_to_base"));
  }

  setConfig(config) {
    if (!/^vacuum\.[a-z0-9_]+$/.test(config.entity ?? "")) throw new Error("Choose a Roomba vacuum entity.");
    const details = this.$("details");
    this.detailsPath = config.details_path == null ? null : detailsUrl(config.details_path);
    const changed = this.entity !== config.entity;
    this.entity = config.entity;
    this.quickStart = config.quick_start === true;
    if (this.detailsPath) {
      details.href = this.detailsPath;
      this.$("maintenance-link").href = this.maintenanceUrl("all");
    }
    this.resetRoutineSelection();
    if (changed) {
      this.overview = null;
      this.request = null;
      this.failed = false;
      this.classicRequest = this.classicError = null;
      void this.refresh();
    }
    this.render();
  }

  set hass(hass) {
    const changed = !this._hass || this._hass.user?.id !== hass.user?.id;
    this._hass = hass;
    if (changed) {
      this.overview = null;
      this.request = null;
      this.failed = false;
      this.classicRequest = this.classicError = null;
      this.resetRoutineSelection();
    }
    this.locale.update(hass, () => {
      this.render();
      this.setAttribute("data-ready", "");
    });
    if (changed) {
      this.render();
      void this.refresh();
    }
  }

  connectedCallback() {
    this.timer = window.setInterval(() => this.refresh(), 5000);
    void this.refresh();
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
    this.request = null;
    if (this.routines) this.routines.read = null;
  }

  $(id) { return this.shadowRoot.getElementById(id); }

  t(message, ...args) { return translate(this.locale.messages, message, ...args); }

  maintenanceUrl(part) {
    const url = new URL(this.$("details").getAttribute("href"), window.location.href);
    url.searchParams.set("roomba_entity", this.entity);
    url.searchParams.set("roomba_maintenance", part);
    return url.pathname + url.search + url.hash;
  }

  async refresh() {
    if (!this.isConnected || !this._hass || !this.entity || this.request) return;
    const request = {};
    this.request = request;
    const previous = this.overview?.map_preview;
    try {
      const query = { type: "roomba_home/robot_overview", entity_id: this.entity, include_preview: true };
      if (previous?.geometry) query.known_preview = previous.key;
      const overview = await this._hass.callWS(query);
      if (this.request !== request) return;
      const preview = overview.map_preview;
      if (preview && !preview.geometry && preview.key === previous?.key) {
        overview.map_preview = { ...preview, geometry: previous.geometry };
      }
      this.overview = overview;
      this.failed = false;
    } catch {
      if (this.request !== request) return;
      this.overview = null;
      this.failed = true;
    } finally {
      if (this.request === request) {
        this.request = null;
        this.render();
        if (this.routines?.selection || this.routines?.open) void this.loadRoutines();
      }
    }
  }

  resetRoutineSelection() {
    const user = this._hass?.user?.id;
    const key = user && this.entity ? `roomba_home.routine:${user}:${this.entity}` : null;
    if (this.routines?.key === key && this.routines.entity === this.entity) return;
    let selection = null;
    try {
      if (key) selection = window.localStorage.getItem(key);
    } catch {
      // Private browsing can deny storage. The choice still works during this visit.
    }
    this.routines = { key, entity: this.entity, selection, choices: [], lastRead: 0 };
  }

  rememberRoutine(routines, value) {
    routines.selection = value;
    try {
      if (routines.key) {
        if (value) window.localStorage.setItem(routines.key, value);
        else window.localStorage.removeItem(routines.key);
      }
    } catch {
      // The in-memory choice remains available.
    }
  }

  showRoutines(open) {
    if (!this.quickStart || !this.routines || this.overview?.can_select_routine === false) return;
    this.routines.open = open;
    this.render();
    if (open) void this.loadRoutines(true);
  }

  selectRoutine(value) {
    const routines = this.routines;
    if (!routines || routines.starting || routines.read || !routines.choices.some(({ id }) => id === value)) return;
    this.rememberRoutine(routines, value);
    routines.feedback = null;
    this.render();
  }

  get selectedRoutine() {
    return this.routines?.choices.find(({ id }) => id === this.routines.selection);
  }

  async loadRoutines(force = false) {
    const routines = this.routines;
    if (!this.quickStart || !this.overview?.can_select_routine || !routines || routines.read ||
        routines.starting || (!force && Date.now() - routines.lastRead < ROUTINE_REFRESH_MS)) return;
    const entity = this.entity;
    const read = routines.read = {};
    this.render();
    try {
      const result = await this._hass.callWS({
        type: "call_service", domain: "roomba_home", service: "list_cleaning_routines",
        service_data: {}, target: { entity_id: entity }, return_response: true,
      });
      if (this.routines !== routines || routines.read !== read) return;
      const rows = result.response?.[entity]?.routines;
      if (!Array.isArray(rows)) throw new Error("Invalid routine response");
      routines.choices = rows.filter(({ region_settings }) => region_settings?.length)
        .map(({ id, name }) => ({ id, name }));
      if (routines.selection && !this.selectedRoutine) {
        this.rememberRoutine(routines, null);
        routines.open = true;
      }
      routines.readError = false;
    } catch {
      if (this.routines !== routines || routines.read !== read) return;
      routines.choices = [];
      routines.readError = true;
    } finally {
      if (this.routines === routines && routines.read === read) {
        routines.read = null;
        routines.lastRead = Date.now();
        this.render();
      }
    }
  }

  async startOnce() {
    const routines = this.routines;
    if (!this.quickStart || !this.overview?.can_select_routine || !routines || routines.starting || routines.read) return;
    const selected = this.selectedRoutine;
    if (!selected) {
      this.showRoutines(true);
      return;
    }
    if (!this.overview.can_clean_everywhere) return;
    const entity = this.entity;
    routines.starting = true;
    routines.feedback = null;
    routines.open = false;
    this.render();
    let failed = false;
    try {
      await this._hass.callService("roomba_home", "run_cleaning_routine", { routine_id: selected.id }, { entity_id: entity });
      if (this.routines === routines && this.overview) {
        this.overview = { ...this.overview, can_clean_everywhere: false };
        routines.feedback = "Cleaning request accepted. Check the robot state.";
      }
    } catch {
      failed = true;
      if (this.routines === routines) routines.feedback = "Roomba did not confirm that cleaning started.";
    } finally {
      routines.starting = false;
      if (this.routines === routines && this.isConnected) {
        this.request = null;
        this.render();
        if (failed) void this.loadRoutines(true);
        void this.refresh();
      }
    }
  }

  async runClassicAction(action) {
    if (!Object.hasOwn(CLASSIC_ACTIONS, action) || this.classicRequest ||
        !this.overview?.classic_actions?.includes(action)) return;
    const request = {};
    this.classicRequest = request;
    this.classicError = null;
    this.render();
    try {
      await this._hass.callService("vacuum", CLASSIC_ACTIONS[action][1], {}, { entity_id: this.entity });
    } catch {
      if (this.classicRequest === request) this.classicError = "Roomba did not confirm the action.";
    } finally {
      if (this.classicRequest === request) {
        this.classicRequest = null;
        if (this.overview) this.overview.classic_actions = [];
        this.request = null;
        this.render();
        void this.refresh();
      }
    }
  }

  renderClassicControls(actions) {
    const classic = Array.isArray(actions);
    const panel = this.$("classic-actions");
    const feedback = this.$("classic-feedback");
    panel.hidden = !classic;
    feedback.hidden = !classic || !(this.classicRequest || this.classicError);
    if (!classic) return;
    this.classicPrimary = actions.includes("pause") ? "pause" : actions.includes("resume") ? "resume" : "start";
    for (const [id, action, variant] of [
      ["classic-primary", this.classicPrimary, "filled"],
      ["classic-stop", "stop", "outlined"],
      ["classic-dock", "return_to_base", "outlined"],
    ]) {
      const button = this.$(id);
      button.state = { label: this.t(CLASSIC_ACTIONS[action][0]), variant };
      button.disabled = Boolean(this.classicRequest) || !actions.includes(action);
    }
    if (!feedback.hidden) {
      feedback.state = {
        kind: "notice", tone: this.classicError ? "warning" : "info",
        message: this.t(this.classicError ?? "Waiting for Roomba to confirm…"),
      };
    }
  }

  renderAlerts(errors = [], reminders = []) {
    const error = errors[0];
    const reminder = reminders.find(({ category }) => category === "replacement") ?? reminders[0];
    const fault = this.$("error-alert");
    const maintenance = this.$("maintenance-alert");
    this.$("alerts").hidden = !error && !reminder;
    fault.hidden = !error;
    maintenance.hidden = !reminder;
    if (error) {
      const code = error.code == null ? this.t("Needs attention") : this.t("Error {0}", error.code);
      const guidance = Object.hasOwn(ERROR_GUIDANCE, error.reason) ? ERROR_GUIDANCE[error.reason] : null;
      const known = error.reason && !["provider_code", "unknown_code"].includes(error.reason);
      fault.state = {
        kind: "notice", tone: "warning",
        title: guidance ? this.t("{0} · {1}", this.t(guidance[0]), code) : code,
        message: guidance ? this.t(guidance[1])
          : known ? this.t(historyLabel(error.reason)) : this.t("Roomba did not provide an error description."),
      };
    }
    if (reminder) {
      const title = this.t(historyLabel(reminder.part));
      const instruction = reminder.category === "replacement" ? this.t("Replace part")
        : reminder.category === "maintenance" ? this.t("Clean part") : this.t("Maintenance due");
      const remaining = maintenanceRemaining(reminder, this.t.bind(this));
      maintenance.href = this.maintenanceUrl(reminder.part);
      maintenance.setAttribute("aria-label", this.t("Open maintenance for {0}", title));
      this.$("maintenance-icon").setAttribute("icon", PART_ICONS[reminder.part] ?? "mdi:wrench");
      this.$("maintenance-notice").state = {
        kind: "notice", tone: "warning", title,
        message: remaining ? this.t("{0} · {1}", instruction, this.t("{0} remaining", remaining)) : instruction,
      };
    }
    const count = this.$("maintenance-count");
    count.hidden = reminders.length === 0;
    count.textContent = reminders.length === 1
      ? this.t("1 maintenance reminder") : this.t("{0} maintenance reminders", reminders.length);
  }

  renderFloorPreview(name, preview) {
    const image = this.$("floor-preview");
    const label = this.$("floor-name");
    const geometry = preview?.geometry;
    const title = preview?.name || this.t("Floor plan");
    const marker = this.$("map-position");
    const previous = this.previewDrawing;
    if (!geometry && previous) {
      this.previewDrawing = null;
      for (const layer of ["floor-rooms", "floor-labels", "floor-docks"]) this.$(layer).replaceChildren();
    }
    if (geometry && (geometry !== previous?.geometry || preview.orientation !== previous.orientation)) {
      const points = geometry.rooms.flatMap(({ polygons }) => polygons.flat(2));
      const project = points.length
        ? floorProjection(points, preview.orientation ?? 0, 1, [0, 0], false, PREVIEW_WIDTH, PREVIEW_HEIGHT, 16).project
        : null;
      const shapes = [];
      const labels = [];
      if (project) {
        for (const room of geometry.rooms) {
          for (const polygon of room.polygons) {
            const rings = polygon.map((ring) => ring.map(project));
            const d = rings.map((ring) =>
              "M" + ring.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L") + "Z").join("");
            shapes.push(svgElement("path", { d }));
          }
          const outer = room.polygons[0]?.[0];
          if (!room.name || !outer?.length) continue;
          const [left, top, right, bottom] = mapBounds(outer.map(project));
          if (bottom - top >= 18 && right - left >= [...room.name].length * 7) {
            const text = svgElement("text", { x: (left + right) / 2, y: (top + bottom) / 2 });
            text.textContent = room.name;
            labels.push(text);
          }
        }
      }
      this.$("floor-rooms").replaceChildren(...shapes);
      this.$("floor-labels").replaceChildren(...labels);
      this.$("floor-docks").replaceChildren(...(project ? geometry.docks.map((point) => {
        const [x, y] = project(point);
        return svgElement("rect", { x: x - 4, y: y - 3, width: 8, height: 6, rx: 1 });
      }) : []));
      this.previewDrawing = { geometry, orientation: preview.orientation, project };
    }
    const project = geometry ? this.previewDrawing?.project : null;
    image.toggleAttribute("hidden", !project);
    label.textContent = project ? title : this.t("Open {0}", name);
    this.$("details").setAttribute("aria-label", project ? this.t("Open floor plan for {0}", name) : label.textContent);
    const position = preview?.position;
    marker.toggleAttribute("hidden", !project || !(position?.expires_at > Date.now() / 1000));
    if (!marker.hasAttribute("hidden")) {
      const [x, y] = project([position.x, position.y]);
      marker.setAttribute("cx", x);
      marker.setAttribute("cy", y);
    }
  }

  renderQuickControls() {
    const routines = this.routines;
    const available = this.overview?.can_select_routine === true;
    const selected = this.selectedRoutine;
    const actions = this.$("quick-actions");
    const picker = this.$("routine-picker");
    const native = this.$("routine-native");
    const choose = this.$("choose-routine");
    const panel = this.$("routine-panel");
    const quick = this.$("quick-start");
    actions.hidden = !this.quickStart || !available;
    panel.hidden = actions.hidden || !routines?.open;
    const starting = Boolean(routines?.starting);
    quick.setAttribute("aria-busy", String(starting));
    quick.disabled = Boolean(starting || routines?.read || (selected && !this.overview?.can_clean_everywhere));
    this.$("quick-label").textContent = starting ? this.t("Waiting for Roomba to start…")
      : selected ? this.t("Start cleaning") : this.t("Choose a routine");
    const routineName = this.$("quick-routine");
    routineName.hidden = !selected;
    routineName.textContent = selected?.name ?? "";
    choose.disabled = starting;
    choose.state = { label: this.t("Routines"), variant: "outlined", pressed: !panel.hidden };

    if (!panel.hidden) {
      const options = routines.choices.map(({ id, name }) => ({ value: id, label: name }));
      const label = this.t("Choose a routine");
      const signature = JSON.stringify([this.locale.language, options]);
      picker.hidden = !options.length || options.length > 256;
      native.hidden = options.length <= 256;
      if (this.routineOptionsSignature !== signature) {
        this.routineOptionsSignature = signature;
        if (!picker.hidden) picker.state = { label, options, mode: "dropdown", clearable: false, placeholder: label };
        if (!native.hidden) {
          const placeholder = new Option(label, "");
          placeholder.disabled = true;
          native.replaceChildren(placeholder, ...options.map(({ label, value }) => new Option(label, value)));
          native.setAttribute("aria-label", label);
        }
      }
      if (!picker.hidden && picker.value !== (selected?.id ?? null)) picker.value = selected?.id ?? null;
      if (!native.hidden) native.value = selected?.id ?? "";
      picker.disabled = native.disabled = Boolean(routines.read);
      const status = this.$("routine-status");
      status.textContent = routines.read ? this.t("Reading Roomba's routines…")
        : routines.readError ? this.t("Roomba's routines are unavailable.")
          : !options.length ? this.t("No saved routines are available to start.") : "";
      status.hidden = !status.textContent;
    }

    const feedback = this.$("quick-feedback");
    feedback.hidden = actions.hidden || !routines?.feedback;
    if (!feedback.hidden) feedback.state = {
      kind: "notice",
      tone: routines.feedback === "Cleaning request accepted. Check the robot state." ? "success" : "error",
      message: this.t(routines.feedback),
    };
  }

  renderDockSupplies(supplies) {
    const grid = this.$("dock-supplies");
    let columns = 0;
    for (const { key, label } of DOCK_SUPPLIES) {
      const tile = this.$(key);
      const state = supplies?.[key];
      tile.hidden = state == null;
      if (tile.hidden) continue;
      columns++;
      const tone = Object.hasOwn(SUPPLY_STATES, state) ? state : "unknown";
      tile.querySelector(".supply-label").textContent = this.t(label);
      tile.querySelector(".supply-status").textContent = this.t(SUPPLY_STATES[tone]);
      tile.toggleAttribute("data-attention", tone !== "unknown" && tone !== "no_alert");
    }
    grid.hidden = columns === 0;
    if (!grid.hidden) grid.state = { columns, label: this.t("Dock supplies") };
  }

  render() {
    const overview = this.overview;
    const name = overview?.robot ?? this._hass?.states?.[this.entity]?.attributes?.friendly_name ?? "Roomba";
    const status = overview?.robot_status;
    const activity = status?.connected === true
      ? (ACTIVITIES[status.activity] ?? "Connected")
      : status?.connected === false ? "Offline" : "Connectivity unknown";
    const statusText = this.failed ? "Robot status is unavailable." : overview ? activity : "Loading robot status…";
    const charge = status?.battery_pct;
    const battery = Number.isInteger(charge) ? charge : null;
    this.$("name").textContent = name;
    this.$("status").textContent = this.t(statusText);
    this.$("battery").hidden = battery == null;
    if (battery != null) {
      const percent = new Intl.NumberFormat(this.locale.language ?? "en", { style: "percent" }).format(battery / 100);
      this.$("battery").setAttribute("aria-label", this.t("Battery {0}", percent));
      this.$("charge").textContent = percent;
    }
    this.$("maintenance-label").textContent = this.t("Maintenance");
    const showDetails = Boolean(this.detailsPath) && !Array.isArray(overview?.classic_actions);
    this.$("details").hidden = !showDetails;
    this.$("maintenance-footer").hidden = !showDetails;
    this.renderAlerts(overview?.active_errors, showDetails ? overview?.maintenance_reminders : []);
    if (showDetails) this.renderFloorPreview(name, overview?.map_preview);
    this.renderDockSupplies(overview?.dock_supplies);
    this.renderQuickControls();
    this.renderClassicControls(overview?.classic_actions);
  }

  getCardSize() { return 6; }
  getGridOptions() { return { columns: 12, min_columns: 8 }; }
}

export function registerRobotCard() {
  if (customElements.get("roomba-home-robot-card")) return;
  customElements.define("roomba-home-robot-card", RoombaHomeRobotCard);
  (window.customCards ??= []).push({
    type: "roomba-home-robot-card",
    name: "Roomba Home robot",
    description: "Show one robot's status, alerts, and controls for its supported features.",
  });
}
