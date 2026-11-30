# Roomba Home for Home Assistant

<img src="custom_components/roomba_home/brand/icon.png" alt="Roomba Home" width="96" height="96">

One Home Assistant integration for the modern **Roomba Home** and
**iRobot Home (Classic)** generations. One iRobot account connects both
families through their own cloud protocols. Each robot gets a dashboard
card, diagnostics, and controls for its supported capabilities.

| App generation | Verified model | Home Assistant features |
| --- | --- | --- |
| Roomba Home | Max 700 Combo (`X185240`) | Vacuum and mop, smart maps, routines, schedules, history, dock controls, and maintenance |
| iRobot Home (Classic) | Roomba 981 (`R981040`) | Vacuum controls, activity, battery, connectivity, and localized faults |

See the [compatibility matrix](docs/capabilities.md) for the validated SKUs and evidence.

## Quick start

1. In **HACS → Custom repositories**, add `efraespada/ha-roomba-home` as an
   **Integration** and download the latest release. The installation guide
   also covers installing without HACS. [Installation and troubleshooting](docs/installation.md)
2. Restart Home Assistant. Open **Settings → Devices & services → Add
   integration** and select **Roomba Home**.
3. Enter your iRobot account credentials and choose a country. Home Assistant
   suggests its configured country. Both supported families appear in the same
   robot selector. Existing installations can add Classic robots from **Robots
   and maps**. Use **Change country** to update the region on the same entry.
4. Open a robot's device page to find its vacuum, next-cleaning controls,
   sensors, and linked dock. Enable maps in the integration options if you
   want the interactive dashboard.

Keep a backup of the component folder before upgrading. The integration keeps
the existing config entry and entity IDs across upgrades. [Installation and troubleshooting](docs/installation.md)

## Features

- **Robot and dock controls.** Start, pause, resume, cancel, or return to the
  dock. Returning from active cleaning pauses the Max 700 Combo first.
  Select vacuuming, mopping, simultaneous cleaning, or sequential
  vacuuming and mopping where available. Supported models expose suction,
  mop wetness, SmartScrub, passes, carpet boost, and manual dock actions.
  Open **Dock controls** on the floor plan for mop and tray washing,
  drying, bin emptying, and other supported manual dock actions.
  The card shows the reported battery, robot activity, and dock operations.
  These readings, active faults, and compatible controls remain available
  when a floor plan cannot load or maps are disabled.
  Skip the current destination when Roomba reports a supported mission.
  Adjust the robot's **Voice volume** and **Child and pet lock** from its
  device page. On the linked dock, configure mop wash temperature, wash
  frequency, automatic solution dispensing, drying duration, and when the
  dock empties the robot's bin. Choose after each routine, every 25 or
  50 m², or set a custom area threshold.
  [Robot settings](docs/usage.md#robot-settings) · [Dock settings](docs/usage.md#dock-settings)
- **Robot help.** Review the Max 700 Combo first-clean checklist and open
  Roomba's owner’s manual and setup guides from the card. Look up error,
  charging, and start-refusal codes and see linked articles for recognized
  current problems. [Robot help and automation example](docs/usage.md#robot-help)
- **Room and zone cleaning.** Select regions and review the robot and
  destinations before sending a command. **Clean everywhere** starts a new
  run across the robot's reachable area after confirmation. Zoom in to see
  keep-out areas, no-mop areas, virtual walls, detected carpet, dock locations,
  and the observed route. Supported maps also have a rotatable 3D view.
  The integration exposes actions for selecting regions, estimating planned duration,
  and vacuuming a verified point within a room. Supported robots can vacuum
  and then mop a selected destination in the same mission.
- **Saved floors.** Start a mapping-only run and see when it is active or
  paused. Review and remove a saved floor from the card. [Mapping and floor removal](docs/usage.md#map-a-floor)
- **Mission progress and history.** See the reported phase, mode, cleaned area,
  elapsed time, connectivity timestamp, and recent position. The last
  mission includes outcomes, area values, and pass counts for reported
  rooms and zones.
  A long final return stays pending while Roomba reports travel to the dock
  and any later pad wash. Home Assistant confirms only after the robot is
  docked and the mission has ended. [Command results](docs/usage.md#command-confirmation)
  Fresh timeline replies add the current stage, its reported start time,
  in-progress measurements, and the selected destinations with their
  requested preferences and observed outcomes. See each destination's
  accumulated cleaning time across passes and pauses. Saved zones show
  the current pass during cleaning and the number of passes confirmed
  by completion events.
  Saved zones also show their reported target size and the area cleaned in
  those completed passes, both in square metres.
  The live route distinguishes travel, vacuuming, and mopping, including
  simultaneous vacuuming and mopping. The latest reported route activity
  is available as a Home Assistant sensor. A continuous Roomba subscription
  updates the map marker between state polls. The marker follows consecutive
  reported positions through turns and can recover earlier route segments
  when a viewer joins midway through a mission. **On mapped carpet** appears
  when the latest position falls inside a carpet on the active floor.
  For robots with several saved maps, **Follow active floor** switches to
  the floor Roomba identifies for the current mission.
  **Estimated coverage** shades where Roomba reports vacuuming and mopping,
  with separate filters for both activities.
  **Temporary obstacles** marks detections reported during the current run.
  Browse recorded cleaning reports with the mission's own coverage, route,
  timeline, and 3D floor plan. Hide travel, cleaning paths, or coverage
  independently and see zones and restrictions saved in the archived map.
  When an archived map is unavailable, a signed cleaning order can supply
  the requested floor revision and highlight its intended destinations.
  The timeline includes the end of the run and reported fault codes. **Recorded
  bin emptyings** shows Roomba's count separately from the dock stage.
  Directed reports include the requested order and preferences, plus the
  reported outcome and recorded cleaning time for each destination.
  [Cleaning history](docs/usage.md#cleaning-history) ·
  [Verified live pass example](docs/validation.md#live-saved-zone-passes)
- **Room cleaning scores.** View Roomba's reported score, mission timestamps,
  and suggested settings for each matched room on the active floor.
  The map automatically highlights the rooms Roomba selects for **Smart
  cleaning** in amber and refreshes the layer while the dashboard is open.
  Use **Recommended rooms** to hide or show it.
  Opening the recommendation from **Quick routines** loads those rooms and
  their settings for review.
  [Room cleaning scores](docs/usage.md#room-cleaning-scores)

  ![Amber Cleaning recommended map key in Home Assistant](docs/screenshots/roomba-recommended-rooms-key.png)

- **Routines and schedules.** List, create, edit, duplicate, and remove supported
  cleaning routines from the floor plan. Set the order and cleaning profile
  for each room, zone, or supported furniture target. Use **Move earlier**
  and **Move later** to order the saved list. Set a routine's icon and color
  when creating or editing it. Let Roomba choose the
  order for rooms and saved zones and see its saved duration estimate when
  available. Apply Light, Normal, or Deep to a single
  destination or the entire selection on the supported Max 700 Combo.
  Apply Roomba's **Smart recommendations** to each eligible room, or apply
  them across an ordered draft. Inspect and reuse individual variants of
  Roomba's remembered settings for each area. Preview the duration before
  saving. Edit supported routines created in Roomba Home. Load recent and
  suggested routines and run a reviewed draft. Use **Manage schedules** in **Routines** on the floor
  card to manage weekly and one-time cleanings, including the order, mode,
  and settings for each room, saved zone, or supported furniture target.
  Review map dependencies before
  editing destinations.
  [Saved routine actions](docs/usage.md#saved-cleaning-routines) · [Cleaning schedules](docs/usage.md#cleaning-schedules)
- **Maintenance and alerts.** Open **Maintenance** to see part usage bars,
  remaining hours or cycles, and links to iRobot's shop and care guides.
  Expand **About this part** for an explanation of its role and care. Review
  and reset a supported counter after servicing a part. Automate robot and
  dock problem alerts and mission-finished events. [Maintenance and parts](docs/usage.md#maintenance-and-replacement-parts)
- **Device settings.** Open **Device settings** on the card to rename the
  robot, choose an installed voice, adjust voice volume and the child and
  pet lock, or set the linked dock's emptying, washing, and drying options.
  Home Assistant shows the serial number and activation date reported by Roomba.
  Use **Download voices** to browse the catalog and review a voice
  installation, including any voice it will replace. Review **Locate robot**
  and **Reboot robot** in the same panel.
  Open **Robot software** on the card to see the installed robot and dock
  versions, the last robot update, and Roomba's catalog status.
  [Robot setting actions](docs/usage.md#robot-settings) · [Activation date](docs/usage.md#robot-activation-date) · [Software status](docs/usage.md#robot-software-status)
- **Multiple robots.** Choose the robots to manage in a single account.
  Preferences and entity IDs survive deselection and re-enabling.

Capabilities and entity availability depend on the robot and dock. **Connected**
and the connectivity timestamp reflect the values reported by Roomba. The
optional **Last cloud read** sensor records when Home Assistant read the account.
[Telemetry reference](docs/telemetry.md)

Expand **Device settings → Connection** on the map card to compare those
timestamps and see the reported connection code. For example, a newer
cloud read can confirm Roomba still reports the robot as disconnected.
[Connection controls and readings](docs/usage.md#robot-settings)

![Connection status and code on the installed Home Assistant card, with household timestamps redacted](docs/screenshots/roomba-connection-details.jpg)

## Dock settings

Open the robot's linked dock in Home Assistant to set its automatic
emptying frequency. Use **Auto-empty area** when you want a custom
threshold. [Dock settings and automation example](docs/usage.md#dock-settings)

![Dock settings on the installed Home Assistant card](docs/screenshots/roomba-device-settings.jpg)

![Auto-empty frequency selector set to Every 25 m² on the installed Home Assistant dock](docs/screenshots/roomba-dock-auto-empty.png)

![Dock controls in the installed Home Assistant map card, with mop drying in progress](docs/screenshots/roomba-dock-controls.jpg)

![Battery and active dock operation shown by the installed Home Assistant card during the map fallback trial](docs/screenshots/roomba-robot-status.jpg)

## Robot voices

In **Device settings**, open **Download voices** to review a language before
installing it. [Voice settings and automation examples](docs/usage.md#robot-settings)

![Voice installation review on the installed Home Assistant card](docs/screenshots/roomba-voice-download.jpg)

## Locate and reboot

Open **Device settings** on the robot's map card to review **Locate robot**
or **Reboot robot**. The card reports a successful reboot after the robot
disconnects and reconnects. [Robot settings](docs/usage.md#robot-settings)

![Locate and reboot controls with a confirmed reconnection on the installed Home Assistant card](docs/screenshots/roomba-robot-actions.jpg)

## Maintenance and diagnostics

Parts at their service limit appear as reminders on the robot's card.
Select a reminder to open **Maintenance**, or dismiss it for this card view.

![Roller mop reminder and dismissal on the installed Home Assistant card](docs/screenshots/roomba-maintenance-reminder.jpg)

Open **Maintenance** to check a part's usage, remaining time, and care
instructions. [Maintenance and parts](docs/usage.md#maintenance-and-replacement-parts)

![Filter usage, remaining hours and expanded care guidance in the installed Home Assistant card](docs/screenshots/roomba-part-guidance.jpg)

![Filter counter review in the installed Home Assistant maintenance panel](docs/screenshots/roomba-maintenance-reset.jpg)

![Robot activation date sensor in Home Assistant diagnostics](docs/screenshots/roomba-activation-date.jpg)

![Robot and dock versions, last update, and Roomba catalog status in Home Assistant](docs/screenshots/roomba-robot-software.jpg)

## Cleaning history

![Installed Home Assistant report excerpt showing a bin emptying stage with zero recorded emptyings](docs/screenshots/roomba-history-emptying.png)

Open the **History** view to inspect the reported
outcome, measurements, and timeline. Choose **Last 30 days** for older
reports. Turn on **Include short canceled runs** in either period for
reports Roomba leaves out of its usual history list.

![Expanded-history checkbox selected on the installed Home Assistant card](docs/screenshots/roomba-expanded-history-filter.png)

Enable **Local route recording** to keep live positions for future runs
on this Home Assistant. After Core restarts, the live card can recover
earlier positions and coverage for the same still-active mission.
The card can also show a locally recorded route and
estimated coverage when Roomba's mission archive is unavailable and the
matching floor revision is readable from Roomba or a **Map backup**.
[Local route recording](docs/usage.md#local-route-recording) ·
[Installed recovery trial](docs/validation.md#restoring-coverage-during-an-active-mission)

![Installed Home Assistant card showing recording off and one saved route](docs/screenshots/roomba-local-route-recording.jpg)

When Roomba includes a mission archive, the report can show its
activity-tagged route and coverage. Toggle **Furniture** and **Temporary
obstacles** independently to inspect the recorded floor in 2D or 3D.
A mop-only household test verified the native mopping layer after the robot returned.
[Mop-only validation](docs/validation.md#household-mop-only-route-and-return)

![Native mopping legend in an archived Home Assistant report](docs/screenshots/roomba-archived-mopping.jpg)

![Furniture and temporary obstacle controls in the installed Home Assistant history map](docs/screenshots/roomba-recorded-map-layers.jpg)

Expand **Results by area** to
see the reported target size and the area measured in completed passes for
a saved zone. In a verified two-pass vacuum run, Roomba reported a 2.51 m²
target, 2.69 m² across the passes, and a separate mission total of 2.79 m².
[History controls](docs/usage.md#cleaning-history) ·
[Two-pass trial](docs/validation.md#saved-zone-area-measurements)

## Robot help

![Robot help panel isolated from the installed Home Assistant card with Charging error 101 selected](docs/screenshots/roomba-robot-help.png)

![First-clean preparation checklist isolated from the installed Max 700 Combo help panel](docs/screenshots/roomba-first-clean.png)

## Roomba dashboard

The compact robot card shows activity and battery for both app generations.
Classic robots also get start, pause, resume, stop, and return-to-dock
controls and a localized fault banner with guidance for documented errors.
[Classic dashboard setup](docs/usage.md#classic-roomba-controls)

<p>
  <img src="docs/screenshots/roomba-classic-controls.png" width="304" alt="Classic Roomba 981 card while paused, with resume, stop cleaning, and return to dock">
  <img src="docs/screenshots/roomba-classic-error.png" width="304" alt="Classic Roomba 981 card with docking error 18 and guidance to check power and clear the path">
</p>

These 320px viewport previews use synthetic Classic robot state.

For a modern robot, the card shows a floor preview and
[clean-water, dirty-water, and dust-bag indicators](docs/usage.md#dock-supply-indicators)
for compatible docks. Error and maintenance banners can appear together;
additional errors and care tasks
remain available under **Other alerts**. The maintenance shortcut opens the
affected part and its care instructions. Enable
[one-tap cleaning](docs/usage.md#one-tap-cleaning) to review the selected routine's
destinations, modes, order, and estimate before starting it. Current missions
replace routine selection with mission controls.

Use the direct **Map**, **Routines**, **History**, and **Settings** links.
The workspace brings together the interactive floor plan,
cleaning programs, reports, dock actions, maintenance, and device settings.
Both cards follow each user's Home Assistant language automatically.
English, Spanish, French, German, and Italian are included.

See the [complete dashboard example](docs/usage.md#compact-roomba-dashboard)
to add multiple robots and use Home Assistant's back navigation between the
overview and the robot's workspace.

<p>
  <img src="docs/screenshots/roomba-mobile-summary.png" width="320" alt="Spanish compact card with an error, a maintenance reminder, a floor preview, and the selected routine on the start button">
  <img src="docs/screenshots/roomba-mobile-map.png" width="320" alt="Spanish robot summary, map view, and touch controls at 320 pixels">
  <img src="docs/screenshots/roomba-mobile-settings.png" width="320" alt="Spanish Settings view with robot, dock, and maintenance controls at 320 pixels">
</p>

The mobile previews above show the 0.107.0 layout with synthetic data.
The subsequent [UI audit corrections](docs/ui-ux-audit.md) simplify this layout.

![Roomba Home card with an interactive floor plan, live path, region selection, and per-room outcomes](docs/screenshots/roomba-map-live.png)

![Roomba Home card showing the robot and selected areas in the confirmation dialog](docs/screenshots/roomba-map-confirm.png)

![Saved routine editor with cleaning order and per-area settings](docs/screenshots/roomba-routines.png)

Screenshots use a synthetic floor plan and mission.

The displayed floor offers **Last recorded cleaning** when a recent Roomba
report identifies that floor and contains measured cleaning area. Open it
to review the matching report. **Floor details** shows when Roomba created
the map and last updated its revision. [Floor dates and automation example](docs/usage.md#floor-activity)

![Floor activity in the installed Home Assistant card, with household dates hidden](docs/screenshots/roomba-floor-activity.jpg)

1. Enable **Show saved floor plans and live room updates** in the integration
   options. This also creates the native floor plan image and live room sensors.
2. Add `/roomba_home/roomba-home-map-card.js?v=0.108.0` as a **JavaScript module**
   in **Settings → Dashboards → Resources**. Update the version in the URL after each upgrade. Enable Advanced
   Mode in your user profile if Resources is hidden. [Home Assistant resource setup](https://contributors.home-assistant.io/frontend/custom-ui/resources/)
3. Add a manual card with your robot's vacuum entity.

```yaml
type: custom:roomba-home-map-card
entity: vacuum.example_robot
```

An existing `custom:roomba-home-map-card` opens the **Map** view by default.
Set `view` to `routines`, `history`, or `settings` to open another view first.
One resource supplies both card types.

Home Assistant renews Roomba's live map during active missions. The card
shows reported movement and estimates coverage for the observed cleaning
mode. Open **Map layers** and toggle **Vacuum** or **Mop** to inspect coverage.
[Side-by-side mopping trial](docs/validation.md#side-by-side-live-mopping)

![Travel and mopping legend from a live household Home Assistant map](docs/screenshots/roomba-live-mopping.jpg)
![Separate vacuum and mop coverage controls on the installed map card](docs/screenshots/roomba-live-coverage-controls.jpg)

- **Review selection** shows the robot and destinations before cleaning with
  the next-cleaning preferences saved in Home Assistant.
- **Clean a point** marks a spot inside a room in the overhead or 3D view.
  Choose a supported cleaning mode and review the mode, room, and marked point
  before starting. You can also enter the position with the keyboard.
  During a run, the card marks the point and mode reported by Roomba.
  [Point cleaning](docs/usage.md#clean-a-map-point)
- **3D view** shows reported walls and optional furniture on an angled floor
  plan. Drag to pan, pinch to zoom on touch screens, and rotate the camera with
  **⟳**. Use **Show furniture** to toggle the furniture layer. Room and zone
  selection works in both views. The editor temporarily uses the overhead
  view when you place or change an object.
- **Floor settings** renames the selected floor or rotates it in 90° steps.
  Choose **Rotate floor** and **Rotate right 90°**, then review and save the
  preview. The saved orientation also applies to the Home Assistant floor image.
- **Map a floor** shows how to prepare the robot and the rooms before
  starting a mapping-only run. To recreate the selected floor, open
  **Remove floor**, review the routines and schedules linked to that floor,
  and choose **Remove and start mapping**. The review includes schedule
  activation. In a Max 700 trial, Roomba removed both linked programs from
  its lists when their floor was removed.
  [Mapping and floor replacement](docs/usage.md#map-a-floor) ·
  [Linked program trial](docs/validation.md#floor-removal-and-linked-programs)
- **Map backups** stores a local copy of the current floor for that Roomba.
  Browse saved revisions offline, pin important versions, export a backup,
  or enable automatic snapshots before map edits and removal. Review and
  restore the recorded name, orientation, and cleaning zones on the current
  floor. Recover room names and types for rooms with matching boundaries.
  Recover keep-out and no-mop zones, virtual walls, and furniture
  placements from a backup. Recover missing furniture and zone destinations
  in compatible routines or schedules, including their cleaning order and
  per-area settings. After remapping a floor, use **Recreate a saved
  program** to assign each backed-up destination to an area on the new floor
  and open the saved profiles in the editor. Recreated schedules start disabled.
  [Map backups](docs/usage.md#local-map-backups) ·
  [Installed recovery trial](docs/validation.md#recreating-programs-from-a-retired-floor)
- **Edit rooms** divides a room, merges two adjacent rooms, and edits room
  names and types on a supported Max 700 floor plan. Choose **Divide a
  room**, select the room, then use **Place divider on map** to pick two
  points. To undo the split, choose **Merge rooms** and select both adjacent
  rooms on the map or in the lists. Review the highlighted rooms before
  saving.
- **Edit cleaning zones** creates, renames, moves, resizes, or removes a
  rectangle on a supported floor plan. Choose two opposite corners on the map
  or enter their coordinates. On supported Max 700 maps, the saved rectangle
  becomes selectable once Roomba confirms the active map revision.
  [Saved-zone editor validation](docs/validation.md#immediate-saved-zone-selection-in-0250)
- **Edit restrictions** creates, moves, resizes, or removes keep-out zones,
  no-mop zones, and virtual walls. Choose **No-mop zone** and draw a
  rectangle to protect a rug. For a barrier across a doorway, choose
  **Virtual wall → Place wall on map**, pick its two endpoints, then review
  and save. You can also enter the coordinates with the keyboard.
  [Restriction editor](docs/usage.md#edit-map-restrictions)
- **Show furniture** displays saved and detected objects. In **Edit
  furniture**, choose **Chair**, place its center, enter its width and
  depth, and check the rotation preview before saving.
- **Select all rooms** adds the rooms on the displayed floor. Pick a
  supported furniture object on the map or open **Furniture destinations**.
  **Deselect all rooms** keeps the selected furniture and zones.
- **Customize cleaning** opens a one-off draft from **Review selection**.
  Set each area's mode and preferences, check the order, then confirm the
  start. **Save as routine** carries the same draft to the routine editor.
  [One-off cleaning](docs/usage.md#customize-a-one-off-cleaning)
- **Quick routines** opens saved, recent, and recommended routines from the
  floor plan. Review the destinations, adjust their settings, and confirm
  the start. The current saved routine stays available for later use.
  [Quick routines](docs/usage.md#quick-routines-from-the-floor-plan)
- **Current mission** shows the robot's reported phase, mode, time since
  start, and cleaned area above the map. Point cleaning and whole-floor
  cleaning also show a summary when Roomba reports an active mission.
  Active mission and dock errors stay visible while Roomba reports them,
  including after a mission ends. The card keeps each error with its source.
  [Current mission readout](docs/usage.md#current-mission-readout)
- **Mission controls** pause or resume the active mission and let you
  review cancellation or return to the dock from the same card.
  [Control the current mission](docs/usage.md#control-the-current-mission)
- **Manage routines** opens the saved routines list. Select areas on the map
  before opening it to prefill a new routine. Add furniture, rooms, or zones,
  set their individual cleaning preferences, and arrange them in order.
  Choose **Run saved routine** to review and start a supported routine.
  Choose **Use in schedule** to copy an ordered selection of rooms, saved
  zones, or furniture into a new schedule. [Schedules](docs/usage.md#cleaning-schedules)
- **Review map dependencies** shows known saved routines and schedules for
  the selected areas. It flags entries with unresolved destinations.
- **Last mission by area** shows reported outcomes, area values, and pass
  counts for rooms, zones, and furniture. **Current mission measurements**
  appears when Roomba supplies a fresh timeline report.
  [Physical run and installed card validation](docs/validation.md#ordered-furniture-completion-and-area-results-in-0230)
- **Planned order** shows how many destinations Roomba has finished and
  which destination it is approaching or cleaning during a directed run.
  It displays each destination's requested settings and reported pass count
  when Roomba supplies them. An unordered run shows **Selected destinations**.
  The card and **Estimated cleaning time remaining** sensor show an
  approximation when Roomba provides a matching estimate for each remaining
  destination. The card refreshes the countdown between robot updates and
  holds the estimate during a confirmed pause in a timed room. After
  resuming, the timer still accounts for the room time already reported.
  If Roomba reports leaving and re-entering the same room, the estimate
  also includes the earlier verified visits.
  If Roomba's motion state updates first, the affected row shows
  **Waiting for Roomba update** while Home Assistant requests the new stage.
  [Live progress and automation example](docs/usage.md#telemetry-progress-and-problems)
- The status and current mission readout show **Charging during mission**
  when Roomba reports charging with the cleaning cycle still open. The
  **Docked during cleaning** binary sensor can trigger automations, and the
  room row keeps the verified cleaning time up to the trip to the dock.
  The remaining estimate returns when Roomba reports another active
  room stage and uses the accumulated cleaning time. After completion,
  **History** shows the recharge count and duration from Roomba.
  [Current mission readout](docs/usage.md#current-mission-readout) ·
  [Low-battery trial](docs/validation.md#charging-during-the-same-cleaning-mission)
- **Emptying bin during mission** keeps the current route and destination
  progress visible when Roomba empties the bin in the middle of a run.
  The robot's binary sensor of the same name can trigger automations.
  In a **Vacuum then mop** run, the room timer includes its earlier
  vacuuming when Roomba reports the completed pass and bin emptying.
  [Sequential cleaning trial](docs/validation.md#automatic-bin-emptying-between-cleaning-stages)
- **Skip current area** asks for confirmation while Roomba reports the
  current destination. The mission history shows the skipped area.
  [Skip control and automation example](docs/usage.md#skip-the-current-destination)

![Paused directed cleaning estimate in Home Assistant](docs/screenshots/roomba-paused-cleaning-estimate.jpg)
![The room countdown after resuming in Home Assistant](docs/screenshots/roomba-resumed-cleaning-estimate.jpg)
![Accumulated room time during two-pass vacuuming in Home Assistant](docs/screenshots/roomba-two-pass-cleaning-estimate.jpg)
![Home Assistant reporting a recharge during the active mission](docs/screenshots/roomba-charging-during-mission.jpg)
![Home Assistant binary sensor for an open mission at the dock](docs/screenshots/roomba-docked-during-cleaning.jpg)
![Accumulated room time during a sequential vacuum and mop run in Home Assistant](docs/screenshots/roomba-sequential-room-time.jpg)

[Physical pause and resume trial](docs/validation.md#timeline-updates-on-pause-and-resume) ·
[Two-pass vacuum comparison](docs/validation.md#earlier-room-visits-during-a-two-pass-clean)

Roomba reports the live path and room progress. The Android trial showed
remaining minutes and battery percentage during a directed vacuum run.
A mission-wide cleaning percentage remains unverified.
[Map and mission details](docs/usage.md#interactive-floor-plan) ·
[Map editor SDD](specs/009-map-zone-editor.md)

After dividing a room, either result is available to select from the active
map. A merge removes the second room from the card as soon as the merged map
is active. [Room edit validation](docs/validation.md#installed-room-editor-validation-in-0220)

To vacuum and then mop a particular destination, select **Vacuum then mop**
for that area in a routine. The map card tracks the active destination, and
mission history reports the completed cleaning modes.
[Directed sequence validation](docs/validation.md#directed-vacuum-then-mop)

![Divider controls in the installed Home Assistant card](docs/screenshots/roomba-room-editor.jpg)

![Rotation preview controls in the installed Home Assistant card](docs/screenshots/roomba-floor-rotation.jpg)

![Room name and type controls in the installed Home Assistant card](docs/screenshots/roomba-room-name-editor.jpg)

![Cleaning zone controls in the installed Home Assistant card](docs/screenshots/roomba-zone-editor.jpg)

![Restriction controls in the installed Home Assistant card](docs/screenshots/roomba-restriction-editor.jpg)

![Furniture controls in the installed Home Assistant card](docs/screenshots/roomba-furniture-editor.jpg)

![Ordered furniture routine with separate suction settings in Home Assistant](docs/screenshots/roomba-furniture-routine.jpg)

![Floor removal review listing a test routine and an enabled test schedule in the installed Home Assistant card](docs/screenshots/roomba-floor-removal-programs.jpg)

![A backed-up routine with two saved areas assigned to a room and furniture in the installed Home Assistant card](docs/screenshots/roomba-rebuild-program-destinations.jpg)

## Copyable examples

Replace the example entity IDs with the ones shown on your devices. Use
**Developer tools → Actions** to try a single action. Put the same actions in
a script or automation to reuse them.

### Mop with a saved wetness setting

Add this sequence to a Home Assistant script. Start on an idle robot. A start
request on a paused robot resumes its existing mission.

```yaml
sequence:
  - action: select.select_option
    target:
      entity_id: select.example_robot_next_cleaning_mode
    data:
      option: mop
  - action: number.set_value
    target:
      entity_id: number.example_robot_next_wetness_level
    data:
      value: 2
  - action: vacuum.start
    target:
      entity_id: vacuum.example_robot
```

The mode options are `vacuum`, `mop`, `vacuum_mop`, and `vacuum_then_mop`
where supported. [Cleaning modes and preferences](docs/usage.md#choose-a-cleaning-mode-and-preferences)

### Vacuum one room and mop another

Run `roomba_home.list_cleaning_regions` for the vacuum and copy IDs from its
response. Select rooms or saved zones on the same active map in the order you
want to clean them.

```yaml
action: roomba_home.clean_regions
target:
  entity_id: vacuum.example_robot
data:
  regions:
    - id: example_map:rid:entryway
      mode: vacuum
      suction_level: 2
    - id: example_map:rid:kitchen
      mode: mop
      wetness_level: 2
```

You can also assign vacuum regions to Home Assistant areas and use
`vacuum.clean_area`. [Region and dock actions](docs/usage.md#rooms-zones-and-dock)

### Mop around a point

Copy the room ID from `roomba_home.list_cleaning_regions`. Coordinates are
fractions of that room's bounding rectangle. Use the map card to pick and
review the point visually.

```yaml
action: roomba_home.clean_point
target:
  entity_id: vacuum.example_robot
data:
  region_id: example_map:rid:kitchen
  x: 0.4
  y: 0.55
  mode: mop
```

### Run a saved routine

Choose **Manage routines** to save the ordered destinations and their profiles.
Use **Appearance** to pick a color and enter an emoji for the saved routine.
Open an area's remembered settings, then choose **Remembered by Roomba** under
**Cleaning preset** to copy the compatible settings into the draft.
To choose a specific variant, open **Roomba's remembered settings** and
select **Use these settings** next to it.
Use **List cleaning routines** to find the assigned routine ID.

```yaml
action: roomba_home.run_cleaning_routine
target:
  entity_id: vacuum.example_robot
data:
  routine_id: "0123456789abcdef0123456789abcdef"
```

[Routine actions and examples](docs/usage.md#saved-cleaning-routines)

### Create a weekly schedule in the disabled state

```yaml
action: roomba_home.create_cleaning_schedule
target:
  entity_id: vacuum.example_robot
data:
  name: Weekday kitchen
  weekdays: [1, 3, 5]
  time: "08:30"
  regions:
    - id: example_map:rid:kitchen
      mode: vacuum_then_mop
```

Review the returned schedule ID and weekday/time before using
`roomba_home.set_cleaning_schedule_enabled`. The action uses ISO weekdays,
where Monday is `1`. [Schedules and saved routine examples](docs/usage.md#cleaning-schedules)

### Notify Home Assistant when a mission finishes

```yaml
alias: Roomba mission finished
triggers:
  - trigger: state
    entity_id: event.example_robot_mission_finished
conditions:
  - condition: template
    value_template: >-
      {{ trigger.from_state is not none and trigger.to_state is not none and
         trigger.from_state.state != trigger.to_state.state and
         trigger.to_state.attributes.get('event_type') == 'mission_finished' }}
actions:
  - action: persistent_notification.create
    data:
      title: Roomba mission finished
      message: >-
        Result: {{ trigger.to_state.attributes.get('outcome') or 'Unknown' }}
mode: queued
```

This event follows Roomba's mission history. It can arrive after the robot has
docked. [Robot and dock problems](docs/telemetry.md#problems-and-events) ·
[Mission finished event](docs/telemetry.md#mission-finished-event)

## Documentation and development

- [Documentation index and coverage](docs/index.md)
- [Installation, account country, and upgrades](docs/installation.md)
- [Supported models and capability matrix](docs/capabilities.md)
- [Usage, entities, and actions](docs/usage.md)
- [Roomba API, domains, endpoints, and payloads](docs/api.md)
- [Architecture and data models](docs/architecture.md)
- [Telemetry, error codes, and events](docs/telemetry.md)
- [Household verification and known limits](docs/validation.md)
- [Development and testing](docs/development.md)
- [Specification catalog](specs/CATALOG.md)
- [Roadmap](docs/roadmap.md)
- [Release notes](CHANGELOG.md)
- [Privacy and captures](SECURITY.md)

The project follows the architecture of [My Verisure](https://github.com/efraespada/my_verisure)
and the SDD structure from [vypdev/copilot](https://github.com/vypdev/copilot).
Automated tests use synthetic devices and maps. The full adapter suite runs
with Home Assistant's test harness.
