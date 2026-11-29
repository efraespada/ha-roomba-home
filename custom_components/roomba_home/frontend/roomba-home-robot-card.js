import { CardLocale, translate } from "./roomba-home-localization.js";

const ACTIVITIES = {
  idle: "Idle", docked: "At dock", cleaning: "Cleaning", paused: "Paused",
  returning: "Returning to dock", error: "Needs attention", mapping: "Mapping",
};

const template = document.createElement("template");
template.innerHTML = `
  <style>
    :host { display:block; min-width:0; }
    :host(:not([data-ready])) { visibility:hidden; }
    ha-card {
      position:relative; display:grid; grid-template-columns:44px minmax(0,1fr) 44px; gap:4px 10px; align-items:center;
      padding:12px; color:var(--primary-text-color,#202124);
    }
    .robot-icon {
      display:grid; place-items:center; width:44px; height:44px; border-radius:14px;
      color:var(--primary-color,#147863);
      background:color-mix(in srgb, currentColor 11%, transparent);
    }
    h2, p { margin:0; overflow-wrap:anywhere; }
    h2 { font-size:var(--ha-font-size-m,16px); font-weight:650; line-height:1.25; }
    .metrics {
      display:flex; flex-wrap:wrap; align-items:center; gap:2px 10px; font-size:13px;
      color:var(--secondary-text-color,#62666a); line-height:1.4; margin-top:2px;
    }
    #battery { display:inline-flex; align-items:center; gap:4px; white-space:nowrap; font-variant-numeric:tabular-nums; }
    #battery ha-icon { --mdc-icon-size:16px; vertical-align:middle; }
    #alert {
      grid-column:2 / -1; font-size:13px; padding-inline-start:6px;
      border-inline-start:3px solid var(--warning-color,#93620a);
    }
    a {
      display:grid; place-items:center; width:44px; height:44px; border-radius:14px;
      color:var(--primary-text-color,#202124); text-decoration:none;
    }
    a::after { content:""; position:absolute; inset:0; }
    #quick-start, #quick-feedback { position:relative; grid-column:2 / -1; }
    #quick-start {
      justify-self:start;
      --vyp-ha-primary:color-mix(in srgb,var(--primary-color,#147863) 56%,#101820);
      --vyp-ha-on-accent:#fff;
    }
    ha-card:hover a { background:color-mix(in srgb, currentColor 10%, transparent); }
    a:focus-visible { outline:2px solid var(--primary-color,#147863); outline-offset:-2px; }
    [hidden] { display:none !important; }
  </style>
  <ha-card>
    <span class="robot-icon" aria-hidden="true"><ha-icon icon="mdi:robot-vacuum"></ha-icon></span>
    <div>
      <h2 id="name">Roomba</h2>
      <div class="metrics">
        <span id="status"></span>
        <span id="battery" role="img" hidden><ha-icon icon="mdi:battery" aria-hidden="true"></ha-icon> <span id="charge"></span></span>
      </div>
    </div>
    <a id="details" hidden><ha-icon icon="mdi:chevron-right" aria-hidden="true"></ha-icon></a>
    <p id="alert" role="status" hidden></p>
    <vyp-ha-button id="quick-start" hidden></vyp-ha-button>
    <vyp-ha-feedback id="quick-feedback" hidden></vyp-ha-feedback>
  </ha-card>
`;

function detailsUrl(path) {
  if (typeof path !== "string" || !path.startsWith("/") || /^\/[\/\\]/.test(path) || /[\\\x00-\x20]/.test(path)) {
    throw new Error("Set a dashboard path to the robot details.");
  }
  return path;
}

class RoombaHomeRobotCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
    this.locale = new CardLocale(this.shadowRoot);
    this.$("quick-start").addEventListener("ha-press-request", () => this.startOnce());
  }

  setConfig(config) {
    if (!/^vacuum\.[a-z0-9_]+$/.test(config.entity ?? "")) throw new Error("Choose a Roomba vacuum entity.");
    const details = this.$("details");
    const url = detailsUrl(config.details_path);
    const changed = this.entity !== config.entity;
    this.entity = config.entity;
    this.quickStart = config.quick_start === true;
    details.href = url;
    details.hidden = false;
    if (changed) {
      this.overview = null;
      this.request = null;
      this.failed = false;
      this.quickError = null;
      this.render();
      void this.refresh();
    } else this.render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    this.locale.update(hass, () => {
      this.render();
      this.setAttribute("data-ready", "");
    });
    if (first) void this.refresh();
  }

  connectedCallback() {
    this.timer = window.setInterval(() => this.refresh(), 5000);
    void this.refresh();
  }

  disconnectedCallback() {
    window.clearInterval(this.timer);
    this.request = null;
  }

  $(id) { return this.shadowRoot.getElementById(id); }

  t(message, ...args) { return translate(this.locale.messages, message, ...args); }

  async refresh() {
    if (!this.isConnected || !this._hass || !this.entity || this.request) return;
    const request = {};
    this.request = request;
    try {
      const overview = await this._hass.callWS({ type: "roomba_home/robot_overview", entity_id: this.entity });
      if (this.request !== request) return;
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
      }
    }
  }

  async startOnce() {
    if (!this.quickStart || !this.overview?.can_clean_everywhere || this.quickRequest) return;
    const entity = this.entity;
    const request = this.quickRequest = {};
    this.quickError = null;
    this.render();
    try {
      await this._hass.callService("roomba_home", "clean_everywhere", { confirmed: true }, { entity_id: entity });
      if (this.entity === entity && this.overview) {
        this.overview = { ...this.overview, can_clean_everywhere: false };
      }
    } catch {
      if (this.entity === entity) this.quickError = "Roomba did not confirm that cleaning started.";
    } finally {
      if (this.quickRequest === request) this.quickRequest = null;
      if (this.isConnected) {
        this.request = null;
        this.render();
        void this.refresh();
      }
    }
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
    const activeError = overview?.active_errors?.[0];
    const alert = activeError
      ? (activeError.code == null ? this.t("Needs attention") : this.t("Error {0}", activeError.code))
      : overview?.maintenance_reminders?.length ? this.t("Maintenance due") : "";
    this.$("name").textContent = name;
    this.$("status").textContent = this.t(statusText);
    this.$("details").setAttribute("aria-label", this.t("Open {0}", name));
    this.$("battery").hidden = battery == null;
    if (battery != null) {
      const percent = new Intl.NumberFormat(this.locale.language ?? "en", { style: "percent" }).format(battery / 100);
      this.$("battery").setAttribute("aria-label", this.t("Battery {0}", percent));
      this.$("charge").textContent = percent;
    }
    const warning = this.$("alert");
    if (warning.textContent !== alert) warning.textContent = alert;
    warning.hidden = !alert;

    const quick = this.$("quick-start");
    quick.hidden = !this.quickStart;
    quick.disabled = !overview?.can_clean_everywhere;
    quick.state = {
      label: this.t("Start cleaning"),
      variant: "primary",
      loading: Boolean(this.quickRequest),
      loadingLabel: this.t("Waiting for Roomba to start…"),
    };
    const feedback = this.$("quick-feedback");
    feedback.hidden = !this.quickStart || !this.quickError;
    if (this.quickError) feedback.state = { kind: "notice", tone: "error", message: this.t(this.quickError) };
  }

  getCardSize() { return 2; }
  getGridOptions() { return { columns: 12, min_columns: 8 }; }
}

export function registerRobotCard() {
  if (customElements.get("roomba-home-robot-card")) return;
  customElements.define("roomba-home-robot-card", RoombaHomeRobotCard);
  (window.customCards ??= []).push({
    type: "roomba-home-robot-card",
    name: "Roomba Home robot",
    description: "Show one robot's status, battery and current warning.",
  });
}
