// Shared presentation policy. Provider values and outbound commands stay unchanged.
export const UI_STYLES = `
  :host {
    --roomba-accent:color-mix(in srgb,var(--primary-color,#147863) 46%,#101820);
    --vyp-ha-primary:var(--roomba-accent);
    --vyp-ha-text:var(--primary-text-color,#202124);
    --vyp-ha-on-accent:#fff;
    --vyp-ha-button-radius:10px;
    --vyp-ha-focus-ring:2px solid var(--primary-text-color,#202124);
  }
  *, *::before, *::after { box-sizing:border-box; }
  button, select { font:inherit; }
  button, a, summary { -webkit-tap-highlight-color:transparent; }
  button:focus-visible, a:focus-visible, summary:focus-visible {
    outline:2px solid var(--primary-text-color,#202124); outline-offset:2px;
  }
  a { color:var(--primary-text-color,#202124); text-underline-offset:3px; }
  .primary { background:var(--roomba-accent); color:#fff; border-color:transparent; }
`;

const MODES = {
  vacuum: "Vacuum", mop: "Mop", vacuum_mop: "Vacuum and mop",
  vacuum_then_mop: "Vacuum then mop",
};

export function displayNumber(value, language = "en", maximumFractionDigits = 2) {
  return typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat(language, { maximumFractionDigits }).format(value) : value;
}

export function routineReadout(routine, t, language = "en", areas) {
  if (!routine) return "";
  const settings = routine.region_settings ?? [];
  const names = settings.map(({ id }, index) => areas?.get(id) ?? routine.area_names?.[index]).filter(Boolean);
  const modes = [...new Set(settings.map(({ mode }) => mode).filter(Boolean))];
  return [
    names.length === settings.length && names.length ? names.join(routine.ordered === false ? ", " : " → ") : t("{0} cleaning areas", settings.length),
    modes.length ? modes.map((mode) => t(MODES[mode] ?? "Robot value")).join(" / ") : t("Robot value"),
    t(routine.ordered === false ? "Roomba chooses the order" : "Listed cleaning order"),
    routine.estimate?.duration_minutes == null ? null
      : t("About {0} min", displayNumber(Math.ceil(routine.estimate.duration_minutes), language, 0)),
  ].filter(Boolean).join(" · ");
}

export function controlReason(overview, t) {
  if (!overview) return "";
  const reason = overview?.control_reason;
  if (overview?.control_access === "read_only" || reason === "read_only") return t("Read-only access. You can view this robot but cannot control it.");
  if (reason === "cloud_unavailable") return t("Robot updates are unavailable. Refresh before sending a command.");
  if (reason === "offline" || overview?.robot_status?.connected === false) return t("The robot is offline. Check its power and Wi-Fi connection.");
  if (reason === "connectivity_unknown" || overview?.robot_status?.connected == null) return t("Waiting for a current robot connection.");
  return "";
}

export function issuePriority(error) {
  return error.blocking === true ? 0 : error.source === "mission" ? 1 : 2;
}
