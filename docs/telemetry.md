# Telemetry, progress, and problems

Each robot has a device with its own sensors, binary sensors, and events.
When the robot reports a recognized dock, a child device groups its controls,
maintenance data, and problem events. Existing entity IDs are preserved.

**Last cloud read** records when Home Assistant received a fresh state or
connectivity reply for that robot. It is disabled by default to avoid recording
every poll. **Last Roomba connectivity update** is the provider timestamp for the
attribute that determines the connection state. It uses `connectedv2` when
valid and `connected` as the fallback. It stays readable when Roomba explicitly
reports a disconnection. Missing or invalid metadata leaves the sensor unknown.
Both sensors use Roomba data.

On the map card, open **Device settings** and expand **Connection** to see
these readings together without enabling the **Last cloud read** sensor.
The card shows the reported status and connection code separately, retains
the last available timestamps during a cloud outage, and follows each
diagnostic entity's read permissions. The supported shadow provides cloud
connectivity. The observed fields do not provide Wi-Fi signal level, channel,
or access point identity. [Card usage](usage.md#robot-settings)

## What can be consulted

- Mission activity, phase, cycle, operating mode, origin, area, start time,
  elapsed time, number, and conditions that prevent a start.
- Robot battery, connectivity, installed bins and tanks, detected mop, firmware
  and module versions, and operating, charge, and mission counts.
- Dock emptying, refilling, washing, drying, firmware, capabilities, and error
  codes.
- Reported settings for suction, mop wetness, passes, carpet boost, volume,
  child lock, eco charging, automatic emptying, detergent, washing, drying,
  voice language, and schedule count.
- Consumable usage percentage, quantity remaining, and count used.
- Problem status and a problem event entity with codes by source.
- History counts and the last mission's origin, start, end, active, paused, and
  charging times, recharge and emptying counts, duration, area, and terminal
  error when reported. The terminal error remains available after return to the
  dock and changes with the next recorded mission.
- **Last recorded mission command** identifies regular cleaning, spot cleaning,
  and cleaning a map point. **Last recorded mission destination** distinguishes
  the whole floor, rooms or zones, a map point, and the current position.
  It reports the count of recognized regions in `region_count`.
- Active map, room, and zone counts. **Map data available** reports the success
  of the last read. Known area associations survive a failed read, with counts
  unknown until the next successful read.
- Local and cloud schedule counts and the next active cloud start. Weekly
  and one-time entries use Monday as day 1. The next start requires a
  valid robot time zone and a known occurrence. The cloud schedule count
  publishes weekly times and one-time summaries. A one-time occurrence
  is anchored by its provider creation timestamp.
- Mop presence, dock maintenance, clean water, and consumable alerts. Clean
  water alerts use refill and mop-wash codes.

Missing or invalid fields remain unknown. A valid zero or false is preserved.
Negative remaining quantities are unavailable. The observed catalog disables the
dust bag counter. **Cleaning history available** and **Roomba Home schedules
available** report whether the source was read successfully. A successful empty
response leaves the count at zero. A failed read leaves the count unknown.

## How to interpret progress

The robot reports cleaned area in square feet, converted to m². The elapsed
time includes pauses and the return to the dock. It measures elapsed time since
mission start. **Docked with active cleaning** tracks a `charge` phase with an
open cleaning cycle. The card shows **Charging during mission** in both
its phase and robot status. The vacuum stays `docked` while polling
continues at the active rate. Physical recharge and resume remains a
separate test.
[Max 700 recharge and resume](https://homesupport.irobot.com/articles/en_US/Knowledge/70501)

**Emptying bin during mission** turns on when the robot reports a bin
evacuation with its cleaning cycle still open. If Roomba switches to its
generic `evac` cycle, Home Assistant requires the same mission number and
start time previously seen while cleaning. An evacuation with no matching
mission reads unknown. This sensor belongs to the robot with a compatible
evacuation dock. [Automation example](usage.md#notify-when-the-bin-empties-during-a-mission)

The most recent historical result includes `mode_statistics`, duration and
area by mode, and whether the run began at the dock. Total duration, active
duration, and per-mode readings measure different intervals.

Each opt-in floor image exposes `floor_created_at`,
`floor_revision_updated_at`, and `floor_last_cleaning_at`. These attributes
come from Roomba's map inventory and standard mission history. Last
cleaning requires a report with measured area and one clearly identified
floor. They can update independently of the image itself.
[Floor activity and example](usage.md#floor-activity)

Enable **Show saved floor plans and live room updates** in the integration
options to add a native image for each active, visible saved map. For a robot
with one such map, the image can show the observed mission path and heading.
**Current room** requires a current position that falls strictly inside exactly
one labeled room. **Last live position update** is the timestamp supplied by
Roomba. **Last live route activity** reports the latest recognized activity
along the route, with states `traveling`, `vacuuming`, `mopping`, and
`vacuum_mop`. A different configured cleaning mode can remain selected
while the robot travels to or from an area. **On mapped carpet** compares
the latest position to Roomba's saved carpet polygons on that floor.
It is unknown without a classified carpet layer or a position on the
matched floor. This reading describes location relative to the saved
map. The **Carpet boost** setting reports the configured preference.
The live sensors and position
marker expire at the provider deadline. An active mission's earlier route
can remain until the mission ends. The image leaves gaps in the drawing
when consecutive positions are unavailable. Home Assistant can record room
names and route activity when this feature is enabled. Floor geometry and
positions are omitted from diagnostics.
The continuous position subscription updates the room, route activity, and
position timestamp independently of state polling. The floor card animates
between adjacent reported positions and leaves the route open at a missing
sample. With reduced motion enabled, the marker updates directly.
Its **Estimated coverage** layer accumulates vacuum and mop footprints for
the current mission and clips the display to the floor's rooms. Coverage
uses Roomba's reported activity and retains gaps where a path is unavailable.
The **Mission area** sensor continues to expose Roomba's reported area.
Floor plan labels use bundled Noto Sans. The image can shorten labels to fit
within a room or omit them when no placement fits. The current-room sensor
keeps the full name reported by Roomba.

**Last mission rooms** counts rooms with a recorded outcome or measurement.
Its `rooms` attribute includes the provider outcome and code, pass count,
and reported area and total area. A later room result supersedes an earlier
one for the same room and revision. Labels appear only with map opt-in and an
exact match in the current associated map inventory. Room area values retain
their provider units, which have yet to be verified.

**Last live timeline update** appears after a matched active-mission reply.
The `stage_started_at` attribute contains the reported UTC start of the
recognized current stage when that timestamp falls inside the mission.
Its `stage`, `rooms`, and `active_rooms` attributes expose the recognized
stage, final room results, and in-progress room measurements. The
`zones` and `active_zones` attributes preserve the equivalent zone and
furniture measurements. The **Zones and furniture in the last mission**
sensor exposes completed-mission results separately as `zones`.
`active_zones` includes `current_pass_number` for an open saved-zone event
matched to the current stage. This number starts at one. `pass_count`
preserves the reported index.
For a signed saved-zone destination, `target_area_m2` reports Roomba's
target size. `completed_passes_area_m2` sums the area measured in confirmed
passes. Both are optional and use square metres. The raw fields `area`
and `total_area` remain available in each reported result.
Labels depend on map opt-in and the availability of the relevant revision.
The integration requests a timeline at most once per 45 seconds for a mission
and treats it as stale after 100 seconds. The timestamp, stage, and results
clear on a mission change or after expiry. Bounded position polling still
provides updates if the continuous subscription is unavailable.

**Completed destinations in the current mission** counts the destinations
with a finished outcome in the same active timeline. Its `total`,
`ordered`, and `destinations` attributes describe the provider's
declared targets and their statuses, with names and requested cleaning
modes when available. A destination can also include `requested_settings`
from its command and `reported_pass_count` from its timeline event. The
verified current saved-zone destination includes `current_pass_number`.
Omitted command preferences use the robot's defaults. Unfinished, skipped,
and revisited destinations
keep a separate status. Whole-floor and point runs have their own views.
The count becomes unknown after the mission ends or the report expires.

**Estimated cleaning time remaining** combines the provider's planned
duration for each directed room with the live mission stage and its time.
The state is in seconds. The `estimated_duration_seconds` attribute is
available for a complete plan. Remaining time is approximate and may
differ from Roomba Home's displayed value. The card updates the countdown
between robot polls from the verified stage timestamp. When the robot is
paused and the timeline confirms a pause in a timed room, the estimate
holds at the accumulated cleaning time. A subsequent confirmed stage in
that room includes the earlier cleaning interval even if Roomba omits it
from the updated report. A verified pause or resume advances the next
timeline request when timing is missing or still refers to the previous
stage. Later room entries keep previous confirmed visits when the
report includes the departure between them. The estimate becomes unknown
when verified timing is unavailable or an unfinished destination lacks a duration.
Overall mission coverage percentage still requires provider verification.
[View estimates](usage.md#rooms-zones-and-dock) ·
[Live map evidence](evidence/2026-11-24-live-progress.json)

The normal poll interval is 15 seconds during cleaning, pausing, returning,
emptying, refilling, washing, or drying, and 60 seconds at rest. Settings,
software, statistics, and schedules refresh every five minutes. Consumables,
the parts catalog, and history refresh every 30 minutes. Maps refresh every
15 minutes and before area actions. Mission confirmation checks run every five
seconds. Mission history is also checked at a detected finish, with one retry
when the record has not yet appeared. The integration respects provider rate
limits.

## Problems and events

The **Problem** binary sensor includes connectivity, mission errors, start
blockers, dock errors, and maintenance alerts. Known dock update phases are
classified separately. A problem clears when its source reports a normal state.

The **Device problems** entity emits:

| event_type | When |
| --- | --- |
| `problem_detected` | The first time an active code appears |
| `problem_changed` | The same source goes to another active code |
| `problem_cleared` | That origin explicitly indicates a normal state |

Event attributes include `source`, `code`, `previous_code`, `reason`, and
the current `problem_codes`. Reloading restores the baseline. A repeated
reading of the same code leaves the event unchanged. Independent source
changes produce separate events.

Use **Dock problems** on the linked dock for automations about dock
components and maintenance. **Device problems** on the robot includes
its complete set of observed sources. Each component clears when a valid
reading for that component reports a normal state.

Robot sensors expose the mission error, stuck status, and charging
problem separately. The error sensor preserves the provider's numeric
code and supplies its known `meaning`.

| Source | Information and effect on controls |
| --- | --- |
| `connection` | A reported disconnection blocks device actions and preserves previous fault observations. |
| `mission` | The robot reports brush, wheel, navigation, battery, pad, and other mission faults. Device readiness guards applicable starts and resumes. |
| `firmware` | `rw-software.deploymentState` reports update stages and installation or download failures. |
| `readiness`, `readiness_conditions` | The readiness code and `condNotReady` list can block a start. |
| `stuck`, `charging_problem` | Dedicated robot phases report these problems independently of the mission error code. |
| `bin_missing`, `bin_full` | A reported missing bin blocks vacuuming and emptying. A full bin raises an alert. |
| `dock` | Common dock failures and software updates affect wet cleaning and supported dock controls. |
| `refill`, `pad_wash` | Water, tank, pump, and wash faults affect wet cleaning and the corresponding dock operations. |
| `evacuation`, `pad_dry` | The operation's own fault can block emptying or drying. |
| `part_<part code>` | The usage counter indicates maintenance. Mission guards use the robot's current readiness and problems. |

For `readiness_conditions`, `code` and `previous_code` count the active
conditions. The corresponding identifiers are in `condition_codes` and
`previous_condition_codes`. Changing the set produces an event, including
when the total is unchanged. For the stuck, charging problem, and bin
flags, `1` indicates an active condition. Unknown numeric error codes
remain available for diagnosis. [Roomba Max 700 error list](https://homesupport.irobot.com/articles/en_US/Knowledge/10502)

Mission code `1026` is labeled `mop_stuck`. Dock-related codes such as
`451` or `670` retain the `mission` source when reported there.
[Max 700 code 1026](https://homesupport.irobot.com/articles/en_US/Knowledge/10527) ·
[Max 700 firmware notes](https://homesupport.irobot.com/articles/en_US/Knowledge/70550)

Connectivity uses valid `rw-constatus.connectedv2` values `0` and `1`,
then falls back to the valid boolean `connected`. An unavailable read
preserves the previous problem baseline.

**Child and pet lock** controls the robot's physical buttons. App controls
remain available. [iRobot child and pet lock guide](https://homesupport.irobot.com/articles/en_US/Knowledge/64000)

Polling can miss brief transitions. Missing optional data leaves any
previous problem in place until the corresponding source reports a
valid resolution. Synthetic Home Assistant tests exercise fault codes
and event transitions.

This automation shows and dismisses local Home Assistant notifications.
Use the problem event entity associated with your robot or dock.

```yaml
alias: Local Roomba problem alerts
triggers:
  - trigger: state
    entity_id: event.example_robot_device_problems
conditions:
  - condition: template
    value_template: >-
      {{ trigger.to_state is not none
         and trigger.to_state.state not in ['unknown', 'unavailable']
         and (trigger.from_state is none
              or trigger.from_state.state != trigger.to_state.state)
         and trigger.to_state.attributes.get('event_type') in
             ['problem_detected', 'problem_changed', 'problem_cleared'] }}
actions:
  - variables:
      notice_id: >-
        roomba_{{ trigger.entity_id }}_{{ trigger.to_state.attributes.source }}
  - choose:
      - conditions: >-
          {{ trigger.to_state.attributes.event_type == 'problem_cleared' }}
        sequence:
          - action: persistent_notification.dismiss
            data:
              notification_id: "{{ notice_id }}"
    default:
      - action: persistent_notification.create
        data:
          notification_id: "{{ notice_id }}"
          title: "Roomba problem detected"
          message: >-
            {{ trigger.to_state.attributes.friendly_name }}:
            {{ trigger.to_state.attributes.source }},
            {% if trigger.to_state.attributes.source == 'readiness_conditions' %}
              codes {{ trigger.to_state.attributes.condition_codes | join(', ') }}
            {% else %}
              code {{ trigger.to_state.attributes.code }}
            {% endif %}
            ({{ trigger.to_state.attributes.reason }}).
mode: queued
max: 20
```

The example follows the pattern of [HA event entities](https://contributors.home-assistant.io/core/entities/event/). Do not erase robot errors or reset teller. Check the source and app before maintenance; a reinitiation of an attester does not fix malfunction.

### Classic Roomba 981 errors

The unnamed Classic shadow reports mission errors in `cleanMissionStatus.error`.
The card, mission error sensor, and problem events use the 981's documented
code meanings. The card shows the numeric code, translated diagnosis, and
care guidance where known. Unmapped codes remain visible with a general notice.

| Code | Meaning | iRobot reference |
| --- | --- | --- |
| 1 | Wheel off the ground | [Error 1](https://homesupport.irobot.com/articles/en_US/Knowledge/532) |
| 2 | Brushes blocked | [Error 2](https://homesupport.irobot.com/s/article/8957) |
| 5 | Drive wheels blocked | [Error 5](https://homesupport.irobot.com/articles/en_US/Knowledge/7563) |
| 6 | Cliff sensor alert | [Error 6](https://homesupport.irobot.com/articles/en_US/Knowledge/8960) |
| 9 | Bumper stuck | [Error 9](https://homesupport.irobot.com/articles/en_US/Knowledge/8962) |
| 11 | Vacuum problem | [Error 11](https://homesupport.irobot.com/articles/en_US/Knowledge/8965) |
| 14 | Dust bin missing | [Error 14](https://homesupport.irobot.com/articles/en_US/Knowledge/8966) |
| 16 | Robot tilted or bumper displaced | [Error 16](https://homesupport.irobot.com/s/article/8968) |
| 17 | Cleaning could not finish | [Error 17](https://homesupport.irobot.com/articles/en_US/Knowledge/8969) |
| 18 | Could not reach the dock | [Error 18](https://homesupport.irobot.com/articles/en_US/Knowledge/31099) |

### Mission finished event

The **Mission finished** event entity emits `mission_finished` when a newer
result with a recognized outcome appears in Roomba mission history. It includes
`outcome`, `cleaning_modes`, `area_m2`, `duration_minutes`, and `error_code`
when reported. The first successful history read establishes a baseline.
Repeating a result or reloading the integration does not repeat an event.
A failed read or an unpublished result leaves the cursor unchanged.

## Validated model consumables

**Usage percentage** measures consumption. The remaining quantity uses the
counter's own unit. The `category` attribute distinguishes maintenance and
replacement. The following are catalog part codes shared by the validated model.
The model catalog supplies optional `part_sku`, `replacement_url`, and
`maintenance_guide_url` attributes for these sensors. **Maintenance** on
the card includes the dust bag reference even when its usage counter is
disabled. [Maintenance and replacement parts](usage.md#maintenance-and-replacement-parts)

| Part | Code | Used / remaining unit |
|---|---|---|
| Side brush | `67` | min |
| Main brushes | `71` | min |
| Filter | `72` | min |
| Dust bag | `147` | emptying cycles |
| Mop roller | `148` | combined missions |
| Dock washing system | `202` | wash cycles |
| Mop washing system | `212` | m² |

## Field inventory

A field is exposed once the robot provides evidence for it. Boolean fields use
binary sensors. Code and level sensors retain the provider's scale. The
`nMssnC` and `nMssnF` counters retain their provider names.

| Entity | Type or Unit | Source |
| --- | --- | --- |
| Mission phase | Informed Value | `ro-currentstate` → `cleanMissionStatus.phase` |
| Mission cycle | Informed Value | `ro-currentstate` → `cleanMissionStatus.cycle` |
| Cleanup Mode (code) | Informed Value | `ro-currentstate` → `cleanMissionStatus.operatingMode` |
| Mission area | m² | `ro-currentstate` → `cleanMissionStatus.sqft` |
| Last start of mission | UTC date | `ro-currentstate` → `cleanMissionStatus.mssnStrtTm` |
| Mission number | Informed Value | `ro-currentstate` → `cleanMissionStatus.nMssn` |
| Start block (code) | Informed Value | `ro-currentstate` → `cleanMissionStatus.notReady` |
| Dust tank installed | bool | `ro-currentstate` → `bin.present` |
| Full powder tank | bool | `ro-currentstate` → `bin.full` |
| Water tank installed | bool | `ro-currentstate` → `tankPresent` |
| Mop detected | Informed Value | `ro-currentstate` → `detectedPad` |
| Dock recognized | bool | `ro-currentstate` → `dock.known` |
| Base error | Informed Value | `ro-currentstate` → `dock.error` |
| Filling status (code) | Informed Value | `ro-currentstate` → `dock.state` |
| Filling status (code) | Informed Value | `ro-currentstate` → `dock.frState` |
| washing status of mop | Informed Value | `ro-currentstate` → `dock.pwState` |
| Drying status of mop | Informed Value | `ro-currentstate` → `dock.pdState` |
| Base firmware | Informed Value | `ro-currentstate` → `dock.fwVer` |
| Base Deposit Level (code) | Informed Value | `ro-currentstate` → `dock.tankLvl` |
| Operation: hours | h | `ro-currentstate` → `runtimeStats.hr` |
| Operation: minutes | min | `ro-currentstate` → `runtimeStats.min` |
| Connection (code) | Informed Value | `rw-constatus` → `connectedv2` |
| Robot's firmware | Informed Value | `rw-software` → `softwareVer` |
| Robot firmware last updated | Timestamp | `rw-software` → `lastSwUpdate` in UTC |
| Driver's firmware | Informed Value | `rw-software` → `subModSwVer.con` |
| MCU's firmware | Informed Value | `rw-software` → `subModSwVer.mcu` |
| Navigation firmware | Informed Value | `rw-software` → `subModSwVer.nav` |
| Updating (code) | Informed Value | `rw-software` → `deploymentState` |
| Cumulative load errors | Informed Value | `ro-stats` → `bbchg.nChgErr` |
| Acumulated correct charges | Informed Value | `ro-stats` → `bbchg.nChgOk` |
| Cumulated hours at base | h | `ro-stats` → `bbchg3.hOnDock` |
| Cumulated missions | Informed Value | `ro-stats` → `bbmssn.nMssn` |
| Contingency of missions nMssnC | Informed Value | `ro-stats` → `bbmssn.nMssnC` |
| Contingency of missions nMssnF | Informed Value | `ro-stats` → `bbmssn.nMssnF` |
| Accrued proper missions | Informed Value | `ro-stats` → `bbmssn.nMssnOk` |
| Retirement of navigation | Informed Value | `ro-stats` → `bbrstinfo.nNavRst` |
| System: hours | h | `ro-stats` → `bbsys.hr` |
| System: minutes | min | `ro-stats` → `bbsys.min` |
| Configure volume | Informed Value | `rw-settings` → `audio.volume` |
| Automatic evacuation frequency code | 0 after each routine, or threshold in m² for the verified Max 700 Combo scheme | `rw-settings` → `autoevacFreq` |
| Carpet boost | bool | `rw-settings` → `carpetBoost` |
| Children's registration | bool | `rw-settings` → `childLock` |
| Green Loading | bool | `rw-settings` → `ecoCharge` |
| Expand allowed | bool | `rw-settings` → `evacAllowed` |
| Mapping allowed | bool | `rw-settings` → `mapUploadAllowed` |
| Automatic passes disabled | bool | `rw-settings` → `noAutoPasses` |
| Obstacle prevention (code) | Informed Value | `rw-settings` → `odoaMode` |
| Retirement mop | bool | `rw-settings` → `padDryAllowed` |
| Retirement duration (code) | Informed Value | `rw-settings` → `padDryDur` |
| mop permitted washing | bool | `rw-settings` → `padWashAllowed` |
| mop | Informed Value | `rw-settings` → `padWetness.padPlate` |
| Surface washing interval (code) | Informed Value | `rw-settings` → `pwAreaInterval` |
| Wash temperature (code) | Informed Value | `rw-settings` → `pwHeat` |
| Retirement for washing (code) | Informed Value | `rw-settings` → `pwReturn` |
| Time-washing interval (code) | Informed Value | `rw-settings` → `pwTimeInterval` |
| Failed schedule | bool | `rw-settings` → `schedHold` |
| Suction power | Informed Value | `rw-settings` → `suctionLevel` |
| Mopping Intensive | Informed Value | `rw-settings` → `swScrub` |
| Two passes | bool | `rw-settings` → `twoPass` |
| Detergent (code) | Informed Value | `rw-settings` → `detergent` |
| Voice language | Informed Value | `rw-settings` → `langs2.sLang` |
| Filling capacity (code) | Informed Value | `ro-currentstate` → `dock.cap.evac` |
| Filling capacity (code) | Informed Value | `ro-currentstate` → `dock.cap.fr` |
| Drying capacity (code) | Informed Value | `ro-currentstate` → `dock.cap.pd` |
| Wash capacity (code) | Informed Value | `ro-currentstate` → `dock.cap.pw` |
| pwo (code) base capacity | Informed Value | `ro-currentstate` → `dock.cap.pwo` |
| Detergent capacity (code) | Informed Value | `ro-currentstate` → `dock.cap.detergent` |

The number of programs, the quantity and their code's blocking conditions have been added.
Mapping, credentials and private identifiers are omitted from them. Transport malfunctions
are distinguished from physical problems.
