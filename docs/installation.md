# Installation and setup

The integration is tested with Home Assistant Core 2026.11.2. It supports the
Roomba Max 700 Combo (X185240) and basic controls for the Classic Roomba 981
(R981040). Use your iRobot account for both families. Releases are available
through HACS as a custom repository or as a manual download.

## HACS installation and upgrades

1. In **HACS**, open the three-dot menu and select **Custom repositories**.
2. Add `https://github.com/efraespada/ha-roomba-home` as an **Integration**.
3. Open the **Roomba Home** listing, choose **Download**, and select the latest
   release. Restart Home Assistant when the download completes.
4. For a new installation, add **Roomba Home** in **Settings → Devices & services**.
   An existing config entry and its entity IDs carry forward.

Use the HACS listing or its update entity to download the next release. Restart
Home Assistant and update the existing map card resource URL to the release
version shown in the README. Reload the dashboard in the browser after
saving the URL. If an older card still appears, reload the page without cached
resources so the browser refreshes its imported modules.
[HACS custom repositories](https://www.hacs.xyz/docs/faq/custom_repositories/) ·
[GitHub releases](https://github.com/efraespada/ha-roomba-home/releases)

## Manual installation

1. Copy `custom_components/roomba_home` into
   `<config_dir>/custom_components/roomba_home` on the Home Assistant server.
2. Restart Home Assistant.
3. Open **Settings → Devices & services → Add integration** and search for
   **Roomba Home**.
4. Enter the account email and password, then select your country. The form
   suggests the country configured for Home Assistant and uses Spain when
   Home Assistant has no valid country setting. Select the robots to manage.

The setup flow stores the credentials and app profile in private Home
Assistant configuration. Protect configuration backups. Diagnostic downloads
omit credentials, names, maps, and account identifiers. Emulator, capture,
and token files belong to the research workflow. The icon loads from the
local `brand/` directory. [Branding](branding.md)

Home Assistant uses the same account credentials for the Roomba Home and
Classic client profiles. Both authenticate to iRobot through Gigya and open
temporary cloud sessions. The integration reuses active sessions and renews
them on demand when fewer than five minutes remain. Both supported families
appear under the same entry. [Authentication](api.md#authentication)

## Change the account country

1. Open **Settings → Devices & services → Roomba Home → Configure**.
2. Choose **Change country**, select the country, and submit.
3. Home Assistant verifies the same iRobot account and every selected robot
   before saving the new country and reloading the entry. Device IDs, entity
   IDs, names, selected robots, and saved cleaning preferences carry forward.

The country selects the provider discovery request and the market for help and
replacement parts. The provider tells the integration which cloud deployment
to use. If sign-in is unavailable for the country, or the inventory lacks a
selected robot, Home Assistant shows the reason and keeps the current entry.
[Regional discovery and catalogs](api.md#regional-discovery-and-content)

## Dashboard language

Entities, setup, and action labels include English, Spanish, French, German,
and Italian. The dashboard cards follow the language of the signed-in
Home Assistant user. [Roomba dashboard setup](usage.md#compact-roomba-dashboard)

## Entities and behavior

Each selected robot retains its device and existing entity IDs. A recognized
dock appears as a child device, with its own controls, errors, and consumables.
The **Last cloud read** entity starts disabled. Polling runs every 15 seconds
during activity and every 60 seconds at rest. Commands trigger additional
confirmation reads. [Telemetry](telemetry.md) · [Capabilities](capabilities.md) · [Usage](usage.md)

If the password changes, Home Assistant can ask for reauthentication.
Reauthentication preserves the selected robots, app profile, and registry IDs.

Open **Configure → Robots and maps** to change which robots Home Assistant manages.
Select the Classic robot there if you upgraded an existing entry.
Keep at least one selected. Deselecting a robot stops its reads and controls.
Reselecting it restores its existing entities and saved cleaning preferences.
**Show saved floor plans and live room updates** is off by default.
[Set up the interactive floor plan](../README.md#roomba-dashboard) ·
[Map and progress details](telemetry.md#how-to-interpret-progress)

## Removal and upgrades

Remove the entry from **Devices & services** to close the integration's
connections and stop its checks. The account's robots, maps, and routines remain
in Roomba Home. A previously submitted mission can continue and be checked in
the app.

To upgrade a manual copy, keep a backup of the previous folder, replace the
integration folder, and restart Home Assistant. The existing entry and its
entity IDs carry forward. The config entry has schema version 1. In an
isolated rollback, 0.1.0 restored the original twelve entities. Reinstalling
0.3.0 brought back the mopping mode, wetness, and area associations.
[Upgrade and rollback results](validation.md)

### Verified installations

| Version | Home Assistant Green result |
|---|---|
| 0.1.0 | Core 2026.11.2, configuration check and restart, three robots and twelve entities. [Validation](validation.md) |
| 0.3.0 and 0.3.1 | Reload preserved the links between three robots and three docks. Entity counts were 415 and 425 respectively. [Validation](validation.md) |
| 0.4.0 | Kept six devices and 425 entities. Listed schedules and changed the time of a disabled test schedule. [Validation](validation.md#weekly-schedule-writes-in-040) |
| 0.4.1 | Kept six devices and added entities for a total of 431. Verified schedule activation, deactivation, and the last recorded error. [Validation](validation.md#enabled-schedule-run-in-041) |
| 0.5.0 | Kept six devices and 431 entities. Two identical schedule requests returned the same ID. [Validation](validation.md#schedule-creation-and-deletion-in-050) |
| 0.7.0 | Backed up 0.5.0 and passed the Core configuration check. Registered three robots, three docks, and 453 entities, and exposed **Vacuum a map point**. [Validation](validation.md#home-assistant-action-in-070) |
| 0.10.0 | Registered three robots, three docks, and 470 entities. [Validation](validation.md#home-installation-of-0100) |
| 0.11.0 | Verified three robots and three docks, enabled maps, and tested one robot's live position, room, path, and return to dock. [Validation](validation.md#home-installation-and-live-map-test-of-0110) |
| 0.12.1 | Verified three robots, three docks, and 487 entities. Tested live room measurements and dashboard-based room selection. [Validation](validation.md#mission-detail-and-dashboard-validation) |
| 0.13.0 | Kept three robots, three docks, and the existing maps. Verified the saved-routine lifecycle through the installed actions. [Validation](validation.md#saved-cleaning-routine-validation-in-0130) |
| 0.14.0 | Verified three robots and three docks after restart. Tested dependency review and a temporary routine lifecycle from the installed map card. [Validation](validation.md#floor-plan-and-routine-dashboard-validation-in-0140) |
| 0.15.0 | Preserved the three vacuum entities. A temporary card divided and merged a room, restored the original destination, and was removed. [Validation](validation.md#room-boundary-editor-validation-in-0150) |
| 0.79.0 | Core configuration check and restart passed. The installed map card exercised all four reviewed mission controls on a physical robot. [Validation](validation.md#reviewed-mission-controls) |
| 0.80.0 | Core configuration check and restart passed. The installed card showed the expanded signed history and opened the exact canceled mission's archive. [Validation](validation.md#expanded-cleaning-history) |
| 0.81.0 | Core configuration check and restart passed. The installed card verified all four history filters and opened the same fifteen-day-old archive across both thirty-day filters. [Validation](validation.md#cleaning-history-periods) |
| 0.82.0 | Core configuration check and restart passed. The installed card opened with the same five Smart cleaning recommendations as Android. Hiding and restoring the layer kept that selection. [Validation](validation.md#automatic-smart-cleaning-overlay) |
| 0.83.0 | Core configuration check and restart passed. The installed card displayed the physical robot's active fault after its mission ended and it returned to charge. [Validation](validation.md#household-live-coverage-and-active-errors) |
| 0.84.0 | Core configuration check and restart passed. The installed card showed the five current Android recommendations. Cleaning history showed the requested floor for a report without an archive and the original route and coverage for a completed report. [Recommendations](validation.md#automatic-smart-cleaning-overlay) · [History](validation.md#requested-floor-in-an-unarchived-report) |
| 0.85.0 | Core configuration check and restart passed. The installed card verified that local route recording starts off and can be enabled and disabled for the selected robot. [Validation](validation.md#local-route-recording-replay) |
| 0.86.0 | Core configuration check and restart passed. The installed card retained one saved route with recording off. The signed 3.9 m² vacuum report still showed the native route and coverage controls. [Validation](validation.md#household-vacuum-route-after-clearing-error-48) |
| 0.86.1 | Core configuration check and restart passed. The installed card showed all three robots and retained two local records with recording off. A physical mop-only return stayed pending through the dock wash and was confirmed at 338 seconds. [Validation](validation.md#physical-confirmation-on-0861) |
| 0.104.4 | The installed card recovered the same running mission after a restart. Its corrected two-pass countdown matched Roomba Home. [Validation](validation.md#earlier-room-visits-during-a-two-pass-clean) |
| 0.104.5 | Core configuration check and restart passed during a recharge. The card recovered the same open mission and kept 115:56 of room cleaning time across two reads. [Validation](validation.md#charging-during-the-same-cleaning-mission) |
| 0.104.6 and 0.104.7 | Both upgrades passed the Core configuration check and restart. The three robots and their docks remained registered. The same active run recovered its live route, and 0.104.7 included the earlier vacuuming in the destination timer. [Validation](validation.md#automatic-bin-emptying-between-cleaning-stages) |
| 0.104.8 | The integrated devices remained registered after restart. Three robot entities exposed **Emptying bin during mission**. The selected robot showed the sensor off during a live mopping stage. [Sensor and automation](usage.md#notify-when-the-bin-empties-during-a-mission) |
| 0.104.9 | The configuration check and restart passed. Home Assistant retained three robots, three docks, and 555 entities. The running mission recovered its position stream and drew live estimated coverage. [Live route recording](usage.md#local-route-recording) |

## Troubleshooting

| Situation | Check |
|---|---|
| Integration missing from Add integration | Check the folder path and restart Home Assistant. |
| Credentials rejected | Verify access in Roomba Home and reauthenticate when prompted. |
| New session fails after successful app sign-in | Keep the existing app profile and let the integration retry. [Authentication stages](api.md#authentication) |
| No supported robots found | Verify the robot SKU. Account associations can include unsupported models. |
| Vacuum unavailable | Check the robot's connectivity and wait for a successful poll. |
| Command result unconfirmed | Check the state in Home Assistant or Roomba Home before retrying. |
| Mission paused | Start resumes the same mission. To change modes, cancel that mission first. |
| Start or dock action blocked | Check preparation, bins, tanks, and the problem code. [Problem events](telemetry.md#problems-and-events) |
| Region unavailable | Verify it is still in the active saved map and check the Home Assistant area assignment. |
| Custom card unavailable after upgrading | Check the JavaScript module URL and reload the browser once Core has finished starting. |
| Rate limit or connection failure | Polling follows the provider's Retry-After or the coordinator's backoff. |

Include a description and sanitized Home Assistant diagnostics in issue
reports. Keep HAR files, tokens, private configuration, and map screenshots
out of public reports.
