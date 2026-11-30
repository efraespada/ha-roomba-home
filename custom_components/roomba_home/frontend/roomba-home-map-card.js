import { CardLocale, historyLabel, maintenanceRemaining, translate } from "./roomba-home-localization.js";
import { floorProjection, HEIGHT, mapBounds, WALL_HEIGHT, WIDTH } from "./roomba-home-geometry.js";
import { UI_STYLES, controlReason, displayNumber, routineReadout } from "./roomba-home-presentation.js";
import { registerRobotCard } from "./roomba-home-robot-card.js";
import {
  registerButton, registerCard, registerCheckbox, registerDialog, registerFeedback, registerField, registerGrid,
  registerSelect, registerTabs,
} from "./vendor/ha-ui.js";

const VIEWS = [
  ["map", "Map"], ["routines", "Routines"], ["history", "History"], ["settings", "Settings"],
];
const VIEW_ACTIONS = [
  ["manage-routines", "Create routine", "outlined"],
  ["manage-schedules", "Manage schedules", "outlined"],
  ["open-device-settings", "Device settings", "outlined"],
  ["open-wifi", "Wi-Fi connection", "outlined"],
  ["open-robot-software", "Robot software", "outlined"],
  ["open-dock-controls", "Dock controls", "outlined"],
  ["open-maintenance", "Maintenance", "outlined"],
  ["open-robot-help", "Robot help", "outlined"],
];

const QUARTER_TURN = Math.PI / 2;
const MAX_LIVE_POINTS = 2048;
const MAX_LIVE_TRANSITION_SECONDS = 6;
const MAX_LIVE_TRANSITION_MS = 1800;
const MAX_CLEANING_AREAS = 32;
const DEFAULT_HISTORY_DAYS = 10;
const RECOMMENDATION_REFRESH_MS = 5 * 60 * 1000;
const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter() : null;
const THEMES = {
  room: ["#243b4d", "#688294"],
  recommended: ["#654727", "#f4bf7c"],
  zone: ["#44366b", "#bc9af9"],
  selected: ["#195f57", "#79ecd3"],
  exclusion: ["#643e37", "#f6ac9d"],
  noMop: ["#f3cf7233", "#f3cf72"],
  furniture: ["#adbfd83d", "#bfd1e5"],
};
const MODES = {
  vacuum: "Vacuum",
  mop: "Mop",
  vacuum_mop: "Vacuum and mop",
  vacuum_then_mop: "Vacuum then mop",
};
const MISSION_CONTROLS = {
  pause: "Pause mission",
  resume: "Resume mission",
  stop: "Cancel mission",
  dock: "Return to dock",
};
const DOCK_CONTROLS = {
  wash_mop: "Wash mop and tray",
  dry_mop: "Dry mop",
  stop_drying: "Stop drying",
  empty_bin: "Empty bin",
  refill_tank: "Refill tank",
};
const ROBOT_ACTIVITY = {
  idle: "Idle", docked: "At dock", cleaning: "Cleaning", paused: "Paused",
  returning: "Returning to dock", error: "Needs attention", mapping: "Mapping",
};
const CHARGING_DURING_MISSION = "Charging during mission";
const EMPTYING_DURING_MISSION = "Emptying bin during mission";
const DOCK_ACTIVITY = {
  wash_mop: "Washing mop and tray", dry_mop: "Drying mop",
  empty_bin: "Emptying bin", refill_tank: "Refilling tank",
};
const SETTINGS = {
  suction_level: "Suction",
  wetness_level: "Mop wetness",
  two_pass: "Two passes",
  smart_scrub: "SmartScrub",
  carpet_boost: "Carpet boost",
};
const PRESET_LABELS = {
  light: "Light", normal: "Normal", deep: "Deep", smart: "Smart recommendations",
  remembered: "Remembered by Roomba",
};
const ROUTINE_ICON = "🤖";
const ROUTINE_COLOR = "#DAF6A1";
const ROUTINE_PALETTE = [
  ["Pink", "#F2D2DE"], ["Peach", "#FBE7CE"], ["Yellow", "#FDF4A9"], ["Green", "#DEF5A9"],
  ["Sky blue", "#D9EEF5"], ["Blue", "#D2E2FA"], ["Violet", "#CBCBFB"],
];
const RESTRICTION_TYPES = { keep_out: "Keep-out zone", no_mop: "No-mop zone", wall: "Virtual wall" };
const HISTORY_PATH_LAYERS = ["cleaning", "travel", "unclassified"];
const CLEANABLE_PARTS = new Set(["mop_washing_system", "dock_washing_system"]);
const SOFTWARE_STATUS = {
  up_to_date: "Roomba reports that the robot is up to date.",
  catalog_candidates: "The catalog lists other versions. Roomba manages availability for this robot.",
  unavailable: "The Roomba software catalog is unavailable.",
};
const DEVICE_SETTINGS = {
  Robot: {
    robot_name: "Robot name", voice_language: "Voice language", voice_volume: "Voice volume",
    child_pet_lock: "Child and pet lock",
  },
  Dock: {
    auto_empty_frequency: "Auto-empty frequency", auto_evacuation_area: "Auto-empty area",
    mop_wash_temperature: "Mop wash temperature", mop_wash_frequency: "Mop wash frequency",
    automatic_mop_detergent: "Automatic cleaning solution", mop_drying_duration: "Mop drying duration",
  },
};
const DEVICE_ACTIONS = {
  locate: {
    label: "Locate robot", domain: "vacuum", service: "locate",
    prompt: "Play the location sound on {0}?",
    pending: "Sending the locate request…", success: "Locate request submitted. Listen for the robot.",
  },
  reboot: {
    label: "Reboot robot", domain: "button", service: "press",
    prompt: "Reboot {0}? A reboot can interrupt cleaning or dock drying.",
    pending: "Waiting for Roomba to disconnect and reconnect…", success: "Roomba disconnected and reconnected.",
  },
};
const DEVICE_SETTING_CHOICES = {
  every_25_m2: "Every 25 m²", every_50_m2: "Every 50 m²",
  three_hours: "3 hours", four_hours: "4 hours", five_hours: "5 hours",
  "es-es": "Spanish (Spain)", "es-xl": "Spanish (Latin America)", "zh-hk": "Cantonese",
};
const VOICE_DOWNLOAD_STATUS = {
  dock_required: "Keep the robot connected and on its charging dock to install a voice.",
  busy: "Roomba is already processing a software deployment.",
  unavailable: "Roomba's voice installation status is unavailable.",
};
const HELP_ARTICLE_LABELS = {
  error: "Error",
  charging_error: "Charging error",
  start_refusal: "Start refusal",
};
const DEVICE_ERROR_LABELS = {
  mission: "Mission error", dock: "Dock error", evacuation: "Emptying error",
  refill: "Refill error", pad_wash: "Mop wash error", pad_dry: "Mop dry error",
};
const HELP_GUIDE_LABELS = {
  wifi_setup: "Wi-Fi setup",
  wifi_reconnect: "Reconnect Wi-Fi",
  mac_address: "Find the MAC address",
  child_lock: "Child and pet lock",
  reboot: "Reboot the robot",
  serial_number: "Find the serial number",
};
const CONNECTION_STATES = {
  connected: "Connected to Roomba",
  disconnected: "Disconnected from Roomba",
  unknown: "Roomba has not reported a connection state",
  unavailable: "Roomba cloud data is unavailable",
};
const HELP_SETUP_ICONS = new Map([
  ["brushes", "mdi:broom"],
  ["water", "mdi:water"],
  ["charge", "mdi:battery-charging"],
  ["rooms", "mdi:door-open"],
]);
const PROGRAM_RECOVERY_STATUS = {
  missing_program: "Program deleted",
  unsupported_selection: "Current selection cannot be edited",
  changed_selection: "Destinations or settings have changed",
  unchanged: "Saved destinations already match",
  restore_zones_first: "Restore the matching cleaning zones first",
  restore_areas_first: "Restore the matching furniture and cleaning zones first",
  unavailable_destination: "A destination or setting is unavailable",
  source_unavailable: "Roomba could not load this program",
};

const template = document.createElement("template");
template.innerHTML = `
  <style>
    :host { display:block; color:var(--primary-text-color,#e8edf2); }
    :host(:not([data-ready])) { visibility:hidden; }
    ha-card { display:block; overflow:hidden; container-type:inline-size; }
    header, footer, .content { padding:16px; }
    header { display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; }
    h2,h3,p { margin:0; } h2 { font-size:20px; font-weight:650; } h3 { font-size:14px; margin-bottom:8px; }
    .muted { color:var(--secondary-text-color,#a9b8c5); font-size:13px; }
    #current-mission { margin:0 16px 12px; }
    #mission-control-status { margin:0 16px 12px; }
    .scene { position:relative; isolation:isolate; background:#101e2a; }
    canvas { width:100%; height:auto; display:block; touch-action:pan-y; cursor:crosshair; }
    [data-gesture-pan="true"] > canvas { touch-action:none; cursor:grab; }
    canvas:focus-visible { outline:2px solid var(--primary-color,#54d2b7); outline-offset:-2px; }
    #live-marker { position:absolute; inset:0; pointer-events:none; }
    .zoom { position:absolute; right:10px; top:10px; display:grid; gap:4px; }
    button,select,input {
      color:inherit; background:var(--card-background-color,#293747);
      border:1px solid var(--divider-color,#647382); border-radius:8px; padding:7px 10px;
      min-height:34px; font:inherit; font-size:13px; cursor:pointer;
    }
    button:focus-visible, select:focus-visible { outline:2px solid var(--primary-color,#54d2b7); outline-offset:2px; }
    button[aria-pressed="true"], .primary { background:#116853; color:white; border-color:#4ac5a4; }
    button:disabled { cursor:default; opacity:.54; }
    .zoom button { min-width:36px; }
    .floor-routine-controls { display:flex; flex-wrap:wrap; align-items:flex-start; gap:8px; margin:0 16px 12px; }
    .floor-routine-controls:not(:has(> :not([hidden]))) { display:none; }
    #floor-shortcuts { margin:0; max-width:100%; }
    #floor-shortcuts[open] { flex-basis:100%; }
    #floor-shortcuts summary, #floor-date-details summary { cursor:pointer; padding:7px 0; }
    #floor-date-details[open] { flex-basis:100%; }
    #floor-shortcut-list { display:flex; flex-wrap:wrap; gap:7px; list-style:none; padding:0; margin:8px 0; }
    #floor-shortcut-list li, #floor-shortcut-list button { max-width:100%; }
    #floor-shortcut-list button { text-align:start; overflow-wrap:anywhere; }
    #floor-shortcut-status { margin:8px 0; }
    #regions,#furniture-cleaning-areas,.legend { display:flex; gap:7px; flex-wrap:wrap; }
    #map-room-selection,#furniture-cleaning-targets { margin-block:8px; }
    #furniture-cleaning-areas { margin-top:8px; }
    #zone-notice { margin-top:10px; }
    .map-actions { display:flex; flex-wrap:wrap; gap:6px; margin-top:12px; }
    .map-editor { display:grid; gap:10px; margin:0 0 16px; padding:12px; border:1px solid var(--divider-color,#647382); border-radius:8px; }
    .map-editor label { display:flex; gap:6px; align-items:center; flex-wrap:wrap; }
    .divider-coordinates { display:grid; grid-template-columns:repeat(auto-fit,minmax(125px,1fr)); gap:6px; margin-top:8px; }
    .divider-coordinates input { min-width:0; width:100%; box-sizing:border-box; }
    #impact-list { padding-left:22px; }
    .legend { gap:14px; margin:0 0 14px; }
    .history-filters { display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px; margin:0 0 14px; }
    .history-filters label { display:inline-flex; align-items:center; gap:8px; min-height:34px; }
    .history-filters input[type=checkbox] { min-height:0; margin:0; }
    #coverage-vacuum { accent-color:#59adff; }
    #coverage-mop { accent-color:#4ed9ad; }
    #live-obstacles { accent-color:#ffad55; }
    .legend span::before { content:""; display:inline-block; margin-right:6px; width:9px; height:9px; border-radius:2px; background:var(--swatch); }
    footer { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--divider-color,#647382); gap:8px; }
    #status { min-height:1.4em; }
    dialog { color:inherit; background:var(--card-background-color,#243141); border:1px solid var(--divider-color,#647382); border-radius:12px; max-width:min(380px,90vw); }
    dialog::backdrop { background:#0b1726ad; }
    dialog p { margin:10px 0 18px; }
    dialog .actions { display:flex; justify-content:flex-end; gap:8px; }
    #remove-floor-dialog .actions { flex-wrap:wrap; }
    #routine-dialog { width:min(34rem, calc(100vw - 3rem)); max-width:none; }
    #mission-history-dialog { width:min(55rem, calc(100vw - 3rem)); max-width:none; }
    #cleaning-scores-dialog { width:min(36rem, calc(100vw - 3rem)); max-width:none; }
    #maintenance-dialog, #robot-help-dialog, #dock-controls-dialog, #robot-software-dialog { width:min(28rem, calc(100vw - 3rem)); max-width:none; }
    #software-versions dd { overflow-wrap:anywhere; }
    #device-settings-dialog { width:min(35rem, calc(100vw - 3rem)); max-width:none; }
    #device-settings-entries { border:0; margin:0; padding:0; min-width:0; }
    #device-settings-entries h4 { margin:12px 0 4px; }
    .device-setting { display:flex; align-items:end; gap:8px; margin:7px 0; }
    .device-setting > :first-child { display:grid; flex:1; min-width:0; gap:4px; }
    .device-setting input, .device-setting select { box-sizing:border-box; width:100%; min-width:0; }
    #device-settings-status:empty { display:none; }
    #device-action-buttons { display:flex; flex-wrap:wrap; gap:8px; }
    #device-action-status:empty { display:none; }
    #voice-downloads-dialog { width:min(28rem, calc(100vw - 3rem)); max-width:none; }
    #device-settings-dialog .actions, #voice-downloads-dialog .actions { flex-wrap:wrap; }
    #voice-download-status:empty, #voice-current:empty { display:none; }
    #voice-chooser label { display:grid; gap:6px; }
    #voice-choice { width:100%; }
    #dock-action-list { display:grid; gap:8px; margin:12px 0; }
    #dock-action-list button { text-align:start; }
    #dock-action-status:empty { display:none; }
    #maintenance-parts { list-style:none; padding:0; margin:12px 0; }
    #maintenance-parts li { padding:10px 0; border-top:1px solid var(--divider-color,#647382); }
    #maintenance-parts p { margin:4px 0; }
    #maintenance-parts meter { display:block; width:100%; height:10px; margin:6px 0; }
    #maintenance-parts details { margin:8px 0; }
    #maintenance-parts summary { cursor:pointer; }
    #maintenance-parts a { color:var(--primary-text-color,#202124); display:inline-flex; align-items:center; min-height:44px; padding:8px 0; margin-inline-end:12px; }
    #maintenance-status:empty { display:none; }
    #maintenance-reminders { list-style:none; margin:0 16px 12px; padding:0; }
    #maintenance-reminders li { display:flex; gap:6px; flex-wrap:wrap; }
    #maintenance-reminders li + li { margin-top:6px; }
    #maintenance-reminders li > :first-child { border-inline-start:3px solid var(--warning-color,#ffad55); }
    #robot-help-dialog li { margin-block:6px; }
    #robot-help-dialog a { color:var(--link-text-color,#8ae0d5); }
    #help-setup { margin:14px 0; }
    #help-setup summary { cursor:pointer; font-weight:600; }
    #help-setup-steps { padding-inline-start:24px; }
    #help-setup-steps li { padding-inline-start:4px; margin-block:12px; }
    #help-setup-steps ha-icon { margin-inline-end:6px; vertical-align:middle; --mdc-icon-size:18px; }
    #help-setup-steps p { margin:4px 0; }
    #help-lookup { display:grid; gap:8px; }
    #help-status:empty { display:none; }
    #scores-rooms section { border-top:1px solid var(--divider-color,#647382); margin:12px 0; padding-top:10px; }
    #mission-history-dialog select { max-width:100%; }
    #history-map { background:#101e2a; cursor:grab; touch-action:none; }
    #history-status:empty, #scores-status:empty { display:none; }
    .measurements { display:grid; grid-template-columns:repeat(auto-fit,minmax(100px,1fr)); gap:8px; }
    .measurements dd { margin:0; font-weight:650; }
    #device-connection { margin:12px 0; }
    #device-connection summary { cursor:pointer; }
    #device-connection .measurements { grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr)); }
    #device-connection a { color:var(--primary-text-color,#202124); }
    #active-errors { border-inline-start:3px solid var(--warning-color,#ffad55); margin:0 16px 12px;
      padding:6px 10px; overflow-wrap:anywhere; }
    #history-timeline { padding-inline-start:22px; }
    #routine-dialog .actions { flex-wrap:wrap; margin-top:12px; }
    #map-backups-dialog .actions { flex-wrap:wrap; margin-top:8px; }
    #map-backup-choice { max-width:100%; }
    #map-backup-controls details { margin-top:8px; }
    #routine-form { display:grid; gap:12px; }
    #routine-form label, .routine-field { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px; }
    #schedule-fields { display:grid; gap:8px; }
    #schedule-days .actions { justify-content:flex-start; margin-top:0; }
    #routine-list { flex:1; min-width:0; }
    #routine-appearance-options { margin:0; }
    #routine-appearance-options summary { box-sizing:border-box; min-height:44px; padding-block:11px; }
    #routine-appearance { margin:0; padding:8px; border:1px solid var(--divider-color,#647382); border-radius:8px; }
    #routine-appearance-controls { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
    #routine-icon { width:8rem; max-width:100%; }
    #routine-icon-preview { display:grid; place-items:center; width:38px; height:38px;
      color:#15151b; border-radius:8px; font-size:22px; overflow:hidden; }
    #routine-palette { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
    #routine-palette button { border-radius:50%; padding:0; width:44px; height:44px; }
    #routine-palette button[aria-pressed="true"] { outline:2px solid currentColor; outline-offset:1px; }
    #quick-routines { margin:8px 0; padding-inline-start:22px; }
    #quick-routines li + li { margin-top:6px; }
    #quick-routines li > :last-child { margin-inline-start:8px; }
    #routine-regions { display:grid; gap:10px; margin:0; padding-left:24px; }
    #routine-regions li { padding:8px; border:1px solid var(--divider-color,#647382); border-radius:8px; }
    .routine-region-controls { display:flex; gap:4px; flex-wrap:wrap; margin:6px 0; }
    .remembered-profile { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
    .remembered-profile + .remembered-profile { margin-top:6px; }
    details { margin-top:12px; }
    summary { cursor:pointer; }
    .result { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:4px 12px; margin-top:9px; }
    .result div { grid-column:1/-1; }
    .mission-plan ol, .mission-plan ul { padding-inline-start:22px; }
    .mission-plan li { margin-block:5px; }
    .mission-plan li .result {
      grid-template-columns:minmax(0,1fr) fit-content(50%); margin-top:0; overflow-wrap:anywhere;
    }
    .mission-plan li .muted { text-align:end; }

    .workspace-title { min-width:0; overflow-wrap:anywhere; }
    #views {
      --vyp-ha-surface:var(--card-background-color,#fff);
      --vyp-ha-text:var(--primary-text-color);
      --vyp-ha-text-secondary:var(--secondary-text-color);
      --vyp-ha-tab-indicator-color:var(--roomba-accent);
      --vyp-ha-tab-padding:clamp(7px, 3cqi, 18px);
    }
    #views::part(item) { flex:1 0 auto; justify-content:center; }
    .panel { min-width:0; overflow-wrap:anywhere; }
    .panel-section { padding:16px; }
    .panel-section > h3 { font-size:16px; }
    .panel-section > p { margin-block-end:12px; }
    .panel-group {
      min-width:0; --vyp-ha-card-body-padding-inline:0px;
      --vyp-ha-card-heading-padding-inline:0px;
    }
    .panel-group::part(body) { padding:0; }
    .panel-group::part(heading) { margin:0; padding:0 0 8px; font-size:14px; }
    vyp-ha-field, vyp-ha-select { display:block; min-width:0; max-width:100%; }
    vyp-ha-field { --ha-input-padding-bottom:0px; }
    #history-days { flex:1 1 200px; min-inline-size:min(100%,200px); }
    #wifi-content { display:grid; gap:12px; }
    #wifi-content ol { margin:0; padding-inline-start:22px; }
    #wifi-content li + li { margin-block-start:6px; }
    #wifi-content a { color:var(--primary-text-color,#202124); }

    .panel-group vyp-ha-button, .routine-actions vyp-ha-button {
      display:block; max-width:100%;
      --vyp-ha-text:initial;
      --vyp-ha-surface:initial;
      --vyp-ha-button-radius:var(--ha-border-radius-l,12px);
    }
    .panel-group vyp-ha-button, #manage-schedules, .device-setting > vyp-ha-button {
      --vyp-ha-text:var(--primary-text-color,#202124);
    }
    #manage-routines, #wifi-dialog {
      --vyp-ha-primary:color-mix(in srgb,var(--primary-color,#147863) 56%,#101820);
      --vyp-ha-on-accent:#fff;
    }
    .panel-group vyp-ha-button::part(button), .routine-actions vyp-ha-button::part(button) {
      width:100%; text-align:start;
    }
    .panel-group vyp-ha-button::part(surface), .routine-actions vyp-ha-button::part(surface) {
      width:100%; justify-content:flex-start;
    }
    .panel-group vyp-ha-button + vyp-ha-button { margin-block-start:4px; }
    .routine-actions { display:flex; flex-wrap:wrap; gap:8px; }
    .routine-actions:has(vyp-ha-button:not([hidden])) + p { display:none; }
    #panel-routines .floor-routine-controls { margin:12px 0 0; }
    #mission-history-dialog {
      position:static; display:block; inset:auto; box-sizing:border-box; margin:0;
      width:100%; max-width:100%; max-height:none; border:0; border-radius:0; padding:0;
      background:transparent;
    }
    #map-tools, #map-edit-tools { margin-block-start:8px; }
    .map-context { justify-content:space-between; align-items:center; margin-block-start:12px; }
    .map-context:has(#floor-name[hidden]):not(:has(#activity:not(:empty), #maps:not([hidden]))) { display:none; }
    #map-tools:not(:has(> div:not([hidden],.map-actions), .map-actions > button:not([hidden]))) { display:none; }
    #map-tools summary, #map-edit-tools summary {
      display:list-item; box-sizing:border-box; padding-block:11px;
    }
    .zoom button { min-width:44px; }
    button, select, input:not([type=checkbox]):not([type=radio]) {
      box-sizing:border-box; min-height:44px; max-width:100%;
    }
    input[type=checkbox], input[type=radio] { flex:none; }
    .legend label, .history-filters label:has(input[type=checkbox]) {
      display:inline-flex; align-items:center; gap:6px; min-height:44px;
    }
    dialog { box-sizing:border-box; max-inline-size:calc(100% - 24px); }
    dialog .actions { flex-wrap:wrap; }
    dialog button, .content button { white-space:normal; overflow-wrap:anywhere; }
    @container (max-width:400px) {
      header, footer, .content, .panel-section { padding:12px; }
      .floor-routine-controls, #maintenance-reminders, #current-mission, #mission-control-status {
        margin-inline:12px;
      }
      footer { align-items:stretch; flex-direction:column; }
      .routine-actions { display:grid; grid-template-columns:minmax(0,1fr); }
      .zoom {
        position:static; display:flex; justify-content:flex-end; gap:6px;
        padding:4px 8px; background:var(--card-background-color,#243141);
      }
      .zoom button { width:44px; height:44px; padding:4px; }
      .device-setting { align-items:stretch; flex-direction:column; }
    }
    @media (max-width:400px) {
      dialog:not(#mission-history-dialog) { width:calc(100vw - 20px) !important; max-width:none; }
    }

    ${UI_STYLES}
    :host { --roomba-space:16px; }
    header, footer, .content, .panel-section { padding:var(--roomba-space); }
    #settings-grid { --grid-card-gap:24px; }
    #history-days { width:100%; }
    .history-filters { align-items:start; gap:12px; }
    .history-filters > vyp-ha-checkbox { flex:1 1 240px; min-width:0; }
    #history-picker { margin:0; }
    #history-picker summary { min-height:44px; padding:10px 0; overflow-wrap:anywhere; }
    #history-report-list, #workspace-routines { list-style:none; margin:0; padding:0; }
    #history-report-list { max-height:20rem; overflow:auto; }
    #history-report-list button { width:100%; text-align:start; margin-top:4px; white-space:normal; }
    #workspace-routines { margin:12px 0; }
    #workspace-routines > li { border-bottom:1px solid var(--divider-color,#ddd); padding:12px 0; }
    #workspace-routines h4 { margin:0 0 8px; }
    #workspace-routines p { margin:8px 0; overflow-wrap:anywhere; }
    #workspace-routines .actions { display:flex; flex-wrap:wrap; gap:8px; }
    #workspace-routines [aria-current] { border-inline-start:3px solid var(--roomba-accent); padding-inline-start:12px; }
    .routine-actions { margin-top:16px; }
    #routine-dialog { padding:0 16px; max-height:calc(100dvh - 32px); scroll-padding-top:72px; }
    #routine-title { position:sticky; top:0; z-index:2; margin:0 -16px; padding:16px; background:var(--card-background-color,#fff); border-bottom:1px solid var(--divider-color,#ddd); }
    #routine-plan { margin:0 0 16px; overflow-wrap:anywhere; }
    #routine-form { gap:12px; }
    #routine-form label, .routine-field { display:grid; grid-template-columns:minmax(0,1fr); justify-content:stretch; align-items:start; gap:4px; }
    #routine-form select { width:100%; }
    #routine-form details { margin-top:0; }
    #routine-form summary { min-height:44px; padding-block:10px; }
    #routine-regions { margin:0; padding-inline-start:24px; }
    #routine-regions > li { padding:12px; margin-block:8px; }
    #routine-form > .editor-actions { position:sticky; bottom:0; z-index:2; margin:0 -16px; padding:12px 16px; background:var(--card-background-color,#fff); border-top:1px solid var(--divider-color,#ddd); align-items:end; }
    #routine-more { margin:0; }
    #routine-more > .actions { display:grid; justify-content:stretch; }
    #routine-more > summary { display:grid; place-items:center; width:44px; min-height:44px; padding:4px; list-style:none; cursor:pointer; }
    #routine-more > summary::-webkit-details-marker { display:none; }
    .maintenance-due { font-weight:650; color:var(--primary-text-color); }
    #maintenance-parts summary { min-height:44px; padding-block:10px; }
    .scene { display:grid; place-items:center; }
    .scene > canvas { width:min(100%,calc(65dvh * ${WIDTH} / ${HEIGHT})); height:auto; }
    .scene > #live-marker { inset:0; margin:auto; width:min(100%,calc(65dvh * ${WIDTH} / ${HEIGHT})); height:auto; }
    button.primary { background:var(--roomba-accent); color:white; border-color:transparent; }
    #routine-more > div { display:flex; flex-wrap:wrap; gap:8px; padding:8px 0; }
    .floor-context-details { margin-top:0; }
    .floor-context-details > summary { min-height:44px; padding:10px 0; }
    .floor-context-details[open] > div { display:flex; flex-wrap:wrap; gap:8px; padding-bottom:8px; }
    #active-error-help { margin:0 16px 12px; }
    @container (max-width:400px) {
      header, footer, .content, .panel-section { padding:12px; }
      #routine-form label, .routine-field { display:grid; grid-template-columns:minmax(0,1fr); justify-content:stretch; gap:4px; }
      #routine-form select { width:100%; }
      #settings-grid { --grid-card-gap:24px; }
      #routine-form > .editor-actions { gap:8px; }
    }
    [hidden] { display:none !important; }
  </style>
  <ha-card>
    <header>
      <div class="workspace-title">
        <h2 id="title">Roomba floor plan</h2>
        <p id="robot-status" class="muted" hidden></p>
        <p id="workspace-control-reason" class="muted" role="status" hidden></p>
        <p id="workspace-load-error" class="muted" role="status" hidden></p>
        <button id="retry-workspace" hidden>Refresh robot status</button>
      </div>
    </header>
    <vyp-ha-tabs id="views">
    <section slot="map" class="panel" id="panel-map">
      <div class="floor-routine-controls map-context">
        <div>
          <p id="floor-name" class="muted" hidden></p>
          <p id="activity" class="muted"></p>
        </div>
        <select id="maps" aria-label="Floor plan" hidden></select>
      </div>
    <dl id="active-errors" class="measurements" role="status" aria-label="Active errors" hidden></dl>
    <button id="active-error-help" hidden>Review error</button>
    <ul id="maintenance-reminders" aria-label="Maintenance reminders" hidden></ul>
    <dl id="current-mission" class="measurements" aria-label="Current mission" hidden></dl>
    <div id="mission-controls" class="floor-routine-controls" role="group" aria-label="Mission controls" hidden>
      <button id="mission-pause" hidden>Pause mission</button>
      <button id="mission-resume" hidden>Resume mission</button>
      <button id="mission-stop" hidden>Cancel mission</button>
      <button id="mission-dock" hidden>Return to dock</button>
    </div>
    <p id="mission-control-status" class="muted" role="status" hidden></p>
    <details class="floor-routine-controls floor-context-details"><summary>Floor information</summary><div class="map-actions">
      <button id="open-floor-cleaning" hidden></button>
      <details id="floor-date-details" hidden>
        <summary>Floor details</summary>
        <dl id="floor-dates" class="measurements"></dl>
      </details>
      <button id="show-recommended-rooms" hidden aria-pressed="false">Recommended rooms</button>
    </div></details>
    <div id="scene" class="scene" hidden>
      <canvas width="${WIDTH}" height="${HEIGHT}" tabindex="0"
        aria-label="Floor plan. Use arrow keys to pan the zoomed or 3D map. Select areas using the controls below."></canvas>
      <canvas id="live-marker" width="${WIDTH}" height="${HEIGHT}" aria-hidden="true"></canvas>
      <div class="zoom">
        <button id="zoom-in" aria-label="Zoom in">+</button>
        <button id="zoom-out" aria-label="Zoom out">−</button>
        <button id="reset" aria-label="Reset map view">↺</button>
        <button id="orbit-map" aria-label="Rotate 3D view clockwise" hidden>⟳</button>
      </div>
    </div>
    <div class="content">
      <p id="live-map-legend" class="legend muted" aria-label="Live route legend" hidden></p>
      <details id="map-tools">
        <summary>Map layers</summary>
      <div id="live-path-controls" class="legend muted" role="group" aria-label="Live path layers" hidden>
        <label><input id="live-cleaning-path" type="checkbox" checked> Cleaning path</label>
        <label><input id="live-travel-path" type="checkbox" checked> Travel path</label>
      </div>
      <div id="live-coverage-controls" class="legend muted" role="group" aria-label="Estimated coverage" hidden>
        <strong>Estimated coverage</strong>
        <label><input id="coverage-vacuum" type="checkbox" checked> Vacuum</label>
        <label><input id="coverage-mop" type="checkbox" checked> Mop</label>
      </div>
      <div id="live-obstacle-controls" class="legend muted" hidden>
        <label><input id="live-obstacles" type="checkbox" checked> Temporary obstacles</label>
      </div>
        <div class="map-actions">
          <button id="show-3d" hidden aria-pressed="false">3D view</button>
          <button id="show-furniture" hidden aria-pressed="false">Show furniture</button>
        </div>
      </details>
      <section id="floor-editor" class="map-editor" aria-label="Edit floor settings" hidden>
        <label>Operation
          <select id="floor-operation">
            <option value="rename">Rename floor</option>
            <option value="rotate">Rotate floor</option>
          </select>
        </label>
        <vyp-ha-field id="edit-floor-name"></vyp-ha-field>
        <div id="floor-rotate-controls" hidden>
          <button id="floor-rotate-left">Rotate left 90°</button>
          <button id="floor-rotate-right">Rotate right 90°</button>
          <p id="floor-rotation-preview" class="muted" aria-live="polite"></p>
        </div>
        <p id="floor-edit-status" class="muted" role="status"></p>
        <div class="map-actions">
          <button id="close-floor-editor">Cancel</button>
          <button id="review-floor-edit" class="primary">Review floor edit</button>
        </div>
      </section>
      <section id="room-editor" class="map-editor" aria-label="Room editor" hidden>
        <label>Operation
          <select id="room-operation">
            <option value="split">Divide a room</option>
            <option value="merge">Merge rooms</option>
            <option id="rename-room-option" value="rename" hidden>Rename a room</option>
          </select>
        </label>
        <label>Room <select id="edit-room-first"></select></label>
        <label id="edit-room-second-label">Adjacent room <select id="edit-room-second"></select></label>
        <div id="rename-room-controls" hidden>
          <label>Room type <select id="edit-room-type"></select></label>
          <label>Room name <input id="edit-room-name" autocomplete="off"></label>
        </div>
        <div id="split-controls">
          <p class="muted">Place the divider across the selected room, from one side of the boundary to the other.</p>
          <button id="place-divider">Place divider on map</button>
          <details><summary>Divider coordinates</summary>
            <div class="divider-coordinates">
              <label>Start X <input id="divider-x1" type="number" step="any"></label>
              <label>Start Y <input id="divider-y1" type="number" step="any"></label>
              <label>End X <input id="divider-x2" type="number" step="any"></label>
              <label>End Y <input id="divider-y2" type="number" step="any"></label>
            </div>
          </details>
        </div>
        <p id="room-edit-status" class="muted" role="status"></p>
        <div class="map-actions"><button id="close-room-editor">Cancel</button><button id="review-room-edit" class="primary">Review map edit</button></div>
      </section>
      <section id="zone-editor" class="map-editor" aria-label="Cleaning zones" hidden>
        <label>Operation
          <select id="zone-operation">
            <option value="create">Add a cleaning zone</option>
            <option value="update">Edit a cleaning zone</option>
            <option value="delete">Remove a cleaning zone</option>
          </select>
        </label>
        <label id="zone-select-label">Zone <select id="edit-zone"></select></label>
        <p id="zone-availability" class="muted" hidden></p>
        <div id="zone-shape">
          <label>Zone name <input id="zone-name" maxlength="16" autocomplete="off"></label>
          <div class="map-actions"><button id="place-zone">Place rectangle on map</button></div>
          <details><summary>Rectangle coordinates</summary>
            <div class="divider-coordinates">
              <label>First corner X <input id="zone-x1" type="number" step="any"></label>
              <label>First corner Y <input id="zone-y1" type="number" step="any"></label>
              <label>Opposite corner X <input id="zone-x2" type="number" step="any"></label>
              <label>Opposite corner Y <input id="zone-y2" type="number" step="any"></label>
            </div>
          </details>
        </div>
        <p id="zone-edit-status" class="muted" role="status"></p>
        <div class="map-actions"><button id="close-zone-editor">Cancel</button><button id="review-zone-edit" class="primary">Review zone edit</button></div>
      </section>
      <section id="restriction-editor" class="map-editor" aria-label="Edit restrictions" hidden>
        <label>Operation
          <select id="restriction-operation">
            <option value="create">Add a restriction</option>
            <option value="update">Move or resize a restriction</option>
            <option value="delete">Remove a restriction</option>
          </select>
        </label>
        <label id="restriction-kind-label">Type
          <select id="restriction-kind">
            <option value="keep_out">Keep-out zone</option>
            <option value="no_mop">No-mop zone</option>
            <option value="wall">Virtual wall</option>
          </select>
        </label>
        <label id="restriction-select-label">Restriction <select id="restriction-target"></select></label>
        <div id="restriction-shape">
          <button id="place-restriction">Place rectangle on map</button>
          <details><summary id="restriction-coordinate-title">Rectangle coordinates</summary>
            <div class="divider-coordinates">
              <label><span id="restriction-x1-label">First corner X</span> <input id="restriction-x1" type="number" step="any"></label>
              <label><span id="restriction-y1-label">First corner Y</span> <input id="restriction-y1" type="number" step="any"></label>
              <label><span id="restriction-x2-label">Opposite corner X</span> <input id="restriction-x2" type="number" step="any"></label>
              <label><span id="restriction-y2-label">Opposite corner Y</span> <input id="restriction-y2" type="number" step="any"></label>
            </div>
          </details>
        </div>
        <p id="restriction-edit-status" class="muted" role="status"></p>
        <div class="map-actions">
          <button id="close-restriction-editor">Cancel</button>
          <button id="review-restriction-edit" class="primary">Review restriction</button>
        </div>
      </section>
      <section id="furniture-editor" class="map-editor" aria-label="Furniture editor" hidden>
        <label>Operation
          <select id="furniture-operation">
            <option value="create">Add furniture</option>
            <option value="update">Move, resize, or rotate</option>
            <option value="delete">Remove furniture</option>
          </select>
        </label>
        <label id="furniture-kind-label">Type <select id="furniture-kind"></select></label>
        <label id="furniture-target-label">Furniture <select id="furniture-target"></select></label>
        <div id="furniture-placement">
          <button id="place-furniture">Place on map</button>
          <div class="divider-coordinates">
            <label>Center X <input id="furniture-x" type="number" step="any"></label>
            <label>Center Y <input id="furniture-y" type="number" step="any"></label>
            <label>Width (m) <input id="furniture-width" type="number" step="any" min="0"></label>
            <label>Depth (m) <input id="furniture-depth" type="number" step="any" min="0"></label>
            <label>Rotation (°) <input id="furniture-angle" type="number" step="any" min="-360" max="360"></label>
          </div>
        </div>
        <p id="furniture-status" class="muted" role="status"></p>
        <div class="map-actions">
          <button id="close-furniture-editor">Cancel</button>
          <button id="review-furniture-edit" class="primary">Review furniture edit</button>
        </div>
      </section>
      <div class="legend muted">
        <span style="--swatch:#79ecd3">Selected</span>
        <span id="recommended-rooms-key" style="--swatch:#f4bf7c" hidden>Cleaning recommended</span>
        <span id="zone-key" style="--swatch:#bc9af9" hidden>Saved zone</span>
        <span id="exclusion-key" style="--swatch:#f6ac9d" hidden>Keep-out area or wall</span>
        <span id="no-mop-key" style="--swatch:#f3cf72" hidden>No-mop area</span>
        <span id="carpet-key" style="--swatch:#90aeb970" hidden>Detected carpet</span>
        <span id="dock-key" style="--swatch:#7dd9e4" hidden>Dock</span>
        <span id="point-key" style="--swatch:#fcf6e8" hidden></span>
      </div>
      <p id="recommended-rooms-status" class="muted" role="status" hidden></p>
      <h3 id="target-heading">Cleaning areas</h3>
      <button id="map-room-selection" type="button" hidden>Select all rooms</button>
      <div id="regions"></div>
      <details id="furniture-cleaning-targets" hidden>
        <summary>Furniture destinations</summary>
        <div id="furniture-cleaning-areas"></div>
      </details>
      <label id="point-cleaning-settings" hidden>Cleaning mode <select id="point-cleaning-mode"></select></label>
      <details id="point-picker" hidden>
        <summary>Enter a position in a room</summary>
        <div class="divider-coordinates">
          <label>Room <select id="point-room"></select></label>
          <label>Map X (%) <input id="point-x" type="number" min="0" max="100" step="any" value="50"></label>
          <label>Map Y (%) <input id="point-y" type="number" min="0" max="100" step="any" value="50"></label>
        </div>
        <button id="place-point">Place point</button>
      </details>
      <p id="zone-notice" class="muted" role="status" hidden></p>
      <div class="map-actions">
        <button id="review-mapping" hidden>Map a floor</button>
        <button id="clean-everywhere" hidden>Clean everywhere</button>
        <button id="point-mode" hidden aria-pressed="false">Clean a point</button>
        <button id="review-skip" hidden>Skip current area</button>
      </div>
      <details id="map-edit-tools">
        <summary>Map tools</summary>
        <div class="map-actions">
          <button id="edit-floor" hidden>Floor settings</button>
          <button id="edit-rooms" hidden>Edit rooms</button>
          <button id="edit-zones" hidden>Edit cleaning zones</button>
          <button id="edit-restrictions" hidden>Edit restrictions</button>
          <button id="edit-furniture" hidden>Edit furniture</button>
          <button id="review-remove-floor" hidden>Remove floor</button>
          <button id="map-impact" hidden disabled>Review map dependencies</button>
          <button id="open-map-backups">Map backups</button>
          <button id="open-cleaning-scores" hidden>Room cleaning scores</button>
        </div>
      </details>
      <details id="mission-plan" class="mission-plan" open hidden><summary></summary><div></div></details>
      <details id="active" hidden><summary>Current mission measurements</summary><div></div></details>
      <details id="history" hidden><summary>Last mission by area</summary><div></div></details>
    </div>
    <footer><span id="status" class="muted" role="status">Loading floor plan…</span>
      <button id="review" class="primary" disabled>Review selection</button>
    </footer>
    </section>
    <section slot="routines" class="panel panel-section" id="panel-routines">
      <h3>Routines and schedules</h3>
      <p id="workspace-routine-status" class="muted" role="status"></p>
      <button id="retry-workspace-routines" hidden>Retry routines</button>
      <ul id="workspace-routines" aria-label="Saved routines"></ul>
      <div class="routine-actions">
        <vyp-ha-button id="manage-routines" hidden></vyp-ha-button>
        <vyp-ha-button id="manage-schedules" hidden></vyp-ha-button>
      </div>
      <p class="muted">Select a floor to manage routines and schedules.</p>
      <div class="floor-routine-controls">
      <details id="floor-shortcuts" hidden>
        <summary>Quick routines</summary>
        <p id="floor-shortcut-status" class="muted" role="status"></p>
        <ul id="floor-shortcut-list"></ul>
        <button id="refresh-floor-shortcuts" type="button">Refresh quick routines</button>
      </details>
      </div>
    </section>
    <section slot="history" class="panel panel-section" id="panel-history">
    <section id="mission-history-dialog" aria-labelledby="mission-history-title">
      <h3 id="mission-history-title" tabindex="-1">Recent cleaning reports</h3>
      <div id="history-summary">
        <div class="history-filters">
          <vyp-ha-select id="history-days"></vyp-ha-select>
          <vyp-ha-checkbox id="history-include-short-canceled"></vyp-ha-checkbox>
        </div>
        <p id="history-status" class="muted" role="status"></p>
        <p id="history-totals" class="muted" hidden></p>
      </div>
      <details id="history-route-settings">
        <summary>Local route recording</summary>
        <p>Keep Roomba's live positions on this Home Assistant for future cleaning reports.</p>
        <p id="history-route-status" class="muted" role="status"></p>
        <div class="map-actions">
          <button id="history-route-toggle" hidden></button>
          <button id="history-route-clear" hidden>Delete saved routes</button>
        </div>
        <div id="history-route-review" hidden>
          <p>Delete all saved routes for this robot?</p>
          <div class="map-actions">
            <button id="history-route-cancel">Cancel</button>
            <button id="history-route-confirm">Delete routes</button>
          </div>
        </div>
      </details>
      <div id="history-selector" hidden>
        <select id="history-mission" aria-label="Report" hidden></select>
        <details id="history-picker"><summary id="history-selected-report"></summary>
          <ul id="history-report-list" aria-label="Cleaning reports"></ul>
        </details>
      </div>
      <div id="history-detail" hidden>
        <dl id="history-key-measurements" class="measurements"></dl>
        <p id="history-timing-note" class="muted" hidden></p>
        <label id="history-map-selector" hidden>Mission map <select id="history-map-index"></select></label>
        <section id="history-map-view" aria-label="Mission map" hidden>
          <p id="history-map-source" class="muted" hidden>Requested floor · Saved revision from the cleaning order</p>
          <canvas id="history-map" width="${WIDTH}" height="${HEIGHT}" tabindex="0"
            aria-label="Recorded floor, coverage and robot route. Use arrow keys to pan."></canvas>
          <div class="map-actions">
            <button id="history-zoom-in" aria-label="Zoom in on recorded map">+</button>
            <button id="history-zoom-out" aria-label="Zoom out of recorded map">−</button>
            <button id="history-reset">Reset map view</button>
            <button id="history-3d" aria-pressed="false" hidden>3D view</button>
            <button id="history-orbit" aria-label="Rotate recorded map" hidden>⟳</button>
          </div>
          <div class="legend muted" role="group" aria-label="Recorded map layers">
            <label hidden><input id="history-cleaning" type="checkbox" checked> Cleaning path</label>
            <label hidden><input id="history-travel" type="checkbox" checked> Travel path</label>
            <label hidden><input id="history-unclassified" type="checkbox" checked> Unclassified path</label>
            <label hidden><input id="history-coverage" type="checkbox" checked> <span id="history-coverage-label">Coverage</span></label>
            <label hidden><input id="history-furniture" type="checkbox" checked> Furniture</label>
            <label hidden><input id="history-obstacles" type="checkbox" checked> Temporary obstacles</label>
          </div>
          <p class="legend muted" id="history-map-legend"></p>
        </section>
        <p id="history-no-map" class="muted" hidden>Roomba has no map for this report.</p>
        <details id="history-plan" class="mission-plan" open hidden><summary></summary><div></div></details>
        <details id="history-area-results" hidden><summary>Results by area</summary><div></div></details>
        <details id="history-technical"><summary>Technical details</summary>
          <dl id="history-measurements" class="measurements"></dl>
        </details>
        <details id="history-chronology" hidden><summary>Timeline</summary><ol id="history-timeline"></ol></details>
      </div>
    </section>
    </section>
    <section slot="settings" class="panel panel-section" id="panel-settings">
      <vyp-ha-grid id="settings-grid">
        <vyp-ha-card class="panel-group" id="robot-settings-group">
          <vyp-ha-button id="open-device-settings"></vyp-ha-button>
          <vyp-ha-button id="open-wifi"></vyp-ha-button>
          <vyp-ha-button id="open-robot-software"></vyp-ha-button>
        </vyp-ha-card>
        <vyp-ha-card class="panel-group" id="dock-settings-group">
          <vyp-ha-button id="open-dock-controls" hidden></vyp-ha-button>
          <p class="muted" id="no-dock-controls">Dock controls are unavailable.</p>
        </vyp-ha-card>
        <vyp-ha-card class="panel-group" id="care-settings-group">
          <vyp-ha-button id="open-maintenance"></vyp-ha-button>
          <vyp-ha-button id="open-robot-help"></vyp-ha-button>
        </vyp-ha-card>
      </vyp-ha-grid>
    </section>
    </vyp-ha-tabs>
    <vyp-ha-dialog id="wifi-dialog">
      <div id="wifi-content">
        <vyp-ha-feedback id="wifi-feedback"></vyp-ha-feedback>
        <ol>
          <li>On your phone, enable Bluetooth and open Roomba Home near the robot.</li>
          <li>Open the robot settings and choose the option to reconnect or change Wi-Fi.</li>
          <li>Complete the change in Roomba Home, then check the connection here.</li>
        </ol>
        <a href="https://homesupport.irobot.com/articles/en_US/Knowledge/10503" target="_blank"
          rel="noopener noreferrer">iRobot Wi-Fi instructions</a>
      </div>
    </vyp-ha-dialog>
    <dialog id="cleaning-scores-dialog" aria-labelledby="cleaning-scores-title">
      <h3 id="cleaning-scores-title">Room cleaning scores</h3>
      <p id="scores-status" class="muted" role="status"></p>
      <dl id="scores-summary" class="measurements" hidden></dl>
      <div id="scores-rooms"></div>
      <div class="actions"><button id="close-cleaning-scores">Close</button></div>
    </dialog>
    <dialog id="maintenance-dialog" aria-labelledby="maintenance-title">
      <h3 id="maintenance-title">Maintenance</h3>
      <p id="maintenance-status" class="muted" role="status"></p>
      <ul id="maintenance-parts"></ul>
      <div id="maintenance-reset-review" role="group" aria-labelledby="maintenance-reset-prompt" hidden>
        <p id="maintenance-reset-prompt"></p>
        <div class="actions">
          <button id="back-maintenance-reset">Back</button>
          <button id="confirm-maintenance-reset" class="primary">Reset counter</button>
        </div>
      </div>
      <div class="actions"><button id="close-maintenance">Close</button></div>
    </dialog>
    <dialog id="dock-controls-dialog" aria-labelledby="dock-controls-title">
      <h3 id="dock-controls-title">Dock controls</h3>
      <p id="dock-unavailable" class="muted" hidden>Dock status is unavailable.</p>
      <div id="dock-action-list">
        ${Object.entries(DOCK_CONTROLS).map(([key, label]) =>
          `<button id="dock-${key}" hidden>${label}</button>`).join("")}
      </div>
      <div id="dock-action-review" hidden>
        <p id="dock-action-prompt"></p>
        <div class="actions">
          <button id="back-dock-action">Back</button>
          <button id="confirm-dock-action" class="primary">Confirm</button>
        </div>
      </div>
      <p id="dock-action-status" class="muted" role="status"></p>
      <div class="actions"><button id="close-dock-controls">Close</button></div>
    </dialog>
    <dialog id="robot-help-dialog" aria-labelledby="robot-help-title">
      <h3 id="robot-help-title">Robot help</h3>
      <p id="help-status" class="muted" role="status"></p>
      <details id="help-setup" hidden>
        <summary>Prepare for the first clean</summary>
        <ol id="help-setup-steps"></ol>
        <div id="help-setup-reference"></div>
      </details>
      <ul id="help-guides" hidden></ul>
      <section id="help-current" aria-labelledby="help-current-title" hidden>
        <h4 id="help-current-title">Current errors</h4>
        <ul id="help-current-articles"></ul>
      </section>
      <div id="help-lookup" hidden>
        <label for="help-code">Look up an error code</label>
        <select id="help-code"></select>
        <div id="help-article" aria-live="polite"></div>
      </div>
      <div class="actions"><button id="close-robot-help">Close</button></div>
    </dialog>
    <dialog id="robot-software-dialog" aria-labelledby="robot-software-title">
      <h3 id="robot-software-title">Robot software</h3>
      <dl id="software-versions" class="measurements"></dl>
      <p id="robot-software-status" class="muted" role="status"></p>
      <div class="actions">
        <button id="refresh-robot-software">Check again</button>
        <button id="close-robot-software">Close</button>
      </div>
    </dialog>
    <dialog id="device-settings-dialog" aria-labelledby="device-settings-title">
      <h3 id="device-settings-title">Device settings</h3>
      <p id="device-settings-status" class="muted" role="status"></p>
      <section id="device-actions" aria-label="Robot actions" hidden>
        <div id="device-action-buttons">
          ${Object.entries(DEVICE_ACTIONS).map(([action, { label }]) =>
            `<button id="device-action-${action}" hidden>${label}</button>`).join("")}
        </div>
        <div id="device-action-review" role="group" aria-labelledby="device-action-prompt" hidden>
          <p id="device-action-prompt"></p>
          <div class="actions">
            <button id="back-device-action">Back</button>
            <button id="confirm-device-action" class="primary"></button>
          </div>
        </div>
        <p id="device-action-status" class="muted" role="status"></p>
      </section>
      <details id="device-connection" hidden>
        <summary>Connection</summary>
        <dl id="device-connection-metrics" class="measurements"></dl>
        <div id="device-connection-guide"></div>
      </details>
      <fieldset id="device-settings-entries" aria-label="Robot and dock settings"></fieldset>
      <div class="actions">
        <button id="open-voice-downloads" hidden>Download voices</button>
        <button id="refresh-device-settings">Refresh settings</button>
        <button id="close-device-settings">Close</button>
      </div>
    </dialog>
    <dialog id="voice-downloads-dialog" aria-labelledby="voice-downloads-title">
      <h3 id="voice-downloads-title">Download voices</h3>
      <p id="voice-current" class="muted"></p>
      <p id="voice-download-status" class="muted" role="status"></p>
      <div id="voice-chooser" hidden>
        <label for="voice-choice">Voice to download
          <select id="voice-choice"></select>
        </label>
      </div>
      <p id="voice-download-review" hidden></p>
      <div class="actions">
        <button id="refresh-voice-downloads">Refresh list</button>
        <button id="review-voice-download">Review installation</button>
        <button id="back-voice-download" hidden>Back</button>
        <button id="confirm-voice-download" class="primary" hidden>Install voice</button>
        <button id="close-voice-downloads">Close</button>
      </div>
    </dialog>
    <dialog id="confirm-dialog" aria-labelledby="confirm-title">
      <h3 id="confirm-title">Start cleaning?</h3><p id="confirm-text"></p>
      <div class="actions">
        <button id="cancel">Cancel</button>
        <button id="customize-cleaning" hidden>Customize cleaning</button>
        <button id="start" class="primary">Start cleaning</button>
      </div>
    </dialog>
    <dialog id="map-backups-dialog" aria-labelledby="map-backups-title">
      <h3 id="map-backups-title">Map backups</h3>
      <p id="map-backups-status" class="muted" role="status"></p>
      <section id="map-backup-detail" hidden>
        <label>Backup <select id="map-backup-choice"></select></label>
        <p id="map-backup-comparison" class="muted" hidden></p>
        <canvas id="map-backup-preview" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="Saved floor plan"></canvas>
        <p id="map-backup-legend" class="legend muted"></p>
        <div class="actions">
          <button id="export-map-backup">Export backup</button>
          <button id="review-map-backup-restore" hidden>Restore floor settings</button>
          <button id="review-map-backup-room-details" hidden>Restore room names and types</button>
          <button id="review-map-backup-zones" hidden>Restore cleaning zones</button>
          <button id="review-map-backup-restrictions" hidden>Restore restrictions</button>
          <button id="review-map-backup-furniture" hidden>Restore furniture</button>
          <button id="review-map-backup-programs" hidden>Recover program destinations</button>
          <button id="copy-map-backup-program" hidden>Recreate a saved program</button>
          <button id="pin-map-backup" hidden>Pin backup</button>
          <button id="delete-map-backup" hidden>Delete backup</button>
        </div>
        <section id="map-backup-restore" hidden aria-labelledby="map-backup-restore-title">
          <h4 id="map-backup-restore-title">Restore floor settings?</h4>
          <dl id="map-backup-restore-changes" class="measurements"></dl>
          <div id="map-backup-restore-room-details" hidden>
            <label>Room <select id="map-backup-restore-room-choice"></select></label>
            <dl id="map-backup-restore-room-values" class="measurements"></dl>
            <ul id="map-backup-restore-room-status"></ul>
          </div>
          <div id="map-backup-restore-zone-detail" hidden>
            <ul id="map-backup-restore-zone-list"></ul>
            <p id="map-backup-restore-dependency-status" class="muted" role="status" hidden></p>
          </div>
          <ul id="map-backup-restore-restrictions" hidden></ul>
          <div id="map-backup-restore-furniture" hidden>
            <ul id="map-backup-restore-furniture-list"></ul>
            <p id="map-backup-restore-furniture-status" class="muted" role="status" hidden></p>
          </div>
          <div id="map-backup-restore-program-detail" hidden>
            <label>Program <select id="map-backup-restore-program-choice"></select></label>
            <p id="map-backup-restore-program-order" class="muted"></p>
            <ol id="map-backup-restore-program-areas"></ol>
            <ul id="map-backup-restore-program-status"></ul>
            <p id="map-backup-restore-program-unchecked" class="muted"></p>
          </div>
          <div class="actions">
            <button id="cancel-map-backup-restore">Back</button>
            <button id="confirm-map-backup-restore" class="primary">Restore settings</button>
          </div>
        </section>
        <section id="map-backup-copy" hidden aria-labelledby="map-backup-copy-title">
          <h4 id="map-backup-copy-title">Recreate a saved program</h4>
          <p id="map-backup-copy-floor" class="muted"></p>
          <label>Saved program <select id="map-backup-copy-choice"></select></label>
          <ol id="map-backup-copy-areas"></ol>
          <p id="map-backup-copy-status" class="muted" role="status"></p>
          <div class="actions">
            <button id="cancel-map-backup-copy">Back</button>
            <button id="continue-map-backup-copy" class="primary" disabled>Continue to editor</button>
          </div>
        </section>
      </section>
      <div id="map-backup-controls" hidden>
        <button id="capture-map-backup">Back up current floor</button>
        <details>
          <summary>Backup settings</summary>
          <label><input id="automatic-map-backups" type="checkbox"> Back up before saving map edits or removing a floor</label>
          <label>Unpinned backups to keep <input id="map-backup-retention" type="number" min="1" max="20" required></label>
          <button id="save-map-backup-settings">Save backup settings</button>
        </details>
      </div>
      <div class="actions"><button id="close-map-backups">Close</button></div>
    </dialog>
    <dialog id="mapping-dialog" aria-labelledby="mapping-title">
      <h3 id="mapping-title">Start a mapping run?</h3>
      <ul>
        <li>Clear obstacles and open the doors to the areas you want to map.</li>
        <li>Place the robot on its dock before starting.</li>
        <li>Keep the dock in place and let the robot return on its own.</li>
      </ul>
      <p>Roomba explores without cleaning and may stop to recharge. At the map limit, Roomba may replace its oldest map.</p>
      <div class="actions">
        <button id="cancel-mapping">Cancel</button>
        <button id="start-mapping" class="primary">Start mapping</button>
      </div>
    </dialog>
    <dialog id="skip-dialog" aria-labelledby="skip-title">
      <h3 id="skip-title">Skip current area?</h3>
      <p id="skip-text"></p>
      <div class="actions">
        <button id="cancel-skip">Cancel</button>
        <button id="confirm-skip" class="primary">Confirm skip</button>
      </div>
    </dialog>
    <dialog id="mission-control-dialog" aria-labelledby="mission-control-title">
      <h3 id="mission-control-title"></h3>
      <p id="mission-control-description"></p>
      <div class="actions">
        <button id="close-mission-control">Back</button>
        <button id="confirm-mission-control" class="primary"></button>
      </div>
    </dialog>
    <dialog id="floor-edit-dialog" aria-labelledby="floor-edit-title">
      <h3 id="floor-edit-title">Save floor settings?</h3>
      <p id="floor-edit-description"></p>
      <div class="actions">
        <button id="cancel-floor-edit">Back</button>
        <button id="save-floor-edit" class="primary">Save floor</button>
      </div>
    </dialog>
    <dialog id="remove-floor-dialog" aria-labelledby="remove-floor-title">
      <h3 id="remove-floor-title">Remove saved floor?</h3>
      <p id="remove-floor-description"></p>
      <ul id="remove-floor-programs" aria-label="Linked routines and schedules" hidden></ul>
      <p id="remove-floor-program-status" class="muted" role="status"></p>
      <p id="remove-and-remap-description" hidden>To map the floor again, clear obstacles, open the doors you want to include, and leave the robot on its dock. Roomba starts mapping after removal. It can update another saved map if it recognizes the same floor.</p>
      <div class="actions">
        <button id="cancel-remove-floor">Keep floor</button>
        <button id="remove-floor" class="primary">Remove floor</button>
        <button id="remove-and-remap" hidden>Remove and start mapping</button>
      </div>
    </dialog>
    <dialog id="routine-dialog" aria-labelledby="routine-title">
      <h3 id="routine-title">Cleaning routines</h3>
      <p id="routine-plan" class="muted"></p>
      <form id="routine-form">
        <label id="routine-picker"><span id="routine-list-label">Routine</span> <select id="routine-list"></select></label>
        <div id="routine-list-order" role="group" aria-label="Saved routine order" hidden>
          <button id="move-routine-earlier" type="button">Move earlier</button>
          <button id="move-routine-later" type="button">Move later</button>
        </div>
        <div id="quick-routine-fields">
          <button id="load-quick-routines" type="button">Recent and suggested routines</button>
          <p id="quick-routines-status" class="muted" role="status" hidden></p>
          <ul id="quick-routines" aria-label="Recent and suggested routines" hidden></ul>
        </div>
        <vyp-ha-field id="routine-name"></vyp-ha-field>
        <details id="routine-appearance-options" hidden>
          <summary>Appearance</summary>
          <fieldset id="routine-appearance" aria-label="Appearance">
            <div id="routine-appearance-controls">
              <span id="routine-icon-preview" aria-hidden="true"></span>
              <label>Icon <input id="routine-icon" maxlength="64" placeholder="🤖" autocomplete="off"></label>
              <label>Color <input id="routine-color" type="color"></label>
            </div>
            <div id="routine-palette" aria-label="Routine color presets"></div>
          </fieldset>
        </details>
        <div id="schedule-fields" hidden>
          <label>Repeat <select id="schedule-frequency"><option value="weekly">Weekly</option><option value="once">Once</option></select></label>
          <label>Start time <input id="schedule-time" type="time"></label>
          <fieldset id="schedule-days"><legend>Days of the week</legend><div id="schedule-day-options" class="actions"></div></fieldset>
        </div>
        <p id="routine-estimate" class="muted" hidden></p>
        <label id="routine-preset-all-label" hidden>Apply preset to all areas <select id="routine-preset-all"></select></label>
        <label id="routine-order-label" hidden>Cleaning order
          <select id="routine-order">
            <option value="listed">Use listed order</option>
            <option value="automatic">Let Roomba choose</option>
          </select>
        </label>
        <p id="routine-region-note" class="muted" hidden></p>
        <button id="draft-room-selection" type="button" hidden>Select all rooms</button>
        <ol id="routine-regions" aria-label="Cleaning order"></ol>
        <label id="add-routine-region-label">Add a cleaning area <select id="add-routine-region"></select></label>
        <div>
          <button id="estimate-routine" type="button">Estimate draft</button>
          <p id="routine-draft-time" class="muted" role="status" hidden></p>
          <ul id="routine-area-times" class="muted" aria-label="Estimated time by area" hidden></ul>
        </div>
        <p id="routine-status" class="muted" role="status"></p>
        <div class="actions editor-actions">
          <details id="routine-more"><summary aria-label="More actions">⋯</summary><div class="actions">
          <button id="copy-routine" type="button">Duplicate</button>
          <button id="use-routine-in-schedule" type="button" hidden>Use in schedule</button>
          <button id="remove-routine" type="button">Delete</button>
          <button id="toggle-schedule" type="button" hidden>Enable</button>
          </div></details>
          <button id="save-cleaning-as-routine" type="button" hidden>Save as routine</button>
          <button id="run-routine" type="button">Run saved routine</button>
          <button id="close-routines" type="button">Cancel</button>
          <button id="save-routine" class="primary">Save routine</button>
        </div>
      </form>
    </dialog>
    <dialog id="impact-dialog" aria-labelledby="impact-title">
      <h3 id="impact-title">Map dependencies</h3>
      <p id="impact-areas"></p>
      <p id="impact-status" class="muted" role="status"></p>
      <ul id="impact-list"></ul>
      <div class="actions"><button id="close-impact">Close</button></div>
    </dialog>
    <dialog id="room-edit-dialog" aria-labelledby="room-edit-title">
      <h3 id="room-edit-title">Save room boundaries?</h3>
      <p id="room-edit-description"></p>
      <p id="room-boundary-notice" class="muted">Roomba can reset cleaning settings for these rooms. Saved routines and schedules that reference them may need review.</p>
      <div class="actions"><button id="cancel-room-edit">Back</button><button id="save-room-edit" class="primary">Save map</button></div>
    </dialog>
    <dialog id="zone-edit-dialog" aria-labelledby="zone-edit-title">
      <h3 id="zone-edit-title">Save cleaning zone?</h3>
      <p id="zone-edit-description"></p>
      <p id="zone-removal-notice" class="muted" hidden>Deleting this zone can remove its destination from saved routines and schedules.</p>
      <div class="actions"><button id="cancel-zone-edit">Back</button><button id="save-zone-edit" class="primary">Save map</button></div>
    </dialog>
    <dialog id="restriction-edit-dialog" aria-labelledby="restriction-edit-title">
      <h3 id="restriction-edit-title">Save restriction?</h3>
      <p id="restriction-edit-description"></p>
      <div class="actions">
        <button id="cancel-restriction-edit">Back</button>
        <button id="save-restriction-edit" class="primary">Save map</button>
      </div>
    </dialog>
    <dialog id="furniture-edit-dialog" aria-labelledby="furniture-edit-title">
      <h3 id="furniture-edit-title">Save furniture?</h3>
      <p id="furniture-edit-description"></p>
      <div class="actions">
        <button id="cancel-furniture-edit">Back</button>
        <button id="save-furniture-edit" class="primary">Save map</button>
      </div>
    </dialog>
  </ha-card>`;

const ROUTE_COLORS = {
  traveling: "#9eafbf", vacuuming: "#59adff", mopping: "#4ed9ad", vacuum_mop: "#c39bff",
};
const ROUTE_LABELS = {
  traveling: "Travel", vacuuming: "Vacuuming", mopping: "Mopping", vacuum_mop: "Vacuum and mop",
};
const HISTORY_EVENT_LABELS = {
  start: "Started", pause: "Paused", travel: "Travelled", reloc: "Relocalized", room: "Room result",
  zone: "Zone result", charge: "Docked to charge", padWash: "Mop washing", refill: "Tank refill",
  evac: "Bin emptying stage", error: "Error", finish: "Finished",
};

function pathFor(rings, xy) {
  const path = new Path2D();
  for (const ring of rings) {
    const [first, ...points] = ring;
    path.moveTo(...xy(first));
    for (const point of points) path.lineTo(...xy(point));
    path.closePath();
  }
  return path;
}

function openPath([start, ...points], xy) {
  const path = new Path2D();
  path.moveTo(...xy(start));
  for (const point of points) path.lineTo(...xy(point));
  return path;
}

function option(value, label) {
  return new Option(label, value);
}

function externalLink(label, url) {
  const link = document.createElement("a");
  link.textContent = label;
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function ensureModal(dialog) {
  if (dialog.matches(":modal")) return;
  if (dialog.open) dialog.close();
  dialog.showModal();
}

function boundedMapPan([x, y], zoom) {
  const limit = (value, size) => Math.max(-size * zoom / 2, Math.min(size * zoom / 2, value));
  return [limit(x, WIDTH), limit(y, HEIGHT)];
}

function bindMapNavigation(canvas, { viewport, update, select, maxZoom, panAtFit = false }) {
  const pointers = new Map();
  let anchor;
  let dragged = false;
  const canPan = (view) => view.elevated || view.zoom > 1 || panAtFit;
  const point = (event, { left, top, width, height }) => {
    if (!width || !height) return null;
    return [(event.clientX - left) * WIDTH / width, (event.clientY - top) * HEIGHT / height];
  };
  const traveled = (dx, dy, { width, height }) => Math.hypot(dx * width / WIDTH, dy * height / HEIGHT);
  const frame = () => {
    const [first, second] = pointers.values();
    if (!second) return { center: first, distance: 0 };
    return {
      center: first.map((value, axis) => (value + second[axis]) / 2),
      distance: Math.hypot(first[0] - second[0], first[1] - second[1]),
    };
  };
  const anchorViewport = (view) => ({ ...frame(), ...view });
  const stillOnMap = (view) => view && anchor && view.map === anchor.map;

  canvas.onpointerdown = (event) => {
    const view = viewport();
    const current = point(event, canvas.getBoundingClientRect());
    if (event.button !== 0 || !view || !current || pointers.size >= 2) return;
    if (pointers.size && !stillOnMap(view)) pointers.clear();
    dragged = pointers.size > 0;
    pointers.set(event.pointerId, current);
    canvas.setPointerCapture(event.pointerId);
    anchor = anchorViewport(view);
  };
  canvas.onpointermove = (event) => {
    if (!pointers.has(event.pointerId)) return;
    const view = viewport();
    const bounds = canvas.getBoundingClientRect();
    const current = point(event, bounds);
    if (!current || !stillOnMap(view)) return;
    pointers.set(event.pointerId, current);
    const { center, distance } = frame();
    const [dx, dy] = center.map((value, axis) => value - anchor.center[axis]);
    if (!dragged && traveled(dx, dy, bounds) < 5) return;
    dragged = true;
    if (pointers.size === 1) {
      if (canPan(view)) {
        update(view.zoom, boundedMapPan([anchor.pan[0] + dx, anchor.pan[1] + dy], view.zoom));
      }
      return;
    }
    const zoom = Math.max(1, Math.min(maxZoom, anchor.zoom * distance / Math.max(1, anchor.distance)));
    const scale = zoom / anchor.zoom;
    const pan = anchor.pan.map((value, axis) => {
      const origin = (axis === 0 ? WIDTH : HEIGHT) / 2;
      return center[axis] - origin - (anchor.center[axis] - origin - value) * scale;
    });
    update(zoom, boundedMapPan(pan, zoom));
  };
  const finishPointer = (event, allowSelect) => {
    if (!pointers.delete(event.pointerId)) return;
    const view = viewport();
    if (select && allowSelect && !dragged && stillOnMap(view)) {
      const bounds = canvas.getBoundingClientRect();
      const current = point(event, bounds);
      if (current && traveled(current[0] - anchor.center[0], current[1] - anchor.center[1], bounds) < 5) {
        select(event);
      }
    }
    if (pointers.size && stillOnMap(view)) anchor = anchorViewport(view);
    else {
      pointers.clear();
      anchor = null;
    }
  };
  canvas.onpointerup = (event) => finishPointer(event, true);
  canvas.onpointercancel = canvas.onlostpointercapture = (event) => finishPointer(event, false);
  const arrows = new Map([
    ["ArrowLeft", [48, 0]], ["ArrowRight", [-48, 0]],
    ["ArrowUp", [0, 48]], ["ArrowDown", [0, -48]],
  ]);
  canvas.onkeydown = (event) => {
    const view = viewport();
    const direction = arrows.get(event.key);
    if (!direction || !view || !canPan(view) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    update(view.zoom, boundedMapPan(view.pan.map((value, index) => value + direction[index]), view.zoom));
  };
  // Intercept a map pinch without blocking a one-finger dashboard scroll at fit.
  for (const type of ["touchstart", "touchmove"]) {
    canvas.addEventListener(type, (event) => {
      if (event.targetTouches.length > 1 && event.cancelable) event.preventDefault();
    }, { passive: false });
  }
}

function roomBounds(room) {
  return mapBounds(room.polygons.flatMap(([outer]) => outer));
}

function interiorFractions(values) {
  return values.every((value) => value > 0 && value < 1);
}

function rectangleRing([x1, y1, x2, y2]) {
  return [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]];
}

function furnitureRing([x, y, width, depth, angle]) {
  const heading = angle * Math.PI / 180;
  const c = Math.cos(heading);
  const s = Math.sin(heading);
  return rectangleRing([-width / 2, -depth / 2, width / 2, depth / 2])
    .map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
}

function paintSurface(ctx, points, fill, stroke) {
  const path = pathFor([points], (point) => point);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.fill(path);
  ctx.stroke(path);
}

function drawElevation(ctx, walls, furniture, projection) {
  const { project, depth, rise } = projection;
  const surfaces = [];
  for (const { kind, points } of walls) {
    if (kind === "door") continue;
    for (let index = 1; index < points.length; index++) {
      const a = points[index - 1];
      const b = points[index];
      const distance = (depth(a) + depth(b)) / 2;
      const far = distance > 0;
      const [x1, y1] = project(a);
      const [x2, y2] = project(b);
      const height = rise(far ? WALL_HEIGHT : 0.48);
      surfaces.push({ distance, faces: [{
        points: [[x1, y1], [x2, y2], [x2, y2 - height], [x1, y1 - height]],
        fill: far ? "#38556cdb" : "#6988a23d", stroke: "#89a7bcaa",
      }] });
    }
  }
  for (const { kind, points } of furniture) {
    const distance = points.reduce((sum, point) => sum + depth(point), 0) / points.length;
    const height = rise(kind.startsWith("refrigerator/") ? 1.55 : 0.65);
    const base = points.map(project);
    const top = base.map(([x, y]) => [x, y - height]);
    const faces = [];
    for (let index = 0; index < points.length; index++) {
      const next = (index + 1) % points.length;
      if ((depth(points[index]) + depth(points[next])) / 2 < distance) {
        faces.push({ points: [base[index], base[next], top[next], top[index]],
          fill: "#496478", stroke: "#8ca7ba" });
      }
    }
    faces.push({ points: top, fill: "#7d9aaf", stroke: "#b8cddc" });
    surfaces.push({ distance, faces });
  }
  surfaces.sort((a, b) => b.distance - a.distance);
  for (const { faces } of surfaces) {
    for (const { points, fill, stroke } of faces) paintSurface(ctx, points, fill, stroke);
  }
}

function historyMode(modes) {
  if (modes.includes("vacuuming") && modes.includes("mopping")) return "vacuum_mop";
  return modes.find((mode) => mode !== "traveling") ?? modes[0];
}

function renderMapLegend(element, entries) {
  element.hidden = entries.length === 0;
  element.replaceChildren(...entries.map(([label, color]) => {
    const chip = document.createElement("span");
    chip.textContent = label;
    chip.style.setProperty("--swatch", color);
    return chip;
  }));
}

function drawEstimatedCoverage(ctx, coverage, xy, selected, polygons) {
  const clip = new Path2D();
  for (const polygon of polygons) clip.addPath(pathFor(polygon, xy));
  const layers = [null, new Path2D(), new Path2D(), new Path2D()];
  const size = coverage.cell_size;
  for (const [row, runs] of coverage.rows) {
    for (const [start, end, mask] of runs) {
      const layer = layers[mask & selected];
      if (!layer) continue;
      const x0 = start * size;
      const x1 = end * size;
      const y0 = row * size;
      const y1 = (row + 1) * size;
      layer.moveTo(...xy([x0, y0]));
      layer.lineTo(...xy([x1, y0]));
      layer.lineTo(...xy([x1, y1]));
      layer.lineTo(...xy([x0, y1]));
      layer.closePath();
    }
  }
  ctx.save();
  ctx.clip(clip, "evenodd");
  for (const [index, mode] of ["vacuuming", "mopping", "vacuum_mop"].entries()) {
    ctx.fillStyle = `${ROUTE_COLORS[mode]}60`;
    ctx.fill(layers[index + 1]);
  }
  ctx.restore();
}

function drawMissionMap(canvas, geometry, view, layers = geometry) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#101e2a";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const polygons = geometry.rooms.flatMap((room) => room.polygons).concat(geometry.borders);
  const points = polygons.flat(2);
  if (!points.length) return;
  const frame = view.elevated ? points.concat(geometry.walls.flatMap((wall) => wall.points)) : points;
  const projection = floorProjection(frame, view.angle, view.zoom, view.pan, view.elevated);
  const project = projection.project;
  const area = (shapes, fill, stroke) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    for (const shape of shapes) {
      const path = pathFor(shape, project);
      ctx.fill(path, "evenodd");
      if (stroke) ctx.stroke(path);
    }
  };
  area(polygons, "#223747", "#647f90");
  area(geometry.carpets, "#7b637260");
  area(geometry.saved_zones ?? [], "#22504560", "#5bd4b0");
  area(geometry.keep_out ?? [], "#862f555c", "#ff7893");
  area(geometry.no_mop ?? [], "#62452456", "#e8ab6a");
  for (const item of layers.coverage) {
    const color = ROUTE_COLORS[historyMode(item.modes)] ?? "#74889b";
    area(item.polygons, `${color}44`);
  }
  if (layers.estimated?.rows.length) {
    drawEstimatedCoverage(ctx, layers.estimated, project, 3, geometry.rooms.flatMap(({ polygons }) => polygons));
  }
  area(geometry.temporary_zones, "#00000000", "#ffffffa0");
  if (view.elevated) drawElevation(ctx, geometry.walls, layers.furniture, projection);
  else area(layers.furniture.map(({ points }) => [points]), "#43535d", "#8aa1aa");
  area(geometry.requested_areas ?? [], "#f4bf7c28", "#f4bf7c");
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#ff7893";
  for (const wall of geometry.virtual_walls ?? []) {
    ctx.beginPath();
    ctx.moveTo(...project(wall[0]));
    for (const point of wall.slice(1)) ctx.lineTo(...project(point));
    ctx.stroke();
  }
  for (const item of layers.trajectories) {
    ctx.strokeStyle = ROUTE_COLORS[historyMode(item.modes)] ?? "#b7c3cd";
    ctx.beginPath();
    ctx.moveTo(...project(item.points[0]));
    for (const point of item.points.slice(1)) ctx.lineTo(...project(point));
    ctx.stroke();
  }
  const finalPoint = geometry.trajectories.at(-1)?.points.at(-1);
  const markers = [[geometry.docks, "#f0c674"], [layers.hazards, "#ff8080"]];
  if (finalPoint) markers.push([[finalPoint], "#eaf3f9"]);
  for (const [points, color] of markers) {
    ctx.fillStyle = color;
    for (const point of points) {
      ctx.beginPath();
      ctx.arc(...project(point), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (view.label) {
    for (const room of geometry.rooms) {
      for (const polygon of room.polygons) view.label(room.name, polygon[0], pathFor(polygon, project), project);
    }
  }
}

function renderMeasurements(element, values) {
  element.replaceChildren(...values.flatMap(([label, value]) => {
    if (value == null || value === "") return [];
    const field = document.createElement("div");
    const title = document.createElement("dt");
    title.className = "muted";
    title.textContent = label;
    const body = document.createElement("dd");
    body.textContent = String(value);
    field.append(title, body);
    return [field];
  }));
}

function durationClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function showPresetChoices(select, keys, locked, t) {
  select.replaceChildren(option("", t("Choose a preset")),
    ...keys.map((key) => option(key, t(PRESET_LABELS[key]))));
  select.value = "";
  select.disabled = locked || !keys.length;
}

function passSummary(completed, reported, current, t) {
  const completedLabel = completed != null ? t("Completed passes {0}", completed) : null;
  if (current != null) return [t("Pass {0}", current), completedLabel].filter(Boolean).join(" · ");
  if (completedLabel != null) return completedLabel;
  return reported != null ? t("Reported pass value {0}", reported) : null;
}

function voiceName(code, language, t) {
  const locale = code.replaceAll("_", "-");
  const custom = DEVICE_SETTING_CHOICES[locale];
  if (custom) return t(custom);
  if (typeof Intl.DisplayNames !== "function") return code;
  return new Intl.DisplayNames(language ?? "en", { type: "language" }).of(locale) ?? code;
}

class RoombaHomeMapCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
    this.locale = new CardLocale(this.shadowRoot);
    this.view = "map";
    this.renderViews();
    this.$("views").addEventListener("ha-selection-request", (event) => this.selectView(event.detail.id, null, "push"));
    this.$("retry-workspace").onclick = () => this.refresh(true);
    this.$("active-error-help").onclick = () => this.openRobotHelp(this.robotOverview?.active_errors?.[0]?.code);
    this.$("retry-workspace-routines").onclick = () => this.loadWorkspaceRoutines(true);
    this.routeChanged = () => {
      if (window.location.pathname === this.routePath) this.selectView(this.routeView(this.config?.view ?? "map"));
    };
    this.canvas = this.shadowRoot.querySelector("canvas");
    this.ctx = this.canvas.getContext("2d");
    this.markerCtx = this.$("live-marker").getContext("2d");
    this.$("coverage-vacuum").onchange = () => this.draw();
    this.$("coverage-mop").onchange = () => this.draw();
    this.$("live-cleaning-path").onchange = () => this.draw();
    this.$("live-travel-path").onchange = () => this.draw();
    this.$("live-obstacles").onchange = () => this.draw();
    this.selected = new Set();
    this.zoom = 1;
    this.pan = [0, 0];
    this.orbit = 0;
    this.sequence = 0;
    this.scoreSequence = 0;
    this.maintenanceSequence = 0;
    this.helpSequence = 0;
    this.softwareSequence = 0;
    this.$("floor-shortcuts").ontoggle = () => this.loadFloorShortcuts();
    this.$("refresh-floor-shortcuts").onclick = () => this.loadFloorShortcuts(true);
    this.$("maps").onchange = (event) => {
      this.closeLiveSubscription();
      this.removalDraft = null;
      if (this.$("remove-floor-dialog").open) this.$("remove-floor-dialog").close();
      if (this.$("cleaning-scores-dialog").open) this.$("cleaning-scores-dialog").close();
      this.selectedFloor = event.target.value || null;
      this.geometry = null;
      this.recommendedRooms = null;
      this.updateFloorShortcuts();
      this.clearSelection();
      this.renderAreas();
      this.resetView();
      this.refresh(true);
    };
    this.$("zoom-in").onclick = () => this.setZoom(this.zoom * 1.25);
    this.$("zoom-out").onclick = () => this.setZoom(this.zoom / 1.25);
    this.$("reset").onclick = () => this.resetView();
    this.$("orbit-map").onclick = () => {
      this.orbit = (this.orbit + 1) % 4;
      this.draw();
    };
    this.$("review").onclick = () => this.review();
    this.$("map-room-selection").onclick = () => this.toggleMapRooms();
    this.$("customize-cleaning").onclick = () => this.customizeCleaning();
    this.$("cancel").onclick = () => this.dialog.close();
    this.$("start").onclick = () => this.submit();
    this.$("review-mapping").onclick = () => this.reviewMapping();
    for (const command of Object.keys(MISSION_CONTROLS)) {
      this.$(`mission-${command}`).onclick = () => this.reviewMissionCommand(command);
    }
    this.$("close-mission-control").onclick = () => this.$("mission-control-dialog").close();
    this.$("confirm-mission-control").onclick = () => this.confirmMissionCommand();
    this.$("mission-control-dialog").onclose = () => { this.missionControlDraft = null; };
    this.$("open-floor-cleaning").onclick = () => {
      const map = this.snapshot?.map;
      const report = this.snapshot?.floor_activity?.last_cleaning;
      if (report && map && (!this.selectedFloor || this.selectedFloor === map.id)) {
        return this.selectView("history", report.report_id);
      }
    };
    this.$("open-dock-controls").addEventListener("ha-press-request", () => this.openDockControls());
    this.$("close-dock-controls").onclick = () => this.$("dock-controls-dialog").close();
    this.$("dock-controls-dialog").onclose = () => { this.dockDraft = null; };
    for (const action of Object.keys(DOCK_CONTROLS)) {
      this.$(`dock-${action}`).onclick = () => this.reviewDockAction(action);
    }
    this.$("back-dock-action").onclick = () => {
      const lastAction = this.dockDraft?.action;
      this.dockDraft = null;
      this.updateDockControls();
      if (lastAction) this.$(`dock-${lastAction}`).focus();
    };
    this.$("confirm-dock-action").onclick = () => this.confirmDockAction();
    this.$("open-maintenance").addEventListener("ha-press-request", () => this.openMaintenance());
    this.$("close-maintenance").onclick = () => this.$("maintenance-dialog").close();
    this.$("maintenance-dialog").oncancel = (event) => {
      if (this.maintenanceReset?.pending) event.preventDefault();
    };
    this.$("maintenance-dialog").onclose = () => {
      this.clearRouteAction("roomba_maintenance");
      if (this.linkedMaintenance && this.view === "settings") this.$("open-maintenance").focus();
      this.linkedMaintenance = null;
      this.maintenanceSequence++;
      this.maintenanceReset = null;
    };
    this.$("back-maintenance-reset").onclick = () => this.backFromMaintenanceReset();
    this.$("confirm-maintenance-reset").onclick = () => this.confirmMaintenanceReset();
    this.$("open-robot-help").addEventListener("ha-press-request", () => this.openRobotHelp());
    this.$("close-robot-help").onclick = () => this.$("robot-help-dialog").close();
    this.$("robot-help-dialog").addEventListener("close", () => {
      this.clearRouteAction("roomba_help");
      if (this.linkedHelp && this.view === "settings") this.$("open-robot-help").focus();
      this.linkedHelp = null;
    });
    this.$("open-robot-software").addEventListener("ha-press-request", () => this.openRobotSoftware());
    this.$("refresh-robot-software").onclick = () => this.loadRobotSoftware();
    this.$("close-robot-software").onclick = () => this.$("robot-software-dialog").close();
    this.$("open-device-settings").addEventListener("ha-press-request", () => this.openDeviceSettings());
    this.$("refresh-device-settings").onclick = () => this.loadDeviceSettings(this.deviceSettings);
    this.$("close-device-settings").onclick = () => this.$("device-settings-dialog").close();
    this.$("device-settings-dialog").oncancel = (event) => {
      if (this.deviceSettings?.pending) event.preventDefault();
    };
    for (const action of Object.keys(DEVICE_ACTIONS)) {
      this.$(`device-action-${action}`).onclick = () => this.reviewDeviceAction(action);
    }
    this.$("back-device-action").onclick = () => {
      const context = this.deviceSettings;
      const previous = context.actionReview?.action;
      context.actionReview = null;
      this.updateDeviceActions(context);
      if (previous) this.$(`device-action-${previous}`).focus();
    };
    this.$("confirm-device-action").onclick = () => this.confirmDeviceAction();
    this.$("open-voice-downloads").onclick = () => this.openVoiceDownloads();
    this.$("close-voice-downloads").onclick = () => this.$("voice-downloads-dialog").close();
    this.$("refresh-voice-downloads").onclick = () => this.loadVoiceDownloads(this.voiceDownloads);
    this.$("voice-choice").onchange = () => this.updateVoiceDownloadControls(this.voiceDownloads);
    this.$("review-voice-download").onclick = () => this.reviewVoiceDownload();
    this.$("back-voice-download").onclick = () => {
      this.voiceDownloads.review = null;
      this.updateVoiceDownloadControls(this.voiceDownloads);
      this.$("review-voice-download").focus();
    };
    this.$("confirm-voice-download").onclick = () => this.confirmVoiceDownload();
    this.$("open-cleaning-scores").onclick = () => this.openCleaningScores();
    this.$("close-cleaning-scores").onclick = () => this.$("cleaning-scores-dialog").close();
    this.$("history-route-settings").ontoggle = (event) => {
      if (event.target.open) void this.readRouteSettings();
    };
    this.$("history-route-toggle").onclick = () => this.readRouteSettings({ enabled: !this.historyRouteSettings.enabled });
    this.$("history-route-clear").onclick = () => { this.$("history-route-review").hidden = false; };
    this.$("history-route-cancel").onclick = () => { this.$("history-route-review").hidden = true; };
    this.$("history-route-confirm").onclick = () => this.readRouteSettings({ clear: true });
    const updateHistory = () => this.refreshMissionHistory(this.$("history-mission").value);
    this.$("history-days").addEventListener("ha-select-request", (event) => {
      event.currentTarget.value = event.detail.value;
      void updateHistory();
    });
    this.$("history-include-short-canceled").addEventListener("ha-check-request", (event) => {
      event.currentTarget.checked = event.detail.checked;
      void updateHistory();
    });
    this.$("open-wifi").addEventListener("ha-press-request", () => {
      this.$("wifi-dialog").open = true;
      void this.refreshWifiStatus();
    });
    this.$("wifi-dialog").addEventListener("ha-dialog-request", (event) => {
      if (event.detail.action === "confirm") void this.refreshWifiStatus();
      else {
        this.wifiStatus = null;
        this.$("wifi-dialog").open = false;
      }
    });
    this.$("history-mission").onchange = (event) => this.loadMissionReport(event.target.value, 0);
    this.$("history-map-index").onchange = (event) => this.loadMissionReport(this.historyReport.mission.id, Number(event.target.value));
    this.$("history-zoom-in").onclick = () => this.changeHistoryView(1.25);
    this.$("history-zoom-out").onclick = () => this.changeHistoryView(0.8);
    this.$("history-reset").onclick = () => this.resetHistoryView();
    for (const layer of [...HISTORY_PATH_LAYERS, "coverage", "furniture", "obstacles"]) {
      this.$(`history-${layer}`).onchange = () => this.drawHistoryMap();
    }
    this.$("history-3d").onclick = () => {
      this.historyView.elevated = !this.historyView.elevated;
      this.historyView.angle = this.historyView.elevated ? Math.PI / 4 : 0;
      this.drawHistoryMap();
    };
    this.$("history-orbit").onclick = () => {
      this.historyView.angle += QUARTER_TURN;
      this.drawHistoryMap();
    };
    this.historySequence = 0;
    bindMapNavigation(this.$("history-map"), {
      viewport: () => this.historyReport?.geometry && { ...this.historyView, map: this.historyReport.geometry },
      update: (zoom, pan) => {
        Object.assign(this.historyView, { zoom, pan });
        this.drawHistoryMap();
      },
      maxZoom: 8,
      panAtFit: true,
    });
    this.$("cancel-mapping").onclick = () => this.$("mapping-dialog").close();
    this.$("start-mapping").onclick = () => this.startMapping();
    this.$("point-mode").onclick = () => this.togglePointMode();
    this.$("point-cleaning-mode").onchange = (event) => this.setPointCleaningMode(event.target.value);
    this.$("place-point").onclick = () => this.placePoint();
    this.$("manage-routines").addEventListener("ha-press-request", () => this.openRoutines());
    this.$("manage-schedules").addEventListener("ha-press-request", () => this.openRoutines({ schedule: true }));
    this.$("clean-everywhere").onclick = () => this.reviewCleanEverywhere();
    this.$("open-map-backups").onclick = () => this.openMapBackups();
    this.$("close-map-backups").onclick = () => this.$("map-backups-dialog").close();
    this.$("map-backup-choice").onchange = (event) => this.showMapBackup(event.target.value);
    this.$("capture-map-backup").onclick = () => this.captureMapBackup();
    this.$("save-map-backup-settings").onclick = () => this.saveMapBackupSettings();
    this.$("export-map-backup").onclick = () => this.exportMapBackup();
    this.$("review-map-backup-restore").onclick = () => this.reviewMapBackupRestore();
    this.$("review-map-backup-room-details").onclick = () => this.reviewMapBackupRestore("room_details");
    this.$("map-backup-restore-room-choice").onchange = () => this.showMapBackupRoomDetails();
    this.$("review-map-backup-zones").onclick = () => this.reviewMapBackupRestore("zones");
    this.$("review-map-backup-restrictions").onclick = () => this.reviewMapBackupRestore("restrictions");
    this.$("review-map-backup-furniture").onclick = () => this.reviewMapBackupRestore("furniture");
    this.$("review-map-backup-programs").onclick = () => this.reviewMapBackupRestore("programs");
    this.$("copy-map-backup-program").onclick = () => this.openMapBackupProgramCopy();
    this.$("map-backup-copy-choice").onchange = (event) => this.chooseMapBackupProgram(event.target.value);
    this.$("continue-map-backup-copy").onclick = () => this.openCopiedProgramEditor();
    this.$("cancel-map-backup-copy").onclick = () => {
      this.backups.copy = null;
      this.updateMapBackupControls(this.backups);
    };
    this.$("map-backup-restore-program-choice").onchange = () => this.showMapBackupProgram();
    this.$("confirm-map-backup-restore").onclick = () => this.confirmMapBackupRestore();
    this.$("cancel-map-backup-restore").onclick = () => {
      this.backups.restore = null;
      this.updateMapBackupControls(this.backups);
    };
    this.$("pin-map-backup").onclick = () => this.modifyMapBackup("pin");
    this.$("delete-map-backup").onclick = () => this.modifyMapBackup("delete");
    this.$("map-impact").onclick = () => this.reviewMapImpact();
    this.$("edit-floor").onclick = () => this.openFloorEditor();
    this.$("review-remove-floor").onclick = () => this.reviewFloorRemoval();
    const removeFloorDialog = this.$("remove-floor-dialog");
    this.$("cancel-remove-floor").onclick = () => removeFloorDialog.close();
    removeFloorDialog.onclose = () => {
      if (!removeFloorDialog.open) this.removalDraft = null;
    };
    this.$("remove-floor").onclick = () => this.removeFloor();
    this.$("remove-and-remap").onclick = () => this.removeFloor(true);
    this.$("close-floor-editor").onclick = () => {
      this.closeFloorEditor();
      this.updateSelection();
      this.draw();
    };
    this.$("floor-operation").onchange = () => { this.updateFloorEdit(); this.draw(); };
    this.$("edit-floor-name").addEventListener("ha-value-request", (event) => {
      event.currentTarget.value = event.detail.value;
      this.updateFloorEdit();
    });
    this.$("floor-rotate-left").onclick = () => this.rotateFloorDraft(-1);
    this.$("floor-rotate-right").onclick = () => this.rotateFloorDraft(1);
    this.$("review-floor-edit").onclick = () => this.reviewFloorEdit();
    this.$("cancel-floor-edit").onclick = () => this.$("floor-edit-dialog").close();
    this.$("save-floor-edit").onclick = () => this.saveFloorSettings();
    this.$("edit-rooms").onclick = () => this.openRoomEditor();
    this.$("close-room-editor").onclick = () => { this.closeRoomEditor(); this.updateSelection(); this.draw(); };
    this.$("room-operation").onchange = () => this.renderRoomEditor();
    this.$("edit-room-first").onchange = () => this.renderRoomEditor(this.$("edit-room-first").value);
    this.$("edit-room-second").onchange = () => { this.updateRoomEdit(); this.draw(); };
    this.$("edit-room-name").oninput = () => { this.updateRoomEdit(); this.draw(); };
    this.$("edit-room-type").onchange = () => this.updateRoomEdit();
    this.$("place-divider").onclick = () => {
      this.roomDraft.placing = 0;
      this.setDivider([]);
      this.$("room-edit-status").textContent = this.t("Select the first endpoint on the map.");
      this.canvas.focus();
    };
    this.dividerFields = ["x1", "y1", "x2", "y2"].map((id) => this.$(`divider-${id}`));
    for (const input of this.dividerFields) {
      input.oninput = () => { this.roomDraft.placing = null; this.updateRoomEdit(); this.draw(); };
    }
    this.canvas.tabIndex = 0;
    this.$("review-room-edit").onclick = () => this.reviewRoomEdit();
    this.$("cancel-room-edit").onclick = () => this.$("room-edit-dialog").close();
    this.$("save-room-edit").onclick = () => this.saveRoomEdit();
    this.$("edit-zones").onclick = () => this.openZoneEditor();
    this.$("close-zone-editor").onclick = () => {
      this.closeZoneEditor();
      this.updateSelection();
      this.draw();
    };
    this.$("zone-operation").onchange = () => this.renderZoneEditor(this.$("edit-zone").value);
    this.$("edit-zone").onchange = () => this.renderZoneEditor(this.$("edit-zone").value);
    this.$("zone-name").oninput = () => this.updateZoneEdit();
    this.zoneFields = ["x1", "y1", "x2", "y2"].map((id) => this.$(`zone-${id}`));
    for (const input of this.zoneFields) {
      input.oninput = () => {
        this.zoneDraft.placing = null;
        this.zoneDraft.changedBounds = true;
        this.updateZoneEdit();
        this.draw();
      };
    }
    this.$("place-zone").onclick = () => {
      this.zoneDraft.placing = 0;
      this.setZoneBounds([]);
      this.$("zone-edit-status").textContent = this.t("Select the first corner on the map.");
      this.canvas.focus();
    };
    this.$("review-zone-edit").onclick = () => this.reviewZoneEdit();
    this.$("cancel-zone-edit").onclick = () => this.$("zone-edit-dialog").close();
    this.$("save-zone-edit").onclick = () => this.saveZoneEdit();
    this.$("review-skip").onclick = () => this.reviewSkip();
    this.$("cancel-skip").onclick = () => this.$("skip-dialog").close();
    this.$("confirm-skip").onclick = () => this.skipArea();
    this.$("edit-restrictions").onclick = () => this.openRestrictionEditor();
    this.$("close-restriction-editor").onclick = () => {
      this.closeRestrictionEditor();
      this.updateSelection();
      this.draw();
    };
    this.$("restriction-operation").onchange = () => this.renderRestrictionEditor();
    this.$("restriction-target").onchange = () => this.renderRestrictionEditor();
    this.$("restriction-kind").onchange = () => {
      this.updateRestrictionEdit();
      this.draw();
    };
    this.restrictionFields = ["x1", "y1", "x2", "y2"].map((id) => this.$(`restriction-${id}`));
    for (const input of this.restrictionFields) {
      input.oninput = () => {
        this.restrictionDraft.placing = null;
        this.restrictionDraft.changedBounds = true;
        this.updateRestrictionEdit();
        this.draw();
      };
    }
    this.$("place-restriction").onclick = () => {
      this.restrictionDraft.placing = 0;
      this.setRestrictionBounds([]);
      this.canvas.focus();
    };
    this.$("review-restriction-edit").onclick = () => this.reviewRestrictionEdit();
    this.$("cancel-restriction-edit").onclick = () => this.$("restriction-edit-dialog").close();
    this.$("save-restriction-edit").onclick = () => this.saveRestrictionEdit();
    this.$("show-3d").onclick = () => {
      this.elevated = !this.elevated;
      this.resetView();
    };
    this.$("show-furniture").onclick = () => {
      this.furnitureShown = !this.showFurniture;
      this.draw();
    };
    this.$("show-recommended-rooms").onclick = () => this.toggleRecommendedRooms();
    this.$("edit-furniture").onclick = () => this.openFurnitureEditor();
    this.$("close-furniture-editor").onclick = () => {
      this.closeFurnitureEditor();
      this.updateSelection();
      this.draw();
    };
    this.$("furniture-operation").onchange = () => this.renderFurnitureEditor();
    this.$("furniture-target").onchange = () => this.renderFurnitureEditor();
    this.$("furniture-kind").onchange = () => this.updateFurnitureDraft();
    this.furnitureFields = ["x", "y", "width", "depth", "angle"].map((id) => this.$(`furniture-${id}`));
    for (const input of this.furnitureFields) {
      input.oninput = () => {
        this.furnitureDraft.placing = false;
        this.updateFurnitureDraft();
      };
    }
    this.$("place-furniture").onclick = () => {
      this.furnitureDraft.placing = true;
      this.$("furniture-status").textContent = this.t("Choose the center on the map.");
      this.canvas.focus();
    };
    this.$("review-furniture-edit").onclick = () => this.reviewFurnitureEdit();
    this.$("cancel-furniture-edit").onclick = () => this.$("furniture-edit-dialog").close();
    this.$("save-furniture-edit").onclick = () => this.saveFurnitureEdit();
    this.$("close-impact").onclick = () => this.$("impact-dialog").close();
    this.$("routine-list").onchange = (event) => this.editRoutine(event.target.value);
    this.$("move-routine-earlier").onclick = () => this.moveRoutine(-1);
    this.$("move-routine-later").onclick = () => this.moveRoutine(1);
    this.$("routine-name").addEventListener("ha-value-request", (event) => {
      event.currentTarget.value = event.detail.value;
      this.routineDraft.name = event.detail.value;
    });
    this.$("schedule-frequency").onchange = (event) => {
      this.routineDraft.frequency = event.target.value;
      this.renderScheduleTiming(this.routineBusy);
    };
    this.$("schedule-time").oninput = (event) => { this.routineDraft.time = event.target.value; };
    this.$("routine-order").onchange = (event) => {
      this.routineDraft.ordered = event.target.value === "listed";
      this.renderRoutine();
    };
    this.$("add-routine-region").onchange = (event) => {
      const id = event.target.value;
      if (id.includes(":furniture:")) this.routineDraft.ordered = true;
      this.routineDraft.regions.push({ id });
      this.renderRoutine();
    };
    this.$("draft-room-selection").onclick = () => this.toggleDraftRooms();
    this.$("copy-routine").onclick = () => this.copyRoutine();
    this.$("use-routine-in-schedule").onclick = () => this.useRoutineInSchedule();
    this.$("load-quick-routines").onclick = () => this.loadQuickRoutines();
    this.$("estimate-routine").onclick = () => this.estimateRoutine();
    this.$("remove-routine").onclick = () => this.removeRoutine();
    this.$("run-routine").onclick = () => this.runRoutine();
    this.$("save-cleaning-as-routine").onclick = () => this.saveCleaningAsRoutine();
    this.$("toggle-schedule").onclick = () => this.toggleSchedule();
    this.$("close-routines").onclick = () => this.routineDialog.close();
    this.routineDialog.addEventListener("close", () => { this.clearRouteAction("roomba_routine"); if (this.view === "routines") void this.loadWorkspaceRoutines(true); });
    this.$("routine-form").onsubmit = (event) => {
      event.preventDefault();
      if (this.scheduleEditor) this.saveSchedule();
      else this.saveRoutine();
    };
    bindMapNavigation(this.canvas, {
      viewport: () => this.geometry && {
        map: this.geometry, zoom: this.zoom, pan: this.pan, elevated: this.showElevation,
      },
      update: (zoom, pan) => {
        this.zoom = zoom;
        this.pan = pan;
        this.draw();
      },
      select: (event) => this.pick(event),
      maxZoom: 4,
    });
  }

  $(id) { return this.shadowRoot.getElementById(id); }

  get dialog() { return this.$("confirm-dialog"); }

  get routineDialog() { return this.$("routine-dialog"); }

  get pointRooms() {
    return this.geometry?.regions.filter(({ id, kind, polygons }) =>
      id && kind === "room" && polygons.length) ?? [];
  }

  get pointAvailable() {
    return Boolean(this.pointModes.length && this.pointRooms.length &&
      !this.geometry.virtual_walls.length);
  }

  get pointModes() {
    return this.snapshot?.can_clean_point
      ? (this.snapshot.point_modes ?? []).filter((mode) => Object.hasOwn(MODES, mode))
      : [];
  }

  get editingMap() {
    return Boolean(this.floorDraft || this.roomDraft || this.zoneDraft ||
      this.restrictionDraft || this.furnitureDraft);
  }

  get showElevation() {
    return Boolean(this.elevated && !this.editingMap && this.hasWalls);
  }

  get hasWalls() { return this.geometry?.presentation?.walls.some(({ kind }) => kind !== "door"); }

  get showFurniture() { return this.furnitureShown ?? this.showElevation; }

  t(message, ...values) {
    return translate(this.locale?.messages, message, ...values);
  }

  historyTime(timestamp, timeOnly = false) {
    if (!timestamp) return this.t("Unknown time");
    const time = new Date(typeof timestamp === "number" ? timestamp * 1000 : timestamp);
    const locale = this._hass?.locale;
    const options = {
      timeZone: locale?.time_zone === "server" ? this._hass?.config?.time_zone : undefined,
      hour12: locale?.time_format === "12" ? true : locale?.time_format === "24" ? false : undefined,
    };
    const language = this.locale?.language;
    return timeOnly ? time.toLocaleTimeString(language, { ...options, hour: "numeric", minute: "2-digit" })
      : time.toLocaleString(language, { ...options, dateStyle: "medium", timeStyle: "short" });
  }

  historyLabel(value) { return this.t(historyLabel(value)); }

  voiceName(code) { return voiceName(code, this.locale?.language, this.t.bind(this)); }

  routeView(fallback) {
    if (!window.location?.search || !this.config) return fallback;
    const query = new URLSearchParams(window.location.search);
    const view = query.get("roomba_view");
    return query.get("roomba_entity") === this.config.entity && VIEWS.some(([id]) => id === view) ? view : fallback;
  }

  writeRoute(view, mode = "replace", extra = {}) {
    if (!this.config || !window.history || !window.location) return;
    const url = new URL(window.location.href);
    url.searchParams.set("roomba_entity", this.config.entity);
    url.searchParams.set("roomba_view", view);
    for (const [key, value] of Object.entries(extra)) {
      if (value == null) url.searchParams.delete(key); else url.searchParams.set(key, value);
    }
    const target = url.pathname + url.search + url.hash;
    if (target !== window.location.pathname + window.location.search + window.location.hash) {
      window.history[mode === "push" ? "pushState" : "replaceState"](window.history.state, "", target);
    }
  }

  clearRouteAction(key) {
    if (!window.location?.search || !this.config) return;
    const query = new URLSearchParams(window.location.search);
    if (query.get("roomba_entity") === this.config.entity && query.has(key)) {
      this.writeRoute(this.view, "replace", { [key]: null });
    }
  }

  openLinkedHelp() {
    if (!this.isConnected || !this.config || !this._hass || !this.hasAttribute("data-ready") || !window.location?.search) return;
    const query = new URLSearchParams(window.location.search);
    const code = query.get("roomba_help");
    if (query.get("roomba_entity") !== this.config.entity || !code || code === this.linkedHelp) return;
    this.linkedHelp = code;
    this.selectView("settings");
    void this.openRobotHelp(code);
  }

  async loadWorkspaceRoutines(force = false) {
    if (!this.config || !this._hass || this.view !== "routines") return;
    const previous = this.workspaceRoutines;
    if (previous?.pending || (!force && previous?.entity === this.config.entity && Date.now() - previous.readAt < 60_000)) {
      this.renderWorkspaceRoutines();
      return;
    }
    const entity = this.config.entity;
    const reading = { entity, pending: true, rows: previous?.entity === entity ? previous.rows : [] };
    this.workspaceRoutines = reading;
    this.renderWorkspaceRoutines();
    try {
      const result = await this.callAction("list_cleaning_routines", {}, entity);
      if (this.workspaceRoutines !== reading || this.config.entity !== entity) return;
      if (!Array.isArray(result.routines)) throw new Error("Invalid routine response");
      reading.rows = result.routines;
    } catch {
      if (this.workspaceRoutines === reading) reading.failed = true;
    } finally {
      if (this.workspaceRoutines === reading) {
        reading.pending = false;
        reading.readAt = Date.now();
        this.renderWorkspaceRoutines();
      }
    }
  }

  renderWorkspaceRoutines() {
    const reading = this.workspaceRoutines;
    const status = this.$("workspace-routine-status");
    const blocked = controlReason(this.robotOverview, this.t.bind(this));
    status.textContent = reading?.starting ? this.t("Waiting for Roomba to start…") : reading?.message || (reading?.pending ? this.t("Loading routines…") : reading?.failed
      ? this.t("Roomba's routines are unavailable.") : blocked || (!reading?.rows?.length ? this.t("No saved routines are available to start.") : ""));
    this.$("retry-workspace-routines").hidden = !reading?.failed;
    const areas = new Map([...(this.geometry?.regions ?? []), ...(this.furnitureDestinations ?? [])].map(({ id, name }) => [id, name]));
    const selected = window.location?.search ? new URLSearchParams(window.location.search).get("roomba_routine") : null;
    this.$("workspace-routines").replaceChildren(...(reading?.rows ?? []).map((routine) => {
      const item = document.createElement("li");
      if (routine.id === selected) item.setAttribute("aria-current", "true");
      const title = document.createElement("h4");
      title.textContent = routine.name;
      const plan = document.createElement("p");
      plan.textContent = routineReadout(routine, this.t.bind(this), this.locale?.language, areas);
      const actions = document.createElement("div");
      actions.className = "map-actions";
      for (const [label, callback, disabled] of [
        ["Start cleaning", () => this.startWorkspaceRoutine(routine, reading), !this.robotOverview?.can_clean_everywhere || !routine.region_settings?.length || reading.pending || reading.failed || reading.starting],
        ["Edit routine", () => this.openRoutines({ routineId: routine.id }), !this.snapshot?.cleaning || !this.geometry || reading.pending || reading.starting],
      ]) {
        const button = document.createElement("button");
        button.textContent = this.t(label);
        if (label === "Start cleaning") button.className = "primary";
        button.setAttribute("aria-label", this.t("{0}: {1}", this.t(label), routine.name));
        button.disabled = Boolean(disabled);
        button.onclick = callback;
        actions.append(button);
      }
      item.append(title, plan, actions);
      return item;
    }));
  }

  async startWorkspaceRoutine(routine, reading) {
    if (reading !== this.workspaceRoutines || reading.pending || reading.failed || reading.starting ||
        !this.robotOverview?.can_clean_everywhere || !routine.region_settings?.length) return;
    const entity = this.config.entity;
    reading.starting = true;
    reading.message = "";
    this.renderWorkspaceRoutines();
    this.$("workspace-routine-status").textContent = this.t("Waiting for Roomba to start…");
    try {
      await this._hass.callService("roomba_home", "run_cleaning_routine", { routine_id: routine.id }, { entity_id: entity });
      if (this.config.entity === entity) {
        this.robotOverview = { ...this.robotOverview, can_clean_everywhere: false };
        this.selectView("map", null, "push");
      }
    } catch {
      if (this.config.entity === entity && this.workspaceRoutines === reading) reading.message = this.t("Roomba did not confirm the command. Check its state before trying again.");
    } finally {
      reading.starting = false;
      if (this.config.entity === entity) {
        await this.refresh(true);
        this.renderWorkspaceRoutines();
      }
    }
  }

  historySummary(mission) {
    return [this.historyTime(mission.started_at ?? mission.finished_at), this.historyLabel(mission.outcome),
      Number.isFinite(mission.duration_minutes) ? this.t("{0} min", displayNumber(mission.duration_minutes, this.locale?.language)) : null,
      Number.isFinite(mission.area_m2) ? this.t("{0} m²", displayNumber(mission.area_m2, this.locale?.language)) : null].filter(Boolean).join(" · ");
  }

  renderHistoryPicker(missions) {
    this.$("history-report-list").replaceChildren(...missions.map((mission) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.textContent = this.historySummary(mission);
      button.onclick = () => {
        this.$("history-mission").value = mission.id;
        this.$("history-picker").open = false;
        void this.loadMissionReport(mission.id);
      };
      item.append(button);
      return item;
    }));
  }

  renderViews() {
    this.$("views").state = {
      kind: "panels",
      selected: this.view,
      label: this.t("Roomba views"),
      scrollStartLabel: this.t("Scroll to start"),
      scrollEndLabel: this.t("Scroll to end"),
      items: VIEWS.map(([id, label]) => ({ id, label: this.t(label) })),
    };
    for (const [id, label, variant] of VIEW_ACTIONS) {
      this.$(id).state = { label: this.t(label), variant };
    }
    for (const [id, label] of [
      ["robot-settings-group", "Robot"], ["dock-settings-group", "Dock"], ["care-settings-group", "Care and help"],
    ]) this.$(id).state = { title: this.t(label), headingLevel: 3 };
    this.$("settings-grid").state = { columns: 3, minColumnWidth: 224 };
    this.$("history-days").state = {
      label: this.t("Period"),
      options: [
        { value: "10", label: this.t("Last 10 days") },
        { value: "30", label: this.t("Last 30 days") },
      ],
      unavailableMessage: this.t("Unavailable"), mode: "dropdown", clearable: false,
    };
    this.$("history-include-short-canceled").state = { label: this.t("Include short canceled runs") };
    this.renderWifiStatus();
  }

  selectView(view, report, navigation) {
    if (navigation) this.writeRoute(view, navigation);
    if (this.view !== view) {
      this.view = view;
      this.renderViews();
    }
    if (view === "history") {
      const history = this.$("mission-history-dialog");
      if (report) {
        void this.$("views").updateComplete.then(() => {
          if (this.view === "history") this.$("mission-history-title").focus();
        });
      }
      if (!history.open || report) return this.openMissionHistory(report);
    }
    if (view === "map") this.draw();
    if (view === "routines") void this.loadWorkspaceRoutines();
  }

  updateLanguage(hass) {
    this.locale.update(hass, () => {
      this.renderViews();
      this.renderAreas();
      this.updateRobotOverview(this.robotOverview);
      this.renderMapActivity(this.snapshot);
      this.updateFloorShortcuts();
      this.renderFloorShortcuts();
      this.updateSelection();
      this.draw();
      if (this.routineDialog.open) this.renderRoutine();
      if (this.$("mission-history-dialog").open) {
        void this.refreshMissionHistory(this.$("history-mission").value, false, this.historyReport?.map_index);
      }
      this.setAttribute("data-ready", "");
      if (this.$("maintenance-dialog").open && !this.maintenanceReset) void this.loadMaintenance();
      this.openLinkedMaintenance();
      this.openLinkedHelp();
      if (this.view === "routines") void this.loadWorkspaceRoutines();
    });
  }

  setConfig(config) {
    if (!/^vacuum\.[a-z0-9_]+$/.test(config.entity ?? "")) {
      throw new Error(this.t("Choose a Roomba vacuum entity."));
    }
    const view = config.view ?? "map";
    if (!VIEWS.some(([id]) => id === view)) throw new Error(this.t("Choose a valid Roomba view."));
    if (this.config?.entity === config.entity) {
      if (this.config.view !== config.view) this.selectView(view);
      this.config = config;
      return;
    }
    this.closeLiveSubscription();
    if (this.routineDialog.open) this.routineDialog.close();
    this.$("mission-history-dialog").open = false;
    this.historySequence++;
    this.historyRouteRequest = null;
    this.historyReport = null;
    this.wifiStatus = null;
    this.$("wifi-dialog").open = false;
    if (this.$("maintenance-dialog").open) this.$("maintenance-dialog").close();
    this.linkedMaintenance = null;
    this.linkedHelp = null;
    if (this.$("robot-help-dialog").open) this.$("robot-help-dialog").close();
    if (this.$("robot-software-dialog").open) this.$("robot-software-dialog").close();
    if (this.$("voice-downloads-dialog").open) this.$("voice-downloads-dialog").close();
    this.voiceDownloads = null;
    if (this.$("device-settings-dialog").open) this.$("device-settings-dialog").close();
    this.deviceSettings = null;
    if (this.$("dock-controls-dialog").open) this.$("dock-controls-dialog").close();
    if (this.$("map-backups-dialog").open) this.$("map-backups-dialog").close();
    if (this.$("cleaning-scores-dialog").open) this.$("cleaning-scores-dialog").close();
    if (this.$("mapping-dialog").open) this.$("mapping-dialog").close();
    if (this.$("remove-floor-dialog").open) this.$("remove-floor-dialog").close();
    this.removalDraft = null;
    this.config = config;
    this.view = this.routeView(view);
    this.renderViews();
    this.workspaceRoutines = null;
    this.floor = null;
    this.selectedFloor = null;
    this.geometry = null;
    this.snapshot = null;
    this.lastMapRead = null;
    this.$("scene").hidden = true;
    this.dockDraft = null;
    this.dockRequest = null;
    this.dockMessage = "";
    this.recommendedRooms = null;
    this.recommendationsHidden = false;
    this.missionControlMessage = "";
    this.dismissedMaintenance?.clear();
    this.updateRobotOverview();
    this.updateFloorShortcuts();
    this.pointMode = false;
    this.pointCleaningMode = null;
    this.elevated = false;
    this.furnitureShown = undefined;
    this.clearSelection();
    this.renderAreas();
    this.resetView();
    this.refresh(true);
    if (this.isConnected && view === "history") this.selectView(view);
    this.openLinkedMaintenance();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    this.updateLanguage(hass);
    if (first && this.isConnected && this.view === "history") this.selectView(this.view);
    if (this.voiceDownloads?.pending) this.showVoiceDownloadProgress(this.voiceDownloads);
    if (first) this.refresh();
    if (first) this.openLinkedMaintenance();
    if (first) this.openLinkedHelp();
  }

  connectedCallback() {
    // Moving a card can remove its dialog from the top layer while leaving it open.
    for (const id of ["robot-help-dialog", "robot-software-dialog", "device-settings-dialog", "voice-downloads-dialog"]) {
      const dialog = this.$(id);
      if (dialog.open) ensureModal(dialog);
    }
    if (typeof ResizeObserver === "function") {
      this.mapResize = new ResizeObserver(([entry]) => {
        const width = entry.contentRect.width;
        if (!width || width === this.labelWidth) return;
        this.labelWidth = width;
        this.mapLabelSize = Math.max(16, Math.min(44, Math.round(13 * WIDTH / width)));
        this.draw();
        if (this.$("mission-history-dialog").open) this.drawHistoryMap();
      });
      this.mapResize.observe(this.$("views"));
    }
    this.routePath = window.location?.pathname;
    window.addEventListener("popstate", this.routeChanged);
    this.timer = window.setInterval(() => { this.draw(); this.refresh(); }, 5000);
    this.refresh();
    if (this.view === "history") this.selectView(this.view);
    this.openLinkedMaintenance();
    this.openLinkedHelp();
    if (this.view === "routines") void this.loadWorkspaceRoutines();
  }

  disconnectedCallback() {
    window.removeEventListener("popstate", this.routeChanged);
    window.clearInterval(this.timer);
    this.mapResize?.disconnect();
    this.closeLiveSubscription();
    this.timer = null;
    this.recommendedRooms = null;
    this.updateRobotOverview();
    this.invalidateFloorShortcuts();
    if (this.$("dock-controls-dialog").open) this.$("dock-controls-dialog").close();
    this.sequence++;
    this.loading = false;
  }

  async refresh(force = false) {
    if (!this.isConnected || !this.config || !this._hass || (this.loading && !force)) return;
    const sequence = ++this.sequence;
    this.loading = true;
    const query = { type: "roomba_home/floor_plan", entity_id: this.config.entity };
    const editing = this.editingMap || this.selected.size || this.pointMode ||
      this.removalDraft || this.routineDialog.open;
    const requested = this.selectedFloor ?? (editing ? this.floor : null);
    if (requested) query.map_id = requested;
    if (this.geometry) {
      query.known_map_id = this.snapshot.map.id;
      query.known_version = this.snapshot.map.version;
      if (this.snapshot.inventory_id) query.known_inventory = this.snapshot.inventory_id;
    }
    try {
      const data = await this._hass.callWS(query);
      if (sequence !== this.sequence) return;
      const changed = this.snapshot?.map?.id !== data.map?.id ||
        this.snapshot?.map?.version !== data.map?.version;
      const settingsChanged = this.snapshot?.floor_settings?.id !== data.floor_settings?.id;
      const angleChanged = this.snapshot?.floor_settings?.orientation !== data.floor_settings?.orientation;
      const staleFloorDraft = settingsChanged && this.floorDraft && !this.floorSaving;
      const inventoryChanged = this.snapshot?.inventory_id !== data.inventory_id;
      if (changed || inventoryChanged) this.recommendedRooms = null;
      if ((changed || inventoryChanged) && this.$("cleaning-scores-dialog").open) this.$("cleaning-scores-dialog").close();
      const selectionId = this.geometry?.selection_id;
      if (changed || (inventoryChanged && (!selectionId || selectionId !== data.geometry?.selection_id))) {
        this.clearSelection(!changed);
      } else if (inventoryChanged) this.closeMapDrafts(true);
      else if (settingsChanged) this.closeFloorEditor();
      if (changed || angleChanged) {
        this.zoom = 1;
        this.pan = [0, 0];
      }
      const floorsChanged = JSON.stringify(this.snapshot?.maps) !== JSON.stringify(data.maps);
      if (this.selectedFloor && !data.maps.some((map) => map.id === this.selectedFloor)) {
        this.selectedFloor = null;
      }
      this.snapshot = data;
      this.lastMapRead = Date.now();
      this.$("workspace-load-error").hidden = this.$("retry-workspace").hidden = true;
      this.updateRobotOverview(data);
      this.updateLiveSubscription(data.map);
      this.updateSkipControl(data.skip_review);
      this.updateMappingControl(data.mapping);
      this.updateFloorRemoval();
      this.floor = data.map?.id ?? null;
      if (!data.map) this.geometry = null;
      if (data.geometry) this.geometry = data.geometry;
      this.$("scene").hidden = !this.geometry;
      this.updateFloorShortcuts();
      if (this.routineDialog.open) {
        this.renderRoutineEstimate();
        if (changed || inventoryChanged) this.renderQuickRoutines();
      }
      if (floorsChanged || this.renderedGeometry !== this.geometry) this.renderAreas();
      this.$("floor-name").textContent = data.floor_settings?.name ?? "";
      this.$("floor-name").hidden = !data.floor_settings?.name ||
        (data.maps.length > 1 && Boolean(this.selectedFloor));
      this.$("manage-routines").hidden = !data.cleaning;
      this.$("manage-schedules").hidden = !data.can_manage_schedules || !data.map;
      this.$("open-cleaning-scores").hidden = !data.map;
      this.$("map-impact").hidden = !data.cleaning;
      this.$("edit-floor").hidden = !data.can_edit_rooms || !data.floor_settings ||
        !this.geometry?.floor_settings_supported;
      this.$("edit-rooms").hidden = !data.can_edit_rooms || !this.geometry?.editable_rooms?.length;
      this.$("edit-zones").hidden = !data.can_edit_rooms || !this.geometry?.editable_zones;
      this.$("edit-restrictions").hidden = !data.can_edit_rooms ||
        !this.geometry?.floor_settings_supported;
      this.$("edit-restrictions").title = this.geometry?.editable_restrictions
        ? "" : this.t("This floor contains restrictions the editor cannot preserve.");
      this.$("edit-furniture").hidden = !data.can_edit_rooms || !this.geometry?.furniture;
      this.$("edit-furniture").title = this.geometry?.furniture?.editable
        ? "" : this.t("This floor contains furniture the editor cannot preserve.");
      this.renderMapActivity(data);
      if (staleFloorDraft) {
        this.operationMessage = this.t("The floor settings changed. Open the editor again.");
        this.$("status").textContent = this.operationMessage;
      }
      this.renderMissionPlan(data.live_plan);
      this.renderAreaResults("active", [
        ...(data.active_rooms ?? []), ...(data.active_zones ?? []),
      ], this.t("In progress"));
      this.renderAreaResults("history", [
        ...(data.last_mission_rooms ?? []), ...(data.last_mission_zones ?? []),
      ], this.t("Unknown outcome"));
      this.draw();
      this.updateSelection();
      void this.loadRecommendedRooms();
    } catch (error) {
      if (sequence !== this.sequence) return;
      const notice = this.$("workspace-load-error");
      notice.hidden = false;
      notice.textContent = this.lastMapRead
        ? this.t("Could not refresh. Last reading: {0} min ago. Refresh before controlling the robot.", displayNumber(Math.max(1, Math.round((Date.now() - this.lastMapRead) / 60000)), this.locale?.language))
        : this.t("Floor plan unavailable.");
      this.$("retry-workspace").hidden = false;
      this.snapshot = null;
      this.closeLiveSubscription();
      this.updateSkipControl(null);
      this.updateMappingControl(null);
      this.updateFloorRemoval();
      this.geometry = null;
      this.$("scene").hidden = true;
      this.recommendedRooms = null;
      this.updateFloorShortcuts();
      if (this.routineDialog.open) {
        this.renderRoutineEstimate();
        this.renderQuickRoutines();
      }
      this.clearSelection(false, { keepRobotReview: error?.code === "map_unavailable" });
      this.renderAreas();
      this.renderMissionPlan(null);
      this.renderAreaResults("active", [], this.t("In progress"));
      this.renderAreaResults("history", [], this.t("Unknown outcome"));
      this.draw();
      this.$("activity").textContent = "";
      this.$("floor-name").hidden = true;
      this.$("manage-routines").hidden = true;
      this.$("manage-schedules").hidden = true;
      this.$("open-cleaning-scores").hidden = true;
      if (this.$("cleaning-scores-dialog").open) this.$("cleaning-scores-dialog").close();
      this.$("map-impact").hidden = true;
      this.$("edit-floor").hidden = true;
      this.$("edit-rooms").hidden = true;
      this.$("edit-zones").hidden = true;
      this.$("edit-restrictions").hidden = true;
      this.$("edit-furniture").hidden = true;
      this.$("status").textContent = this.t(error?.message) || this.t("Floor plan unavailable.");
      if (error?.code === "map_unavailable") {
        await this.refreshRobotOverview(query.entity_id, sequence);
      } else {
        this.updateRobotOverview(this.robotOverview ? { ...this.robotOverview, mission_controls:null, dock_controls:{}, can_clean_everywhere:false, control_reason:"cloud_unavailable" } : null);
      }
    } finally {
      if (sequence === this.sequence) {
        this.loading = false;
        if (this.backups && this.backupsOpen(this.backups)) this.updateMapBackupControls(this.backups);
      }
    }
  }

  async refreshRobotOverview(entity, sequence) {
    let overview = null;
    try {
      overview = await this._hass.callWS({ type: "roomba_home/robot_overview", entity_id: entity });
    } catch {
      // Missing or unauthorized device data clears the controls for this card.
    }
    if (sequence === this.sequence) this.updateRobotOverview(overview);
  }

  updateLiveSubscription(map) {
    if (!map || !this._hass.connection?.subscribeMessage) {
      this.closeLiveSubscription();
      return;
    }
    const scope = JSON.stringify([this.config.entity, map.id, map.version]);
    if (this.liveStream?.scope === scope) return;
    this.closeLiveSubscription();
    const stream = { scope };
    this.liveStream = stream;
    this._hass.connection.subscribeMessage((event) => this.receiveLivePositions(stream, event), {
      type: "roomba_home/live_positions", entity_id: this.config.entity,
      map_id: map.id, version: map.version,
    }).then((unsubscribe) => {
      if (this.liveStream === stream) stream.close = unsubscribe;
      else Promise.resolve(unsubscribe()).catch(() => {});
    }).catch(() => {
      if (this.liveStream === stream) this.closeLiveSubscription();
    });
  }

  closeLiveSubscription() {
    const stream = this.liveStream;
    this.liveStream = null;
    this.liveTween = null;
    if (this.liveFrame != null) window.cancelAnimationFrame(this.liveFrame);
    this.liveFrame = null;
    if (stream?.close) Promise.resolve(stream.close()).catch(() => {});
  }

  receiveLivePositions(stream, event) {
    if (this.liveStream !== stream) return;
    const before = event.reset ? null : stream.reading;
    const trail = new Map((before?.trail ?? []).map((point) => [point[0], point]));
    for (const point of event.trail) trail.set(point[0], point);
    let coverage = before?.coverage;
    if (event.coverage) {
      const rows = new Map(coverage?.rows ?? []);
      for (const [row, runs] of event.coverage.rows) rows.set(row, runs);
      coverage = {cell_size: event.coverage.cell_size, rows: [...rows]};
    }
    const previous = before?.position;
    const next = event.position;
    const samePosition = previous && next &&
      ["index", "timestamp", "x", "y", "orientation", "expires_at"].every((key) => previous[key] === next[key]);
    stream.reading = {
      trail: [...trail.values()].sort((a, b) => a[0] - b[0]).slice(-MAX_LIVE_POINTS),
      position: samePosition ? previous : next,
      coverage,
      obstacles: event.obstacles ?? before?.obstacles,
    };
    if (!samePosition) this.liveTween = this.positionTransition(previous, next, trail);
    this.draw();
    this.animateLivePosition();
  }

  positionTransition(from, to, trail) {
    if (!from || !to || to.index <= from.index || to.index - from.index > MAX_LIVE_POINTS) return null;
    const seconds = to.timestamp - from.timestamp;
    if (seconds <= 0 || seconds > MAX_LIVE_TRANSITION_SECONDS ||
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return null;
    const path = [[from.x, from.y, 0]];
    for (let index = from.index + 1; index <= to.index; index++) {
      const point = index === to.index ? [index, to.x, to.y] : trail.get(index);
      if (!point) return null;
      const [, x, y] = point;
      const [prevX, prevY, priorDistance] = path.at(-1);
      const distance = priorDistance + Math.hypot(x - prevX, y - prevY);
      if (distance > seconds) return null;
      path.push([x, y, distance]);
    }
    const start = performance.now();
    const duration = Math.min(MAX_LIVE_TRANSITION_MS, 1000 * seconds);
    const active = this.liveTween;
    if (!active || active.to !== from || start >= active.start + active.duration) {
      return { from, to, path, start, duration };
    }
    // Resume from the displayed position and finish the remaining reported legs.
    const origin = this.liveMarker(from, start);
    const distance = active.path.at(-1)[2];
    const traveled = distance * this.transitionFraction(active, start);
    const pending = active.path
      .filter((point) => point[2] > traveled)
      .map(([x, y, offset]) => [x, y, offset - traveled]);
    if (pending.length + path.length > MAX_LIVE_POINTS) return null;
    const remaining = distance - traveled;
    return {
      from: origin, to, start, duration,
      path: [[origin.x, origin.y, 0], ...pending,
        ...path.slice(1).map(([x, y, offset]) => [x, y, offset + remaining])],
    };
  }

  animateLivePosition() {
    if (!this.liveTween || this.liveFrame != null) return;
    this.liveFrame = window.requestAnimationFrame((now) => {
      this.liveFrame = null;
      const tween = this.liveTween;
      if (tween && now >= tween.start + tween.duration) this.liveTween = null;
      this.drawLiveMarker();
      this.animateLivePosition();
    });
  }

  transitionFraction({ start, duration }, now) {
    return Math.max(0, Math.min(1, (now - start) / duration));
  }

  liveMarker(position, now) {
    const tween = this.liveTween;
    if (!tween || tween.to !== position) return position;
    const { from, to, path } = tween;
    const fraction = this.transitionFraction(tween, now);
    const distance = fraction * path.at(-1)[2];
    const end = path.findIndex((point, index) => index > 0 && point[2] >= distance);
    const [x0, y0, length0] = path[end - 1];
    const [x1, y1, length1] = path[end];
    const leg = length1 > length0 ? (distance - length0) / (length1 - length0) : 0;
    const turn = to.orientation - from.orientation;
    return {
      ...to,
      x: x0 + leg * (x1 - x0),
      y: y0 + leg * (y1 - y0),
      orientation: from.orientation + fraction * Math.atan2(Math.sin(turn), Math.cos(turn)),
    };
  }

  renderAreas() {
    this.renderedGeometry = this.geometry;
    const container = this.$("regions");
    const furniture = this.$("furniture-cleaning-areas");
    const floors = this.$("maps");
    floors.replaceChildren();
    const maps = this.snapshot?.maps ?? [];
    if (maps.length > 1) floors.append(option("", this.t("Follow active floor")));
    for (const [index, map] of maps.entries()) {
      const option = document.createElement("option");
      option.value = map.id;
      option.textContent = map.name || this.t("Floor {0}", index + 1);
      floors.append(option);
    }
    floors.value = this.selectedFloor ?? "";
    floors.hidden = maps.length < 2;
    container.replaceChildren();
    furniture.replaceChildren();
    this.buttons = new Map();
    for (const [list, areas] of [
      [container, this.geometry?.regions ?? []], [furniture, this.furnitureDestinations],
    ]) {
      for (const { id, name, kind = "furniture" } of areas) {
        if (!id) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name;
        button.dataset.kind = kind;
        button.onclick = () => this.toggle(id);
        list.append(button);
        this.buttons.set(id, button);
      }
    }
    const pointRoom = this.$("point-room");
    const previousRoom = pointRoom.value;
    const rooms = this.pointRooms;
    pointRoom.replaceChildren(...rooms.map(({ id, name }) => option(id, name)));
    if (rooms.some(({ id }) => id === previousRoom)) pointRoom.value = previousRoom;
    this.$("zone-key").hidden = !this.geometry?.regions.some((region) =>
      region.kind === "zone" && region.polygons.length);
    this.$("exclusion-key").hidden = !this.geometry?.keep_out.length && !this.geometry?.virtual_walls.length;
    this.$("no-mop-key").hidden = !this.geometry?.no_mop?.length;
    const notice = this.$("zone-notice");
    const unlinked = this.geometry?.unlinked_zone_count ?? 0;
    const listOnly = this.geometry?.regions.filter((region) => region.kind === "zone" &&
      region.id && !region.polygons.length).length ?? 0;
    const messages = [];
    if (unlinked) messages.push(unlinked === 1
      ? this.t("Roomba has not made 1 map zone available for cleaning.")
      : this.t("Roomba has not made {0} map zones available for cleaning.", unlinked));
    if (listOnly) messages.push(listOnly === 1
      ? this.t("1 saved zone is available in the list only.")
      : this.t("{0} saved zones are available in the list only.", listOnly));
    notice.textContent = messages.join(" ");
    notice.hidden = !messages.length;
  }

  updateMappingControl(mapping) {
    const button = this.$("review-mapping");
    button.hidden = !mapping?.can_start || Boolean(mapping.activity);
    button.disabled = Boolean(this.mappingPending);
    const dialog = this.$("mapping-dialog");
    if (button.hidden && dialog.open) dialog.close();
  }

  async openCleaningScores() {
    const map = this.snapshot?.map;
    if (!this.config || !this._hass || !map) return;
    const entity = this.config.entity;
    const dialog = this.$("cleaning-scores-dialog");
    const status = this.$("scores-status");
    const summary = this.$("scores-summary");
    const rooms = this.$("scores-rooms");
    const sequence = ++this.scoreSequence;
    const current = () => dialog.open && sequence === this.scoreSequence && entity === this.config.entity &&
      map.id === this.snapshot?.map?.id && map.version === this.snapshot.map.version;
    summary.hidden = true;
    rooms.replaceChildren();
    status.textContent = this.t("Loading room cleaning scores…");
    dialog.showModal();
    try {
      const scores = await this._hass.callWS({
        type: "roomba_home/cleaning_scores", entity_id: entity, map_id: map.id, version: map.version,
      });
      if (!current()) return;
      if (!scores.rooms.length) {
        status.textContent = this.t("Roomba has no cleaning scores for this floor.");
        return;
      }
      const lastProcessed = scores.last_processed_mission_started_at;
      renderMeasurements(summary, [
        [this.t("Reported score ranges"), scores.ranges.join(", ")],
        [this.t("Last processed mission started"), lastProcessed && this.historyTime(lastProcessed)],
      ]);
      summary.hidden = !scores.ranges.length && !lastProcessed;
      rooms.replaceChildren(...scores.rooms.map((room) => {
        const section = document.createElement("section");
        const name = document.createElement("h4");
        name.textContent = room.name ?? this.t("Room");
        const fields = document.createElement("dl");
        fields.className = "measurements";
        const preferences = room.preferences ?? {};
        renderMeasurements(fields, [
          [this.t("Roomba score"), room.score],
          [this.t("Traffic"), room.traffic && this.historyLabel(room.traffic)],
          [this.t("Score updated"), room.score_updated_at && this.historyTime(room.score_updated_at)],
          [this.t("Last cleaned mission started"), room.last_cleaned_mission_started_at && this.historyTime(room.last_cleaned_mission_started_at)],
          [this.t("Last unfinished mission started"), room.last_unfinished_mission_started_at && this.historyTime(room.last_unfinished_mission_started_at)],
          [this.t("Suggested mode"), this.t(MODES[preferences.mode])],
          ...Object.entries(SETTINGS).map(([key, label]) => {
            const value = preferences[key];
            return [this.t(label), typeof value === "boolean" ? (value ? this.t("On") : this.t("Off")) : value];
          }),
        ]);
        section.append(name, fields);
        return section;
      }));
      status.textContent = "";
    } catch (error) {
      if (current()) status.textContent = this.t(error?.message) || this.t("Room cleaning scores are unavailable.");
    }
  }

  async toggleRecommendedRooms() {
    if (!this.snapshot?.map || !this.geometry || this.editingMap) return;
    this.recommendationsHidden = !this.recommendationsHidden;
    if (this.recommendationsHidden) {
      this.recommendedRooms = null;
      this.draw();
      return;
    }
    await this.loadRecommendedRooms();
  }

  async loadRecommendedRooms() {
    const map = this.snapshot?.map;
    const previous = this.recommendedRooms;
    if (!map || !this.geometry || this.editingMap || this.recommendationsHidden || document.hidden ||
        previous?.pending || previous?.refreshAfter > Date.now()) return;
    const entity = this.config.entity;
    const reading = { pending: true, targets: previous?.targets };
    this.recommendedRooms = reading;
    this.renderRecommendedRooms();
    try {
      const response = await this._hass.callWS({
        type: "roomba_home/floor_routines", entity_id: entity, map_id: map.id, version: map.version,
      });
      if (response.map_id !== map.id || response.version !== map.version) {
        throw new Error(this.t("The floor changed. Load recommended rooms again."));
      }
      const suggestions = response.routines.filter((routine) => routine.kind === "recommended");
      reading.targets = new Set(suggestions.length === 1 ? suggestions[0].target_ids : []);
    } catch (error) {
      reading.targets = undefined;
      reading.error = this.t(error?.message) || this.t("Recommended rooms are unavailable.");
    } finally {
      reading.pending = false;
      reading.refreshAfter = Date.now() + RECOMMENDATION_REFRESH_MS;
      if (reading === this.recommendedRooms) this.draw();
    }
  }

  renderRecommendedRooms() {
    const button = this.$("show-recommended-rooms");
    const status = this.$("recommended-rooms-status");
    const reading = this.recommendedRooms;
    button.hidden = !this.geometry;
    button.disabled = this.editingMap;
    button.setAttribute("aria-pressed", Boolean(reading));
    const visible = reading && this.geometry && !this.editingMap;
    const rooms = visible && this.geometry.regions.filter(({ id, kind }) =>
      kind === "room" && reading.targets?.has(id));
    const names = rooms && rooms.map(({ name }) => name || this.t("Unnamed room"));
    const message = (!visible ? "" : reading.pending && !reading.targets ? this.t("Loading recommended rooms…")
      : reading.error || (names.length ? this.t("Cleaning recommended for {0}.", names.join(", "))
        : this.t("Roomba has no recommended rooms for this floor.")));
    this.$("recommended-rooms-key").hidden = !rooms?.length;
    status.hidden = !message;
    if (status.textContent !== message) status.textContent = message;
    return new Set(rooms ? rooms.map(({ id }) => id) : []);
  }

  openLinkedMaintenance() {
    if (!this.isConnected || !this.config || !this._hass || !this.hasAttribute("data-ready")) return;
    const route = new URLSearchParams(window.location?.search);
    if (route.get("roomba_entity") !== this.config.entity) return;
    const part = route.get("roomba_maintenance");
    if (!part || part === this.linkedMaintenance) return;
    this.linkedMaintenance = part;
    this.selectView("settings");
    void this.openMaintenance(part);
  }

  async openMaintenance(part = null) {
    if (!this.config || !this._hass) return;
    const dialog = this.$("maintenance-dialog");
    if (dialog.open) return;
    this.maintenancePart = part;
    this.setMaintenanceReset(null);
    this.$("maintenance-title").textContent = this.t("Maintenance");
    dialog.showModal();
    await this.loadMaintenance();
  }

  async loadMaintenance(feedback = "", selectedPart = this.maintenancePart) {
    const { entity } = this.config;
    const dialog = this.$("maintenance-dialog");
    const title = this.$("maintenance-title");
    const status = this.$("maintenance-status");
    const list = this.$("maintenance-parts");
    const sequence = ++this.maintenanceSequence;
    const current = () => dialog.open && sequence === this.maintenanceSequence &&
      entity === this.config.entity;

    status.textContent = this.t("Loading maintenance…");
    list.replaceChildren();
    try {
      const report = await this._hass.callWS({ type: "roomba_home/maintenance", entity_id: entity });
      if (!current()) return;
      title.textContent = report.robot ? this.t("{0} maintenance", report.robot) : this.t("Maintenance");
      let selectedRow;
      list.replaceChildren(...report.parts.map((part) => {
        const row = document.createElement("li");
        const selected = part.part === selectedPart;
        if (selected) {
          row.tabIndex = -1;
          selectedRow = row;
        }
        const name = document.createElement("strong");
        name.textContent = this.historyLabel(part.part);
        row.append(name);
        const remaining = maintenanceRemaining(part, this.t.bind(this));
        const hours = part.count_type === "minutes" && part.remaining >= 60;
        const remainingCount = hours ? `${Math.floor(part.remaining / 60)} h` : remaining;
        const details = [
          part.usage == null ? null : this.t("{0}% used", part.usage),
          remainingCount && this.t("{0} remaining", remainingCount),
          part.part_sku ? this.t("Part {0}", part.part_sku) : null,
        ].filter(Boolean);
        if (details.length) {
          const counter = document.createElement("p");
          counter.className = "muted";
          counter.textContent = details.join(" · ");
          if (hours) counter.title = this.t("{0} remaining", remaining);
          row.append(counter);
        }
        if (part.usage >= 100 || part.remaining === 0) {
          const due = document.createElement("p");
          due.className = "maintenance-due";
          due.textContent = this.t(CLEANABLE_PARTS.has(part.part) ? "Cleaning due now" : "Replacement due now");
          row.append(due);
        }
        if (part.usage != null) {
          const meter = document.createElement("meter");
          meter.min = 0;
          meter.max = 100;
          meter.low = 70;
          meter.high = 90;
          meter.optimum = 0;
          meter.value = part.usage;
          meter.setAttribute("aria-label", this.t("{0} usage", name.textContent));
          row.append(meter);
        }
        if (part.part_description) {
          const guidance = document.createElement("details");
          const summary = document.createElement("summary");
          summary.textContent = this.t("About this part");
          summary.setAttribute("aria-label", this.t("About this part ({0})", name.textContent));
          const description = document.createElement("p");
          description.textContent = this.t(part.part_description);
          if (selected || part.usage >= 100 || part.remaining === 0) guidance.open = true;
          guidance.append(summary, description);
          row.append(guidance);
        }
        for (const [label, url] of [
          [this.t("iRobot shop"), part.replacement_url], [this.t("Maintenance guide"), part.maintenance_guide_url],
        ]) {
          if (!url) continue;
          const link = externalLink(label, url);
          link.setAttribute("aria-label", this.t("{0} for {1}", label, name.textContent.toLowerCase()));
          row.append(link);
        }
        if (part.can_reset === true) {
          const cleaned = CLEANABLE_PARTS.has(part.part);
          const reset = document.createElement("button");
          reset.textContent = cleaned ? this.t("Mark as cleaned") : this.t("Reset counter");
          reset.setAttribute("aria-label", cleaned
            ? this.t("Mark {0} as cleaned", name.textContent.toLowerCase())
            : this.t("Reset {0} counter", name.textContent.toLowerCase()));
          reset.onclick = () => {
            if (!current() || this.maintenanceReset) return;
            status.textContent = "";
            this.setMaintenanceReset({ entity, part: part.part, label: name.textContent, opener: reset, cleaned });
            this.$("back-maintenance-reset").focus();
          };
          row.append(reset);
        }
        return row;
      }));
      selectedRow?.focus();
      const availability = report.parts.length
        ? (report.counters_available ? "" : this.t("Roomba's usage counters are unavailable."))
        : this.t("Roomba has no maintenance details for this robot.");
      status.textContent = [feedback, availability].filter(Boolean).join(" ");
    } catch (error) {
      if (current()) status.textContent = [feedback, this.t(error?.message) || this.t("Maintenance is unavailable.")]
        .filter(Boolean).join(" ");
    }
  }

  setMaintenanceReset(draft) {
    this.maintenanceReset = draft;
    this.$("maintenance-parts").hidden = Boolean(draft);
    this.$("maintenance-reset-review").hidden = !draft;
    this.$("maintenance-reset-prompt").textContent = draft
      ? this.t(draft.cleaned ? "Mark the {0} as cleaned and reset its counter?"
        : "Reset the {0} counter after completing maintenance?", draft.label.toLowerCase()) : "";
    this.$("confirm-maintenance-reset").textContent = draft?.cleaned ? this.t("Mark as cleaned") : this.t("Reset counter");
    this.$("confirm-maintenance-reset").disabled = !draft || Boolean(draft.pending);
    this.$("back-maintenance-reset").disabled = Boolean(draft?.pending);
    this.$("close-maintenance").disabled = Boolean(draft?.pending);
  }

  backFromMaintenanceReset() {
    const draft = this.maintenanceReset;
    if (!draft || draft.pending) return;
    this.setMaintenanceReset(null);
    draft.opener.focus();
  }

  async confirmMaintenanceReset() {
    const draft = this.maintenanceReset;
    const dialog = this.$("maintenance-dialog");
    if (!dialog.open || !draft || draft.pending || draft.entity !== this.config.entity) return;
    draft.pending = true;
    this.setMaintenanceReset(draft);
    this.$("maintenance-status").textContent = this.t("Waiting for Roomba to confirm…");
    let feedback = this.t("{0} counter reset.", draft.label);
    try {
      await this._hass.callService("roomba_home", "reset_maintenance_counter",
        { part: draft.part, confirmed: true }, { entity_id: draft.entity });
    } catch (error) {
      feedback = this.t(error?.message) || this.t("Roomba did not confirm the counter reset.");
    }
    if (!dialog.open || this.maintenanceReset !== draft || draft.entity !== this.config.entity) return;
    this.setMaintenanceReset(null);
    this.$("close-maintenance").focus();
    await this.loadMaintenance(feedback);
  }

  renderSetupGuide(guide) {
    const panel = this.$("help-setup");
    panel.hidden = !guide?.steps?.length;
    panel.open = false;
    const steps = (guide?.steps ?? []).map(({ id, title, instructions }) => {
      const row = document.createElement("li");
      if (HELP_SETUP_ICONS.has(id)) {
        const icon = document.createElement("ha-icon");
        icon.setAttribute("icon", HELP_SETUP_ICONS.get(id));
        icon.setAttribute("aria-hidden", "true");
        row.append(icon);
      }
      const heading = document.createElement("strong");
      heading.textContent = this.t(title);
      const body = document.createElement("p");
      body.textContent = this.t(instructions);
      row.append(heading, body);
      return row;
    });
    this.$("help-setup-steps").replaceChildren(...steps);
    this.$("help-setup-reference").replaceChildren(
      ...(guide?.reference_url ? [externalLink(this.t("iRobot unboxing guide"), guide.reference_url)] : []),
    );
  }

  async openRobotHelp(code) {
    if (!this.config || !this._hass) return;
    const { entity } = this.config;
    const dialog = this.$("robot-help-dialog");
    if (dialog.open) {
      ensureModal(dialog);
      return;
    }
    const sequence = ++this.helpSequence;
    const current = () => dialog.open && sequence === this.helpSequence && entity === this.config.entity;
    const title = this.$("robot-help-title");
    const status = this.$("help-status");
    const guides = this.$("help-guides");
    const errors = this.$("help-current");
    const lookup = this.$("help-lookup");
    title.textContent = this.t("{0} help", this.robotOverview?.robot ?? this.t("Robot"));
    status.textContent = this.t("Loading robot help…");
    this.renderSetupGuide(null);
    guides.hidden = errors.hidden = lookup.hidden = true;
    ensureModal(dialog);
    try {
      const report = await this._hass.callWS({ type: "roomba_home/robot_help", entity_id: entity });
      if (!current()) return;
      title.textContent = report.robot ? this.t("{0} help", report.robot) : this.t("Robot help");
      this.renderSetupGuide(report.setup_guide);
      const links = [
        [this.t("Owner’s manual"), report.manual_url],
        [this.t("iRobot support"), report.support_url],
        ...Object.entries(HELP_GUIDE_LABELS).map(([key, label]) => [this.t(label), report.device_guides[key]]),
      ].filter(([, url]) => url);
      const linkRow = (label, url) => {
        const row = document.createElement("li");
        row.append(externalLink(label, url));
        return row;
      };
      guides.replaceChildren(...links.map(([label, url]) => linkRow(label, url)));
      guides.hidden = !links.length;
      const label = ({ family, code }) => `${this.t(HELP_ARTICLE_LABELS[family])} ${code}`;
      this.$("help-current-articles").replaceChildren(
        ...report.current_articles.map((article) => linkRow(label(article), article.url)),
      );
      errors.hidden = !report.current_articles.length;
      const picker = this.$("help-code");
      const selected = this.$("help-article");
      const key = ({ family, code }) => `${family}:${code}`;
      const byCode = new Map(report.articles.map((article) => [key(article), article]));
      picker.replaceChildren(option("", this.t("Choose a code")));
      for (const [family, name] of Object.entries(HELP_ARTICLE_LABELS)) {
        const items = report.articles.filter((article) => article.family === family);
        if (!items.length) continue;
        const group = document.createElement("optgroup");
        group.label = this.t(name);
        group.append(...items.map((article) => option(key(article), label(article))));
        picker.append(group);
      }
      picker.value = "";
      selected.replaceChildren();
      picker.onchange = () => {
        const article = byCode.get(picker.value);
        selected.replaceChildren(...(article ? [externalLink(label(article), article.url)] : []));
      };
      let matchedCode = false;
      if (code != null && code !== "current") {
        const article = report.articles.find((entry) => String(entry.code) === String(code));
        if (article) {
          matchedCode = true;
          picker.value = key(article);
          selected.replaceChildren(externalLink(label(article), article.url));
        }
      }
      lookup.hidden = !report.articles.length;
      status.textContent = links.length || report.articles.length || !this.$("help-setup").hidden
        ? "" : this.t("Roomba has no help articles for this model.");
      if (code != null && code !== "current" && !matchedCode) status.textContent = this.t("No specific guide is available for this code. Check the current errors or contact iRobot support.");
    } catch (error) {
      if (current()) status.textContent = this.t(error?.message) || this.t("Robot help is unavailable.");
    }
  }

  async openRobotSoftware() {
    if (!this.config || !this._hass) return;
    const dialog = this.$("robot-software-dialog");
    if (dialog.open) {
      ensureModal(dialog);
      return;
    }
    ensureModal(dialog);
    await this.loadRobotSoftware();
  }

  async loadRobotSoftware() {
    const { entity } = this.config;
    const dialog = this.$("robot-software-dialog");
    const status = this.$("robot-software-status");
    const versions = this.$("software-versions");
    const refresh = this.$("refresh-robot-software");
    const sequence = ++this.softwareSequence;
    const current = () => dialog.open && sequence === this.softwareSequence && entity === this.config.entity;
    status.textContent = this.t("Checking Roomba software…");
    refresh.disabled = true;
    versions.replaceChildren();
    try {
      const report = await this._hass.callWS({ type: "roomba_home/software_status", entity_id: entity });
      if (!current()) return;
      const installed = report.installed_version;
      const build = /^p25-705\+([0-9.]+)\+(I[0-9.]+)$/.exec(installed);
      const lastUpdate = report.last_installed_at && new Date(report.last_installed_at);
      const date = lastUpdate && Number.isFinite(lastUpdate.getTime())
        ? new Intl.DateTimeFormat(this._hass.locale?.language || undefined, {
          dateStyle: "medium", timeZone: this._hass.config?.time_zone,
        }).format(lastUpdate)
        : this.t("Unavailable");
      const fields = [
        [this.t("Robot version"), build ? `${build[1]} (${build[2]})` : installed, installed],
        [this.t("Last update"), date, report.last_installed_at],
        [this.t("Dock version"), report.dock_version],
        [this.t("Catalog versions"), report.catalog_versions.join(", ")],
      ];
      for (const [label, value, original] of fields) {
        if (!value) continue;
        const group = document.createElement("div");
        const term = document.createElement("dt");
        term.textContent = label;
        const definition = document.createElement("dd");
        definition.textContent = value;
        if (original && original !== value) definition.title = original;
        group.append(term, definition);
        versions.append(group);
      }
      status.textContent = this.t(SOFTWARE_STATUS[report.status] ?? SOFTWARE_STATUS.unavailable);
    } catch (error) {
      if (current()) status.textContent = this.t(error?.message) || this.t("Robot software is unavailable.");
    } finally {
      if (current()) refresh.disabled = false;
    }
  }

  async openDeviceSettings() {
    if (!this.config || !this._hass) return;
    const dialog = this.$("device-settings-dialog");
    if (dialog.open) {
      ensureModal(dialog);
      return;
    }
    const context = this.deviceSettings = {
      entity: this.config.entity, drafts: new Map(), pending: false, actions: {}, actionReview: null,
    };
    this.$("device-settings-title").textContent = this.t("Device settings");
    const entries = this.$("device-settings-entries");
    entries.replaceChildren();
    const connection = this.$("device-connection");
    connection.open = false;
    this.renderDeviceConnection();
    this.$("open-voice-downloads").hidden = true;
    entries.disabled = this.$("close-device-settings").disabled = false;
    ensureModal(dialog);
    await this.loadDeviceSettings(context);
  }

  currentDeviceSettings(context) {
    return context && this.$("device-settings-dialog").open && this.deviceSettings === context &&
      this.config.entity === context.entity;
  }

  async loadDeviceSettings(context, feedback = "") {
    const request = context.request = Symbol();
    const current = () => this.currentDeviceSettings(context) && context.request === request;
    const status = this.$("device-settings-status");
    const refresh = this.$("refresh-device-settings");
    const voices = this.$("open-voice-downloads");
    const entries = this.$("device-settings-entries");
    context.loading = refresh.disabled = true;
    this.updateDeviceActions(context);
    status.textContent = feedback || this.t("Loading device settings…");
    try {
      const report = await this._hass.callWS({ type: "roomba_home/device_settings", entity_id: context.entity });
      if (!current()) return;
      context.actions = report.actions ?? {};
      context.robot = report.robot;
      this.renderDeviceConnection(report.connectivity);
      const review = context.actionReview;
      if (review && (context.actions[review.action] !== review.entity || context.robot !== review.robot)) {
        context.actionReview = null;
        context.actionMessage = this.t("The robot action changed. Review it again.");
      }
      const groups = [];
      for (const [group, fields] of Object.entries(DEVICE_SETTINGS)) {
        const rows = Object.entries(fields).flatMap(([key, label]) => report.settings[key]
          ? [this.deviceSettingRow(context, key, this.t(label), report.settings[key])] : []);
        if (!rows.length) continue;
        const section = document.createElement("section");
        const heading = document.createElement("h4");
        heading.textContent = this.t(group);
        section.append(heading, ...rows);
        groups.push(section);
      }
      this.$("device-settings-title").textContent = report.robot ? this.t("{0} settings", report.robot) : this.t("Device settings");
      entries.replaceChildren(...groups);
      voices.hidden = !report.settings.voice_language;
      const availability = !groups.length ? this.t("No device settings are available.")
        : report.ready ? "" : this.t("Settings can be changed when the robot is connected and idle.");
      status.textContent = [feedback, availability].filter(Boolean).join(" ");
    } catch (error) {
      if (current()) {
        entries.replaceChildren();
        this.renderDeviceConnection();
        voices.hidden = true;
        context.actions = {};
        context.actionReview = null;
        const message = this.t(error?.message) || this.t("Device settings are unavailable.");
        status.textContent = [feedback, message].filter(Boolean).join(" ");
      }
    } finally {
      if (current()) {
        context.loading = false;
        refresh.disabled = context.pending;
        this.updateDeviceActions(context);
      }
    }
  }

  renderWifiStatus() {
    const status = this.wifiStatus;
    this.$("wifi-dialog").state = {
      title: this.t("Wi-Fi connection"),
      confirmLabel: this.t("Check connection"),
      closeLabel: this.t("Close"),
      pending: status?.loading ?? false,
      pendingLabel: this.t("Checking connection…"),
    };
    this.$("wifi-feedback").state = {
      kind: status?.loading ? "loading" : "notice",
      tone: status?.connection === "disconnected" || status?.connection === "unavailable" ? "warning" : "info",
      message: status?.loading ? this.t("Checking connection…")
        : this.t(CONNECTION_STATES[status?.connection] ?? CONNECTION_STATES.unknown),
    };
  }

  async refreshWifiStatus() {
    if (!this._hass || !this.config || this.wifiStatus?.loading || !this.$("wifi-dialog").open) return;
    const entity = this.config.entity;
    const status = this.wifiStatus = { loading: true };
    this.renderWifiStatus();
    try {
      const report = await this._hass.callWS({ type: "roomba_home/device_settings", entity_id: entity });
      status.connection = report.connectivity?.state;
    } catch {
      status.connection = "unavailable";
    } finally {
      status.loading = false;
      if (this.wifiStatus === status && this.config.entity === entity) this.renderWifiStatus();
    }
  }

  renderDeviceConnection(connection) {
    const section = this.$("device-connection");
    const measurements = this.$("device-connection-metrics");
    const guide = this.$("device-connection-guide");
    section.hidden = !connection;
    measurements.replaceChildren();
    guide.replaceChildren();
    if (!connection) return;

    const fields = [[this.t("Roomba connection"), this.t(CONNECTION_STATES[connection.state] ?? CONNECTION_STATES.unknown)]];
    const timestamps = {
      connection_updated_at: this.t("Last Roomba connectivity update"),
      cloud_read: this.t("Last cloud read"),
    };
    const formatter = new Intl.DateTimeFormat(this._hass.locale?.language || undefined, {
      dateStyle: "medium", timeStyle: "short", timeZone: this._hass.config?.time_zone,
    });
    for (const [key, label] of Object.entries(timestamps)) {
      if (!Object.hasOwn(connection, key)) continue;
      const raw = connection[key];
      const date = raw && new Date(raw);
      const valid = date && Number.isFinite(date.getTime());
      fields.push([label, valid ? formatter.format(date) : this.t("Unknown"), valid ? raw : null]);
    }
    if (Object.hasOwn(connection, "connection_code")) {
      fields.push([this.t("Roomba connection code"), connection.connection_code ?? this.t("Unknown")]);
    }
    for (const [label, value, timestamp] of fields) {
      const row = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const definition = document.createElement("dd");
      definition.textContent = String(value);
      if (timestamp) definition.title = timestamp;
      row.append(term, definition);
      measurements.append(row);
    }
    guide.append(externalLink(this.t("iRobot Wi-Fi reconnection guide"), "https://homesupport.irobot.com/articles/en_US/Knowledge/10503"));
  }

  updateDeviceActions(context) {
    if (!this.currentDeviceSettings(context)) return;
    const active = this.deviceActionRequests?.get(context.entity);
    const { actions = {}, actionReview: review } = context;
    const busy = context.pending || context.loading || Boolean(active);
    this.$("device-actions").hidden = !Object.keys(actions).length && !active && !context.actionMessage;
    for (const action of Object.keys(DEVICE_ACTIONS)) {
      const button = this.$(`device-action-${action}`);
      button.hidden = !actions[action] || !!review;
      button.disabled = busy;
    }
    this.$("device-action-review").hidden = !review;
    this.$("confirm-device-action").disabled = busy;
    this.$("device-action-status").textContent = active ? this.t(DEVICE_ACTIONS[active].pending) : context.actionMessage ?? "";
    this.$("device-settings-entries").disabled = this.$("open-voice-downloads").disabled = busy || !!review;
  }

  reviewDeviceAction(action) {
    const context = this.deviceSettings;
    if (!this.currentDeviceSettings(context) || context.pending || context.loading ||
        this.deviceActionRequests?.has(context.entity)) return;
    const entity = context.actions?.[action];
    if (!Object.hasOwn(DEVICE_ACTIONS, action) || !entity) return;
    context.actionReview = { action, entity, robot: context.robot };
    context.actionMessage = "";
    const details = DEVICE_ACTIONS[action];
    this.$("device-action-prompt").textContent = this.t(details.prompt, context.robot || this.t("this robot"));
    this.$("confirm-device-action").textContent = this.t(details.label);
    this.updateDeviceActions(context);
    this.$("back-device-action").focus();
  }

  async confirmDeviceAction() {
    const context = this.deviceSettings;
    const review = context?.actionReview;
    if (!review || !this.currentDeviceSettings(context) || context.pending || context.loading ||
        this.deviceActionRequests?.has(context.entity) || context.actions[review.action] !== review.entity ||
        context.robot !== review.robot) return;
    if (this.voiceDownloads?.pending && this.voiceDownloads.entity === context.entity) {
      context.actionMessage = this.t("Wait for Roomba to finish the voice installation.");
      this.updateDeviceActions(context);
      return;
    }
    const details = DEVICE_ACTIONS[review.action];
    const requests = this.deviceActionRequests ??= new Map();
    requests.set(context.entity, review.action);
    context.actionReview = null;
    this.updateDeviceActions(context);
    let result;
    try {
      const latest = await this._hass.callWS({ type: "roomba_home/device_settings", entity_id: context.entity });
      if (this.config.entity !== context.entity || latest.robot !== review.robot || latest.actions?.[review.action] !== review.entity) {
        throw new Error(this.t("The robot action changed. Review it again."));
      }
      await this._hass.callService(details.domain, details.service, {}, { entity_id: review.entity });
      result = this.t(details.success);
    } catch (error) {
      result = this.t(error?.message) || this.t("Roomba did not confirm the robot action.");
    } finally {
      requests.delete(context.entity);
    }
    const current = this.deviceSettings;
    if (current?.entity === context.entity && this.currentDeviceSettings(current)) {
      current.actionMessage = result;
      await this.loadDeviceSettings(current);
      if (this.currentDeviceSettings(current)) this.$("close-device-settings").focus();
    }
  }

  deviceSettingRow(context, key, label, setting) {
    const form = document.createElement("form");
    form.className = "device-setting";
    const { entity_id: entity, value, editable, attributes } = setting;
    const caption = attributes.unit_of_measurement ? `${label} (${attributes.unit_of_measurement})` : label;
    const domain = entity.split(".")[0];
    const choices = domain === "switch" ? ["off", "on"] : attributes.options;
    const input = document.createElement(choices ? "vyp-ha-select" : domain === "number" ? "input" : "vyp-ha-field");
    input.id = `device-setting-${key}`;
    if (choices) {
      input.state = {
        label: caption, options: choices.map((choice) => ({
          value: choice, disabled: choice === "custom_area",
          label: key === "voice_language" ? this.voiceName(choice)
            : this.t(DEVICE_SETTING_CHOICES[choice]) ?? this.historyLabel(choice),
        })),
        required: true, mode: "dropdown", unavailableMessage: this.t("Unavailable"),
        placeholder: this.t("Unavailable"), requiredMessage: this.t("Choose a value."),
      };
      form.append(input);
    } else if (domain === "number") {
      input.type = "number";
      for (const attribute of ["min", "max", "step"]) {
        if (attributes[attribute] != null) input[attribute] = attributes[attribute];
      }
      input.placeholder = key === "auto_evacuation_area" && editable ? this.t("Set area") : this.t("Unavailable");
      input.required = true;
      const wrapper = document.createElement("label");
      const title = document.createElement("span");
      title.textContent = caption;
      wrapper.append(title, input);
      form.append(wrapper);
    } else {
      input.state = {
        label: caption, minLength: attributes.min ?? 0, maxLength: attributes.max,
        required: true, placeholder: this.t("Unavailable"), requiredMessage: this.t("Enter a name."),
      tooShortMessage: this.t("Enter more characters."), tooLongMessage: this.t("Enter fewer characters."),
      };
      form.append(input);
    }
    const numeric = !choices && domain === "number";
    const original = value ?? (choices ? null : "");
    const draft = context.drafts.get(key);
    input.value = editable && draft != null && (!choices || choices.includes(draft)) ? draft : original;
    input.disabled = !editable;
    if (!editable) return form;

    const save = document.createElement("vyp-ha-button");
    save.type = "submit";
    save.state = { label: this.t("Save {0}", label.toLowerCase()), variant: "outlined", size: "small" };
    const updateSave = () => {
      if (input.value === original) context.drafts.delete(key);
      else context.drafts.set(key, input.value);
      save.disabled = input.value === original || !input.value ||
        (key === "auto_empty_frequency" && input.value === "custom_area");
    };
    if (numeric) input.oninput = updateSave;
    else input.addEventListener(choices ? "ha-select-request" : "ha-value-request", (event) => {
      input.value = event.detail.value;
      updateSave();
    });
    updateSave();
    form.append(save);
    form.onsubmit = (event) => {
      event.preventDefault();
      if (!save.disabled) return this.saveDeviceSetting(context, key, label, domain, entity, input.value);
    };
    return form;
  }

  async saveDeviceSetting(context, key, label, domain, entity, value) {
    if (!this.currentDeviceSettings(context) || context.pending || context.loading ||
        context.actionReview || this.deviceActionRequests?.has(context.entity)) return;
    const close = this.$("close-device-settings");
    const refresh = this.$("refresh-device-settings");
    const status = this.$("device-settings-status");
    const action = {
      text: ["set_value", { value }], number: ["set_value", { value: Number(value) }],
      select: ["select_option", { option: value }], switch: [value === "on" ? "turn_on" : "turn_off", {}],
    }[domain];
    context.pending = close.disabled = refresh.disabled = true;
    this.updateDeviceActions(context);
    status.textContent = this.t("Waiting for Roomba to confirm…");
    let confirmed = false;
    try {
      await this._hass.callService(domain, ...action, { entity_id: entity });
      if (!this.currentDeviceSettings(context)) return;
      context.drafts.delete(key);
      await this.loadDeviceSettings(context, this.t("{0} saved.", label));
      confirmed = true;
    } catch (error) {
      if (this.currentDeviceSettings(context)) status.textContent = this.t(error?.message) || this.t("Roomba did not save the setting.");
    } finally {
      if (this.currentDeviceSettings(context)) {
        context.pending = close.disabled = refresh.disabled = false;
        this.updateDeviceActions(context);
        if (confirmed) (this.$(`device-setting-${key}`) ?? close).focus();
      }
    }
  }

  async openVoiceDownloads() {
    if (!this.config || !this._hass) return;
    const dialog = this.$("voice-downloads-dialog");
    ensureModal(dialog);
    const entity = this.config.entity;
    const context = this.voiceDownloads?.entity === entity ? this.voiceDownloads
      : this.voiceDownloads = { entity, report: null, review: null, pending: false, loading: false };
    if (context.pending) {
      this.showVoiceDownloadProgress(context);
      return;
    }
    await this.loadVoiceDownloads(context, context.feedback);
  }

  currentVoiceDownloads(context) {
    return context && this.$("voice-downloads-dialog").open && this.voiceDownloads === context &&
      this.config.entity === context.entity;
  }

  async loadVoiceDownloads(context, feedback = "") {
    if (!this.currentVoiceDownloads(context) || context.loading || context.pending) return;
    context.loading = true;
    context.report = context.review = null;
    context.feedback = "";
    const status = this.$("voice-download-status");
    const choices = this.$("voice-choice");
    this.$("voice-current").textContent = "";
    status.textContent = feedback || this.t("Loading Roomba voices…");
    this.updateVoiceDownloadControls(context);
    try {
      const report = await this._hass.callWS({ type: "roomba_home/voice_downloads", entity_id: context.entity });
      if (!this.currentVoiceDownloads(context)) return;
      context.report = report;
      this.$("voice-current").textContent = report.current ? this.t("Current voice · {0}", this.voiceName(report.current)) : "";
      const voices = report.downloadable.map((code) => [this.voiceName(code), code]);
      voices.sort(([a], [b]) => a.localeCompare(b, this.locale?.language ?? "en"));
      choices.replaceChildren(option("", this.t("Choose a voice")), ...voices.map(([name, code]) => option(code, name)));
      choices.value = "";
      const availability = !voices.length ? this.t("No additional voices are available for this robot.")
        : !report.can_install ? this.t("Voice installation requires control access to this robot.")
        : this.t(VOICE_DOWNLOAD_STATUS[report.status]);
      status.textContent = [feedback, availability].filter(Boolean).join(" ");
    } catch (error) {
      if (this.currentVoiceDownloads(context)) {
        status.textContent = [feedback, this.t(error?.message) || this.t("The voice catalog is unavailable.")].filter(Boolean).join(" ");
      }
    } finally {
      context.loading = false;
      if (this.currentVoiceDownloads(context)) this.updateVoiceDownloadControls(context);
    }
  }

  updateVoiceDownloadControls(context) {
    const { report, review, loading, pending } = context;
    const choice = this.$("voice-choice");
    const available = report?.can_install && report.status === "ready" && Boolean(report.reviewed_inventory);
    this.$("voice-chooser").hidden = !!review || !report?.downloadable.length;
    choice.disabled = loading || pending;
    const reviewButton = this.$("review-voice-download");
    reviewButton.hidden = !!review || !available || !report?.downloadable.length;
    reviewButton.disabled = !report?.downloadable.includes(choice.value);
    this.$("voice-download-review").hidden = !review;
    this.$("back-voice-download").hidden = !review || pending;
    this.$("confirm-voice-download").hidden = !review || pending;
    this.$("refresh-voice-downloads").disabled = loading || pending;
  }

  reviewVoiceDownload() {
    const context = this.voiceDownloads;
    if (!this.currentVoiceDownloads(context)) return;
    const { report } = context;
    const language = this.$("voice-choice").value;
    if (!report?.can_install || report.status !== "ready" || !report.reviewed_inventory ||
        !report.downloadable.includes(language)) return;
    const name = this.voiceName(language);
    context.review = { language, name, inventory: report.reviewed_inventory };
    const replacement = report.replaces ? " " + this.t("This replaces {0} in the download slot.", this.voiceName(report.replaces)) : "";
    this.$("voice-download-review").textContent = this.t("Install and select {0}?{1}", name, replacement);
    this.updateVoiceDownloadControls(context);
    this.$("back-voice-download").focus();
  }

  showVoiceDownloadProgress(context) {
    if (!this.currentVoiceDownloads(context)) return;
    const code = this._hass.states?.[context.report?.progress_entity]?.state;
    const status = this.$("voice-download-status");
    status.textContent = code === "3" ? this.t("Roomba reports downloading the voice…")
      : code === "4" ? this.t("Roomba reports installing the voice…")
      : this.t("Waiting for Roomba to confirm the voice installation…");
  }

  async confirmVoiceDownload() {
    const context = this.voiceDownloads;
    if (!context?.review || context.pending || !this.currentVoiceDownloads(context)) return;
    const { language, name, inventory } = context.review;
    context.pending = true;
    this.updateVoiceDownloadControls(context);
    this.showVoiceDownloadProgress(context);
    try {
      await this._hass.callService("roomba_home", "install_voice_language",
        { language, reviewed_inventory: inventory }, { entity_id: context.entity });
      context.feedback = this.t("{0} installed and selected.", name);
      const parent = this.deviceSettings;
      if (parent?.entity === context.entity && !parent.pending && this.currentDeviceSettings(parent)) {
        parent.drafts.delete("voice_language");
        await this.loadDeviceSettings(parent);
      }
    } catch (error) {
      context.feedback = this.t(error?.message) || this.t("Roomba did not confirm voice installation.");
    } finally {
      context.pending = false;
      context.review = null;
      if (this.currentVoiceDownloads(context)) {
        await this.loadVoiceDownloads(context, context.feedback);
        if (this.currentVoiceDownloads(context)) this.$("close-voice-downloads").focus();
      }
    }
  }

  async openMapBackups() {
    if (!this.config || !this._hass) return;
    const backup = this.backups = { entity: this.config.entity, busy: false, snapshots: [] };
    this.$("map-backups-dialog").showModal();
    this.$("map-backup-detail").hidden = true;
    this.$("map-backup-controls").hidden = true;
    this.$("map-backups-status").textContent = this.t("Loading local backups…");
    try {
      await this.refreshMapBackups(backup);
    } catch (error) {
      if (this.backupsOpen(backup)) this.$("map-backups-status").textContent = this.t(error.message);
    }
  }

  backupsOpen(backup) {
    return this.backups === backup && this.config.entity === backup.entity && this.$("map-backups-dialog").open;
  }

  mapBackupRequest(backup, type, payload = {}) {
    return this._hass.callWS({ type: `roomba_home/${type}`, entity_id: backup.entity, ...payload });
  }

  async refreshMapBackups(backup, selected) {
    const result = await this.mapBackupRequest(backup, "map_backups");
    if (!this.backupsOpen(backup)) return;
    Object.assign(backup, result);
    this.$("automatic-map-backups").checked = backup.automatic;
    this.$("map-backup-retention").value = backup.retention;
    this.$("map-backup-controls").hidden = !backup.can_manage;
    this.$("map-backup-detail").hidden = !backup.snapshots.length;
    const choices = this.$("map-backup-choice");
    choices.replaceChildren(...backup.snapshots.map((item) => option(item.id,
      [item.name ?? this.t("Saved floor"), this.historyTime(item.captured_at), item.pinned ? this.t("Pinned") : ""]
        .filter(Boolean).join(" · "))));
    backup.selected = backup.snapshots.find(({ id }) => id === selected)?.id ?? backup.snapshots[0]?.id;
    backup.preview = false;
    this.updateMapBackupControls(backup);
    if (backup.selected) await this.showMapBackup(backup.selected);
    else this.$("map-backups-status").textContent = this.t("No local map backups yet.");
  }

  updateMapBackupControls(backup) {
    const saved = backup.snapshots.find(({ id }) => id === backup.selected);
    const scope = this.mapBackupFloor();
    const canRestore = Boolean(backup.can_manage && saved && scope?.map_id === saved.map_id);
    if (backup.restore && JSON.stringify(backup.restore.floor) !== JSON.stringify(scope)) {
      backup.restore = null;
      this.$("map-backups-status").textContent = this.t("The current floor changed. Review the restore again.");
    }
    if (backup.copy && backup.copy.scope !== this.floorShortcutScope()) {
      backup.copy = null;
      this.$("map-backups-status").textContent = this.t("The current floor changed. Choose destinations again.");
    }
    const pin = this.$("pin-map-backup");
    const remove = this.$("delete-map-backup");
    pin.hidden = remove.hidden = !backup.can_manage;
    pin.disabled = backup.busy || !backup.preview;
    remove.disabled = backup.busy || !backup.selected;
    pin.textContent = saved?.pinned ? this.t("Unpin backup") : this.t("Pin backup");
    remove.textContent = backup.deletePending === backup.selected && backup.selected
      ? this.t("Confirm delete") : this.t("Delete backup");
    this.$("capture-map-backup").disabled = backup.busy || !scope;
    this.$("export-map-backup").disabled = backup.busy || !backup.preview;
    this.$("map-backup-choice").disabled = backup.busy;
    this.$("save-map-backup-settings").disabled = backup.busy;
    const restore = this.$("review-map-backup-restore");
    restore.hidden = !canRestore || Boolean(backup.restore || backup.copy);
    restore.disabled = backup.busy || !backup.preview;
    const rooms = this.$("review-map-backup-room-details");
    rooms.hidden = restore.hidden || !backup.savedRooms;
    rooms.disabled = restore.disabled;
    const zones = this.$("review-map-backup-zones");
    zones.hidden = restore.hidden || !backup.savedZones;
    zones.disabled = restore.disabled;
    const restrictions = this.$("review-map-backup-restrictions");
    restrictions.hidden = restore.hidden || !backup.savedRestrictions;
    restrictions.disabled = restore.disabled;
    const furniture = this.$("review-map-backup-furniture");
    furniture.hidden = restore.hidden || !backup.savedFurniture;
    furniture.disabled = restore.disabled;
    const programs = this.$("review-map-backup-programs");
    programs.hidden = restore.hidden || !(saved?.program_count || saved?.programs_unchecked?.length);
    programs.disabled = restore.disabled;
    const copy = this.$("copy-map-backup-program");
    copy.hidden = !backup.can_manage || !this.floorShortcutScope() || Boolean(backup.restore || backup.copy) ||
      !backup.programDrafts?.some(({ kind }) => kind === "routine" || this.snapshot.can_manage_schedules);
    copy.disabled = backup.busy || !backup.preview;
    this.$("map-backup-copy").hidden = !backup.copy;
    this.$("map-backup-restore").hidden = !backup.restore;
    const selectedReview = ["programs", "room_details"].includes(backup.restore?.kind);
    this.$("confirm-map-backup-restore").disabled = backup.busy ||
      (selectedReview && !backup.restore.review_id);
  }

  openMapBackupProgramCopy() {
    const backup = this.backups;
    const scope = this.floorShortcutScope();
    const button = this.$("copy-map-backup-program");
    if (!this.backupsOpen(backup) || !scope || button.hidden || button.disabled) return;
    const programs = backup.programDrafts.filter(({ kind }) => kind === "routine" || this.snapshot.can_manage_schedules);
    backup.copy = { scope, programs };
    const floorName = this.snapshot.floor_settings?.name || this.t("the displayed floor");
    this.$("map-backup-copy-floor").textContent = this.t("Choose destinations on {0} for the saved cleaning order.", floorName);
    const choices = this.$("map-backup-copy-choice");
    choices.replaceChildren(...programs.map(({ kind, name }, index) =>
      option(String(index), `${kind === "routine" ? this.t("Routine") : this.t("Schedule")} · ${name || this.t("Unnamed")}`)));
    choices.value = "0";
    this.chooseMapBackupProgram("0");
    this.updateMapBackupControls(backup);
    choices.focus();
  }

  chooseMapBackupProgram(index) {
    const { copy } = this.backups;
    const program = copy?.programs[index];
    if (!program || copy.scope !== this.floorShortcutScope()) return;
    copy.program = program;
    copy.destinations = new Array(program.region_settings.length).fill("");
    const roomsAndZones = this.geometry.regions.filter(({ id }) => id);
    const furniture = program.ordered ? this.furnitureDestinations : [];
    const areas = [...roomsAndZones, ...furniture];
    this.$("map-backup-copy-areas").replaceChildren(...program.draft.area_names.map((name, position) => {
      const row = document.createElement("li");
      const label = document.createElement("label");
      const select = document.createElement("select");
      label.textContent = `${name} `;
      select.setAttribute("aria-label", this.t("New destination for {0} ({1})", name, position + 1));
      select.replaceChildren(option("", this.t("Choose an area")), ...areas.map(({ id, name, kind }) =>
        option(id, `${name} · ${kind === "room" ? this.t("Room") : kind === "zone" ? this.t("Zone") : this.t("Furniture")}`)));
      select.onchange = () => {
        if (copy !== this.backups?.copy || copy.scope !== this.floorShortcutScope()) return;
        copy.destinations[position] = select.value;
        this.updateMapBackupProgramCopy(copy);
      };
      label.append(select);
      row.append(label);
      return row;
    }));
    this.updateMapBackupProgramCopy(copy);
  }

  updateMapBackupProgramCopy(copy) {
    const selected = copy.destinations.filter(Boolean);
    const duplicate = new Set(selected).size !== selected.length;
    this.$("continue-map-backup-copy").disabled = duplicate || selected.length !== copy.destinations.length;
    this.$("map-backup-copy-status").textContent = duplicate ? this.t("Choose a different destination for each saved area.")
      : copy.program.kind === "schedule" ? this.t("The new schedule starts disabled.") : "";
  }

  async openCopiedProgramEditor() {
    const backup = this.backups;
    const copy = backup.copy;
    if (!this.backupsOpen(backup) || !copy || copy.scope !== this.floorShortcutScope() ||
        this.$("continue-map-backup-copy").disabled || this.routineBusy || this.routineDialog.open) return;
    const { kind, name, ordered, draft, region_settings } = copy.program;
    const regions = region_settings.map((region, index) => ({ ...region, id: copy.destinations[index] }));
    this.$("map-backups-dialog").close();
    await this.openRoutines({ schedule: kind === "schedule", initialDraft: { ...draft, name, regions, ordered } });
    if (this.routineDialog.open && this.routineFloorIsCurrent()) this.$("routine-name").focus();
  }

  async showMapBackup(id) {
    const backup = this.backups;
    const request = backup.request = {};
    const status = this.$("map-backups-status");
    const canvas = this.$("map-backup-preview");
    const comparison = this.$("map-backup-comparison");
    backup.selected = id;
    backup.preview = false;
    backup.savedRooms = false;
    backup.savedZones = false;
    backup.savedRestrictions = false;
    backup.savedFurniture = false;
    backup.deletePending = null;
    backup.restore = null;
    backup.copy = null;
    backup.programDrafts = [];
    this.$("map-backup-choice").value = id;
    this.updateMapBackupControls(backup);
    canvas.hidden = true;
    comparison.hidden = true;
    this.$("map-backup-legend").replaceChildren();
    status.textContent = this.t("Opening local map…");
    try {
      const { backup: saved, geometry, program_drafts = [] } = await this.mapBackupRequest(backup, "read_map_backup", { backup_id: id });
      if (!this.backupsOpen(backup) || backup.request !== request) return;
      this.drawMapBackup(canvas, saved, geometry);
      backup.savedRooms = Boolean(geometry.editable_rooms?.length);
      backup.roomTypes = geometry.room_naming?.types ?? {};
      backup.savedZones = geometry.regions.some(({ kind }) => kind === "zone");
      backup.savedRestrictions = Boolean(geometry.keep_out?.length || geometry.no_mop?.length || geometry.virtual_walls?.length);
      backup.savedFurniture = Boolean(geometry.furniture?.items?.length);
      backup.programDrafts = program_drafts;
      const current = this.snapshot;
      if (current?.map && current.map.id === saved.map_id) {
        const angle = current.floor_settings?.orientation;
        const delta = typeof angle === "number" && typeof saved.orientation === "number"
          ? angle - saved.orientation : Infinity;
        const rotationChanged = angle !== saved.orientation &&
          (!Number.isFinite(delta) || Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) > 1e-6);
        const changes = [
          current.map.version !== saved.version ? this.t("Map revision") : "",
          current.floor_settings?.name !== saved.name ? this.t("Floor name") : "",
          rotationChanged ? this.t("Rotation") : "",
        ].filter(Boolean);
        comparison.hidden = false;
        comparison.textContent = changes.length ? this.t("Changed since backup · {0}", changes.join(" · "))
          : this.t("Matches the current floor revision, name and rotation.");
      }
      canvas.hidden = false;
      backup.preview = true;
      this.updateMapBackupControls(backup);
      status.textContent = "";
    } catch (error) {
      if (this.backupsOpen(backup) && backup.request === request) status.textContent = this.t(error.message);
    }
  }

  drawMapBackup(canvas, saved, geometry) {
    const layers = geometry.presentation ?? {};
    const rooms = geometry.regions.filter(({ kind }) => kind === "room");
    const ctx = canvas.getContext("2d");
    const savedZones = geometry.regions.filter(({ kind }) => kind === "zone").flatMap(({ polygons }) => polygons);
    const furniture = geometry.furniture?.items ?? [];
    const docks = layers.docks ?? [];
    drawMissionMap(canvas, {
      rooms, borders: [], walls: layers.walls ?? [], carpets: layers.carpets ?? [], docks,
      furniture, coverage: [], trajectories: [], temporary_zones: [], hazards: [], saved_zones: savedZones,
      keep_out: geometry.keep_out, no_mop: geometry.no_mop, virtual_walls: geometry.virtual_walls,
    }, { angle: saved.orientation ?? 0, zoom: 1, pan: [0, 0], elevated: false,
      label: (...args) => this.drawLabel.call({ ctx }, ...args),
    });
    renderMapLegend(this.$("map-backup-legend"), [
      [savedZones.length, this.t("Cleaning zone"), "#5bd4b0"],
      [geometry.keep_out.length || geometry.virtual_walls.length, this.t("Keep-out area or wall"), "#ff7893"],
      [geometry.no_mop.length, this.t("No-mop area"), "#e8ab6a"],
      [furniture.length, this.t("Furniture"), "#8aa1aa"], [docks.length, this.t("Dock"), "#f0c674"],
    ].filter(([count]) => count > 0).map(([, label, color]) => [label, color]));
  }

  async changeMapBackups(type, data, success, refreshFloor = false) {
    const backup = this.backups;
    if (!backup.can_manage || backup.busy) return;
    backup.busy = true;
    this.updateMapBackupControls(backup);
    const status = this.$("map-backups-status");
    try {
      const record = await this.mapBackupRequest(backup, type, data);
      if (!this.backupsOpen(backup)) return;
      if (refreshFloor) await this.refresh(true);
      await this.refreshMapBackups(backup, record?.id ?? backup.selected);
      if (this.backupsOpen(backup) && (!backup.selected || backup.preview)) status.textContent = success;
    } catch (error) {
      if (this.backupsOpen(backup)) status.textContent = this.t(error.message);
    } finally {
      backup.busy = false;
      if (this.backupsOpen(backup)) this.updateMapBackupControls(backup);
    }
  }

  async captureMapBackup() {
    const floor = this.mapBackupFloor();
    if (!floor) return;
    await this.changeMapBackups("capture_map_backup", floor, this.t("Floor backup saved locally."));
  }

  mapBackupFloor() {
    const floor = this.snapshot;
    if (!floor?.map || !floor.floor_settings) return null;
    return {
      map_id: floor.map.id, version: floor.map.version, inventory_id: floor.inventory_id,
      settings_id: floor.floor_settings.id,
    };
  }

  async reviewMapBackupRestore(kind = "settings") {
    const backup = this.backups;
    const saved = backup.snapshots.find(({ id }) => id === backup.selected);
    const floor = this.mapBackupFloor();
    if (!backup.can_manage || backup.busy || !backup.preview || !floor || saved?.map_id !== floor.map_id) return;
    const status = this.$("map-backups-status");
    backup.busy = true;
    this.updateMapBackupControls(backup);
    status.textContent = this.t("Checking the current floor…");
    try {
      const review = await this.mapBackupRequest(backup, `restore_map_backup_${kind}`, {
        ...floor, backup_id: saved.id,
      });
      if (!this.backupsOpen(backup)) return;
      if (kind !== "programs" && !Object.keys(review.changes ?? review.rooms).length) {
        const unchanged = {
          zones: this.t("The recorded zones already match."), settings: this.t("The recorded floor settings already match."),
          restrictions: this.t("The recorded restrictions already match."), furniture: this.t("The recorded furniture already matches."),
          room_details: this.t("The recorded room names and types already match."),
        };
        status.textContent = unchanged[kind];
        return;
      }
      backup.restore = { floor, backup_id: saved.id, kind, review_id: review.review_id };
      this.renderMapBackupRestore(kind, review);
      status.textContent = "";
    } catch (error) {
      if (this.backupsOpen(backup)) status.textContent = this.t(error.message);
    } finally {
      backup.busy = false;
      if (this.backupsOpen(backup)) this.updateMapBackupControls(backup);
    }
  }

  renderMapBackupRestore(kind, { changes, dependencies, unchecked, programs, rooms }) {
    const zones = kind === "zones";
    const labels = {
      zones: [this.t("Restore cleaning zones?"), this.t("Restore zones")],
      restrictions: [this.t("Restore map restrictions?"), this.t("Restore restrictions")],
      furniture: [this.t("Restore saved furniture?"), this.t("Restore furniture")],
      settings: [this.t("Restore floor settings?"), this.t("Restore settings")],
      programs: [this.t("Recover program destinations"), this.t("Restore destinations")],
      room_details: [this.t("Restore room names and types?"), this.t("Restore room details")],
    };
    const [title, action] = labels[kind];
    this.$("map-backup-restore-title").textContent = title;
    this.$("confirm-map-backup-restore").textContent = action;
    this.$("map-backup-restore-zone-detail").hidden = !zones;
    const restrictions = this.$("map-backup-restore-restrictions");
    restrictions.hidden = kind !== "restrictions";
    this.$("map-backup-restore-furniture").hidden = kind !== "furniture";
    this.$("map-backup-restore-program-detail").hidden = kind !== "programs";
    this.$("map-backup-restore-room-details").hidden = kind !== "room_details";
    const settings = this.$("map-backup-restore-changes");
    settings.hidden = kind !== "settings";
    if (kind === "programs") {
      this.renderMapBackupPrograms(programs, unchecked);
      return;
    }
    if (kind === "room_details") {
      this.renderMapBackupRoomDetails(rooms);
      return;
    }
    if (kind === "restrictions") {
      restrictions.replaceChildren(...changes.map(({ id, kind, missing }) => {
        const item = document.createElement("li");
        const label = this.t(RESTRICTION_TYPES[kind]);
        item.textContent = `${missing ? this.t("Recreate") : this.t("Restore outline")} · ${label} · ${id}`;
        return item;
      }));
      return;
    }
    if (kind === "furniture") {
      this.renderMapBackupFurniture(changes, dependencies, unchecked);
      return;
    }
    if (!zones) {
      const rotation = (angle) => angle == null ? this.t("Default") : `${Math.round(angle * 1800 / Math.PI) / 10}°`;
      renderMeasurements(settings, [
        [this.t("Floor name"), changes.name && `${changes.name.from ?? this.t("Unnamed floor")} → ${changes.name.to}`],
        [this.t("Rotation"), changes.orientation && `${rotation(changes.orientation.from)} → ${rotation(changes.orientation.to)}`],
      ]);
      return;
    }
    this.$("map-backup-restore-zone-list").replaceChildren(...changes.map((zone) => {
      const item = document.createElement("li");
      const label = document.createElement("strong");
      label.textContent = zone.missing ? this.t("Recreate {0}", zone.name) : this.t("Restore {0}", zone.name);
      item.append(label);
      const details = [];
      if (!zone.missing && zone.current_name !== zone.name) details.push(this.t("Current name: {0}", zone.current_name ?? this.t("Unnamed")));
      if (!zone.missing && zone.outline_changed) details.push(this.t("Restore saved outline"));
      for (const entry of dependencies) {
        if (!entry.zones.includes(zone.id)) continue;
        details.push(`${entry.kind === "routine" ? this.t("Routine") : this.t("Schedule")} · ${entry.name ?? this.t("Unnamed")}`);
      }
      for (const detail of details) {
        const line = document.createElement("div");
        line.textContent = detail;
        item.append(line);
      }
      return item;
    }));
    const notes = [];
    if (changes.some(({ missing }) => missing)) {
      notes.push(this.t("Check routines and schedules that used recreated zones. Their destinations may need to be added again."));
    }
    if (unchecked.length) notes.push(this.t("Some {0} could not be checked.", unchecked.map((kind) => `${kind}s`).join(" " + this.t("and") + " ")));
    const status = this.$("map-backup-restore-dependency-status");
    status.textContent = notes.join(" ");
    status.hidden = !notes.length;
  }

  renderMapBackupRoomDetails(rooms) {
    const choice = this.$("map-backup-restore-room-choice");
    const ready = this.backups.restore.rooms = rooms.filter(({ status }) => status === "ready");
    choice.replaceChildren(...ready.map((room, index) => option(index, room.name.from ?? room.id)));
    choice.parentElement.hidden = !ready.length;
    const explanations = {
      missing_room: this.t("Room is missing from the active map"),
      changed_boundary: this.t("Room boundary has changed"),
      unsupported_details: this.t("Saved name or type is unavailable for recovery"),
    };
    this.$("map-backup-restore-room-status").replaceChildren(...rooms
      .filter(({ status }) => status !== "ready")
      .map((room) => {
        const item = document.createElement("li");
        item.textContent = `${room.name.to ?? room.id} · ${explanations[room.status]}`;
        return item;
      }));
    this.showMapBackupRoomDetails();
  }

  showMapBackupRoomDetails() {
    const backup = this.backups;
    const review = backup.restore;
    const room = review.rooms[this.$("map-backup-restore-room-choice").value];
    review.room = room;
    review.review_id = room?.review_id;
    const typeLabel = (type) => backup.roomTypes[type] ?? type ?? this.t("Default");
    renderMeasurements(this.$("map-backup-restore-room-values"), room ? [
      [this.t("Room name"), `${room.name.from ?? this.t("Unnamed room")} → ${room.name.to}`],
      [this.t("Room type"), `${typeLabel(room.room_type.from)} → ${typeLabel(room.room_type.to)}`],
    ] : []);
    this.updateMapBackupControls(backup);
  }

  renderMapBackupFurniture(changes, dependencies, unchecked) {
    this.$("map-backup-restore-furniture-list").replaceChildren(...changes.map((object) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `${object.missing ? this.t("Recreate") : this.t("Restore")} ${object.name} · ${object.id}`;
      item.append(title);
      const details = [object.source === "robot" ? this.t("Detected by Roomba") : this.t("Added by user")];
      for (const routine of dependencies) {
        if (routine.objects.includes(object.id)) details.push(this.t("Routine · {0}", routine.name ?? this.t("Unnamed")));
      }
      const line = document.createElement("div");
      line.textContent = details.join(" · ");
      item.append(line);
      return item;
    }));
    const status = this.$("map-backup-restore-furniture-status");
    status.textContent = unchecked.length ? this.t("Some routines could not be checked.") : "";
    status.hidden = !unchecked.length;
  }

  renderMapBackupPrograms(programs, unchecked) {
    const label = ({ name, kind }) => `${kind === "routine" ? this.t("Routine") : this.t("Schedule")} · ${name ?? this.t("Unnamed")}`;
    const ready = this.backups.restore.programs = programs.filter(({ status }) => status === "ready");
    const choice = this.$("map-backup-restore-program-choice");
    choice.replaceChildren(...ready.map((program, index) => option(index, label(program))));
    choice.parentElement.hidden = !ready.length;
    this.$("map-backup-restore-program-status").replaceChildren(...programs
      .filter(({ status }) => status !== "ready")
      .map((program) => {
        const item = document.createElement("li");
        item.textContent = `${label(program)} · ${this.t(PROGRAM_RECOVERY_STATUS[program.status])}`;
        return item;
      }));
    this.$("map-backup-restore-program-unchecked").textContent = unchecked.length
      ? this.t("Backup coverage is incomplete for {0}.", unchecked.map((kind) => `${kind}s`).join(" " + this.t("and") + " ")) : "";
    this.showMapBackupProgram();
  }

  showMapBackupProgram() {
    const backup = this.backups;
    const review = backup.restore;
    const program = review.programs[this.$("map-backup-restore-program-choice").value];
    review.review_id = program?.review_id;
    review.program = program;
    const order = this.$("map-backup-restore-program-order");
    order.textContent = program ? (program.ordered ? this.t("Listed order") : this.t("Automatic order")) : "";
    this.$("map-backup-restore-program-areas").replaceChildren(...(program?.destinations ?? []).map((area) => {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = `${area.name ?? area.id}${area.restore ? " " + this.t("· Restore") : ""}`;
      const details = document.createElement("div");
      const settings = Object.entries(SETTINGS)
        .filter(([key]) => area[key] != null)
        .map(([key, label]) => `${this.t(label)} ${typeof area[key] === "boolean" ? (area[key] ? this.t("on") : this.t("off")) : area[key]}`);
      details.textContent = [this.t(MODES[area.mode]), ...settings].join(" · ");
      item.append(title, details);
      return item;
    }));
    this.updateMapBackupControls(backup);
  }

  async confirmMapBackupRestore() {
    const backup = this.backups;
    const review = backup.restore;
    if (!review || backup.busy) return;
    this.updateMapBackupControls(backup);
    if (!backup.restore) return;
    backup.restore = null;
    const data = {
      ...review.floor, backup_id: review.backup_id, confirmed: true,
    };
    if (review.review_id) data.review_id = review.review_id;
    if (review.kind === "programs") {
      if (!review.program || !review.review_id) return;
      data.kind = review.program.kind;
      data.program_id = review.program.id;
    }
    if (review.kind === "room_details") {
      if (!review.room || !review.review_id) return;
      data.room_id = review.room.id;
    }
    const success = {
      programs: this.t("Cleaning destinations restored."), zones: this.t("Cleaning zones restored."),
      settings: this.t("Floor settings restored."), restrictions: this.t("Map restrictions restored."),
      furniture: this.t("Furniture restored."),
      room_details: this.t("Room details restored."),
    };
    await this.changeMapBackups(`restore_map_backup_${review.kind}`, data,
      success[review.kind], true);
  }

  async saveMapBackupSettings() {
    const input = this.$("map-backup-retention");
    if (!input.reportValidity()) return;
    await this.changeMapBackups("configure_map_backups", {
      retention: input.valueAsNumber, automatic: this.$("automatic-map-backups").checked,
    }, this.t("Backup settings saved."));
  }

  async modifyMapBackup(operation) {
    const backup = this.backups;
    if (!backup.selected || backup.busy) return;
    if (operation === "delete" && backup.deletePending !== backup.selected) {
      backup.deletePending = backup.selected;
      this.updateMapBackupControls(backup);
      return;
    }
    if (operation === "pin" && backup.snapshots.find(({ id }) => id === backup.selected)?.pinned) operation = "unpin";
    await this.changeMapBackups("modify_map_backup", { backup_id: backup.selected, operation },
      operation === "delete" ? this.t("Backup deleted.") : this.t("Backup updated."));
  }

  async exportMapBackup() {
    const backup = this.backups;
    if (!backup.preview || backup.busy) return;
    const selected = backup.selected;
    try {
      const record = await this.mapBackupRequest(backup, "read_map_backup", { backup_id: selected, download: true });
      if (!this.backupsOpen(backup) || backup.selected !== selected) return;
      const url = URL.createObjectURL(new Blob([JSON.stringify(record)], { type: "application/json" }));
      const download = document.createElement("a");
      download.href = url;
      download.download = `roomba-map-${selected.slice(0, 12)}.json`;
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      if (this.backupsOpen(backup)) this.$("map-backups-status").textContent = this.t(error.message);
    }
  }

  async openMissionHistory(preferredReport) {
    if (!this.config || !this._hass) return;
    if (!this.$("mission-history-dialog").open) {
      this.$("history-days").value = String(DEFAULT_HISTORY_DAYS);
      this.$("history-include-short-canceled").checked = false;
      this.$("history-route-settings").open = false;
    }
    const dialog = this.$("mission-history-dialog");
    dialog.open = true;
    return this.refreshMissionHistory(preferredReport, Boolean(preferredReport));
  }

  async readRouteSettings(options = {}) {
    const dialog = this.$("mission-history-dialog");
    if (!dialog.open || this.historyRouteRequest) return;
    const entity = this.config.entity;
    const request = {};
    this.historyRouteRequest = request;
    const status = this.$("history-route-status");
    const toggle = this.$("history-route-toggle");
    const clear = this.$("history-route-clear");
    const current = () => this.historyRouteRequest === request && dialog.open && entity === this.config.entity;
    toggle.hidden = clear.hidden = this.$("history-route-review").hidden = true;
    status.textContent = this.t("Reading local route settings…");
    try {
      const settings = await this._hass.callWS({ type: "roomba_home/mission_route_settings", entity_id: entity, ...options });
      if (!current()) return;
      this.historyRouteSettings = settings;
      status.textContent = this.t("Recording {0} · {1} saved {2}", settings.enabled ? "on" : "off", settings.count, settings.count === 1 ? "route" : "routes");
      toggle.textContent = settings.enabled ? this.t("Disable recording") : this.t("Enable recording");
      toggle.hidden = !settings.can_manage;
      clear.hidden = !settings.can_manage || !settings.count;
      if (options.clear && this.historyReport?.geometry_source === "local_capture") {
        void this.loadMissionReport(this.historyReport.mission.id, this.historyReport.map_index);
      }
    } catch (error) {
      if (current()) status.textContent = this.t(error?.message) || this.t("Local route settings are unavailable.");
    } finally {
      if (this.historyRouteRequest === request) this.historyRouteRequest = null;
    }
  }

  missionHistoryRequest(options = {}) {
    const days = Number(this.$("history-days").value || DEFAULT_HISTORY_DAYS);
    return this._hass.callWS({
      type: "roomba_home/mission_history",
      entity_id: this.config.entity,
      ...(this.$("history-include-short-canceled").checked ? { include_short_canceled: true } : {}),
      ...(days !== DEFAULT_HISTORY_DAYS ? { history_days: days } : {}),
      ...options,
    });
  }

  async refreshMissionHistory(preferredReport, requirePreferred = false, preferredMapIndex = 0) {
    const entity = this.config.entity;
    const dialog = this.$("mission-history-dialog");
    const status = this.$("history-status");
    const totals = this.$("history-totals");
    const sequence = ++this.historySequence;
    status.textContent = this.t("Loading cleaning history…");
    totals.hidden = true;
    this.$("history-selector").hidden = true;
    this.$("history-detail").hidden = true;
    try {
      const { missions } = await this.missionHistoryRequest();
      if (sequence !== this.historySequence || !dialog.open || entity !== this.config.entity) return;
      if (!missions.length) {
        status.textContent = this.t("Roomba returned no recent cleaning reports.");
        return;
      }
      const measurements = [
        ["duration_minutes", "min"], ["area_m2", "m²"],
      ].flatMap(([key, unit]) => {
        const measured = missions.map((mission) => mission[key]).filter(Number.isFinite);
        return measured.length ? [`${displayNumber(measured.reduce((sum, value) => sum + value, 0), this.locale?.language)} ${unit}`] : [];
      });
      totals.textContent = [missions.length === 1 ? this.t("1 report") : this.t("{0} reports", missions.length), ...measurements].join(" · ");
      totals.hidden = false;
      const selector = this.$("history-mission");
      selector.replaceChildren(...missions.map((mission) => option(mission.id, this.historySummary(mission))));
      this.$("history-selector").hidden = false;
      const matched = missions.some(({ id }) => id === preferredReport);
      if (requirePreferred && !matched) {
        selector.value = "";
        status.textContent = this.t("This floor's last cleaning report is no longer available.");
        return;
      }
      selector.value = matched ? preferredReport : missions[0].id;
      this.renderHistoryPicker(missions);
      await this.loadMissionReport(selector.value, matched ? preferredMapIndex : 0);
    } catch (error) {
      if (sequence === this.historySequence && dialog.open) status.textContent = this.t(error?.message) || this.t("Cleaning history is unavailable.");
    }
  }

  async loadMissionReport(reportId, mapIndex) {
    const entity = this.config.entity;
    const dialog = this.$("mission-history-dialog");
    const status = this.$("history-status");
    const sequence = ++this.historySequence;
    status.textContent = this.t("Loading cleaning report…");
    this.$("history-detail").hidden = true;
    try {
      const report = await this.missionHistoryRequest({ report_id: reportId, map_index: mapIndex });
      if (sequence !== this.historySequence || !dialog.open || entity !== this.config.entity) return;
      this.historyReport = report;
      this.historyView = { zoom: 1, pan: [0, 0], angle: 0, elevated: false };
      status.textContent = "";
      this.renderMissionReport(report);
    } catch (error) {
      if (sequence === this.historySequence && dialog.open) status.textContent = this.t(error?.message) || this.t("The cleaning report is unavailable.");
    }
  }

  renderMissionReport(report) {
    const mission = report.mission;
    this.$("history-selected-report").textContent = this.historySummary(mission);
    this.$("history-picker").open = false;
    const units = (value, unit) => value == null ? null : `${displayNumber(value, this.locale?.language)} ${unit}`;
    const values = [
      [this.t("Outcome"), this.historyLabel(mission.outcome)],
      [this.t("Started"), mission.started_at && this.historyTime(mission.started_at)],
      [this.t("Recorded"), this.historyTime(mission.finished_at)],
      [this.t("Duration"), units(mission.duration_minutes, "min")], [this.t("Cleaned"), units(mission.area_m2, "m²")],
      [this.t("Active"), units(report.active_minutes, "min")], [this.t("Paused"), units(report.pause_minutes, "min")],
      [this.t("Charging"), units(report.charge_minutes, "min")], [this.t("Recharges"), report.recharges],
      [this.t("Recorded bin emptyings"), report.evacuations], [this.t("Error code"), mission.error_code],
      [this.t("Started at dock"), report.started_at_dock == null ? null : (report.started_at_dock ? this.t("Yes") : this.t("No"))],
      [this.t("Initiated by"), report.initiator === "rmtApp" ? this.t("Remote app") : report.initiator],
      [this.t("Target"), mission.target && this.historyLabel(mission.target)],
      ...Object.entries(report.modes).map(([mode, result]) => [this.historyLabel(mode),
        [units(result.duration_minutes, "min"), units(result.area_m2, "m²")].filter(Boolean).join(" · ")]),
    ];
    renderMeasurements(this.$("history-key-measurements"), [values[0], values[3], values[4], values[1], values[2]]);
    renderMeasurements(this.$("history-measurements"), values.slice(5));
    const activity = [report.active_minutes, report.pause_minutes, report.charge_minutes];
    const partial = activity.some((value) => value != null) && activity.reduce((sum, value) => sum + (value ?? 0), 0) < mission.duration_minutes - 1;
    const note = this.$("history-timing-note");
    note.hidden = !partial;
    note.textContent = this.t("Activity timings cover the available recorded stages and may not add up to the full cleaning duration.");
    const floor = this.$("history-map-index");
    floor.replaceChildren(...Array.from({ length: mission.map_count }, (_, i) => option(i, this.t("Map {0}", i + 1))));
    floor.value = String(report.map_index);
    this.$("history-map-selector").hidden = mission.map_count < 2;
    this.renderMissionPlan(report.plan, "history-plan");
    this.renderAreaResults("history-area-results", [...report.rooms, ...report.zones], this.t("Unknown outcome"));
    this.$("history-timeline").replaceChildren(...report.timeline.map((event) => {
      const line = document.createElement("li");
      const duration = units(event.duration_seconds, "s");
      const label = event.error_code ? this.t("Error {0}", event.error_code) : this.t(HISTORY_EVENT_LABELS[event.type]);
      const dockState = event.dock?.state_code;
      const dockError = event.dock?.error_code;
      line.textContent = [this.historyTime(event.timestamp, true), label, duration,
        dockState == null ? null : this.t("Dock state {0}", dockState),
        dockError ? this.t("Dock error {0}", dockError) : null].filter(Boolean).join(" · ");
      return line;
    }));
    this.$("history-chronology").hidden = !report.timeline.length;
    this.$("history-detail").hidden = false;
    this.$("history-map-view").hidden = !report.geometry;
    this.$("history-no-map").hidden = Boolean(report.geometry);
    if (report.geometry) {
      const requested = report.geometry_source === "requested_floor";
      const captured = report.geometry_source === "local_capture";
      const backedUp = report.floor_source === "local_backup";
      const source = this.$("history-map-source");
      source.hidden = !requested && !captured && !backedUp;
      source.textContent = backedUp ? this.t("Saved floor · From a local map backup")
        : this.t("Requested floor · Saved revision from the cleaning order");
      let mapLabel = requested ? this.t("Requested floor plan") : this.t("Recorded floor, coverage and robot route");
      if (backedUp) mapLabel = this.t("Saved floor from a local map backup");
      if (captured) {
        const estimated = report.geometry.estimated_coverage;
        source.textContent = estimated ? this.t("Locally recorded route · Coverage is estimated from live positions")
          : this.t("Locally recorded route · Live positions saved by Home Assistant");
        if (backedUp) source.textContent += " " + this.t("· Floor from a local map backup");
        mapLabel = estimated ? this.t("Locally recorded route and estimated coverage") : this.t("Locally recorded route");
      }
      this.$("history-map").setAttribute("aria-label", this.t("{0}. Use arrow keys to pan.", mapLabel));
      this.drawHistoryMap();
    }
  }

  drawHistoryMap() {
    const geometry = this.historyReport?.geometry;
    if (!geometry) return;
    const view = this.historyView;
    this.$("history-map-view").dataset.gesturePan = String(view.elevated || view.zoom > 1);
    this.$("history-3d").hidden = !geometry.walls.length && !geometry.furniture.length;
    this.$("history-3d").setAttribute("aria-pressed", view.elevated);
    this.$("history-orbit").hidden = !view.elevated;
    const shown = (layer, available) => {
      const checkbox = this.$(`history-${layer}`);
      checkbox.parentElement.hidden = !available;
      return checkbox.checked;
    };
    const pathLayers = geometry.trajectories.map(({ modes }) => {
      const mode = historyMode(modes);
      return mode === "traveling" ? "travel" : mode ? "cleaning" : "unclassified";
    });
    const enabledPaths = HISTORY_PATH_LAYERS.filter((layer) => shown(layer, pathLayers.includes(layer)));
    const trajectories = geometry.trajectories.filter((_, index) => enabledPaths.includes(pathLayers[index]));
    const estimated = geometry.estimated_coverage;
    const showCoverage = shown("coverage", geometry.coverage.length || estimated?.rows.length);
    this.$("history-coverage-label").textContent = estimated ? this.t("Estimated coverage") : this.t("Coverage");
    const coverage = showCoverage ? geometry.coverage : [];
    const furniture = shown("furniture", geometry.furniture.length) ? geometry.furniture : [];
    const hazards = shown("obstacles", geometry.hazards.length) ? geometry.hazards : [];
    const modes = new Set([...coverage, ...trajectories].map((layer) => historyMode(layer.modes)).filter(Boolean));
    const travelPath = enabledPaths.includes("travel");
    const legend = [...modes].map((mode) => [
      mode === "traveling" && !travelPath ? this.t("Travel coverage") : this.t(ROUTE_LABELS[mode]), ROUTE_COLORS[mode],
    ]);
    if (trajectories.some(({ modes }) => !historyMode(modes))) legend.push([this.t("Unclassified path"), "#b7c3cd"]);
    if (geometry.saved_zones?.length) legend.push([this.t("Cleaning zone"), "#5bd4b0"]);
    if (geometry.keep_out?.length || geometry.virtual_walls?.length) legend.push([this.t("Keep-out area or wall"), "#ff7893"]);
    if (geometry.no_mop?.length) legend.push([this.t("No-mop area"), "#e8ab6a"]);
    if (geometry.requested_areas?.length) legend.push([this.t("Requested area"), "#f4bf7c"]);
    if (furniture.length) legend.push([this.t("Furniture"), view.elevated ? "#7d9aaf" : "#8aa1aa"]);
    if (geometry.docks.length) legend.push([this.t("Dock"), "#f0c674"]);
    if (hazards.length) legend.push([this.t("Obstacle"), "#ff8080"]);
    if (geometry.trajectories.length) legend.push([this.t("End of recorded path"), "#eaf3f9"]);
    renderMapLegend(this.$("history-map-legend"), legend);
    const canvas = this.$("history-map");
    const ctx = canvas.getContext("2d");
    drawMissionMap(canvas, geometry, { ...view, label: (...args) => this.drawLabel.call({ ctx }, ...args) },
      { coverage, trajectories, estimated: showCoverage ? estimated : null, furniture, hazards });
  }

  resetHistoryView() {
    const view = this.historyView;
    view.zoom = 1;
    view.pan = [0, 0];
    view.angle = view.elevated ? Math.PI / 4 : 0;
    this.drawHistoryMap();
  }

  changeHistoryView(factor) {
    this.historyView.zoom = Math.min(8, Math.max(1, this.historyView.zoom * factor));
    this.drawHistoryMap();
  }

  reviewMapping() {
    const button = this.$("review-mapping");
    if (!button.hidden && !button.disabled) this.$("mapping-dialog").showModal();
  }

  async startMapping() {
    const dialog = this.$("mapping-dialog");
    const mapping = this.snapshot?.mapping;
    if (!dialog.open || !mapping?.can_start || mapping.activity || this.mappingPending) return;
    const entity = this.config.entity;
    this.mappingPending = true;
    dialog.close();
    this.updateMappingControl(mapping);
    this.$("status").textContent = this.t("Waiting for Roomba to start mapping…");
    try {
      await this._hass.callService("roomba_home", "start_mapping", { confirmed: true }, { entity_id: entity });
      if (this.config.entity === entity) this.operationMessage = this.t("Roomba confirmed the mapping run.");
    } catch (error) {
      if (this.config.entity === entity) this.operationMessage = this.t(error?.message) || this.t("Roomba did not confirm mapping.");
    } finally {
      this.mappingPending = false;
      if (this.config.entity === entity) this.$("status").textContent = this.operationMessage;
      await this.refresh(true);
    }
  }

  floorRemovalReview() {
    const data = this.snapshot;
    if (!data?.can_edit_rooms || !data.map || data.mapping?.activity ||
        !data.inventory_id || !data.floor_settings?.id) return null;
    return {
      type: "roomba_home/remove_floor", entity_id: this.config.entity, map_id: data.map.id,
      version: data.map.version, inventory_id: data.inventory_id, settings_id: data.floor_settings.id,
    };
  }

  updateFloorRemoval() {
    const current = this.floorRemovalReview();
    const button = this.$("review-remove-floor");
    button.hidden = !current;
    button.disabled = Boolean(this.floorRemoving);
    const remap = this.$("remove-and-remap");
    const status = this.snapshot?.robot_status;
    remap.hidden = !current || this.snapshot?.mapping?.can_start !== true;
    remap.disabled = button.disabled || Boolean(this.mappingPending) ||
      status?.connected !== true || status.activity !== "docked";
    this.$("remove-and-remap-description").hidden = remap.hidden;
    if (this.removalDraft && JSON.stringify(this.removalDraft) !== JSON.stringify(current)) {
      this.removalDraft = null;
      this.$("remove-floor-dialog").close();
    }
  }

  reviewFloorRemoval() {
    const review = this.floorRemovalReview();
    if (!review || this.floorRemoving) return;
    this.removalDraft = review;
    const name = this.snapshot.floor_settings.name || this.t("this floor");
    this.$("remove-floor-description").textContent =
      this.t("Remove {0} from Roomba? Its saved rooms and zones will no longer be available to routines and schedules.", name);
    this.$("remove-floor-dialog").showModal();
    void this.loadFloorRemovalPrograms(review);
  }

  async loadFloorRemovalPrograms(review) {
    const list = this.$("remove-floor-programs");
    const status = this.$("remove-floor-program-status");
    const current = () => this.removalDraft === review && this.$("remove-floor-dialog").open &&
      this.config.entity === review.entity_id;
    list.hidden = true;
    list.replaceChildren();
    status.textContent = this.t("Checking linked routines and schedules…");
    try {
      const { programs, unchecked } = await this._hass.callWS({
        ...review, type: "roomba_home/review_floor_removal",
      });
      if (!current()) return;
      list.replaceChildren(...programs.map(({ kind, name, enabled }) => {
        const item = document.createElement("li");
        const label = kind === "schedule" ? this.t("Schedule") : this.t("Routine");
        const state = kind === "schedule" ? (enabled ? " " + this.t("· Enabled") : " " + this.t("· Disabled")) : "";
        item.textContent = `${label} · ${name || this.t("Unnamed")}${state}`;
        return item;
      }));
      list.hidden = !programs.length;
      status.textContent = unchecked.length
        ? this.t("Could not check linked {0}.", unchecked.map((kind) => `${kind}s`).join(" " + this.t("and") + " "))
        : programs.length ? "" : this.t("Roomba returned no linked routines or schedules for this floor.");
    } catch {
      if (current()) status.textContent = this.t("Could not check linked routines and schedules.");
    }
  }

  async removeFloor(remap = false) {
    const dialog = this.$("remove-floor-dialog");
    const review = this.removalDraft;
    if (!dialog.open || !review || this.floorRemoving ||
        JSON.stringify(review) !== JSON.stringify(this.floorRemovalReview())) return;
    const replacement = this.$("remove-and-remap");
    if (remap && (replacement.hidden || replacement.disabled)) return;
    this.floorRemoving = true;
    this.removalDraft = null;
    dialog.close();
    this.updateFloorRemoval();
    this.$("status").textContent = remap ? this.t("Waiting for Roomba to remove and remap the floor…")
      : this.t("Waiting for Roomba to remove the floor…");
    try {
      await this._hass.callWS({ ...review, confirmed: true, ...(remap ? { remap: true } : {}) });
      if (this.config.entity === review.entity_id) this.operationMessage = remap
        ? this.t("Roomba removed the floor and started mapping.") : this.t("Roomba removed the floor.");
    } catch (error) {
      if (this.config.entity === review.entity_id) this.operationMessage = this.t(error?.message) || this.t("Roomba did not confirm removal.");
    } finally {
      this.floorRemoving = false;
      if (this.config.entity === review.entity_id) this.$("status").textContent = this.operationMessage;
      await this.refresh(true);
    }
  }

  updateSkipControl(review) {
    const button = this.$("review-skip");
    button.hidden = !review;
    button.disabled = Boolean(this.skipPending);
    if (this.skipDraft && this.skipDraft !== review) {
      this.skipDraft = null;
      this.$("skip-dialog").close();
    }
  }

  reviewSkip() {
    const review = this.snapshot?.skip_review;
    if (!review || this.skipPending) return;
    this.skipDraft = review;
    this.$("skip-text").textContent = this.t("{0} will omit this area from the current mission.", this.snapshot.robot);
    this.$("skip-dialog").showModal();
  }

  async skipArea() {
    const review = this.skipDraft;
    if (!review || review !== this.snapshot?.skip_review || this.skipPending) return;
    const entity = this.config.entity;
    this.skipPending = true;
    this.$("skip-dialog").close();
    this.updateSkipControl(review);
    this.operationMessage = this.t("Waiting for Roomba to confirm the skip…");
    this.$("status").textContent = this.operationMessage;
    try {
      await this._hass.callService("roomba_home", "skip_current_area",
        { review_id: review }, { entity_id: entity });
      if (this.config.entity === entity) this.operationMessage = this.t("Roomba confirmed the area was skipped.");
    } catch (error) {
      if (this.config.entity === entity) this.operationMessage = this.t(error?.message) || this.t("Roomba did not confirm the skip.");
    } finally {
      this.skipPending = false;
      this.skipDraft = null;
      if (this.config.entity === entity) this.$("status").textContent = this.operationMessage;
      await this.refresh(true);
    }
  }

  renderActiveErrors(errors = []) {
    const view = this.$("active-errors");
    const values = errors.map(({ source, code, reason }) => [this.t(DEVICE_ERROR_LABELS[source]),
      [code, reason && !["unknown_code", "provider_code"].includes(reason) ? this.historyLabel(reason) : null]
        .filter((part) => part != null).join(" · "),
    ]);
    const signature = JSON.stringify(values);
    if (view.dataset.errors === signature) return;
    view.dataset.errors = signature;
    view.hidden = values.length === 0;
    renderMeasurements(view, values);
  }

  renderMaintenanceReminders(reminders = []) {
    const view = this.$("maintenance-reminders");
    const dismissed = this.dismissedMaintenance ??= new Set();
    for (const part of dismissed) {
      if (!reminders.some((reminder) => reminder.part === part)) dismissed.delete(part);
    }
    const shown = reminders.filter(({ part }) => !dismissed.has(part));
    const signature = JSON.stringify(shown);
    if (view.dataset.reminders === signature) return;
    view.dataset.reminders = signature;
    view.hidden = !shown.length;
    view.replaceChildren(...shown.map((reminder) => {
      const name = this.historyLabel(reminder.part);
      const remaining = maintenanceRemaining(reminder, this.t.bind(this));
      const detail = remaining ? this.t("{0} remaining", remaining)
        : reminder.category === "replacement" ? this.t("Replacement due") : this.t("Maintenance due");
      const open = document.createElement("button");
      open.textContent = `${name} · ${detail}`;
      open.onclick = () => this.openMaintenance(reminder.part);
      const dismiss = document.createElement("button");
      dismiss.textContent = this.t("Dismiss");
      dismiss.setAttribute("aria-label", this.t("Dismiss {0} reminder", name.toLowerCase()));
      dismiss.onclick = () => {
        dismissed.add(reminder.part);
        this.renderMaintenanceReminders(this.robotOverview?.maintenance_reminders);
        (view.querySelector("button") || this.$("open-maintenance")).focus();
      };
      const row = document.createElement("li");
      row.append(open, dismiss);
      return row;
    }));
  }

  updateRobotOverview(overview = null) {
    this.robotOverview = overview;
    this.$("title").textContent = overview?.robot || this.t("Roomba floor plan");
    const status = overview?.robot_status;
    const reported = [];
    if (status?.connected === true) {
      const mission = overview.current_mission;
      const emptyingDuringMission = mission?.phase === "evac";
      let activity = this.t(ROBOT_ACTIVITY[status.activity]) ?? this.t("Connected");
      if (overview.active_errors?.length) reported.push(this.t("Needs attention"));
      if (mission?.charging_at_dock === true) activity = this.t(CHARGING_DURING_MISSION);
      if (emptyingDuringMission) activity = this.t(EMPTYING_DURING_MISSION);
      reported.push(activity);
      for (const [action, label] of Object.entries(DOCK_ACTIVITY)) {
        if (emptyingDuringMission && action === "empty_bin") continue;
        if (overview.dock_controls?.[action]?.active === true) reported.push(this.t(label));
      }
      if (Number.isInteger(status.battery_pct)) reported.push(this.t("Battery {0}%", status.battery_pct));
    } else if (status) {
      reported.push(status.connected === false ? this.t("Offline") : this.t("Connectivity unknown"));
    }
    const view = this.$("robot-status");
    view.textContent = reported.join(" · ");
    view.hidden = !reported.length;
    this.$("workspace-control-reason").textContent = controlReason(overview, this.t.bind(this));
    this.$("workspace-control-reason").hidden = !this.$("workspace-control-reason").textContent;
    this.$("active-error-help").hidden = !overview?.active_errors?.length;
    this.renderActiveErrors(overview?.active_errors);
    this.renderMaintenanceReminders(overview?.maintenance_reminders);
    this.renderCurrentMission(overview?.current_mission);
    this.renderFloorActivity(overview?.floor_activity);
    this.updateMissionControls(overview?.mission_controls);
    this.updateDockControls();
    if (this.view === "routines") this.renderWorkspaceRoutines();
    const canStart = overview?.can_clean_everywhere === true;
    this.$("clean-everywhere").hidden = !canStart;
    if (!canStart && this.confirmation?.everywhere) {
      this.confirmation = null;
      if (this.dialog.open) this.dialog.close();
    }
  }

  renderMapActivity(data) {
    this.$("activity").textContent = data?.mapping?.activity
      ? (data.mapping.activity === "paused" ? this.t("Mapping paused") : this.t("Mapping in progress"))
      : [data?.current_room ? this.t("Current room · {0}", data.current_room) : null,
        data?.on_mapped_carpet === true ? this.t("On mapped carpet") : null].filter(Boolean).join(" · ");
  }

  renderFloorActivity(floor) {
    const report = floor?.last_cleaning;
    const button = this.$("open-floor-cleaning");
    button.hidden = !report;
    button.textContent = report ? this.t("Last recorded cleaning · {0}", this.historyTime(report.finished_at)) : "";
    const dates = [[this.t("Floor created"), floor?.created_at], [this.t("Map revision updated"), floor?.revision_updated_at]]
      .filter(([, timestamp]) => timestamp);
    this.$("floor-date-details").hidden = !dates.length;
    renderMeasurements(this.$("floor-dates"), dates.map(([label, timestamp]) => [label, this.historyTime(timestamp)]));
  }

  renderCurrentMission(mission) {
    const view = this.$("current-mission");
    const phaseLabels = { charge: this.t("At dock"), hmUsrDock: this.t("Returning to dock"), hmUsrChrg: this.t("Returning to dock"),
      hmPostMsn: this.t("Returning to dock"), hmMidMsn: this.t("Returning to dock"), padWash: this.t("Washing mop"), refill: this.t("Refilling tank"),
      evac: this.t(EMPTYING_DURING_MISSION), padDry: this.t("Drying mop"), mapupd: this.t("Updating map") };
    const activityLabels = { cleaning: this.t("Cleaning"), returning: this.t("Returning to dock"), docked: this.t("At dock"),
      paused: this.t("Paused"), error: this.t("Needs attention") };
    const phase = mission?.charging_at_dock === true
      ? this.t(CHARGING_DURING_MISSION) : (phaseLabels[mission?.phase] ?? activityLabels[mission?.activity]);
    const elapsed = mission?.elapsed_seconds;
    const area = mission?.cleaned_area_m2;
    const values = [
      [this.t("Phase"), phase],
      [this.t("Mode"), this.t(MODES[mission?.mode])],
      [this.t("Time since start"), elapsed == null ? null : durationClock(elapsed)],
      [this.t("Reported area"), area == null ? null : this.t("{0} m²", area)],
    ];
    const signature = JSON.stringify(values);
    if (view.dataset.mission === signature) return;
    view.dataset.mission = signature;
    view.hidden = values.every(([, value]) => value == null);
    renderMeasurements(view, values);
  }

  updateMissionControls(controls) {
    const commands = controls?.commands ?? [];
    for (const command of Object.keys(MISSION_CONTROLS)) {
      const button = this.$(`mission-${command}`);
      button.hidden = !commands.includes(command);
      button.disabled = Boolean(this.missionControlPending);
    }
    const draft = this.missionControlDraft;
    if (draft && (draft.review_id !== controls?.review_id || !commands.includes(draft.command))) {
      this.missionControlDraft = null;
      this.$("mission-control-dialog").close();
    }
    this.$("mission-controls").hidden = !commands.length;
    const status = this.$("mission-control-status");
    status.textContent = this.missionControlMessage ?? "";
    status.hidden = !status.textContent;
  }

  openDockControls() {
    if (this.$("open-dock-controls").hidden) return;
    this.dockDraft = null;
    if (!this.dockRequest) this.dockMessage = "";
    this.updateDockControls();
    this.$("dock-controls-title").textContent = this.t("{0} · {1}", this.robotOverview?.robot ?? this.t("Robot"), this.t("Dock controls"));
    this.$("dock-controls-dialog").showModal();
  }

  updateDockControls() {
    const controls = this.robotOverview?.dock_controls ?? {};
    const available = Boolean(Object.keys(controls).length);
    this.$("open-dock-controls").hidden = !available;
    this.$("no-dock-controls").hidden = available;
    this.$("no-dock-controls").textContent = controlReason(this.robotOverview, this.t.bind(this)) || this.t("Dock controls are unavailable.");
    this.$("dock-unavailable").hidden = available;
    const draft = this.dockDraft;
    if (draft && controls[draft.action]?.entity_id !== draft.entity) {
      this.dockDraft = null;
      this.dockMessage = this.t("This dock action is no longer available.");
    }
    for (const [action, label] of Object.entries(DOCK_CONTROLS)) {
      const control = controls[action];
      const button = this.$(`dock-${action}`);
      button.hidden = !control || (action === "stop_drying" && !control.entity_id);
      button.disabled = Boolean(!control?.entity_id || this.dockRequest || this.dockDraft);
      button.textContent = control?.active ? this.t("{0} · In progress", this.t(label)) : this.t(label);
    }
    this.$("dock-action-review").hidden = !this.dockDraft;
    this.$("dock-action-status").textContent = this.dockMessage ?? "";
  }

  reviewDockAction(action) {
    const entity = this.robotOverview?.dock_controls?.[action]?.entity_id;
    if (!Object.hasOwn(DOCK_CONTROLS, action) || !entity || this.dockRequest ||
        !this.$("dock-controls-dialog").open) return;
    this.dockDraft = { action, entity };
    this.dockMessage = "";
    this.$("dock-action-prompt").textContent = `${this.t(DOCK_CONTROLS[action])}?`;
    this.updateDockControls();
    this.$("back-dock-action").focus();
  }

  async confirmDockAction() {
    const draft = this.dockDraft;
    if (!this.$("dock-controls-dialog").open || !draft || this.dockRequest ||
        this.robotOverview?.dock_controls?.[draft.action]?.entity_id !== draft.entity) return;
    this.dockDraft = null;
    this.dockRequest = draft;
    this.dockMessage = this.t("Waiting for Roomba to confirm…");
    this.updateDockControls();
    try {
      await this._hass.callService("button", "press", {}, { entity_id: draft.entity });
      if (this.dockRequest === draft) this.dockMessage = this.t("Roomba confirmed the dock action.");
    } catch (error) {
      if (this.dockRequest === draft) {
        this.dockMessage = this.t(error?.message) || this.t("Roomba did not confirm the dock action.");
      }
    } finally {
      if (this.dockRequest === draft) {
        await this.refresh(true);
        if (this.dockRequest === draft) {
          this.dockRequest = null;
          this.updateDockControls();
        }
      }
    }
  }

  reviewMissionCommand(command) {
    const controls = this.robotOverview?.mission_controls;
    if (!controls?.commands.includes(command) || this.missionControlPending) return;
    const draft = { command, review_id: controls.review_id };
    if (command === "pause" || command === "resume") return this.sendMissionCommand(draft);
    this.missionControlDraft = draft;
    this.$("mission-control-title").textContent = `${this.t(MISSION_CONTROLS[command])}?`;
    this.$("mission-control-description").textContent = command === "stop"
      ? this.t("End the current mission for {0}?", this.robotOverview.robot)
      : this.t("Send {0} back to its dock?", this.robotOverview.robot);
    this.$("confirm-mission-control").textContent = this.t(MISSION_CONTROLS[command]);
    this.$("mission-control-dialog").showModal();
  }

  confirmMissionCommand() {
    const dialog = this.$("mission-control-dialog");
    const draft = this.missionControlDraft;
    if (!dialog.open || !draft) return;
    dialog.close();
    return this.sendMissionCommand(draft);
  }

  async sendMissionCommand(draft) {
    const controls = this.robotOverview?.mission_controls;
    if (this.missionControlPending || !controls?.commands.includes(draft.command) ||
        draft.review_id !== controls.review_id) return;
    const entity = this.config.entity;
    this.missionControlPending = true;
    this.missionControlMessage = this.t("Waiting for Roomba to confirm…");
    this.updateMissionControls(controls);
    try {
      await this._hass.callService("roomba_home", "control_current_mission", draft, { entity_id: entity });
      if (this.config.entity === entity) this.missionControlMessage = "";
    } catch (error) {
      if (this.config.entity === entity) {
        this.missionControlMessage = this.t(error?.message) || this.t("Roomba did not confirm the command.");
      }
    } finally {
      await this.refresh(true);
      this.missionControlPending = false;
      this.updateMissionControls(this.robotOverview?.mission_controls);
    }
  }

  renderMissionPlan(plan, id = "mission-plan") {
    const view = this.$(id);
    const signature = JSON.stringify(plan ?? null);
    if (signature === view.dataset.plan) return;
    view.dataset.plan = signature;
    view.hidden = !plan;
    const summary = view.querySelector("summary");
    const rows = view.querySelector("div");
    rows.replaceChildren();
    summary.textContent = "";
    if (!plan) return;
    const historical = id === "history-plan";
    const heading = plan.ordered ? (historical ? this.t("Requested order") : this.t("Planned order"))
      : (historical ? this.t("Requested destinations") : this.t("Selected destinations"));
    const remaining = plan.estimated_remaining_seconds;
    const estimate = remaining != null ? " " + this.t("· About {0} min left", Math.ceil(remaining / 60)) : "";
    summary.textContent = this.t("{0} · {1} of {2} completed{3}", heading, plan.completed, plan.total, estimate);
    const list = document.createElement(plan.ordered ? "ol" : "ul");
    const labels = {
      room: this.t("Room"), furniture: this.t("Furniture target"), saved_zone: this.t("Saved zone"), temporary_zone: this.t("Temporary zone"),
    };
    const statuses = {
      pending: this.t("Pending"), traveling: this.t("On the way"), in_progress: this.t("In progress"), finished: this.t("Completed"),
      paused: this.t("Paused"), awaiting_update: this.t("Waiting for Roomba update"),
      finished_with_more_passes: this.t("More passes expected"), partial_incomplete: this.t("Partially cleaned"),
      partial_skipped: this.t("Partially skipped"), kidnapped: this.t("Robot moved"), user_ended: this.t("Ended by user"),
      robot_aborted: this.t("Ended by robot"), skipped: this.t("Skipped"), skipped_will_return: this.t("Skipped, will return"),
      unknown: this.t("Unknown outcome"), unreported: this.t("No final result"),
    };
    for (const destination of plan.destinations) {
      const item = document.createElement("li");
      const row = document.createElement("div");
      row.className = "result";
      const name = document.createElement("strong");
      name.textContent = destination.name || labels[destination.kind];
      const status = document.createElement("span");
      status.className = "muted";
      const duration = destination.estimated_duration_seconds;
      const planned = duration != null ? this.t("{0} min planned", Math.ceil(duration / 60)) : null;
      const cleaning = destination.cleaning_elapsed_seconds;
      const elapsed = cleaning ?? destination.stage_elapsed_seconds;
      const stageTime = elapsed != null
        ? `${durationClock(elapsed)} ${cleaning != null ? this.t("cleaning") : this.t("in current stage")}`
        : null;
      const passes = passSummary(
        destination.confirmed_completed_passes, destination.reported_pass_count, destination.current_pass_number,
        this.t.bind(this),
      );
      status.textContent = [this.t(MODES[destination.mode]), statuses[destination.status], stageTime, passes, planned]
        .filter(Boolean).join(" · ");
      row.append(name, status);
      if (destination.requested_settings) {
        const preferences = document.createElement("div");
        preferences.className = "muted";
        const settings = destination.requested_settings;
        const terms = Object.entries(SETTINGS).flatMap(([key, label]) => {
          const value = settings[key];
          return value == null ? [] : [`${this.t(label)} ${typeof value === "boolean" ? (value ? this.t("on") : this.t("off")) : value}`];
        });
        preferences.textContent = [this.t("Requested"), ...terms].join(" · ");
        row.append(preferences);
      }
      item.append(row);
      list.append(item);
    }
    rows.append(list);
  }

  renderAreaResults(id, areas, defaultStatus) {
    const view = this.$(id);
    const rows = view.querySelector("div");
    const signature = JSON.stringify(areas);
    if (signature === view.dataset.results) return;
    view.dataset.results = signature;
    view.hidden = !areas.length;
    rows.replaceChildren();
    const labels = {
      furniture: this.t("Furniture target"), saved_zone: this.t("Saved zone"), temporary_zone: this.t("Temporary zone"), zone: this.t("Zone"),
    };
    for (const [index, area] of areas.entries()) {
      const row = document.createElement("div");
      row.className = "result";
      const name = document.createElement("strong");
      name.textContent = area.name || area.room || `${labels[area.kind] ?? this.t("Room")} ${index + 1}`;
      const status = document.createElement("span");
      status.className = "muted";
      status.textContent = area.status?.replaceAll("_", " ") ?? defaultStatus;
      const metrics = document.createElement("div");
      const values = [];
      const passes = passSummary(area.confirmed_completed_passes, area.pass_count, area.current_pass_number, this.t.bind(this));
      if (passes !== null) values.push(passes);
      if (area.target_area_m2 != null) values.push(this.t("Target {0} m²", area.target_area_m2));
      else if (area.area != null) values.push(this.t("Reported area {0}{1}", area.area, area.total_area != null ? ` / ${area.total_area}` : ""));
      if (area.completed_passes_area_m2 != null) values.push(this.t("{0} m² in completed passes", area.completed_passes_area_m2));
      else if (area.target_area_m2 != null && area.total_area != null) values.push(this.t("Provider total area {0}", area.total_area));
      metrics.className = "muted";
      metrics.textContent = values.join(" · ");
      row.append(name, status, metrics);
      rows.append(row);
    }
  }

  clearSelection(keepRoomDraft = false, { keepRobotReview = false } = {}) {
    this.selected.clear();
    this.point = null;
    if (!(keepRobotReview && this.confirmation?.everywhere)) {
      this.confirmation = null;
      if (this.dialog.open) this.dialog.close();
    }
    this.closeMapDrafts(keepRoomDraft);
    this.updateSelection();
  }

  closeMapDrafts(keepRoomDraft = false) {
    if (this.$("impact-dialog").open) this.$("impact-dialog").close();
    this.closeFloorEditor();
    if (!keepRoomDraft) this.closeRoomEditor();
    this.closeZoneEditor();
    this.closeRestrictionEditor();
    this.closeFurnitureEditor();
  }

  toggle(id) {
    if (this.pointMode || this.floorDraft || this.floorSaving || this.restrictionDraft || this.restrictionSaving ||
        this.furnitureDraft || this.furnitureSaving) return;
    this.operationMessage = null;
    if (this.selected.has(id)) this.selected.delete(id);
    else if (this.selected.size < MAX_CLEANING_AREAS) this.selected.add(id);
    this.updateSelection();
    this.draw();
  }

  get furnitureDestinations() { return this.geometry?.furniture?.destinations ?? []; }

  roomSelection(ids) {
    const chosen = new Set(ids);
    const rooms = this.geometry?.regions.filter(({ id, kind }) => id && kind === "room")
      .map(({ id }) => id) ?? [];
    const missing = rooms.filter((id) => !chosen.has(id));
    return { rooms, missing, overLimit: chosen.size + missing.length > MAX_CLEANING_AREAS };
  }

  renderRoomSelection(button, selection, disabled) {
    const { rooms, missing, overLimit } = selection;
    button.hidden = !rooms.length;
    button.disabled = disabled || overLimit;
    button.textContent = missing.length ? this.t("Select all rooms") : this.t("Deselect all rooms");
    button.title = overLimit ? this.t("A selection can contain up to {0} destinations.", MAX_CLEANING_AREAS) : "";
  }

  toggleMapRooms() {
    const control = this.$("map-room-selection");
    if (control.disabled || control.hidden) return;
    const { rooms, missing, overLimit } = this.roomSelection(this.selected);
    if (!rooms.length || overLimit) return;
    if (missing.length) missing.forEach((id) => this.selected.add(id));
    else rooms.forEach((id) => this.selected.delete(id));
    this.operationMessage = null;
    this.confirmation = null;
    if (this.dialog.open) this.dialog.close();
    this.updateSelection();
    this.draw();
  }

  toggleDraftRooms() {
    const control = this.$("draft-room-selection");
    if (control.disabled || control.hidden || !this.routineDialog.open ||
        !this.routineFloorIsCurrent()) return;
    const regions = this.routineDraft.regions;
    if (!regions) return;
    const { rooms, missing, overLimit } = this.roomSelection(regions.map(({ id }) => id));
    if (!rooms.length || overLimit) return;
    this.routineDraft.regions = missing.length ? [...regions, ...missing.map((id) => ({ id }))]
      : regions.filter(({ id }) => !rooms.includes(id));
    this.renderRoutine();
  }

  togglePointMode() {
    const control = this.$("point-mode");
    if (control.disabled || !this.pointAvailable) return;
    this.pointMode = !this.pointMode;
    this.operationMessage = null;
    this.selected.clear();
    this.point = null;
    this.confirmation = null;
    if (this.dialog.open) this.dialog.close();
    this.updateSelection();
    this.draw();
  }

  setPointCleaningMode(mode) {
    if (!this.pointMode || this.submitting || !this.pointModes.includes(mode)) return;
    this.pointCleaningMode = mode;
    this.confirmation = null;
    if (this.dialog.open) this.dialog.close();
    if (this.point && this.screenPoint) this.pickPoint(...this.screenPoint(this.point.native), this.point.id);
  }

  updateSelection() {
    for (const [id, button] of this.buttons ?? []) {
      button.setAttribute("aria-pressed", this.selected.has(id));
    }
    const editing = this.editingMap;
    const saving = this.floorSaving || this.roomSaving || this.zoneSaving ||
      this.restrictionSaving || this.furnitureSaving;
    const modes = this.pointModes;
    const modeOptions = [this.locale?.language, ...modes].join();
    const selector = this.$("point-cleaning-mode");
    if (this.renderedPointModes !== modeOptions) {
      this.renderedPointModes = modeOptions;
      selector.replaceChildren(...modes.map((mode) => option(mode, this.t(MODES[mode]))));
    }
    if (!modes.includes(this.pointCleaningMode)) {
      this.pointCleaningMode = modes[0];
      this.point = null;
      if (this.confirmation?.point) {
        this.confirmation = null;
        if (this.dialog.open) this.dialog.close();
      }
    }
    selector.value = this.pointCleaningMode ?? "";
    selector.disabled = this.submitting;
    const available = this.pointAvailable;
    if (this.pointMode && !available) {
      this.pointMode = false;
      this.point = null;
      this.confirmation = null;
      if (this.dialog.open) this.dialog.close();
    }
    const pointMode = Boolean(this.pointMode);
    const modeButton = this.$("point-mode");
    modeButton.hidden = !modes.length || !this.pointRooms.length;
    modeButton.disabled = !available || editing || saving || this.submitting;
    modeButton.title = this.geometry?.virtual_walls.length
      ? this.t("Point cleaning requires a map without virtual walls.") : "";
    modeButton.setAttribute("aria-pressed", pointMode);
    this.$("regions").hidden = pointMode;
    this.$("furniture-cleaning-targets").hidden = pointMode || !this.furnitureDestinations.length;
    const allRooms = this.$("map-room-selection");
    this.renderRoomSelection(allRooms, this.roomSelection(this.selected), editing || saving || this.submitting);
    if (pointMode) allRooms.hidden = true;
    this.$("point-cleaning-settings").hidden = !pointMode || modes.length < 2;
    this.$("point-picker").hidden = !pointMode;
    this.$("target-heading").textContent = pointMode ? this.t("Cleaning point") : this.t("Cleaning areas");
    this.$("target-heading").hidden = !this.geometry;
    this.$("review").hidden = !this.geometry;
    const hasSelection = pointMode ? this.point : this.selected.size;
    this.$("review").disabled = !hasSelection || this.submitting || editing || saving;
    this.$("clean-everywhere").disabled = this.submitting || editing || saving;
    this.$("map-impact").disabled = !this.selected.size || editing;
    const editDisabled = editing || saving || pointMode;
    this.$("edit-floor").disabled = editDisabled;
    this.$("edit-rooms").disabled = editDisabled;
    this.$("edit-zones").disabled = editDisabled;
    this.$("edit-restrictions").disabled = editDisabled || !this.geometry?.editable_restrictions;
    this.$("edit-furniture").disabled = editDisabled || !this.geometry?.furniture?.editable;
    if (this.snapshot && !this.operationMessage) {
      this.$("status").textContent = pointMode
        ? (this.point ? this.t("Point selected in {0}.", this.point.name) : this.t("Choose a point inside a room."))
        : (this.snapshot.map === null ? this.t("No saved floor plans yet.") :
          this.selected.size ? this.t("Selected: {0}", [...this.selected].map((id) => [...this.geometry.regions, ...this.furnitureDestinations].find((area) => area.id === id)?.name ?? this.t("Area")).join(", ")) : this.t("Select a cleaning destination."));
    }
  }

  openFloorEditor() {
    if (this.$("edit-floor").disabled || this.$("edit-floor").hidden) return;
    const settings = this.snapshot.floor_settings;
    this.floorDraft = {
      ...this.snapshot.map,
      inventoryId: this.snapshot.inventory_id,
      settingsId: settings.id,
      originalName: settings.name,
      quarterTurns: 0,
    };
    this.$("floor-editor").hidden = false;
    this.$("floor-operation").value = "rename";
    const name = this.$("edit-floor-name");
    name.value = settings.name ?? "";
    this.$("floor-edit-status").textContent = "";
    this.updateFloorEdit();
    this.updateSelection();
    this.$("floor-operation").focus();
  }

  closeFloorEditor() {
    this.floorDraft = null;
    this.$("floor-editor").hidden = true;
    const dialog = this.$("floor-edit-dialog");
    if (dialog.open) dialog.close();
  }

  rotateFloorDraft(turns) {
    this.floorDraft.quarterTurns = (this.floorDraft.quarterTurns + turns + 4) % 4;
    this.updateFloorEdit();
    this.resetView();
  }

  updateFloorEdit() {
    const draft = this.floorDraft;
    draft.operation = this.$("floor-operation").value;
    draft.name = this.$("edit-floor-name").value;
    const rename = draft.operation === "rename";
    const name = this.$("edit-floor-name");
    name.hidden = !rename;
    name.state = {
      label: this.t("Floor name"), maxLength: this.snapshot.floor_settings.name_max_length ?? 16,
    };
    this.$("floor-rotate-controls").hidden = rename;
    draft.rotationLabel = draft.quarterTurns === 3
      ? this.t("90° counterclockwise") : this.t("{0}° clockwise", draft.quarterTurns * 90);
    this.$("floor-rotation-preview").textContent = draft.quarterTurns
      ? this.t("Preview · {0}", draft.rotationLabel) : this.t("Showing saved orientation");
    const valid = rename ? draft.name.trim() && draft.name !== draft.originalName : draft.quarterTurns;
    this.$("review-floor-edit").disabled = this.floorSaving || !valid;
  }

  reviewFloorEdit() {
    const draft = this.floorDraft;
    if (!draft || this.$("review-floor-edit").disabled) return;
    const floor = draft.originalName || this.t("this floor");
    this.$("floor-edit-description").textContent = draft.operation === "rename"
      ? this.t("Rename {0} to {1}?", floor, draft.name) : this.t("Rotate {0} {1}?", floor, draft.rotationLabel);
    this.$("floor-edit-dialog").showModal();
  }

  async saveFloorSettings() {
    const draft = this.floorDraft;
    if (!draft || this.floorSaving) return;
    const entity = this.config.entity;
    this.floorSaving = true;
    this.$("floor-edit-dialog").close();
    this.$("review-floor-edit").disabled = true;
    this.$("floor-edit-status").textContent = this.t("Saving floor settings…");
    const rename = draft.operation === "rename";
    try {
      await this._hass.callWS({
        type: "roomba_home/edit_floor_settings",
        entity_id: entity,
        map_id: draft.id,
        version: draft.version,
        inventory_id: draft.inventoryId,
        settings_id: draft.settingsId,
        operation: draft.operation,
        ...(rename ? { name: draft.name } : { quarter_turns: draft.quarterTurns }),
      });
      if (this.floorDraft === draft) this.closeFloorEditor();
      if (this.config.entity !== entity || this.floor !== draft.id) return;
      this.operationMessage = rename ? this.t("Floor name saved.") : this.t("Floor orientation saved.");
      this.$("status").textContent = this.operationMessage;
    } catch (error) {
      if (this.floorDraft === draft) this.$("floor-edit-status").textContent = this.t(error.message);
    } finally {
      this.floorSaving = false;
      if (this.floorDraft === draft) this.updateFloorEdit();
      await this.refresh(true);
    }
  }

  openRoomEditor() {
    if (this.$("edit-rooms").disabled || this.$("edit-rooms").hidden) return;
    this.roomDraft = { ...this.snapshot.map };
    const naming = this.geometry.room_naming;
    this.$("rename-room-option").hidden = !naming;
    if (naming) {
      this.$("edit-room-name").maxLength = naming.max_length;
      this.$("edit-room-type").replaceChildren(
        ...Object.entries(naming.types).map(([id, name]) => option(id, this.t(name)))
      );
    } else if (this.$("room-operation").value === "rename") {
      this.$("room-operation").value = "split";
    }
    this.$("room-editor").hidden = false;
    this.$("edit-rooms").disabled = true;
    this.updateSelection();
    this.renderRoomEditor();
    this.$("room-operation").focus();
  }

  closeRoomEditor() {
    this.roomDraft = null;
    this.$("room-editor").hidden = true;
    this.$("edit-rooms").disabled = false;
    const dialog = this.$("room-edit-dialog");
    if (dialog.open) dialog.close();
  }

  renderRoomEditor(roomId) {
    const rooms = this.geometry.editable_rooms;
    const operation = this.$("room-operation").value;
    const split = operation === "split";
    const merge = operation === "merge";
    const rename = operation === "rename";
    const first = this.$("edit-room-first");
    const second = this.$("edit-room-second");
    const candidates = rooms.filter((room) => rename || (split ? room.can_split : room.adjacent.length));
    const choices = candidates.map((room) => option(room.id, room.name ?? this.t("Room")));
    if (merge) choices.unshift(option("", this.t("Select a room")));
    first.replaceChildren(...choices);
    if (candidates.some((room) => room.id === roomId)) first.value = roomId;
    const selected = candidates.find((room) => room.id === first.value);
    second.replaceChildren(option("", this.t("Select an adjacent room")), ...rooms.filter((room) =>
      selected?.adjacent.includes(room.id) && room.adjacent.includes(selected.id)
    ).map((room) => option(room.id, room.name ?? this.t("Room"))));
    this.$("edit-room-second-label").hidden = !merge;
    this.$("split-controls").hidden = !split;
    this.$("rename-room-controls").hidden = !rename;
    if (rename) {
      this.$("edit-room-name").value = selected?.name ?? "";
      const types = this.geometry.room_naming.types;
      this.$("edit-room-type").value =
        Object.hasOwn(types, selected?.room_type) ? selected.room_type : "other";
    }
    this.roomDraft.placing = null;
    const instructions = merge ? this.t("Select two adjacent rooms on the map or in the lists.") : "";
    this.$("room-edit-status").textContent =
      candidates.length ? instructions : this.t("No rooms support this operation.");
    const shape = this.geometry.regions.find((area) =>
      area.id === `${this.roomDraft.id}:rid:${first.value}`);
    if (split && shape?.polygons.length) {
      const [left, top, right, bottom] = mapBounds(shape.polygons.flat(2));
      const middle = (top + bottom) / 2;
      const margin = (right - left) * 0.02;
      this.setDivider([left - margin, middle, right + margin, middle]);
    } else {
      this.setDivider([]);
    }
  }

  setDivider(points) {
    this.dividerFields.forEach((input, index) => { input.value = points[index] ?? ""; });
    this.updateRoomEdit();
    this.draw();
  }

  updateRoomEdit() {
    const ids = [this.$("edit-room-first").value];
    const operation = this.$("room-operation").value;
    if (operation === "merge") ids.push(this.$("edit-room-second").value);
    const points = this.dividerFields.map((input) => input.valueAsNumber);
    this.roomDraft.operation = operation;
    this.roomDraft.roomIds = ids;
    this.roomDraft.points = operation === "split" ? points : null;
    this.roomDraft.name = operation === "rename" ? this.$("edit-room-name").value : null;
    this.roomDraft.roomType = operation === "rename" ? this.$("edit-room-type").value : null;
    const selected = this.geometry.editable_rooms.find((room) => room.id === ids[0]);
    this.$("review-room-edit").disabled = this.roomSaving || !ids.every(Boolean) ||
      (operation === "split" && !points.every(Number.isFinite)) ||
      (operation === "rename" && (!this.roomDraft.name.trim() || !this.roomDraft.roomType ||
        (this.roomDraft.name === selected?.name && this.roomDraft.roomType === selected.room_type)));
  }

  reviewRoomEdit() {
    if (!this.roomDraft || this.$("review-room-edit").disabled) return;
    const rooms = this.geometry.editable_rooms;
    const names = this.roomDraft.roomIds.map((id) => rooms.find((room) => room.id === id)?.name ?? this.t("Room"));
    const { operation, name, roomType } = this.roomDraft;
    const rename = operation === "rename";
    this.$("room-edit-title").textContent = rename ? this.t("Save room name?") : this.t("Save room boundaries?");
    this.$("room-boundary-notice").hidden = rename;
    const descriptions = {
      split: this.t("Divide {0} on {1}'s map?", names[0], this.snapshot.robot),
      merge: this.t("Merge {0} on {1}'s map?", names.join(" " + this.t("and") + " "), this.snapshot.robot),
      rename: this.t("Save {0} as the name for {1} on {2}'s map?", name, names[0], this.snapshot.robot),
    };
    this.$("room-edit-description").textContent = descriptions[operation];
    if (rename) {
      this.$("room-edit-description").append(
        " " + this.t("Room type: {0}.", this.t(this.geometry.room_naming.types[roomType]))
      );
    }
    this.$("room-edit-dialog").showModal();
  }

  async saveRoomEdit() {
    const draft = this.roomDraft;
    if (!draft || this.roomSaving) return;
    this.roomSaving = true;
    this.$("room-edit-dialog").close();
    this.$("review-room-edit").disabled = true;
    const rename = draft.operation === "rename";
    this.$("room-edit-status").textContent = rename ? this.t("Saving room name…") : this.t("Saving room boundaries…");
    try {
      await this._hass.callWS({
        type: "roomba_home/edit_rooms",
        entity_id: this.config.entity,
        map_id: draft.id,
        version: draft.version,
        inventory_id: this.snapshot.inventory_id,
        operation: draft.operation,
        room_ids: draft.roomIds,
        ...(draft.points ? { split_points: draft.points } : {}),
        ...(rename ? { name: draft.name, room_type: draft.roomType } : {}),
      });
      if (this.roomDraft === draft) this.closeRoomEditor();
      this.operationMessage = rename ? this.t("Room name saved.")
        : draft.operation === "split" ? this.t("Room divided.") : this.t("Rooms merged.");
      this.$("status").textContent = this.operationMessage;
    } catch (error) {
      if (this.roomDraft === draft) this.$("room-edit-status").textContent = this.t(error.message);
    } finally {
      this.roomSaving = false;
      if (this.roomDraft === draft) this.updateRoomEdit();
      await this.refresh(true);
    }
  }

  openZoneEditor() {
    if (this.$("edit-zones").disabled || this.$("edit-zones").hidden) return;
    this.zoneDraft = { ...this.snapshot.map, inventoryId: this.snapshot.inventory_id };
    this.$("zone-operation").value = "create";
    this.$("zone-editor").hidden = false;
    this.renderZoneEditor();
    this.updateSelection();
    this.$("zone-operation").focus();
  }

  closeZoneEditor() {
    this.zoneDraft = null;
    this.$("zone-editor").hidden = true;
    const dialog = this.$("zone-edit-dialog");
    if (dialog.open) dialog.close();
  }

  renderZoneEditor(zoneId) {
    const operation = this.$("zone-operation").value;
    const zones = this.geometry.editable_zones;
    const picker = this.$("edit-zone");
    picker.replaceChildren(...zones.map((zone) => option(zone.id, zone.name ?? this.t("Unnamed zone"))));
    if (zones.some((zone) => zone.id === zoneId)) picker.value = zoneId;
    const zone = operation === "create" ? null : zones.find((entry) => entry.id === picker.value);
    this.$("zone-select-label").hidden = operation === "create";
    this.$("zone-shape").hidden = operation === "delete" || (operation === "update" && !zone);
    this.$("zone-name").value = zone?.name ?? "";
    const availability = this.$("zone-availability");
    availability.hidden = !zone;
    availability.textContent = zone?.destination_available ? this.t("Available for cleaning.") :
      this.t("Saved on the map. Waiting for Roomba to publish the cleaning destination.");
    this.$("zone-edit-status").textContent = operation !== "create" && !zone ? this.t("No zones saved.") : "";
    this.zoneDraft.placing = null;
    const points = zone?.polygons.flat(2);
    const bounds = points?.length ? mapBounds(points) : [];
    this.setZoneBounds(bounds, false);
  }

  setZoneBounds(bounds, changed = true) {
    this.zoneDraft.changedBounds = changed;
    this.zoneFields.forEach((input, index) => { input.value = bounds[index] ?? ""; });
    this.updateZoneEdit();
    this.draw();
  }

  updateZoneEdit() {
    const draft = this.zoneDraft;
    const operation = this.$("zone-operation").value;
    draft.operation = operation;
    draft.zone = operation === "create" ? null :
      this.geometry.editable_zones.find((zone) => zone.id === this.$("edit-zone").value);
    draft.name = this.$("zone-name").value.trim();
    draft.bounds = draft.changedBounds ? this.zoneFields.map((input) => input.valueAsNumber) : null;
    const boundsValid = draft.bounds?.every(Number.isFinite) &&
      draft.bounds[0] !== draft.bounds[2] && draft.bounds[1] !== draft.bounds[3];
    const hasOutline = draft.changedBounds ? boundsValid : draft.zone?.can_rename;
    this.$("review-zone-edit").disabled = this.zoneSaving || (operation === "delete"
      ? !draft.zone : !draft.name || !hasOutline);
  }

  reviewZoneEdit() {
    const draft = this.zoneDraft;
    if (!draft || this.$("review-zone-edit").disabled) return;
    const remove = draft.operation === "delete";
    const name = remove ? draft.zone.name ?? this.t("Unnamed zone") : draft.name;
    const floor = this.snapshot.maps.find((map) => map.id === draft.id)?.name ?? this.t("this floor");
    this.$("zone-edit-title").textContent = remove ? this.t("Remove cleaning zone?") : this.t("Save cleaning zone?");
    this.$("zone-edit-description").textContent = this.t("{0} {1} on {2}?", remove ? this.t("Remove") : this.t("Save"), name, floor);
    this.$("zone-removal-notice").hidden = !remove;
    this.$("zone-edit-dialog").showModal();
  }

  async saveZoneEdit() {
    const draft = this.zoneDraft;
    if (!draft || this.zoneSaving) return;
    const entity = this.config.entity;
    this.zoneSaving = true;
    this.$("zone-edit-dialog").close();
    this.$("review-zone-edit").disabled = true;
    this.$("zone-edit-status").textContent = this.t("Saving cleaning zone…");
    const remove = draft.operation === "delete";
    try {
      const result = await this._hass.callWS({
        type: "roomba_home/edit_zones",
        entity_id: entity,
        map_id: draft.id,
        version: draft.version,
        inventory_id: draft.inventoryId,
        operation: draft.operation,
        ...(draft.zone ? { zone_id: draft.zone.id } : {}),
        ...(remove ? {} : { name: draft.name, ...(draft.bounds ? { bounds: draft.bounds } : {}) }),
      });
      if (this.zoneDraft === draft) this.closeZoneEditor();
      if (this.config.entity !== entity || this.floor !== draft.id) return;
      this.operationMessage = remove
        ? (result.destination_available ? this.t("Outline removed. Roomba still lists the destination.") : this.t("Cleaning zone removed."))
        : (result.destination_available ? this.t("Cleaning zone saved.") : this.t("Zone saved on the map. Waiting for Roomba to publish the destination."));
      this.$("status").textContent = this.operationMessage;
    } catch (error) {
      if (this.zoneDraft === draft) this.$("zone-edit-status").textContent = this.t(error.message);
    } finally {
      this.zoneSaving = false;
      if (this.zoneDraft === draft) this.updateZoneEdit();
      await this.refresh(true);
    }
  }

  openRestrictionEditor() {
    if (this.$("edit-restrictions").disabled || this.$("edit-restrictions").hidden) return;
    this.restrictionDraft = { ...this.snapshot.map, inventoryId: this.snapshot.inventory_id };
    this.$("restriction-editor").hidden = false;
    this.$("restriction-operation").value = "create";
    this.renderRestrictionEditor();
    this.updateSelection();
    this.$("restriction-operation").focus();
  }

  closeRestrictionEditor() {
    this.restrictionDraft = null;
    this.$("restriction-editor").hidden = true;
    const dialog = this.$("restriction-edit-dialog");
    if (dialog.open) dialog.close();
  }

  renderRestrictionEditor(identifier = this.$("restriction-target").value) {
    const operation = this.$("restriction-operation").value;
    const shapes = this.geometry.editable_restrictions;
    const picker = this.$("restriction-target");
    picker.replaceChildren(...shapes.map((shape, index) =>
      option(shape.id, `${this.t(RESTRICTION_TYPES[shape.kind])} ${index + 1}`)));
    if (shapes.some((shape) => shape.id === identifier)) picker.value = identifier;
    const create = operation === "create";
    const shape = create ? null : shapes.find((item) => item.id === picker.value);
    this.$("restriction-kind-label").hidden = !create;
    this.$("restriction-select-label").hidden = create;
    this.$("restriction-shape").hidden = operation === "delete" || (!create && !shape);
    this.$("restriction-edit-status").textContent = !create && !shape ? this.t("No restrictions saved.") : "";
    this.restrictionDraft.placing = null;
    const bounds = shape?.kind === "wall" ? shape.points.flat() : shape ? mapBounds(shape.points) : [];
    this.setRestrictionBounds(bounds, false);
  }

  setRestrictionBounds(bounds, changed = true) {
    this.restrictionDraft.changedBounds = changed;
    this.restrictionFields.forEach((input, index) => { input.value = bounds[index] ?? ""; });
    this.updateRestrictionEdit();
    this.draw();
  }

  updateRestrictionEdit() {
    const draft = this.restrictionDraft;
    draft.operation = this.$("restriction-operation").value;
    const create = draft.operation === "create";
    draft.shape = create ? null : this.geometry.editable_restrictions.find((shape) =>
      shape.id === this.$("restriction-target").value);
    draft.kind = create ? this.$("restriction-kind").value : draft.shape?.kind;
    const wall = draft.kind === "wall";
    this.$("place-restriction").textContent = wall ? this.t("Place wall on map") : this.t("Place rectangle on map");
    this.$("restriction-coordinate-title").textContent = wall ? this.t("Endpoint coordinates") : this.t("Rectangle coordinates");
    for (const axis of ["x", "y"]) {
      this.$(`restriction-${axis}1-label`).textContent = this.t("First {0} {1}", wall ? this.t("endpoint") : this.t("corner"), axis.toUpperCase());
      this.$(`restriction-${axis}2-label`).textContent = `${wall ? this.t("Second endpoint") : this.t("Opposite corner")} ${axis.toUpperCase()}`;
    }
    if (draft.placing != null) {
      const first = wall ? this.t("first endpoint") : this.t("first corner");
      const second = wall ? this.t("second endpoint") : this.t("opposite corner");
      this.$("restriction-edit-status").textContent = this.t("Select the {0} on the map.", draft.placing === 0 ? first : second);
    }
    draft.bounds = draft.changedBounds ? this.restrictionFields.map((input) => input.valueAsNumber) : null;
    const [x1, y1, x2, y2] = draft.bounds ?? [];
    const boundsValid = draft.bounds?.every(Number.isFinite) &&
      (wall ? x1 !== x2 || y1 !== y2 : x1 !== x2 && y1 !== y2);
    this.$("review-restriction-edit").disabled = this.restrictionSaving ||
      (!create && !draft.shape) || (draft.operation !== "delete" && !boundsValid);
  }

  reviewRestrictionEdit() {
    const draft = this.restrictionDraft;
    if (!draft || this.$("review-restriction-edit").disabled) return;
    const remove = draft.operation === "delete";
    const floor = this.snapshot.floor_settings?.name ?? this.t("this floor");
    const type = this.t(RESTRICTION_TYPES[draft.kind]).toLowerCase();
    this.$("restriction-edit-title").textContent = remove ? this.t("Remove restriction?") : this.t("Save restriction?");
    this.$("restriction-edit-description").textContent =
      this.t("{0} the {1} on {2}?", remove ? this.t("Remove") : this.t("Save"), type, floor);
    this.$("restriction-edit-dialog").showModal();
  }

  async saveRestrictionEdit() {
    const draft = this.restrictionDraft;
    if (!draft || this.restrictionSaving) return;
    const entity = this.config.entity;
    const remove = draft.operation === "delete";
    this.restrictionSaving = true;
    this.$("restriction-edit-dialog").close();
    this.$("review-restriction-edit").disabled = true;
    this.$("restriction-edit-status").textContent = this.t("Saving restriction…");
    try {
      await this._hass.callWS({
        type: "roomba_home/edit_restrictions",
        entity_id: entity,
        map_id: draft.id,
        version: draft.version,
        inventory_id: draft.inventoryId,
        operation: draft.operation,
        ...(draft.shape ? { zone_id: draft.shape.id } : { kind: draft.kind }),
        ...(remove ? {} : { bounds: draft.bounds }),
      });
      if (this.restrictionDraft === draft) this.closeRestrictionEditor();
      if (this.config.entity !== entity || this.floor !== draft.id) return;
      this.operationMessage = remove ? this.t("Restriction removed.") : this.t("Restriction saved.");
      this.$("status").textContent = this.operationMessage;
    } catch (error) {
      if (this.restrictionDraft === draft) this.$("restriction-edit-status").textContent = this.t(error.message);
    } finally {
      this.restrictionSaving = false;
      if (this.restrictionDraft === draft) this.updateRestrictionEdit();
      await this.refresh(true);
    }
  }

  openFurnitureEditor() {
    const button = this.$("edit-furniture");
    if (button.disabled || button.hidden) return;
    this.furnitureDraft = { ...this.snapshot.map, inventoryId: this.snapshot.inventory_id };
    this.$("furniture-kind").replaceChildren(...Object.entries(this.geometry.furniture.types)
      .map(([kind, label]) => option(kind, this.t(label))));
    this.$("furniture-editor").hidden = false;
    this.$("furniture-operation").value = "create";
    this.renderFurnitureEditor();
    this.updateSelection();
    this.$("furniture-operation").focus();
  }

  closeFurnitureEditor() {
    this.furnitureDraft = null;
    this.$("furniture-editor").hidden = true;
    const dialog = this.$("furniture-edit-dialog");
    if (dialog.open) dialog.close();
  }

  renderFurnitureEditor(identifier = this.$("furniture-target").value) {
    const { items, types } = this.geometry.furniture;
    const picker = this.$("furniture-target");
    picker.replaceChildren(...items.map(({ id, kind, source }, index) =>
      option(id, `${this.t(types[kind])} ${index + 1} · ${source === "robot" ? this.t("Detected") : this.t("Added")}`)));
    if (items.some((item) => item.id === identifier)) picker.value = identifier;
    const draft = this.furnitureDraft;
    draft.operation = this.$("furniture-operation").value;
    const create = draft.operation === "create";
    draft.item = create ? null : items.find(({ id }) => id === picker.value);
    draft.placing = false;
    this.$("furniture-kind-label").hidden = !create;
    this.$("furniture-target-label").hidden = create;
    this.$("furniture-placement").hidden = draft.operation === "delete" || (!create && !draft.item);
    this.$("furniture-status").textContent = !create && !draft.item ? this.t("No furniture on this floor.") : "";
    this.setFurnitureFields(draft.item?.pose ?? ["", "", 1, 1, 0]);
  }

  setFurnitureFields(values) {
    values.forEach((value, index) => { this.furnitureFields[index].value = value; });
    this.updateFurnitureDraft();
  }

  updateFurnitureDraft() {
    const draft = this.furnitureDraft;
    const create = draft.operation === "create";
    draft.kind = create ? this.$("furniture-kind").value : draft.item?.kind;
    const pose = this.furnitureFields.map((input) => input.valueAsNumber);
    draft.pose = pose.every(Number.isFinite) && pose[2] > 0 && pose[3] > 0 && Math.abs(pose[4]) <= 360
      ? pose : null;
    const changed = draft.pose?.some((value, index) => value !== draft.item?.pose[index]);
    this.$("review-furniture-edit").disabled = this.furnitureSaving || !draft.kind ||
      (!create && !draft.item) || (draft.operation !== "delete" && !changed);
    this.draw();
  }

  reviewFurnitureEdit() {
    const draft = this.furnitureDraft;
    if (!draft || this.$("review-furniture-edit").disabled) return;
    const remove = draft.operation === "delete";
    const name = this.t(this.geometry.furniture.types[draft.kind]);
    const floor = this.snapshot.floor_settings?.name?.trim() || this.t("this floor");
    this.$("furniture-edit-title").textContent = remove ? this.t("Remove furniture?") : this.t("Save furniture?");
    this.$("furniture-edit-description").textContent = this.t("{0} {1} on {2}?", remove ? this.t("Remove") : this.t("Save"), name, floor);
    this.$("furniture-edit-dialog").showModal();
  }

  async saveFurnitureEdit() {
    const draft = this.furnitureDraft;
    if (!draft || this.furnitureSaving) return;
    const entity = this.config.entity;
    const remove = draft.operation === "delete";
    this.furnitureSaving = true;
    this.$("furniture-edit-dialog").close();
    this.$("review-furniture-edit").disabled = true;
    this.$("furniture-status").textContent = this.t("Saving furniture…");
    try {
      await this._hass.callWS({
        type: "roomba_home/edit_furniture",
        entity_id: entity,
        map_id: draft.id,
        version: draft.version,
        inventory_id: draft.inventoryId,
        operation: draft.operation,
        ...(draft.item ? { object_id: draft.item.id } : { kind: draft.kind }),
        ...(remove ? {} : { pose: draft.pose }),
      });
      if (this.furnitureDraft === draft) this.closeFurnitureEditor();
      if (this.config.entity !== entity || this.floor !== draft.id) return;
      this.operationMessage = remove ? this.t("Furniture removed.") : this.t("Furniture saved.");
      this.$("status").textContent = this.operationMessage;
    } catch (error) {
      if (this.furnitureDraft === draft) this.$("furniture-status").textContent = this.t(error.message);
    } finally {
      this.furnitureSaving = false;
      if (this.furnitureDraft === draft) this.updateFurnitureDraft();
      await this.refresh(true);
    }
  }

  review() {
    const data = this.snapshot;
    const point = this.pointMode ? this.point : null;
    if (!data || !this.geometry || !(point || this.selected.size) || this.submitting) return;
    this.operationMessage = null;
    this.confirmation = {
      ...data.map,
      selectionId: this.geometry.selection_id ?? data.inventory_id,
      regions: [...this.selected],
      point,
      mode: point ? this.pointCleaningMode : null,
    };
    const areas = new Map([...this.geometry.regions, ...this.furnitureDestinations]
      .map(({ id, name }) => [id, name]));
    const names = this.confirmation.regions.map((id) => areas.get(id) || this.t("Area"));
    this.$("confirm-text").textContent = point
      ? this.t("{0} will clean around the marked point in {2}. Mode: {1}.", data.robot, this.t(MODES[this.pointCleaningMode]), point.name)
      : this.t("{0} will clean {1}.", data.robot, names.join(", "));
    this.$("customize-cleaning").hidden = Boolean(point || !data.cleaning);
    this.dialog.showModal();
  }

  cleaningReviewIsCurrent(choice) {
    const map = this.snapshot?.map;
    return Boolean(map && choice.id === map.id && choice.version === map.version &&
      choice.selectionId === (this.geometry?.selection_id ?? this.snapshot.inventory_id));
  }

  async customizeCleaning() {
    const choice = this.confirmation;
    if (!this.dialog.open || this.routineDialog.open || this.routineBusy || this.submitting ||
        !this.snapshot?.cleaning || !choice?.regions?.length || choice.point ||
        !this.cleaningReviewIsCurrent(choice)) return;
    this.confirmation = null;
    this.dialog.close();
    await this.openRoutines({
      selection: true, initialDraft: { regions: choice.regions.map((id) => ({ id })) },
    });
  }

  reviewCleanEverywhere() {
    if (!this.robotOverview?.can_clean_everywhere || this.submitting ||
        this.$("clean-everywhere").disabled || this.dialog.open) return;
    this.confirmation = { everywhere: true, entity: this.config.entity };
    this.$("confirm-text").textContent =
      this.t("{0} will clean every reachable area using its next-cleaning preferences.", this.robotOverview.robot);
    this.$("customize-cleaning").hidden = true;
    this.dialog.showModal();
  }

  async submit() {
    const choice = this.confirmation;
    if (!choice || this.submitting) return;
    if (choice.everywhere) {
      if (!this.dialog.open || !this.robotOverview?.can_clean_everywhere || choice.entity !== this.config.entity) return;
    } else if (!this.snapshot || (choice.point && (!this.pointAvailable || !this.pointModes.includes(choice.mode))) ||
        !this.cleaningReviewIsCurrent(choice)) return;
    this.submitting = true;
    this.confirmation = null;
    this.dialog.close();
    this.updateSelection();
    this.operationMessage = this.t("Sending cleaning request…");
    this.$("status").textContent = this.operationMessage;
    try {
      const review = { map_id: choice.id, version: choice.version };
      if (choice.selectionId) review.inventory_id = choice.selectionId;
      let service = "clean_map_selection";
      let selection = { ...review, regions: choice.regions };
      if (choice.everywhere) {
        service = "clean_everywhere";
        selection = { confirmed: true };
      } else if (choice.point) {
        service = "clean_point";
        selection = { region_id: choice.point.id, x: choice.point.x, y: choice.point.y, mode: choice.mode, review };
      } else if (this.furnitureDestinations.some(({ id }) => choice.regions.includes(id))) {
        service = "run_cleaning_draft";
        selection = { floor: review, regions: choice.regions.map((id) => ({ id })) };
      }
      await this._hass.callService("roomba_home", service, selection, { entity_id: this.config.entity });
      this.selected.clear();
      this.point = null;
      this.draw();
      this.operationMessage = this.t("Cleaning request sent. Check the robot state.");
    } catch (error) {
      this.operationMessage = this.t(error?.message) || this.t("The robot did not accept the request.");
    } finally {
      this.submitting = false;
      this.$("status").textContent = this.operationMessage;
      this.updateSelection();
    }
  }

  async callAction(service, data, entity) {
    const result = await this._hass.callWS({
      type: "call_service", domain: "roomba_home", service,
      service_data: data, target: { entity_id: entity }, return_response: true,
    });
    const response = result.response?.[entity];
    if (!response) throw new Error(this.t("Home Assistant did not return an action response."));
    return response;
  }

  async reviewMapImpact() {
    if (!this.geometry || !this.selected.size || this.impactLoading) return;
    const entity = this.config.entity;
    const chosen = new Set(this.selected);
    const areas = this.geometry.regions.filter(({ id }) => chosen.has(id));
    const list = this.$("impact-list");
    const status = this.$("impact-status");
    list.replaceChildren();
    this.$("impact-areas").textContent = areas.map(({ name }) => name).join(", ");
    status.textContent = this.t("Checking saved routines and weekly schedules…");
    status.hidden = false;
    this.impactLoading = true;
    this.$("impact-dialog").showModal();
    const sources = [["routines", this.t("Routine")], ["schedules", this.t("Weekly schedule")]];
    const results = await Promise.allSettled(sources.map(([source]) =>
      this.callAction(`list_cleaning_${source}`, {}, entity)));
    this.impactLoading = false;
    const messages = [];
    for (const [index, result] of results.entries()) {
      const [source, label] = sources[index];
      if (result.status === "rejected" || !Array.isArray(result.value[source])) {
        messages.push(this.t("Could not check {0}.", source));
        continue;
      }
      let unknown = 0;
      for (const row of result.value[source]) {
        if (row.regions?.some((id) => chosen.has(id))) {
          const item = document.createElement("li");
          item.textContent = `${label} · ${row.name ?? this.t("Unnamed")}`;
          list.append(item);
        } else if (!row.regions?.length || (source === "routines" && !row.region_settings)) {
          unknown++;
        }
      }
      if (unknown) messages.push(this.t("Some {0} have unverified destinations.", source));
    }
    if (!list.childElementCount && !messages.length) {
      messages.push(this.t("No matching routines or weekly schedules were returned."));
    }
    status.textContent = messages.join(" ");
    status.hidden = !messages.length;
  }

  async openRoutines({ schedule = false, selection = false, initialDraft, routineId } = {}) {
    if (!this.snapshot || !this.geometry || this.routineBusy ||
        this.routineDialog.open && !initialDraft) return;
    const entity = this.config.entity;
    this.routineMap = {
      ...this.snapshot.map,
      selectionId: this.geometry.selection_id ?? this.snapshot.inventory_id,
    };
    this.scheduleEditor = schedule;
    this.cleaningEditor = selection;
    const areas = [...this.geometry.regions, ...this.furnitureDestinations];
    this.routineAreas = new Map(areas.filter((area) => area.id)
      .map((area) => [area.id, area.name]));
    this.routines = [];
    this.quickRoutines = null;
    this.routineBusy = !selection;
    this.editRoutine("", initialDraft);
    if (!this.routineDialog.open) this.routineDialog.showModal();
    if (selection) return;
    const kind = schedule ? "schedules" : "routines";
    this.$("routine-status").textContent = this.t(schedule ? "Loading schedules…" : "Loading routines…");
    try {
      const result = await this.callAction(`list_cleaning_${kind}`, {}, entity);
      if (this.config.entity === entity) {
        this.routines = result[kind];
        if (routineId) this.editRoutine(routineId);
      }
      this.$("routine-status").textContent = "";
    } catch (error) {
      this.$("routine-status").textContent = this.t(error?.message) || this.t("Could not load {0}.", kind);
    } finally {
      this.routineBusy = false;
      this.renderRoutine();
      if (this.routineDialog.open) this.$("routine-name").focus();
    }
  }

  floorShortcutScope() {
    const { map, cleaning, inventory_id } = this.snapshot ?? {};
    if (!map || !cleaning || !this.geometry) return null;
    return JSON.stringify([this.config.entity, map.id, map.version, inventory_id, this.geometry.selection_id]);
  }

  invalidateFloorShortcuts() {
    this.floorShortcuts = null;
    this.$("floor-shortcuts").open = false;
    this.renderFloorShortcuts();
  }

  updateFloorShortcuts() {
    const scope = this.floorShortcutScope();
    this.$("floor-shortcuts").hidden = !scope;
    if (!scope || (this.floorShortcuts && this.floorShortcuts.scope !== scope)) this.invalidateFloorShortcuts();
  }

  async loadFloorShortcuts(refresh = false) {
    const scope = this.floorShortcutScope();
    if (!scope || !this.$("floor-shortcuts").open || this.floorShortcuts?.pending ||
        (!refresh && this.floorShortcuts?.scope === scope)) return;
    const { id, version } = this.snapshot.map;
    const reading = { scope, pending: true };
    this.floorShortcuts = reading;
    this.renderFloorShortcuts();
    try {
      const result = await this._hass.callWS({ type: "roomba_home/floor_routines", entity_id: this.config.entity,
        map_id: id, version, include_saved: true });
      if (result.map_id !== id || result.version !== version) throw Error(this.t("The floor changed. Refresh quick routines."));
      if (this.floorShortcuts !== reading || this.floorShortcutScope() !== scope) return;
      reading.readAt = Date.now();
      const areas = new Set([...this.geometry.regions, ...this.furnitureDestinations].map(({ id }) => id));
      reading.options = [...result.saved, ...result.routines].filter(({ choose_point, region_settings }) =>
        choose_point ? this.pointAvailable : region_settings?.length && region_settings.every(({ id }) => areas.has(id)));
    } catch (error) {
      reading.error = this.t(error?.message) || this.t("Roomba's routines are unavailable.");
    } finally {
      reading.pending = false;
      if (this.floorShortcuts === reading && this.floorShortcutScope() === scope) this.renderFloorShortcuts();
    }
  }

  renderFloorShortcuts() {
    const reading = this.floorShortcuts;
    const options = reading?.options ?? [];
    const status = this.$("floor-shortcut-status");
    status.textContent = reading?.pending ? this.t("Reading Roomba's routines…")
      : reading?.error ?? (reading && !options.length ? this.t("No quick routines are available for this floor.") : "");
    status.hidden = !status.textContent;
    this.$("refresh-floor-shortcuts").disabled = Boolean(reading?.pending);
    const list = this.$("floor-shortcut-list");
    list.hidden = !options.length;
    list.replaceChildren(...options.map((item) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      const minutes = item.estimate?.duration_minutes ?? (item.duration_seconds == null ? null : item.duration_seconds / 60);
      button.textContent = [[item.icon, item.name].filter(Boolean).join(" "),
        item.last_run ? this.historyTime(item.last_run) : null, minutes == null ? null : this.t("{0} min", Math.ceil(minutes))]
        .filter(Boolean).join(" · ");
      if (item.color) button.style.borderInlineStartColor = item.color;
      button.onclick = () => this.openFloorShortcut(item, reading);
      row.append(button);
      return row;
    }));
  }

  async openFloorShortcut(item, reading) {
    if (this.floorShortcuts !== reading || this.floorShortcutScope() !== reading.scope ||
        !this.$("floor-shortcuts").open || this.routineDialog.open || this.editingMap ||
        this.dialog.open || this.routineBusy || this.submitting || this.removalDraft) return;
    if (item.choose_point) {
      if (!this.pointAvailable) return;
      if (!this.pointMode) this.togglePointMode();
      this.$("point-mode").focus();
      return;
    }
    if (this.pointMode) this.togglePointMode();
    const regions = item.region_settings.map((area) => ({ ...area }));
    if (item.kind === "recommended") {
      this.recommendationsHidden = false;
      this.recommendedRooms = {
        targets: new Set(item.target_ids), refreshAfter: reading.readAt + RECOMMENDATION_REFRESH_MS,
      };
    }
    this.selected = new Set(regions.map(({ id }) => id));
    this.draw();
    this.updateSelection();
    await this.openRoutines({ selection: true, initialDraft: {
      name: item.name, regions, ordered: item.ordered !== false,
    } });
  }

  editRoutine(id, initialDraft) {
    const saved = this.routines.find((routine) => routine.id === id);
    const settings = saved?.region_settings;
    const canReplace = settings?.every(({ id }) => this.routineAreas.has(id));
    const selected = this.scheduleEditor ? [...this.selected].filter((id) => this.routineAreas.has(id)) : this.selected;
    this.routineDraft = {
      saved,
      name: saved?.name ?? initialDraft?.name ?? "",
      icon: (saved ?? initialDraft)?.icon,
      color: (saved ?? initialDraft)?.color,
      regions: saved ? (canReplace ? settings.map((region) => ({ ...region })) : null)
        : initialDraft?.regions ?? [...selected].map((id) => ({ id })),
      ordered: (saved ?? initialDraft)?.ordered !== false,
    };
    if (this.scheduleEditor) {
      const timing = saved ?? initialDraft;
      Object.assign(this.routineDraft, {
        frequency: timing?.frequency ?? "weekly", weekdays: [...(timing?.weekdays ?? [])], time: timing?.time ?? "",
      });
    }
    this.$("routine-status").textContent = "";
    this.renderRoutine();
  }

  renderRoutine() {
    const { saved, name, regions } = this.routineDraft;
    const busy = this.routineBusy;
    const locked = busy || saved?.editable === false;
    const schedule = Boolean(this.scheduleEditor);
    const selection = Boolean(this.cleaningEditor);
    const editorTitle = selection ? this.t("Cleaning preferences") : schedule ? this.t("Cleaning schedules") : this.t("Cleaning routines");
    this.$("routine-title").textContent = [this.robotOverview?.robot ?? this.snapshot?.robot, saved?.name ?? editorTitle].filter(Boolean).join(" · ");
    this.$("routine-plan").textContent = routineReadout({ ...saved, estimate:null, region_settings:regions ?? [], ordered:this.routineDraft.ordered }, this.t.bind(this), this.locale?.language, this.routineAreas);
    this.$("routine-picker").hidden = selection;
    this.$("routine-list-label").textContent = schedule ? this.t("Schedule") : this.t("Routine");
    this.$("quick-routine-fields").hidden = schedule || selection;
    const source = this.$("routine-list");
    source.replaceChildren(option("", schedule ? this.t("New schedule") : this.t("New routine")), ...this.routines
      .map((routine) => option(routine.id, schedule
        ? [routine.name, routine.time, routine.enabled ? this.t("Enabled") : this.t("Disabled")].filter(Boolean).join(" · ")
        : [routine.icon, routine.name].filter(Boolean).join(" "))));
    source.value = saved?.id ?? "";
    source.disabled = busy;
    const earlier = this.routineNeighbor(-1);
    const later = this.routineNeighbor(1);
    this.$("routine-list-order").hidden = !earlier && !later;
    this.$("move-routine-earlier").disabled = busy || !earlier;
    this.$("move-routine-later").disabled = busy || !later;
    const input = this.$("routine-name");
    input.value = name;
    input.disabled = locked || selection;
    input.state = {
      label: this.t("Name"), maxLength: 120, required: !selection && (!schedule || !saved),
      requiredMessage: this.t("Enter a name."),
      tooShortMessage: this.t("Enter more characters."), tooLongMessage: this.t("Enter fewer characters."),
    };
    input.hidden = selection;
    this.renderRoutineAppearance(locked, !selection && !schedule);
    this.renderScheduleTiming(locked);
    const estimate = this.$("routine-estimate");
    const minutes = saved?.estimate?.duration_minutes;
    estimate.hidden = minutes == null;
    if (minutes != null) {
      const confidence = saved.estimate.confidence;
      const suffix = confidence ? " " + this.t("· {0} confidence", this.historyLabel(confidence)) : "";
      estimate.textContent = this.t("Saved estimate: {0} min{1}", Math.ceil(minutes), suffix);
    }
    const note = this.$("routine-region-note");
    note.hidden = regions !== null;
    note.textContent = this.t("Some destinations or settings could not be resolved on this floor plan.");
    const order = this.$("routine-order");
    this.$("routine-order-label").hidden = schedule || !regions?.length ||
      regions.some(({ id }) => id.includes(":furniture:"));
    order.disabled = locked;
    order.value = this.routineDraft.ordered === false ? "automatic" : "listed";
    this.$("routine-regions").replaceChildren(...(regions ?? []).map((region, index) =>
      this.routineRegion(region, index, regions, locked)));
    const allRooms = this.$("draft-room-selection");
    this.renderRoomSelection(allRooms, this.roomSelection(regions?.map(({ id }) => id)),
      locked || !this.routineFloorIsCurrent());
    if (!regions) allRooms.hidden = true;
    this.renderRoutineGlobalPreset();
    const add = this.$("add-routine-region");
    const remaining = [...this.routineAreas].filter(([id]) => !regions?.some((area) => area.id === id));
    add.replaceChildren(option("", this.t("Choose an area")), ...remaining.map(([id, label]) => option(id, label)));
    this.$("add-routine-region-label").hidden = regions === null || locked || regions.length >= MAX_CLEANING_AREAS;
    add.disabled = !remaining.length;
    this.$("copy-routine").hidden = selection;
    this.$("copy-routine").disabled = busy || !saved || !regions?.length;
    this.$("use-routine-in-schedule").hidden = !this.canUseRoutineInSchedule();
    const deleteButton = this.$("remove-routine");
    deleteButton.hidden = selection;
    deleteButton.textContent = this.t("Delete");
    deleteButton.disabled = locked || !saved;
    const runButton = this.$("run-routine");
    runButton.className = selection ? "primary" : "";
    runButton.textContent = this.routineRunLabel(saved);
    runButton.disabled = busy || !regions?.length || Boolean(saved && !saved.region_settings?.length);
    runButton.hidden = !selection;
    const toggle = this.$("toggle-schedule");
    toggle.hidden = !schedule || !saved;
    toggle.disabled = locked;
    toggle.textContent = saved?.enabled ? this.t("Disable schedule") : this.t("Enable schedule");
    const save = this.$("save-routine");
    save.hidden = selection;
    save.textContent = schedule ? this.t("Save schedule") : this.t("Save routine");
    save.disabled = selection || locked || (!saved && !regions?.length);
    const saveAs = this.$("save-cleaning-as-routine");
    saveAs.hidden = !selection;
    saveAs.disabled = locked || !regions?.length || !this.routineFloorIsCurrent();
    this.renderRoutineEstimate();
    this.renderQuickRoutines();
  }

  renderRoutineAppearance(locked, visible) {
    const appearance = this.$("routine-appearance");
    this.$("routine-appearance-options").hidden = !visible;
    appearance.hidden = !visible;
    appearance.disabled = locked;
    if (!visible) return;
    const { routineDraft: draft } = this;
    const icon = this.$("routine-icon");
    const color = this.$("routine-color");
    const badge = this.$("routine-icon-preview");
    const palette = this.$("routine-palette");
    icon.value = draft.icon ?? "";
    color.value = (draft.color ?? ROUTINE_COLOR).toLowerCase();
    const preview = () => {
      badge.textContent = icon.value.trim() || ROUTINE_ICON;
      badge.style.backgroundColor = color.value;
      for (const swatch of palette.children) {
        swatch.setAttribute("aria-pressed", swatch.value === color.value);
      }
    };
    icon.oninput = () => {
      draft.icon = icon.value.trim() || ROUTINE_ICON;
      preview();
    };
    color.oninput = () => {
      draft.color = color.value.toUpperCase();
      preview();
    };
    palette.replaceChildren(...ROUTINE_PALETTE.map(([label, hex]) => {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.value = hex.toLowerCase();
      swatch.style.backgroundColor = hex;
      swatch.setAttribute("aria-label", this.t(label));
      swatch.onclick = () => {
        color.value = swatch.value;
        color.oninput();
      };
      return swatch;
    }));
    preview();
  }

  renderScheduleTiming(locked) {
    const fields = this.$("schedule-fields");
    const time = this.$("schedule-time");
    fields.hidden = !this.scheduleEditor;
    time.required = Boolean(this.scheduleEditor);
    if (!this.scheduleEditor) return;
    const { weekdays, frequency, time: start } = this.routineDraft;
    time.value = start;
    time.disabled = locked;
    const repeat = this.$("schedule-frequency");
    repeat.value = frequency;
    repeat.disabled = locked;
    const days = this.$("schedule-days");
    days.hidden = frequency !== "weekly";
    days.disabled = locked;
    this.$("schedule-day-options").replaceChildren(...[this.t("Mon"), this.t("Tue"), this.t("Wed"), this.t("Thu"), this.t("Fri"), this.t("Sat"), this.t("Sun")]
      .map((day, index) => {
        const label = document.createElement("label");
        const check = document.createElement("input");
        const weekday = index + 1;
        check.type = "checkbox";
        check.checked = weekdays.includes(weekday);
        check.onchange = () => {
          if (check.checked) weekdays.push(weekday);
          else weekdays.splice(weekdays.indexOf(weekday), 1);
        };
        label.append(check, day);
        return label;
      }));
  }

  renderQuickRoutines() {
    const current = this.routineFloorIsCurrent();
    if (!current) this.quickRoutines = null;
    const reading = this.quickRoutines;
    const button = this.$("load-quick-routines");
    const status = this.$("quick-routines-status");
    const list = this.$("quick-routines");
    button.disabled = !current || this.routineBusy || Boolean(reading?.pending);
    const options = reading?.options ?? [];
    status.textContent = reading?.pending ? this.t("Reading Roomba's routines…")
      : (reading?.error ?? (reading && !options.length ? this.t("Roomba returned no routines for this floor.") : ""));
    status.hidden = !status.textContent;
    list.hidden = !options.length;
    list.replaceChildren(...options.map((option) => {
      const item = document.createElement("li");
      const name = document.createElement("span");
      const details = [option.name];
      if (option.last_run) details.push(this.historyTime(option.last_run));
      if (option.duration_seconds != null) details.push(this.t("{0} min", Math.ceil(option.duration_seconds / 60)));
      name.textContent = details.join(" · ");
      item.append(name);
      const regions = option.region_settings;
      const loadable = regions?.length && regions.every(({ id }) => this.routineAreas.has(id));
      if (loadable || (option.choose_point && this.pointAvailable)) {
        const load = document.createElement("button");
        load.type = "button";
        load.textContent = option.choose_point ? this.t("Choose point") : this.t("Load draft");
        load.setAttribute("aria-label", `${load.textContent} · ${details.join(" · ")}`);
        load.disabled = Boolean(this.routineBusy);
        load.onclick = () => this.loadQuickDraft(option, reading);
        item.append(load);
      } else {
        const unavailable = document.createElement("span");
        unavailable.className = "muted";
        unavailable.textContent = this.t("Unavailable on this floor plan");
        item.append(unavailable);
      }
      return item;
    }));
  }

  async loadQuickRoutines() {
    if (this.$("load-quick-routines").disabled || !this.routineFloorIsCurrent()) return;
    const entity = this.config.entity;
    const { id, version } = this.routineMap;
    const reading = { pending: true };
    this.quickRoutines = reading;
    this.renderQuickRoutines();
    try {
      const response = await this.callAction("list_map_routines", { map_id: id, version }, entity);
      if (response.map_id !== id || response.version !== version) throw new Error(this.t("The floor changed. Open routines again."));
      reading.options = response.routines;
    } catch (error) {
      reading.error = this.t(error?.message) || this.t("Roomba's routines are unavailable.");
    } finally {
      reading.pending = false;
      if (this.quickRoutines === reading && this.config.entity === entity && this.routineDialog.open) {
        this.renderQuickRoutines();
      }
    }
  }

  loadQuickDraft(option, reading) {
    if (this.routineBusy || this.quickRoutines !== reading || !this.routineFloorIsCurrent()) return;
    if (option.choose_point && this.pointAvailable) {
      this.routineDialog.close();
      if (!this.pointMode) this.togglePointMode();
      this.$("point-mode").focus();
      return;
    }
    const regions = option.region_settings;
    if (!regions?.length || !regions.every(({ id }) => this.routineAreas.has(id))) return;
    this.routineDraft = {
      name: option.name, regions: regions.map((region) => ({ ...region })), ordered: option.ordered !== false,
    };
    this.$("routine-status").textContent = this.t("Review the loaded areas and preferences.");
    this.renderRoutine();
    this.$("routine-name").focus();
  }

  renderRoutineEstimate() {
    const regions = this.routineDraft.regions;
    const available = Boolean(regions?.length && this.routineFloorIsCurrent());
    let reading = this.routineEstimate;
    if (reading && (!available || reading.draft !== this.routineDraft || reading.regions !== JSON.stringify(regions))) {
      this.routineEstimate = reading = null;
    }
    const button = this.$("estimate-routine");
    button.disabled = !available || this.routineBusy || Boolean(reading?.pending);
    button.hidden = !regions?.length;
    const message = this.$("routine-draft-time");
    const areas = this.$("routine-area-times");
    const result = reading?.result;
    message.hidden = !reading;
    areas.hidden = !result;
    if (!result) {
      message.textContent = reading?.pending ? this.t("Reading Roomba's estimates…") : (reading?.error ?? "");
      areas.replaceChildren();
      return;
    }
    const duration = (seconds) => this.t("{0} min", Math.ceil(seconds / 60));
    if (result.duration_seconds != null) message.textContent = this.t("Draft estimate · {0}", duration(result.duration_seconds));
    else if (result.partial_duration_seconds != null) {
      const known = result.areas.filter(({ duration_seconds }) => duration_seconds != null).length;
      message.textContent = this.t("Known time · {0} for {1} of {2} areas", duration(result.partial_duration_seconds), known, result.areas.length);
    } else message.textContent = this.t("Roomba has no estimate for this draft.");
    areas.replaceChildren(...result.areas.map((area) => {
      const row = document.createElement("li");
      const time = area.duration_seconds != null ? duration(area.duration_seconds)
        : (area.ambiguous ? this.t("Choose more specific preferences") : this.t("Unavailable"));
      row.textContent = `${this.routineAreas.get(area.id) ?? this.t("Area")} · ${time}`;
      return row;
    }));
  }

  async estimateRoutine() {
    const { regions } = this.routineDraft;
    if (this.$("estimate-routine").disabled || !regions?.length || !this.routineFloorIsCurrent()) return;
    const entity = this.config.entity;
    const { id, version, selectionId } = this.routineMap;
    const reading = { draft: this.routineDraft, regions: JSON.stringify(regions), pending: true };
    this.routineEstimate = reading;
    this.renderRoutineEstimate();
    try {
      reading.result = await this.callAction("estimate_cleaning_routine", {
        regions: JSON.parse(reading.regions), floor: { map_id: id, version, inventory_id: selectionId },
      }, entity);
    } catch (error) {
      reading.error = this.t(error?.message) || this.t("Roomba could not estimate this draft.");
    } finally {
      reading.pending = false;
      if (this.routineEstimate === reading && this.config.entity === entity && this.routineDialog.open) {
        this.renderRoutineEstimate();
      }
    }
  }

  routinePresetsFor(region) {
    const cleaning = this.snapshot?.cleaning;
    const presets = cleaning?.presets?.[region.mode ?? cleaning.default_mode] ?? {};
    const remembered = this.rememberedFor(region);
    const mode = region.mode ?? remembered?.last_mode ?? cleaning?.default_mode;
    const code = remembered?.preferred[mode];
    const saved = remembered?.profiles.find((profile) => profile.mode_code === code);
    return saved ? { ...presets, remembered: saved.settings } : presets;
  }

  rememberedFor(region) {
    return this.routineFloorIsCurrent() ? this.snapshot.remembered_cleaning?.[region.id] : undefined;
  }

  rememberedSettings(region, locked) {
    const remembered = this.rememberedFor(region);
    if (!remembered) return null;
    const draft = this.routineDraft;
    const details = document.createElement("details");
    details.setAttribute("data-remembered", "");
    const summary = document.createElement("summary");
    summary.textContent = this.t("Roomba's remembered settings");
    details.append(summary);
    if (remembered.last_mode) {
      const last = document.createElement("p");
      last.className = "muted";
      last.textContent = this.t("Last mode · {0}", this.t(MODES[remembered.last_mode]));
      details.append(last);
    }
    const profiles = document.createElement("ul");
    profiles.replaceChildren(...remembered.profiles.map((profile) => {
      const line = document.createElement("li");
      line.className = "remembered-profile";
      const settings = profile.settings;
      const values = Object.entries(SETTINGS).flatMap(([key, label]) => {
        const value = settings[key];
        if (value == null) return [];
        const display = typeof value === "boolean" ? (value ? this.t("On") : this.t("Off")) : value;
        return [`${this.t(label)} ${display}`];
      });
      const mode = this.t(MODES[settings.mode]);
      line.textContent = [mode, this.t("Mode {0}", profile.mode_code),
        this.t(PRESET_LABELS[profile.preset]) ?? (profile.preset && this.historyLabel(profile.preset)),
        profile.updated_at && this.historyTime(profile.updated_at), ...values].filter(Boolean).join(" · ");
      if (profile.can_apply !== true) return line;
      const use = document.createElement("button");
      use.type = "button";
      use.textContent = this.t("Use these settings");
      use.setAttribute("aria-label",
        this.t("Use {0} settings for {1}, mode {2}", mode, this.routineAreas.get(region.id), profile.mode_code));
      use.disabled = locked;
      const reviewedSettings = JSON.stringify(settings);
      use.onclick = () => {
        if (locked || this.routineBusy || !this.routineDialog.open || this.routineDraft !== draft) return;
        const index = draft.regions.indexOf(region);
        if (index < 0) return;
        const current = this.rememberedFor(region)?.profiles.find((item) =>
          item.mode_code === profile.mode_code && item.can_apply === true);
        const matches = current && JSON.stringify(current.settings) === reviewedSettings;
        if (matches) Object.assign(region, current.settings);
        this.renderRoutine();
        const wrapper = this.$("routine-regions").children[index]?.querySelector("details");
        if (wrapper) wrapper.open = true;
        const disclosure = this.$("routine-regions").children[index]?.querySelector("[data-remembered]");
        if (disclosure) {
          disclosure.open = true;
          disclosure.querySelector("summary").focus();
        }
        this.$("routine-status").textContent = matches
          ? this.t("Copied Roomba's settings to this area.")
          : this.t("The remembered settings changed. Review them again.");
      };
      line.append(use);
      return line;
    }));
    details.append(profiles);
    return details;
  }

  canApplySmartPreset(region) {
    return this.snapshot?.cleaning?.supports_smart_presets === true &&
      this.routineMap && region.id.startsWith(`${this.routineMap.id}:rid:`);
  }

  async applySmartPresets(areas) {
    if (this.routineBusy || !this.routineFloorIsCurrent()) return;
    const entity = this.config.entity;
    const draft = this.routineDraft;
    const { id, version } = this.routineMap;
    const defaultMode = this.snapshot.cleaning.default_mode;
    const regions = JSON.stringify(draft.regions);
    const request = this.smartPresetRequest = {};
    const status = this.$("routine-status");
    const reading = this.t("Reading Roomba's room recommendations…");
    status.textContent = reading;
    const current = () => this.smartPresetRequest === request && this.routineDialog.open &&
      this.config.entity === entity && this.routineDraft === draft && !this.routineBusy &&
      this.routineFloorIsCurrent() && this.snapshot.cleaning.default_mode === defaultMode &&
      JSON.stringify(draft.regions) === regions;
    try {
      const scores = await this._hass.callWS({
        type: "roomba_home/cleaning_scores", entity_id: entity, map_id: id, version,
      });
      if (!current()) return;
      if (scores.map?.id !== id || scores.map?.version !== version) {
        status.textContent = this.t("The floor changed. Review the current map and try again.");
        return;
      }
      let updated = 0;
      for (const area of areas) {
        const mode = area.mode ?? defaultMode;
        const settings = scores.smart_presets?.[area.id]?.[mode];
        if (!settings) continue;
        Object.assign(area, settings, { mode });
        updated++;
      }
      this.renderRoutine();
      if (!updated) status.textContent = this.t("Roomba has no compatible recommendations for these areas.");
      else if (areas.length === 1) status.textContent = this.t("Applied Roomba's recommendations to this area.");
      else status.textContent = this.t("Applied Roomba's recommendations to {0} of {1} areas.", updated, areas.length);
    } catch (error) {
      if (current()) status.textContent = this.t(error?.message) || this.t("Roomba's room recommendations are unavailable.");
    } finally {
      if (this.smartPresetRequest === request) {
        this.smartPresetRequest = null;
        if (status.textContent === reading) status.textContent = "";
      }
    }
  }

  renderRoutineGlobalPreset() {
    const { saved, regions } = this.routineDraft;
    const locked = this.routineBusy || saved?.editable === false;
    const select = this.$("routine-preset-all");
    const recipes = (regions ?? []).map((region) => this.routinePresetsFor(region));
    const keys = Object.keys(recipes[0] ?? {}).filter((key) =>
      recipes.every((choices) => Object.hasOwn(choices, key)));
    if (regions?.some((region) => this.canApplySmartPreset(region))) keys.push("smart");
    this.$("routine-preset-all-label").hidden = recipes.length < 2 || !keys.length;
    showPresetChoices(select, keys, locked, this.t.bind(this));
    select.onchange = async () => {
      const key = select.value;
      if (locked || recipes.length < 2 || !keys.includes(key)) return;
      if (key === "smart") {
        select.value = "";
        await this.applySmartPresets(regions);
      } else {
        const current = regions.map((region) => this.routinePresetsFor(region));
        if (!current.every((choices) => Object.hasOwn(choices, key))) return;
        regions.forEach((region, index) => Object.assign(region, current[index][key]));
        this.renderRoutine();
      }
      select.focus();
    };
  }

  routineRegion(region, index, regions, locked) {
    const item = document.createElement("li");
    const label = this.routineAreas.get(region.id);
    const title = document.createElement("strong");
    title.textContent = label;
    item.append(title);
    const actions = document.createElement("div");
    actions.className = "routine-region-controls";
    for (const [text, offset] of [[this.t("Move up"), -1], [this.t("Move down"), 1], [this.t("Remove"), 0]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.setAttribute("aria-label", `${text} ${label}`);
      const next = index + offset;
      button.disabled = locked || next < 0 || next >= regions.length;
      button.onclick = () => {
        regions.splice(index, 1);
        if (offset) {
          regions.splice(next, 0, region);
          this.routineDraft.ordered = true;
        }
        this.renderRoutine();
      };
      actions.append(button);
    }
    item.append(actions);
    const remembered = this.rememberedSettings(region, locked);
    const advanced = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = this.t("Cleaning settings");
    advanced.append(summary);
    if (remembered) advanced.append(remembered);
    advanced.open = this.expandedRoutineAreas?.has(region.id) ?? false;
    advanced.ontoggle = () => {
      this.expandedRoutineAreas ??= new Set();
      if (advanced.open) this.expandedRoutineAreas.add(region.id); else this.expandedRoutineAreas.delete(region.id);
    };
    item.append(advanced);
    const capabilities = this.snapshot?.cleaning ?? {};
    const modes = (capabilities.modes ?? []).map((mode) => option(mode, this.t(MODES[mode])));
    const presetField = document.createElement("label");
    presetField.className = "routine-field";
    presetField.textContent = this.t("Cleaning preset");
    const preset = document.createElement("select");
    preset.dataset.routinePreset = "";
    presetField.append(preset);
    preset.onchange = async () => {
      const choices = this.routinePresetsFor(region);
      const key = preset.value;
      if (locked) return;
      if (key === "smart" && this.canApplySmartPreset(region)) {
        preset.value = "";
        await this.applySmartPresets([region]);
      } else if (Object.hasOwn(choices, key)) {
        Object.assign(region, choices[key]);
        this.renderRoutine();
      } else return;
      this.$("routine-regions").children[index]?.querySelector("[data-routine-preset]")?.focus();
    };
    const updateFields = () => {
      const keys = Object.keys(this.routinePresetsFor(region));
      if (this.canApplySmartPreset(region)) keys.push("smart");
      presetField.hidden = !keys.length;
      showPresetChoices(preset, keys, locked, this.t.bind(this));
      const mode = region.mode ?? capabilities.default_mode;
      for (const field of item.querySelectorAll("[data-setting]")) {
        const key = field.dataset.setting;
        field.hidden = (mode === "vacuum" && ["wetness_level", "smart_scrub"].includes(key)) ||
          (mode === "mop" && ["suction_level", "carpet_boost"].includes(key));
      }
    };
    this.routineField(advanced, region, "mode", this.t("Mode"), modes, locked, String, () => {
      updateFields();
      this.renderRoutineGlobalPreset();
      this.renderRoutineEstimate();
    });
    advanced.append(presetField);
    for (const [key, text] of Object.entries(SETTINGS)) {
      const maximum = capabilities[key];
      if (!maximum) continue;
      const levels = typeof maximum === "number";
      const choices = levels ? Array.from({ length: maximum }, (_, i) => option(i + 1, i + 1))
        : [option("true", this.t("On")), option("false", this.t("Off"))];
      this.routineField(advanced, region, key, this.t(text), choices, locked,
        levels ? Number : (value) => value === "true", () => this.renderRoutineEstimate()).dataset.setting = key;
    }
    updateFields();
    return item;
  }

  routineField(item, region, key, label, choices, locked, parse, updated) {
    const field = document.createElement("label");
    field.className = "routine-field";
    field.textContent = label;
    const input = document.createElement("select");
    input.append(option("", this.t("Robot default")));
    if (key !== "mode") input.append(option("omit", this.t("Use firmware default")));
    input.append(...choices);
    input.value = region[key] === null ? "omit" : (region[key]?.toString() ?? "");
    input.disabled = locked;
    input.onchange = () => {
      if (input.value === "") delete region[key];
      else region[key] = input.value === "omit" ? null : parse(input.value);
      updated?.();
    };
    field.append(input);
    item.append(field);
    return field;
  }

  copyRoutine() {
    const draft = this.routineDraft;
    draft.name = `${draft.name.slice(0, 113)} (copy)`;
    draft.saved = undefined;
    this.renderRoutine();
    this.$("routine-name").focus();
  }

  canUseRoutineInSchedule() {
    const draft = this.routineDraft;
    return !this.scheduleEditor && !this.routineBusy && this.snapshot?.can_manage_schedules &&
      this.routineFloorIsCurrent() && draft?.ordered !== false && draft?.regions?.length &&
      draft.regions.every(({ id }) => this.routineAreas.has(id));
  }

  async useRoutineInSchedule() {
    if (!this.routineDialog.open || !this.canUseRoutineInSchedule()) return;
    const { name, regions } = this.routineDraft;
    await this.openRoutines({
      schedule: true, initialDraft: { name, regions: regions.map((region) => ({ ...region })) },
    });
    if (this.routineDialog.open && this.scheduleEditor) this.$("schedule-frequency").focus();
  }

  routineFloorIsCurrent() {
    const map = this.snapshot?.map;
    const review = this.routineMap;
    return Boolean(map && review && map.id === review.id && map.version === review.version &&
      (this.geometry?.selection_id ?? this.snapshot.inventory_id) === review.selectionId);
  }

  async saveRoutine() {
    const { saved, name, regions, icon, color } = this.routineDraft;
    const ordered = this.routineDraft.ordered !== false;
    if (this.cleaningEditor || this.routineBusy || saved?.editable === false || !name.trim()) return;
    const data = { name: name.trim() };
    if (icon && icon !== saved?.icon) data.icon = icon;
    if (color && color !== saved?.color) data.color = color;
    if (!saved || (regions && (JSON.stringify(regions) !== JSON.stringify(saved.region_settings) ||
        ordered !== (saved.ordered !== false)))) {
      if (!regions?.length || !this.routineFloorIsCurrent()) {
        this.$("routine-status").textContent = this.t("Review an area selection on the current floor plan.");
        return;
      }
      data.regions = regions;
      if (!ordered) data.ordered = false;
    }
    if (saved) data.routine_id = saved.id;
    else {
      const { id, version, selectionId } = this.routineMap;
      data.floor = { map_id: id, version, inventory_id: selectionId };
    }
    await this.mutateRoutine(saved ? "update_cleaning_routine" : "create_cleaning_routine", data);
  }

  async saveSchedule() {
    const { saved, name, regions, frequency, time, weekdays } = this.routineDraft;
    if (this.routineBusy) return;
    const status = this.$("routine-status");
    const data = {};
    if (!saved || name.trim() !== (saved.name ?? "")) {
      if (!name.trim()) {
        status.textContent = this.t("Enter a schedule name.");
        return;
      }
      data.name = name.trim();
    }
    const days = [...weekdays].sort((a, b) => a - b);
    if (!saved || saved.time !== time || (saved.frequency ?? "weekly") !== frequency ||
        frequency === "weekly" && JSON.stringify(saved.weekdays) !== JSON.stringify(days)) {
      if (!time || frequency === "weekly" && !days.length) {
        status.textContent = this.t("Choose a start time and, for a weekly schedule, at least one day.");
        return;
      }
      Object.assign(data, { frequency, time });
      if (frequency === "weekly") data.weekdays = days;
    }
    if (!saved || regions && JSON.stringify(regions) !== JSON.stringify(saved.region_settings)) {
      if (!regions?.length || !this.routineFloorIsCurrent()) {
        status.textContent = this.t("Review an area selection on the current floor plan.");
        return;
      }
      const { id, version, selectionId } = this.routineMap;
      data.floor = { map_id: id, version, inventory_id: selectionId };
      data.regions = regions;
    }
    if (!Object.keys(data).length) {
      status.textContent = this.t("No changes to save.");
      return;
    }
    if (saved) data.schedule_id = saved.id;
    await this.mutateRoutine(saved ? "update_cleaning_schedule" : "create_cleaning_schedule", data);
  }

  async toggleSchedule() {
    const { saved } = this.routineDraft;
    if (!saved || this.routineBusy) return;
    await this.mutateRoutine("set_cleaning_schedule_enabled", {
      schedule_id: saved.id, enabled: !saved.enabled,
    });
  }

  async removeRoutine() {
    const saved = this.routineDraft.saved;
    if (!saved || saved.editable === false || this.routineBusy) return;
    const button = this.$("remove-routine");
    if (button.textContent !== this.t("Confirm delete")) {
      button.textContent = this.t("Confirm delete");
      this.$("routine-status").textContent = this.t("Delete {0}?", saved.name || this.t("this schedule"));
      return;
    }
    if (this.scheduleEditor) {
      await this.mutateRoutine("remove_cleaning_schedule", { schedule_id: saved.id });
    } else await this.mutateRoutine("remove_cleaning_routine", { routine_id: saved.id });
  }

  routineNeighbor(offset) {
    const saved = this.routineDraft.saved;
    if (this.scheduleEditor || this.cleaningEditor || !saved?.editable) return null;
    const ranks = this.routines.map((routine) => routine.display_order);
    if (!ranks.every(Number.isInteger) || new Set(ranks).size !== ranks.length) return null;
    const index = this.routines.findIndex((routine) => routine.id === saved.id);
    return index < 0 ? null : (this.routines[index + offset] ?? null);
  }

  async moveRoutine(offset) {
    const anchor = this.routineNeighbor(offset);
    if (this.routineBusy || !anchor || !this.routineDialog.open) return;
    const entity = this.config.entity;
    const draft = this.routineDraft;
    const routineId = draft.saved.id;
    const status = this.$("routine-status");
    this.routineBusy = true;
    this.renderRoutine();
    status.textContent = this.t("Waiting for Roomba to confirm the order…");
    try {
      const { routines } = await this.callAction("reorder_cleaning_routine", {
        routine_id: routineId,
        anchor_id: anchor.id,
        position: offset < 0 ? "before" : "after",
        expected_order: this.routines.map((routine) => routine.id),
      }, entity);
      if (this.config.entity !== entity || this.routineDraft !== draft) return;
      this.routines = routines;
      draft.saved = routines.find((routine) => routine.id === routineId);
      this.invalidateFloorShortcuts();
      status.textContent = this.t("Routine order saved.");
    } catch (error) {
      if (this.routineDraft === draft) status.textContent = this.t(error?.message) || this.t("Roomba could not confirm the order.");
    } finally {
      this.routineBusy = false;
      this.renderRoutine();
    }
  }

  async saveCleaningAsRoutine() {
    const { regions, ordered } = this.routineDraft;
    if (!this.routineDialog.open || !this.cleaningEditor || this.routineBusy ||
        !regions?.length || !this.routineFloorIsCurrent()) return;
    await this.openRoutines({ initialDraft: { regions: regions.map((region) => ({ ...region })), ordered } });
    if (this.routineDialog.open && !this.cleaningEditor) this.$("routine-name").focus();
  }

  routineRunLabel(saved) {
    if (this.cleaningEditor) return this.t("Start cleaning");
    return saved ? this.t("Run saved routine") : this.t("Run draft");
  }

  async runRoutine() {
    const { saved } = this.routineDraft;
    const regions = saved?.region_settings ?? this.routineDraft.regions;
    const ordered = (saved ?? this.routineDraft).ordered !== false;
    const button = this.$("run-routine");
    const status = this.$("routine-status");
    if (button.disabled || this.routineBusy || !regions?.length) return;
    if (!this.routineFloorIsCurrent()) {
      button.textContent = this.routineRunLabel(saved);
      status.textContent = this.t("Reopen the editor to review the current floor plan.");
      return;
    }
    const draftReview = saved ? null : JSON.stringify([regions, ordered]);
    if (button.textContent !== this.t("Confirm start") || (!saved && this.routineRunReview !== draftReview)) {
      button.textContent = this.t("Confirm start");
      this.routineRunReview = draftReview;
      const order = regions.map(({ id }) => this.routineAreas.get(id));
      const label = saved?.name ?? (this.routineDraft.name || this.t("draft"));
      const start = this.cleaningEditor ? this.t("Start cleaning") : this.t("Start {0}", label);
      status.textContent = ordered ? `${start}: ${order.join(" → ")}?` :
        this.t("{0} in {1}? Roomba will choose the order.", start, order.join(", "));
      return;
    }
    const { id, version, selectionId } = this.routineMap ?? {};
    const service = saved ? "run_cleaning_routine" : "run_cleaning_draft";
    const data = saved ? { routine_id: saved.id }
      : { regions, floor: { map_id: id, version, inventory_id: selectionId } };
    if (!saved && !ordered) data.ordered = false;
    const entity = this.config.entity;
    this.routineRunReview = null;
    this.routineBusy = true;
    this.renderRoutine();
    status.textContent = this.t("Waiting for Roomba to start…");
    try {
      await this._hass.callService("roomba_home", service, data, { entity_id: entity });
      const accepted = this.t("Cleaning request accepted. Check the robot state.");
      status.textContent = accepted;
      if (this.cleaningEditor && this.config.entity === entity) {
        if (this.routineDialog.open) this.routineDialog.close();
        this.selected.clear();
        this.operationMessage = accepted;
        this.$("status").textContent = accepted;
        this.updateSelection();
        this.draw();
      }
    } catch (error) {
      status.textContent = this.t(error?.message) || this.t("Roomba did not confirm the start.");
    } finally {
      this.routineBusy = false;
      this.renderRoutine();
    }
  }

  async mutateRoutine(service, data) {
    const entity = this.config.entity;
    this.routineBusy = true;
    this.renderRoutine();
    this.$("routine-status").textContent = this.t("Waiting for Roomba to confirm…");
    try {
      const result = await this.callAction(service, data, entity);
      if (this.config.entity !== entity) return;
      this.routines = this.routines.filter((routine) => routine.id !== result.id);
      const removed = service === "remove_cleaning_routine" || service === "remove_cleaning_schedule";
      if (!removed) this.routines.push(result);
      if (!this.scheduleEditor) {
        this.invalidateFloorShortcuts();
        this.routines.sort((left, right) => (left.display_order ?? Infinity) - (right.display_order ?? Infinity));
      }
      this.editRoutine(removed ? "" : result.id);
      const kind = this.scheduleEditor ? this.t("Schedule") : this.t("Routine");
      this.$("routine-status").textContent = `${kind} ${removed ? "deleted" : "saved"}.`;
    } catch (error) {
      this.$("routine-status").textContent = this.t(error?.message) || this.t("Roomba could not confirm the change.");
    } finally {
      this.routineBusy = false;
      this.renderRoutine();
    }
  }

  setZoom(zoom) {
    this.zoom = Math.min(4, Math.max(1, zoom));
    if (this.zoom === 1) this.pan = [0, 0];
    this.draw();
  }

  resetView() {
    this.pan = [0, 0];
    this.orbit = 0;
    this.setZoom(1);
  }

  placePoint() {
    const id = this.$("point-room").value;
    const room = this.pointRooms.find((area) => area.id === id);
    const fractions = [this.$("point-x").valueAsNumber / 100, this.$("point-y").valueAsNumber / 100];
    if (!room || !this.screenPoint || !interiorFractions(fractions)) {
      this.setPoint(null);
      return;
    }
    const [left, bottom, right, top] = roomBounds(room);
    const [x, y] = fractions;
    this.pickPoint(...this.screenPoint([left + x * (right - left), bottom + y * (top - bottom)]), id);
  }

  pickPoint(x, y, expectedRoom) {
    const contains = (path) => this.ctx.isPointInPath(path, x, y, "evenodd");
    const hits = new Set(this.targets.filter(({ kind, path }) => kind === "room" && contains(path))
      .map(({ id }) => id));
    const [id] = hits;
    const room = this.pointRooms.find((area) => area.id === id);
    const mops = this.pointCleaningMode !== "vacuum";
    if (!this.mapPoint || hits.size !== 1 || !room || (expectedRoom && expectedRoom !== id) ||
        this.exclusions.some(contains) || (mops && this.noMopPaths.some(contains))) {
      this.setPoint(null);
      return;
    }
    const native = this.mapPoint(x, y);
    const [left, bottom, right, top] = roomBounds(room);
    const relative = [(native[0] - left) / (right - left), (native[1] - bottom) / (top - bottom)];
    this.setPoint(interiorFractions(relative)
      ? { id, name: room.name, native, x: relative[0], y: relative[1] } : null);
  }

  setPoint(point) {
    if (!this.pointMode || !this.pointAvailable || this.submitting) return;
    this.point = point;
    this.confirmation = null;
    this.operationMessage = point ? null : this.t("Choose an open point inside one room.");
    if (point) {
      this.$("point-room").value = point.id;
      this.$("point-x").value = Math.round(point.x * 10000) / 100;
      this.$("point-y").value = Math.round(point.y * 10000) / 100;
    } else this.$("status").textContent = this.operationMessage;
    this.updateSelection();
    this.draw();
  }

  pick(event) {
    if (this.floorDraft) return;
    const bounds = this.canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
    const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;
    if (this.furnitureDraft) {
      if (this.furnitureSaving) return;
      const draft = this.furnitureDraft;
      if (draft.placing && this.mapPoint) {
        draft.placing = false;
        this.$("furniture-status").textContent = "";
        this.setFurnitureFields(this.mapPoint(x, y));
      } else if (draft.operation !== "create") {
        const hit = this.furnitureTargets.findLast(({ path }) =>
          this.ctx.isPointInPath(path, x, y, "evenodd"));
        if (hit && hit.id !== draft.item?.id) this.renderFurnitureEditor(hit.id);
      }
      return;
    }
    if (this.restrictionDraft) {
      if (this.restrictionSaving) return;
      const draft = this.restrictionDraft;
      const slot = draft.placing;
      if (slot != null && this.mapPoint) {
        const point = this.mapPoint(x, y);
        draft.placing = slot === 0 ? 1 : null;
        if (slot !== 0) this.$("restriction-edit-status").textContent = "";
        this.setRestrictionBounds(slot === 0 ? point : [...draft.bounds.slice(0, 2), ...point]);
      } else if (draft.operation !== "create") {
        this.ctx.save();
        this.ctx.lineWidth = 12 * WIDTH / bounds.width;
        const hit = this.restrictionTargets.findLast(({ path, kind }) => kind === "wall"
          ? this.ctx.isPointInStroke(path, x, y)
          : this.ctx.isPointInPath(path, x, y, "evenodd"));
        this.ctx.restore();
        if (hit && hit.id !== draft.shape?.id) this.renderRestrictionEditor(hit.id);
      }
      return;
    }
    if (this.zoneDraft) {
      const slot = this.zoneDraft.placing;
      if (slot != null && this.mapPoint) {
        const point = this.mapPoint(x, y);
        this.setZoneBounds(slot === 0 ? point : [...this.zoneDraft.bounds.slice(0, 2), ...point]);
        this.zoneDraft.placing = slot === 0 ? 1 : null;
        this.$("zone-edit-status").textContent = slot === 0 ? this.t("Select the opposite corner.") : "";
      }
      return;
    }
    if (this.roomDraft) {
      if (this.roomSaving) return;
      const { id: mapId, operation, placing: slot, roomIds } = this.roomDraft;
      if (operation === "split" && slot != null && this.mapPoint) {
        const point = this.mapPoint(x, y);
        this.setDivider(slot === 0 ? point : [...this.roomDraft.points.slice(0, 2), ...point]);
        this.roomDraft.placing = slot === 0 ? 1 : null;
        this.$("room-edit-status").textContent = slot === 0 ? this.t("Select the other endpoint.") : "";
      } else {
        const prefix = `${mapId}:rid:`;
        const hit = this.targets.findLast(({ path, id }) =>
          id.startsWith(prefix) && this.ctx.isPointInPath(path, x, y, "evenodd"));
        const id = hit?.id.slice(prefix.length);
        if (!id || id === roomIds[0]) return;
        const second = this.$("edit-room-second");
        if (operation === "merge" && [...second.options].some((entry) => entry.value === id)) {
          second.value = id;
          this.updateRoomEdit();
          this.draw();
        } else if ([...this.$("edit-room-first").options].some((entry) => entry.value === id)) {
          this.renderRoomEditor(id);
        }
      }
      return;
    }
    if (this.pointMode) {
      this.pickPoint(x, y);
      return;
    }
    if (this.exclusions.some((path) => this.ctx.isPointInPath(path, x, y, "evenodd"))) return;
    this.ctx.lineWidth = 12;
    if (this.walls.some((path) => this.ctx.isPointInStroke(path, x, y))) return;
    const hit = this.targets.findLast(({ path }) => this.ctx.isPointInPath(path, x, y, "evenodd"));
    if (hit) this.toggle(hit.id);
  }

  draw() {
    this.liveMarkerProjection = null;
    this.markerCtx?.clearRect(0, 0, WIDTH, HEIGHT);
    const scene = this.$("scene");
    scene.hidden = !this.geometry;
    const ctx = this.ctx;
    ctx.fillStyle = "#101e2a";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    this.targets = [];
    this.restrictionTargets = [];
    this.furnitureTargets = [];
    this.exclusions = [];
    this.noMopPaths = [];
    this.walls = [];
    this.mapPoint = null;
    this.screenPoint = null;
    const { walls: floorWalls = [], carpets = [], docks = [] } = this.geometry?.presentation ?? {};
    const elevated = this.showElevation;
    scene.dataset.gesturePan = String(elevated || this.zoom > 1);
    const view = this.$("show-3d");
    view.hidden = !this.hasWalls;
    view.disabled = this.editingMap;
    view.setAttribute("aria-pressed", elevated);
    this.$("orbit-map").hidden = !elevated;
    const furniture = this.$("show-furniture");
    furniture.hidden = !this.geometry?.furniture?.items.length;
    furniture.setAttribute("aria-pressed", this.showFurniture);
    const recommended = this.renderRecommendedRooms();
    this.$("carpet-key").hidden = !carpets.length;
    this.$("dock-key").hidden = !docks.length;
    const activePoint = this.snapshot?.active_point;
    const pointKey = this.$("point-key");
    const showPoint = Boolean(this.geometry && activePoint?.expires_at > Date.now() / 1000);
    pointKey.hidden = !showPoint;
    if (showPoint) pointKey.textContent = this.t("{0} point", this.t(MODES[activePoint.mode]));
    this.$("live-map-legend").hidden = true;
    this.$("live-path-controls").hidden = true;
    this.$("live-coverage-controls").hidden = true;
    this.$("live-obstacle-controls").hidden = true;
    if (!this.geometry) return;
    const { regions, keep_out: keepOut, virtual_walls: walls, no_mop: noMop = [] } = this.geometry;
    const points = regions.flatMap((region) => region.polygons.flat(2));
    if (!points.length) return;
    const orientation = this.snapshot?.floor_settings?.orientation ?? 0;
    const turns = this.floorDraft?.operation === "rotate" ? this.floorDraft.quarterTurns : 0;
    const orbit = elevated ? (0.5 - this.orbit) * QUARTER_TURN : 0;
    const angle = orientation - turns * QUARTER_TURN + orbit;
    const frame = elevated ? points.concat(floorWalls.flatMap(({ points }) => points)) : points;
    const projection = floorProjection(frame, angle, this.zoom, this.pan, elevated);
    const { project: xy, unproject } = projection;
    this.mapPoint = unproject;
    this.screenPoint = xy;
    const selected = this.roomDraft
      ? new Set((this.roomDraft.roomIds ?? []).map((id) => `${this.roomDraft.id}:rid:${id}`))
      : this.selected;

    const labels = [];
    for (const kind of ["room", "zone"]) {
      for (const region of regions.filter((area) => area.kind === kind)) {
        for (const polygon of region.polygons) {
          const path = pathFor(polygon, xy);
          const picked = selected.has(region.id);
          const theme = recommended.has(region.id) ? "recommended" : picked ? "selected" : kind;
          [ctx.fillStyle, ctx.strokeStyle] = THEMES[theme];
          if (picked) ctx.strokeStyle = THEMES.selected[1];
          ctx.lineWidth = picked ? 3 : 1.5;
          ctx.fill(path, "evenodd");
          ctx.stroke(path);
          if (region.id) this.targets.push({ path, id: region.id, kind });
          const name = this.roomDraft?.operation === "rename" && selected.has(region.id)
            ? this.roomDraft.name || region.name : region.name;
          labels.push([name, polygon[0], path]);
        }
      }
      if (kind === "room") {
        ctx.fillStyle = "#90aeb945";
        for (const polygon of carpets) ctx.fill(pathFor(polygon, xy), "evenodd");
      }
    }
    this.drawLiveCoverage(xy, regions);
    if (elevated) {
      const items = this.showFurniture ? this.geometry.furniture?.items ?? [] : [];
      drawElevation(ctx, floorWalls, items, projection);
    } else if (this.showFurniture || this.furnitureDraft) this.drawFurniture(xy);
    if (!this.editingMap && !this.pointMode) this.drawFurnitureDestinations(xy);
    for (const [name, outer, path] of labels) this.drawLabel(name, outer, path, xy);
    for (const polygon of noMop) {
      const path = pathFor(polygon, xy);
      this.noMopPaths.push(path);
      [ctx.fillStyle, ctx.strokeStyle] = THEMES.noMop;
      ctx.fill(path, "evenodd");
      ctx.setLineDash([3, 5]);
      ctx.stroke(path);
      ctx.setLineDash([]);
    }
    for (const polygon of keepOut) {
      const path = pathFor(polygon, xy);
      [ctx.fillStyle, ctx.strokeStyle] = THEMES.exclusion;
      ctx.fill(path, "evenodd");
      ctx.setLineDash([6, 4]);
      ctx.stroke(path);
      ctx.setLineDash([]);
      this.exclusions.push(path);
    }
    ctx.strokeStyle = THEMES.exclusion[1];
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);
    for (const points of walls) {
      const path = openPath(points, xy);
      ctx.stroke(path);
      this.walls.push(path);
    }
    ctx.setLineDash([]);
    for (const point of docks) this.drawDock(xy(point));
    if (showPoint) this.drawPointMarker(xy(activePoint.center), "#fcf6e8");
    this.drawLive(xy);
    if (this.pointMode && this.pointAvailable && this.point) {
      this.drawPointMarker(xy(this.point.native), "#79ecd3");
    }
    const divider = this.roomDraft?.points;
    if (divider?.every(Number.isFinite)) {
      ctx.beginPath();
      ctx.moveTo(...xy(divider.slice(0, 2)));
      ctx.lineTo(...xy(divider.slice(2)));
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#f3cf72";
      ctx.setLineDash([8, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (this.zoneDraft) this.drawZoneDraft(xy);
    if (this.restrictionDraft) {
      this.restrictionTargets = this.geometry.editable_restrictions.map(({ id, kind, points }) =>
        ({ id, kind, path: kind === "wall" ? openPath(points, xy) : pathFor([[...points, points[0]]], xy) }));
      this.drawRestrictionDraft(xy);
    }
  }

  drawDock([x, y]) {
    this.ctx.fillStyle = "#7dd9e4";
    this.ctx.fillRect(x - 6, y - 6, 12, 12);
    this.ctx.fillStyle = "#101e2a";
    this.ctx.fillRect(x - 3, y - 2, 6, 4);
  }

  drawZoneDraft(xy) {
    const draft = this.zoneDraft;
    const shapes = draft.bounds?.every(Number.isFinite)
      ? [[rectangleRing(draft.bounds)]] : draft.zone?.polygons ?? [];
    const remove = draft.operation === "delete";
    this.drawOutlinedDraft(shapes, xy, remove ? "#f6ac9d44" : "#f3cf7255",
      remove ? "#f6ac9d" : "#f3cf72");
  }

  drawFurniture(xy) {
    const ctx = this.ctx;
    const draft = this.furnitureDraft;
    for (const { id, points } of this.geometry.furniture?.items ?? []) {
      const path = pathFor([[...points, points[0]]], xy);
      this.furnitureTargets.push({ id, path });
      [ctx.fillStyle, ctx.strokeStyle] = THEMES.furniture;
      ctx.lineWidth = 1;
      ctx.fill(path, "evenodd");
      ctx.stroke(path);
    }
    if (!draft) return;
    const remove = draft.operation === "delete";
    const points = draft.item?.points;
    const ring = !remove && draft.pose ? furnitureRing(draft.pose) : points ? [...points, points[0]] : null;
    if (!ring) return;
    this.drawOutlinedDraft([[ring]], xy, remove ? "#f6ac9d44" : "#bfd1e53d",
      remove ? "#f6ac9d" : "#bfd1e5");
    // Highlight the directed edge so that rotating square furniture changes its preview.
    if (!remove && draft.pose) {
      ctx.beginPath();
      ctx.moveTo(...xy(ring[0]));
      ctx.lineTo(...xy(ring[1]));
      ctx.strokeStyle = "#79ecd3";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  drawFurnitureDestinations(xy) {
    const items = this.geometry.furniture?.items ?? [];
    const objects = new Map(items.map(({ id, points }) => [id, points]));
    for (const { id, object_id: objectId, outline } of this.furnitureDestinations) {
      const points = objects.get(objectId);
      if (this.showFurniture && points?.length) {
        const path = pathFor([[...points, points[0]]], xy);
        this.targets.push({ path, id, kind: "furniture" });
      }
      if (this.selected.has(id) && outline?.length) {
        const ring = [...outline, outline[0]];
        this.drawOutlinedDraft([[ring]], xy, "#195f5755", THEMES.selected[1]);
      }
    }
  }

  drawRestrictionDraft(xy) {
    const draft = this.restrictionDraft;
    if (draft.kind === "wall") {
      const [x1, y1, x2, y2] = draft.bounds ?? draft.shape?.points.flat() ?? [];
      if (![x1, y1].every(Number.isFinite)) return;
      this.drawPointMarker(xy([x1, y1]), "#f6ac9d");
      if ([x2, y2].every(Number.isFinite)) {
        const ctx = this.ctx;
        ctx.strokeStyle = "#f6ac9d";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 4]);
        ctx.stroke(openPath([[x1, y1], [x2, y2]], xy));
        ctx.setLineDash([]);
        this.drawPointMarker(xy([x2, y2]), "#f6ac9d");
      }
      return;
    }
    const ring = draft.bounds?.every(Number.isFinite) ? rectangleRing(draft.bounds)
      : draft.shape ? [...draft.shape.points, draft.shape.points[0]] : null;
    if (!ring) return;
    const amber = draft.kind === "no_mop" && draft.operation !== "delete";
    this.drawOutlinedDraft([[ring]], xy, amber ? "#f3cf7255" : "#f6ac9d44",
      amber ? "#f3cf72" : "#f6ac9d");
  }

  drawOutlinedDraft(shapes, xy, fill, stroke) {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    for (const polygon of shapes) {
      const path = pathFor(polygon, xy);
      ctx.fill(path, "evenodd");
      ctx.stroke(path);
    }
    ctx.setLineDash([]);
  }

  drawLabel(name, outer, path, xy) {
    if (!name) return;
    name = name.normalize("NFC");
    const ctx = this.ctx;
    const [left, top, right, bottom] = outer.map(xy).reduce(
      ([x0, y0, x1, y1], [x, y]) => [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)],
      [Infinity, Infinity, -Infinity, -Infinity],
    );
    const x = (left + right) / 2;
    const y = (top + bottom) / 2;
    const maxWidth = right - left - 16;
    if (maxWidth < 34 || !ctx.isPointInPath(path, x, y, "evenodd")) return;
    const textSize = this.mapLabelSize ?? 16;
    ctx.font = `600 ${textSize}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#eef7fb";
    const fits = (label) => {
      const half = ctx.measureText(label).width / 2;
      return half * 2 <= maxWidth && [-half, half].every((offset) =>
        [-textSize / 2, textSize / 2].every((height) => ctx.isPointInPath(path, x + offset, y + height, "evenodd")));
    };
    if (fits(name)) {
      ctx.fillText(name, x, y);
      return;
    }
    const graphemes = segmenter ? Array.from(segmenter.segment(name), ({ segment }) => segment) : Array.from(name);
    while (graphemes.length > 1) {
      graphemes.pop();
      const label = `${graphemes.join("")}…`;
      if (fits(label)) {
        ctx.fillText(label, x, y);
        return;
      }
    }
  }

  drawPointMarker([x, y], color) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#101e2a";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawLive(xy) {
    const ctx = this.ctx;
    const { trail = [], obstacles = [] } = this.liveStream?.reading ?? this.snapshot?.live ?? {};
    this.$("live-path-controls").hidden = trail.length < 2;
    const showCleaning = this.$("live-cleaning-path").checked !== false;
    const showTravel = this.$("live-travel-path").checked !== false;
    const legend = new Map();
    ctx.lineWidth = 3;
    let previous = null;
    let color = null;
    for (const [sequence, x, y, activity] of trail) {
      const point = xy([x, y]);
      const adjacent = previous?.sequence + 1 === sequence;
      const visible = activity === "traveling" ? showTravel
        : activity ? showCleaning : showCleaning && showTravel;
      const nextColor = adjacent && visible ? ROUTE_COLORS[activity] ?? "#80e9ff" : null;
      if (color !== nextColor) {
        if (color) ctx.stroke();
        if (nextColor) {
          ctx.beginPath();
          ctx.strokeStyle = nextColor;
          ctx.moveTo(...previous.point);
          legend.set(nextColor, this.t(ROUTE_LABELS[activity]) ?? this.t("Route"));
        }
        color = nextColor;
      }
      if (nextColor) ctx.lineTo(...point);
      previous = { sequence, point };
    }
    if (color) ctx.stroke();
    renderMapLegend(this.$("live-map-legend"), Array.from(legend, ([swatch, label]) => [label, swatch]));
    this.$("live-obstacle-controls").hidden = obstacles.length === 0;
    if (obstacles.length && this.$("live-obstacles").checked) {
      ctx.beginPath();
      for (const obstacle of obstacles) {
        const [x, y] = xy(obstacle);
        ctx.moveTo(x, y - 7);
        ctx.lineTo(x + 7, y + 5);
        ctx.lineTo(x - 7, y + 5);
        ctx.closePath();
      }
      ctx.fillStyle = "#ffad55";
      ctx.fill();
      ctx.strokeStyle = "#513517";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    this.liveMarkerProjection = xy;
    this.drawLiveMarker();
  }

  drawLiveCoverage(xy, regions) {
    const { coverage } = this.liveStream?.reading ?? this.snapshot?.live ?? {};
    if (!coverage?.rows.length) return;
    this.$("live-coverage-controls").hidden = false;
    const selected = (this.$("coverage-vacuum").checked ? 1 : 0) |
      (this.$("coverage-mop").checked ? 2 : 0);
    if (!selected) return;
    const rooms = regions.filter(({ kind }) => kind === "room");
    drawEstimatedCoverage(this.ctx, coverage, xy, selected, rooms.flatMap(({ polygons }) => polygons));
  }

  drawLiveMarker() {
    const ctx = this.markerCtx;
    const xy = this.liveMarkerProjection;
    if (!ctx || !xy) return;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const latest = this.liveStream?.reading ?? this.snapshot?.live;
    const position = this.liveMarker(latest?.position, this.liveTween ? performance.now() : 0);
    if (!position || position.expires_at <= Date.now() / 1000) return;
    const [x, y] = xy([position.x, position.y]);
    const heading = position.orientation + Math.PI;
    const [headingX, headingY] = xy([
      position.x + Math.cos(heading), position.y + Math.sin(heading),
    ]);
    const length = Math.hypot(headingX - x, headingY - y);
    if (!length) return;
    ctx.fillStyle = "#80e9ff";
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#f1f9ff";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 18 * (headingX - x) / length, y + 18 * (headingY - y) / length);
    ctx.stroke();
  }

  getCardSize() { return 6; }
}

for (const [tag, register] of [
  ["vyp-ha-tabs", registerTabs], ["vyp-ha-button", registerButton], ["vyp-ha-card", registerCard],
  ["vyp-ha-checkbox", registerCheckbox], ["vyp-ha-dialog", registerDialog], ["vyp-ha-feedback", registerFeedback],
  ["vyp-ha-field", registerField], ["vyp-ha-select", registerSelect], ["vyp-ha-grid", registerGrid],
]) {
  if (!customElements.get(tag)) register();
}
registerRobotCard();
if (!customElements.get("roomba-home-map-card")) {
  customElements.define("roomba-home-map-card", RoombaHomeMapCard);
  (window.customCards ??= []).push({
    type: "roomba-home-map-card",
    name: "Roomba Home floor plan",
    description: "View live cleaning, routines, history, and device settings.",
  });
}
