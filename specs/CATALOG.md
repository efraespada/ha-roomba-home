# Product capability specification catalog

> Generated from [`catalog.json`](./catalog.json). Do not edit this table by hand.
> Regenerate this view after metadata changes using verified repository specification tooling.

This catalog answers which product contract owns a capability and where its
implementation, verification, workflow, and user-documentation evidence lives.
An **As-built baseline** records verified current behavior; it does not hide known
debt or convert unknown historic intent into a design decision.

| Capability ID | Status | Scope | Primary SDD | Evidence |
|---|---|---|---|---|
| `native-api` | As-built baseline | Regional discovery, market validation, native Roomba Home and Classic authentication, session renewal, and signed HTTP requests | [Native authentication and signed HTTP requests](./001-native-api.md) | 13 paths · 2026-11-30 |
| `mqtt-state` | As-built baseline | Scoped modern named shadows, Classic state and connectivity shadows, authorized live positions, and correlated mission timelines | [Robot state and live observations over MQTT](./002-mqtt-state.md) | 14 paths · 2026-11-30 |
| `native-commands` | As-built baseline | Single native command dispatch and physical verification, including the current destination skip | [Native commands and physical validation](./004-command-validation.md) | 14 paths · 2026-11-25 |
| `home-assistant` | As-built baseline | Account and country configuration, stable robot and dock registry lifecycle, typed observations, and confirmed control across both app generations | [Home Assistant integration and confirmed control](./003-home-assistant.md) | 24 paths · 2026-11-30 |
| `telemetry-and-problems` | Proposed | Typed telemetry, consumables, problem events, provider connectivity timestamps, and mission results | [Telemetry&#44; progress&#44; and problem events](./005-telemetry-and-problems.md) | 22 paths · 2026-11-28 |
| `cleaning-profiles` | Proposed | Capability-based modes, next-cleaning settings, ordered per-area profiles, and physical confirmation | [Cleaning modes and per&#45;area profiles](./006-cleaning-profiles.md) | 26 paths · 2026-11-28 |
| `device-capabilities` | Proposed | Shared discovery, device coordination, dock actions, regions, recovery, live map position, and cleaning schedules | [Capability&#45;driven integration](./007-device-capabilities.md) | 40 paths · 2026-11-28 |
| `mission-detail-and-map-card` | Proposed | Classic compact actions and faults, modern per-room reports, archived maps, live progress, and dashboard controls | [Mission Detail and Interactive Floor Maps](./008-mission-detail-and-map-card.md) | 35 paths · 2026-11-30 |
| `map-zone-editor` | Proposed | Floor settings, rooms, cleaning zones, restrictions and furniture, local floor backups, and settings and zone recovery | [Map and Zone Editor](./009-map-zone-editor.md) | 39 paths · 2026-11-25 |
| `saved-cleaning-routines` | Implemented | Editing and launching supported one-robot routines and one-off cleanings with per-area profiles, order, remembered settings, estimates, and routine appearance | [Saved Cleaning Routines](./010-saved-cleaning-routines.md) | 34 paths · 2026-11-26 |

## Evidence map

### `native-api` — Native authentication and signed HTTP requests

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-30
- Specifications: [`specs/001-native-api.md`](./001-native-api.md)
- Workflows: Not applicable for this capability.
- Entrypoints: [`tools/validate_api.py`](../tools/validate_api.py) · [`tools/bootstrap_profile.py`](../tools/bootstrap_profile.py)
- Core code: [`custom_components/roomba_home/core/client.py`](../custom_components/roomba_home/core/client.py) · [`custom_components/roomba_home/core/models.py`](../custom_components/roomba_home/core/models.py) · [`custom_components/roomba_home/core/transport.py`](../custom_components/roomba_home/core/transport.py)
- Tests: [`tests/test_api_client.py`](../tests/test_api_client.py) · [`tests/test_transport_and_tools.py`](../tests/test_transport_and_tools.py) · [`tests/test_architecture_and_privacy.py`](../tests/test_architecture_and_privacy.py)
- User documentation: [`docs/api.md`](../docs/api.md) · [`docs/development.md`](../docs/development.md) · [`docs/installation.md`](../docs/installation.md) · [`docs/validation.md`](../docs/validation.md) · [`SECURITY.md`](../SECURITY.md)

### `mqtt-state` — Robot state and live observations over MQTT

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-30
- Specifications: [`specs/002-mqtt-state.md`](./002-mqtt-state.md)
- Workflows: Not applicable for this capability.
- Entrypoints: [`tools/validate_mqtt.py`](../tools/validate_mqtt.py)
- Core code: [`custom_components/roomba_home/core/mqtt.py`](../custom_components/roomba_home/core/mqtt.py) · [`custom_components/roomba_home/core/mqtt_live.py`](../custom_components/roomba_home/core/mqtt_live.py) · [`custom_components/roomba_home/core/live_maps.py`](../custom_components/roomba_home/core/live_maps.py) · [`custom_components/roomba_home/core/live_route.py`](../custom_components/roomba_home/core/live_route.py) · [`custom_components/roomba_home/live_stream.py`](../custom_components/roomba_home/live_stream.py)
- Tests: [`tests/test_mqtt.py`](../tests/test_mqtt.py) · [`tests/test_live_stream.py`](../tests/test_live_stream.py) · [`tests/test_live_maps.py`](../tests/test_live_maps.py) · [`tests/ha/test_live_map_entities.py`](../tests/ha/test_live_map_entities.py)
- User documentation: [`docs/api.md`](../docs/api.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/development.md`](../docs/development.md) · [`docs/validation.md`](../docs/validation.md)

### `native-commands` — Native commands and physical validation

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-25
- Specifications: [`specs/004-command-validation.md`](./004-command-validation.md)
- Workflows: Not applicable for this capability.
- Entrypoints: [`tools/send_command.py`](../tools/send_command.py)
- Core code: [`custom_components/roomba_home/core/commands.py`](../custom_components/roomba_home/core/commands.py) · [`custom_components/roomba_home/core/application.py`](../custom_components/roomba_home/core/application.py) · [`custom_components/roomba_home/core/live_maps.py`](../custom_components/roomba_home/core/live_maps.py)
- Tests: [`tests/test_commands.py`](../tests/test_commands.py) · [`tests/test_application.py`](../tests/test_application.py) · [`tests/test_live_maps.py`](../tests/test_live_maps.py) · [`tests/ha/test_areas.py`](../tests/ha/test_areas.py)
- User documentation: [`docs/api.md`](../docs/api.md) · [`docs/development.md`](../docs/development.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/evidence/2026-11-23-control.json`](../docs/evidence/2026-11-23-control.json) · [`docs/evidence/2026-11-25-skip-current-area.json`](../docs/evidence/2026-11-25-skip-current-area.json)

### `home-assistant` — Home Assistant integration and confirmed control

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-30
- Specifications: [`specs/003-home-assistant.md`](./003-home-assistant.md)
- Workflows: [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
- Entrypoints: [`custom_components/roomba_home/__init__.py`](../custom_components/roomba_home/__init__.py) · [`custom_components/roomba_home/config_flow.py`](../custom_components/roomba_home/config_flow.py)
- Core code: [`custom_components/roomba_home/coordinator.py`](../custom_components/roomba_home/coordinator.py) · [`custom_components/roomba_home/core/state.py`](../custom_components/roomba_home/core/state.py) · [`custom_components/roomba_home/vacuum.py`](../custom_components/roomba_home/vacuum.py) · [`custom_components/roomba_home/sensor.py`](../custom_components/roomba_home/sensor.py) · [`custom_components/roomba_home/binary_sensor.py`](../custom_components/roomba_home/binary_sensor.py) · [`custom_components/roomba_home/diagnostics.py`](../custom_components/roomba_home/diagnostics.py) · [`custom_components/roomba_home/brand/icon.png`](../custom_components/roomba_home/brand/icon.png) · [`custom_components/roomba_home/brand/icon@2x.png`](../custom_components/roomba_home/brand/icon%402x.png)
- Tests: [`tests/ha/test_flow.py`](../tests/ha/test_flow.py) · [`tests/ha/test_coordinator.py`](../tests/ha/test_coordinator.py) · [`tests/ha/test_entities.py`](../tests/ha/test_entities.py) · [`tests/test_state.py`](../tests/test_state.py)
- User documentation: [`docs/index.md`](../docs/index.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/installation.md`](../docs/installation.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/evidence/2026-11-23-home-assistant.json`](../docs/evidence/2026-11-23-home-assistant.json) · [`docs/evidence/2026-11-23-quality.json`](../docs/evidence/2026-11-23-quality.json) · [`docs/evidence/2026-11-28-active-recharge.json`](../docs/evidence/2026-11-28-active-recharge.json) · [`docs/branding.md`](../docs/branding.md)

### `telemetry-and-problems` — Telemetry&#44; progress&#44; and problem events

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-28
- Specifications: [`specs/005-telemetry-and-problems.md`](./005-telemetry-and-problems.md)
- Workflows: [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
- Entrypoints: [`custom_components/roomba_home/sensor.py`](../custom_components/roomba_home/sensor.py) · [`custom_components/roomba_home/binary_sensor.py`](../custom_components/roomba_home/binary_sensor.py) · [`custom_components/roomba_home/event.py`](../custom_components/roomba_home/event.py)
- Core code: [`custom_components/roomba_home/core/telemetry.py`](../custom_components/roomba_home/core/telemetry.py) · [`custom_components/roomba_home/core/problems.py`](../custom_components/roomba_home/core/problems.py) · [`custom_components/roomba_home/core/history.py`](../custom_components/roomba_home/core/history.py) · [`custom_components/roomba_home/coordinator.py`](../custom_components/roomba_home/coordinator.py) · [`custom_components/roomba_home/entity.py`](../custom_components/roomba_home/entity.py)
- Tests: [`tests/test_telemetry.py`](../tests/test_telemetry.py) · [`tests/test_problems.py`](../tests/test_problems.py) · [`tests/test_history.py`](../tests/test_history.py) · [`tests/ha/test_dock_and_history.py`](../tests/ha/test_dock_and_history.py) · [`tests/ha/test_telemetry_entities.py`](../tests/ha/test_telemetry_entities.py)
- User documentation: [`docs/telemetry.md`](../docs/telemetry.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/evidence/2026-11-23-telemetry.json`](../docs/evidence/2026-11-23-telemetry.json) · [`docs/evidence/2026-11-23-telemetry-quality.json`](../docs/evidence/2026-11-23-telemetry-quality.json) · [`docs/evidence/2026-11-23-temporary-zone-history.json`](../docs/evidence/2026-11-23-temporary-zone-history.json) · [`docs/evidence/2026-11-28-active-recharge.json`](../docs/evidence/2026-11-28-active-recharge.json)

### `cleaning-profiles` — Cleaning modes and per&#45;area profiles

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-28
- Specifications: [`specs/006-cleaning-profiles.md`](./006-cleaning-profiles.md)
- Workflows: Not applicable for this capability.
- Entrypoints: [`custom_components/roomba_home/select.py`](../custom_components/roomba_home/select.py) · [`custom_components/roomba_home/number.py`](../custom_components/roomba_home/number.py) · [`custom_components/roomba_home/switch.py`](../custom_components/roomba_home/switch.py) · [`custom_components/roomba_home/button.py`](../custom_components/roomba_home/button.py)
- Core code: [`custom_components/roomba_home/core/actions.py`](../custom_components/roomba_home/core/actions.py) · [`custom_components/roomba_home/core/application.py`](../custom_components/roomba_home/core/application.py) · [`custom_components/roomba_home/core/cleaning.py`](../custom_components/roomba_home/core/cleaning.py) · [`custom_components/roomba_home/core/cleaning_protocol.py`](../custom_components/roomba_home/core/cleaning_protocol.py) · [`custom_components/roomba_home/core/preferences.py`](../custom_components/roomba_home/core/preferences.py) · [`custom_components/roomba_home/core/commands.py`](../custom_components/roomba_home/core/commands.py) · [`custom_components/roomba_home/coordinator.py`](../custom_components/roomba_home/coordinator.py)
- Tests: [`tests/test_cleaning.py`](../tests/test_cleaning.py) · [`tests/test_application.py`](../tests/test_application.py) · [`tests/test_commands.py`](../tests/test_commands.py) · [`tests/ha/test_coordinator.py`](../tests/ha/test_coordinator.py) · [`tests/ha/test_cleaning_controls.py`](../tests/ha/test_cleaning_controls.py) · [`tests/test_architecture_and_privacy.py`](../tests/test_architecture_and_privacy.py)
- User documentation: [`docs/usage.md`](../docs/usage.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/evidence/2026-11-23-cleaning-modes.json`](../docs/evidence/2026-11-23-cleaning-modes.json) · [`docs/evidence/2026-11-23-default-suction.json`](../docs/evidence/2026-11-23-default-suction.json) · [`docs/evidence/2026-11-23-persistent-cleaning-options.json`](../docs/evidence/2026-11-23-persistent-cleaning-options.json) · [`docs/capabilities.md`](../docs/capabilities.md) · [`docs/evidence/2026-11-23-cleaning-quality.json`](../docs/evidence/2026-11-23-cleaning-quality.json) · [`docs/evidence/2026-11-25-directed-sequence.json`](../docs/evidence/2026-11-25-directed-sequence.json)

### `device-capabilities` — Capability&#45;driven integration

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-28
- Specifications: [`specs/007-device-capabilities.md`](./007-device-capabilities.md)
- Workflows: Not applicable for this capability.
- Entrypoints: [`custom_components/roomba_home/vacuum.py`](../custom_components/roomba_home/vacuum.py) · [`custom_components/roomba_home/button.py`](../custom_components/roomba_home/button.py) · [`custom_components/roomba_home/services.py`](../custom_components/roomba_home/services.py) · [`custom_components/roomba_home/services.yaml`](../custom_components/roomba_home/services.yaml)
- Core code: [`custom_components/roomba_home/core/capabilities.py`](../custom_components/roomba_home/core/capabilities.py) · [`custom_components/roomba_home/core/capability_protocol.py`](../custom_components/roomba_home/core/capability_protocol.py) · [`custom_components/roomba_home/core/dock.py`](../custom_components/roomba_home/core/dock.py) · [`custom_components/roomba_home/core/maps.py`](../custom_components/roomba_home/core/maps.py) · [`custom_components/roomba_home/core/point_maps.py`](../custom_components/roomba_home/core/point_maps.py) · [`custom_components/roomba_home/core/history.py`](../custom_components/roomba_home/core/history.py) · [`custom_components/roomba_home/core/application.py`](../custom_components/roomba_home/core/application.py) · [`custom_components/roomba_home/core/commands.py`](../custom_components/roomba_home/core/commands.py) · [`custom_components/roomba_home/coordinator.py`](../custom_components/roomba_home/coordinator.py) · [`custom_components/roomba_home/robot_updates.py`](../custom_components/roomba_home/robot_updates.py) · [`custom_components/roomba_home/sensor.py`](../custom_components/roomba_home/sensor.py) · [`custom_components/roomba_home/binary_sensor.py`](../custom_components/roomba_home/binary_sensor.py) · [`custom_components/roomba_home/core/schedules.py`](../custom_components/roomba_home/core/schedules.py) · [`custom_components/roomba_home/core/live_maps.py`](../custom_components/roomba_home/core/live_maps.py) · [`custom_components/roomba_home/image.py`](../custom_components/roomba_home/image.py)
- Tests: [`tests/test_maps_and_capabilities.py`](../tests/test_maps_and_capabilities.py) · [`tests/test_point_maps.py`](../tests/test_point_maps.py) · [`tests/test_dock_operations.py`](../tests/test_dock_operations.py) · [`tests/test_history.py`](../tests/test_history.py) · [`tests/ha/test_areas.py`](../tests/ha/test_areas.py) · [`tests/ha/test_dock_and_history.py`](../tests/ha/test_dock_and_history.py) · [`tests/test_cloud_schedules.py`](../tests/test_cloud_schedules.py) · [`tests/test_live_maps.py`](../tests/test_live_maps.py) · [`tests/ha/test_live_map_entities.py`](../tests/ha/test_live_map_entities.py)
- User documentation: [`docs/capabilities.md`](../docs/capabilities.md) · [`docs/api.md`](../docs/api.md) · [`docs/architecture.md`](../docs/architecture.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/telemetry.md`](../docs/telemetry.md) · [`docs/evidence/2026-11-23-cleaning-modes.json`](../docs/evidence/2026-11-23-cleaning-modes.json) · [`docs/evidence/2026-11-23-point-clean.json`](../docs/evidence/2026-11-23-point-clean.json) · [`docs/evidence/2026-11-23-spot-and-live-map.json`](../docs/evidence/2026-11-23-spot-and-live-map.json) · [`docs/evidence/2026-11-24-live-progress.json`](../docs/evidence/2026-11-24-live-progress.json) · [`docs/evidence/2026-11-25-directed-sequence.json`](../docs/evidence/2026-11-25-directed-sequence.json) · [`docs/evidence/2026-11-25-once-schedule.json`](../docs/evidence/2026-11-25-once-schedule.json)

### `mission-detail-and-map-card` — Mission Detail and Interactive Floor Maps

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-30
- Specifications: [`specs/008-mission-detail-and-map-card.md`](./008-mission-detail-and-map-card.md)
- Workflows: [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
- Entrypoints: [`custom_components/roomba_home/__init__.py`](../custom_components/roomba_home/__init__.py)
- Core code: [`custom_components/roomba_home/core/history.py`](../custom_components/roomba_home/core/history.py) · [`custom_components/roomba_home/core/clean_scores.py`](../custom_components/roomba_home/core/clean_scores.py) · [`custom_components/roomba_home/core/mission_map.py`](../custom_components/roomba_home/core/mission_map.py) · [`custom_components/roomba_home/core/live_maps.py`](../custom_components/roomba_home/core/live_maps.py) · [`custom_components/roomba_home/core/live_route.py`](../custom_components/roomba_home/core/live_route.py) · [`custom_components/roomba_home/core/point_maps.py`](../custom_components/roomba_home/core/point_maps.py) · [`custom_components/roomba_home/core/mqtt.py`](../custom_components/roomba_home/core/mqtt.py) · [`custom_components/roomba_home/map_api.py`](../custom_components/roomba_home/map_api.py) · [`custom_components/roomba_home/frontend/roomba-home-map-card.js`](../custom_components/roomba_home/frontend/roomba-home-map-card.js) · [`custom_components/roomba_home/frontend/roomba-home-robot-card.js`](../custom_components/roomba_home/frontend/roomba-home-robot-card.js)
- Tests: [`tests/test_history.py`](../tests/test_history.py) · [`tests/test_clean_scores.py`](../tests/test_clean_scores.py) · [`tests/test_mission_map.py`](../tests/test_mission_map.py) · [`tests/test_live_route.py`](../tests/test_live_route.py) · [`tests/test_mqtt.py`](../tests/test_mqtt.py) · [`tests/ha/test_live_map_entities.py`](../tests/ha/test_live_map_entities.py) · [`tests/ha/test_roomba_map_api.py`](../tests/ha/test_roomba_map_api.py) · [`tests/frontend/map-card.test.cjs`](../tests/frontend/map-card.test.cjs) · [`tests/test_application.py`](../tests/test_application.py) · [`tests/test_problems.py`](../tests/test_problems.py)
- User documentation: [`README.md`](../README.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/telemetry.md`](../docs/telemetry.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/evidence/2026-11-24-live-progress.json`](../docs/evidence/2026-11-24-live-progress.json) · [`docs/evidence/2026-11-25-ordered-furniture-completion.json`](../docs/evidence/2026-11-25-ordered-furniture-completion.json) · [`docs/evidence/2026-11-25-directed-sequence.json`](../docs/evidence/2026-11-25-directed-sequence.json) · [`docs/evidence/2026-11-25-archived-cleaning-reports.json`](../docs/evidence/2026-11-25-archived-cleaning-reports.json) · [`docs/evidence/2026-11-25-live-route-activity.json`](../docs/evidence/2026-11-25-live-route-activity.json) · [`docs/evidence/2026-11-25-live-route-backfill.json`](../docs/evidence/2026-11-25-live-route-backfill.json) · [`docs/evidence/2026-11-25-wet-route-activity.json`](../docs/evidence/2026-11-25-wet-route-activity.json) · [`docs/evidence/2026-11-25-room-cleaning-scores.json`](../docs/evidence/2026-11-25-room-cleaning-scores.json) · [`docs/evidence/2026-11-26-live-countdown.json`](../docs/evidence/2026-11-26-live-countdown.json)

### `map-zone-editor` — Map and Zone Editor

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-25
- Specifications: [`specs/009-map-zone-editor.md`](./009-map-zone-editor.md)
- Workflows: [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
- Entrypoints: [`custom_components/roomba_home/map_api.py`](../custom_components/roomba_home/map_api.py) · [`custom_components/roomba_home/map_history_api.py`](../custom_components/roomba_home/map_history_api.py)
- Core code: [`custom_components/roomba_home/core/room_edits.py`](../custom_components/roomba_home/core/room_edits.py) · [`custom_components/roomba_home/core/restriction_edits.py`](../custom_components/roomba_home/core/restriction_edits.py) · [`custom_components/roomba_home/core/zone_edits.py`](../custom_components/roomba_home/core/zone_edits.py) · [`custom_components/roomba_home/core/map_edits.py`](../custom_components/roomba_home/core/map_edits.py) · [`custom_components/roomba_home/core/floor_settings.py`](../custom_components/roomba_home/core/floor_settings.py) · [`custom_components/roomba_home/core/furniture_edits.py`](../custom_components/roomba_home/core/furniture_edits.py) · [`custom_components/roomba_home/core/map_snapshots.py`](../custom_components/roomba_home/core/map_snapshots.py) · [`custom_components/roomba_home/map_history.py`](../custom_components/roomba_home/map_history.py) · [`custom_components/roomba_home/core/maps.py`](../custom_components/roomba_home/core/maps.py) · [`custom_components/roomba_home/core/point_maps.py`](../custom_components/roomba_home/core/point_maps.py) · [`custom_components/roomba_home/core/client.py`](../custom_components/roomba_home/core/client.py) · [`custom_components/roomba_home/coordinator.py`](../custom_components/roomba_home/coordinator.py) · [`custom_components/roomba_home/image.py`](../custom_components/roomba_home/image.py) · [`custom_components/roomba_home/frontend/roomba-home-map-card.js`](../custom_components/roomba_home/frontend/roomba-home-map-card.js)
- Tests: [`tests/test_room_edits.py`](../tests/test_room_edits.py) · [`tests/test_restriction_edits.py`](../tests/test_restriction_edits.py) · [`tests/test_zone_edits.py`](../tests/test_zone_edits.py) · [`tests/test_floor_settings.py`](../tests/test_floor_settings.py) · [`tests/test_furniture_edits.py`](../tests/test_furniture_edits.py) · [`tests/test_map_snapshots.py`](../tests/test_map_snapshots.py) · [`tests/ha/test_map_history.py`](../tests/ha/test_map_history.py) · [`tests/test_api_client.py`](../tests/test_api_client.py) · [`tests/frontend/map-card.test.cjs`](../tests/frontend/map-card.test.cjs) · [`tests/ha/test_live_map_entities.py`](../tests/ha/test_live_map_entities.py) · [`tests/ha/test_roomba_map_api.py`](../tests/ha/test_roomba_map_api.py)
- User documentation: [`docs/validation.md`](../docs/validation.md) · [`docs/api.md`](../docs/api.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/evidence/2026-11-25-map-furniture.json`](../docs/evidence/2026-11-25-map-furniture.json) · [`docs/evidence/2026-11-25-room-destination-publication.json`](../docs/evidence/2026-11-25-room-destination-publication.json) · [`docs/evidence/2026-11-25-map-backup-feasibility.json`](../docs/evidence/2026-11-25-map-backup-feasibility.json) · [`docs/evidence/2026-11-25-local-map-backups.json`](../docs/evidence/2026-11-25-local-map-backups.json) · [`docs/evidence/2026-11-25-map-settings-restore.json`](../docs/evidence/2026-11-25-map-settings-restore.json) · [`docs/evidence/2026-11-25-cleaning-zone-recovery.json`](../docs/evidence/2026-11-25-cleaning-zone-recovery.json) · [`docs/roadmap.md`](../docs/roadmap.md) · [`README.md`](../README.md)

### `saved-cleaning-routines` — Saved Cleaning Routines

- Owner: ha-roomba-home maintainer
- Last verified: 2026-11-26
- Specifications: [`specs/010-saved-cleaning-routines.md`](./010-saved-cleaning-routines.md)
- Workflows: [`.github/workflows/validate.yml`](../.github/workflows/validate.yml)
- Entrypoints: [`custom_components/roomba_home/services.py`](../custom_components/roomba_home/services.py) · [`custom_components/roomba_home/vacuum.py`](../custom_components/roomba_home/vacuum.py)
- Core code: [`custom_components/roomba_home/core/area_preferences.py`](../custom_components/roomba_home/core/area_preferences.py) · [`custom_components/roomba_home/core/routines.py`](../custom_components/roomba_home/core/routines.py) · [`custom_components/roomba_home/core/routine_presets.py`](../custom_components/roomba_home/core/routine_presets.py) · [`custom_components/roomba_home/core/quick_routines.py`](../custom_components/roomba_home/core/quick_routines.py) · [`custom_components/roomba_home/core/time_estimates.py`](../custom_components/roomba_home/core/time_estimates.py) · [`custom_components/roomba_home/core/furniture_targets.py`](../custom_components/roomba_home/core/furniture_targets.py) · [`custom_components/roomba_home/core/client.py`](../custom_components/roomba_home/core/client.py) · [`custom_components/roomba_home/frontend/roomba-home-map-card.js`](../custom_components/roomba_home/frontend/roomba-home-map-card.js)
- Tests: [`tests/test_api_client.py`](../tests/test_api_client.py) · [`tests/test_area_preferences.py`](../tests/test_area_preferences.py) · [`tests/test_routine_presets.py`](../tests/test_routine_presets.py) · [`tests/test_quick_routines.py`](../tests/test_quick_routines.py) · [`tests/test_time_estimates.py`](../tests/test_time_estimates.py) · [`tests/ha/test_schedules.py`](../tests/ha/test_schedules.py) · [`tests/test_furniture_targets.py`](../tests/test_furniture_targets.py) · [`tests/ha/test_roomba_map_api.py`](../tests/ha/test_roomba_map_api.py) · [`tests/frontend/map-card.test.cjs`](../tests/frontend/map-card.test.cjs)
- User documentation: [`README.md`](../README.md) · [`docs/api.md`](../docs/api.md) · [`docs/usage.md`](../docs/usage.md) · [`docs/validation.md`](../docs/validation.md) · [`docs/evidence/2026-11-25-map-furniture.json`](../docs/evidence/2026-11-25-map-furniture.json) · [`docs/evidence/2026-11-25-furniture-routine.json`](../docs/evidence/2026-11-25-furniture-routine.json) · [`docs/evidence/2026-11-25-ordered-furniture-completion.json`](../docs/evidence/2026-11-25-ordered-furniture-completion.json) · [`docs/evidence/2026-11-25-native-single-area-routines.json`](../docs/evidence/2026-11-25-native-single-area-routines.json) · [`docs/evidence/2026-11-25-fixed-routine-presets.json`](../docs/evidence/2026-11-25-fixed-routine-presets.json) · [`docs/evidence/2026-11-25-routine-draft-estimates.json`](../docs/evidence/2026-11-25-routine-draft-estimates.json) · [`docs/evidence/2026-11-25-quick-routines.json`](../docs/evidence/2026-11-25-quick-routines.json) · [`docs/evidence/2026-11-26-remembered-area-preferences.json`](../docs/evidence/2026-11-26-remembered-area-preferences.json) · [`docs/evidence/2026-11-26-one-off-area-cleaning.json`](../docs/evidence/2026-11-26-one-off-area-cleaning.json) · [`docs/evidence/2026-11-26-routine-appearance.json`](../docs/evidence/2026-11-26-routine-appearance.json)

## Maintenance contract

1. Read the relevant SDD before changing a catalogued capability.
2. Change the SDD, catalog evidence, tests, and user documentation together when
   behavior or an architecture boundary changes.
3. Use repository-relative paths in `catalog.json`; each path is validated and every
   top-level product SDD must have exactly one capability owner.
4. Validate specification structure, catalog ownership/evidence, and this generated
   view with tooling verified for the selected repository. Command declarations
   and structural validation are not proof that product tests have executed.
