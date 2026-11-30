from dataclasses import replace
from datetime import UTC, datetime, timedelta

import pytest

from custom_components.roomba_home.core.capabilities import DeviceCapabilities, DockCapabilities
from custom_components.roomba_home.core.state import (
    RobotState,
    project_classic_state,
    project_state,
)


@pytest.mark.parametrize(
    "phase,cycle,activity",
    [
        ("run", "clean", "cleaning"),
        ("padWash", "clean", "cleaning"),
        ("padWash", "none", None),
        ("refill", "clean", "cleaning"),
        ("charge", "none", "docked"),
        ("hmUsrDock", "dock", "returning"),
        ("hmUsrChrg", "dock", "returning"),
        ("hmPostMsn", "clean", "returning"),
        ("hmMidMsn", "clean", "returning"),
        ("stop", "clean", "paused"),
        ("stop", "spot", "paused"),
        ("stop", "dock", None),
        ("stop", "none", "idle"),
        ("stuck", "clean", "error"),
        ("chargingerror", "none", "error"),
        ("chgerr", "none", "error"),
        ("unrecognized", "clean", None),
        ("stop", None, None),
    ],
)
def test_activity_preserves_observed_transitions_and_unknown_values(phase, cycle, activity):
    state = RobotState("fixture", "Robot", "X185240", True, 0, phase, cycle, 2, 0)
    assert state.activity == activity


@pytest.mark.parametrize(
    ("phase", "cycle", "dock_known", "wash_code", "expected_activity", "expected_ready"),
    [
        ("padWash", "none", True, 602, "docked", False),
        ("padWash", "none", True, 601, None, True),
        ("padWash", "none", None, 602, None, True),
        ("padWash", "clean", True, 602, "cleaning", True),
        ("charge", "none", True, 601, "docked", True),
    ],
)
def test_manual_mop_wash_is_docked_but_not_ready_to_start(
    phase, cycle, dock_known, wash_code, expected_activity, expected_ready
):
    state = RobotState(
        "fixture",
        "Robot",
        "X185240",
        True,
        100,
        phase,
        cycle,
        4,
        0,
        {"pad_wash_state": wash_code, "not_ready_code": 0},
        capabilities=DeviceCapabilities(dock=DockCapabilities(recognized=dock_known)),
    )
    assert state.activity == expected_activity
    assert state.ready is expected_ready
    assert state.preparing_mop is (cycle == "clean")


@pytest.mark.parametrize(
    "phase,cycle,error,expected",
    [
        ("charge", "clean", 0, True),
        ("charge", "none", 0, False),
        ("charge", "clean", 46, False),
        ("charge", "dock", 0, False),
        ("run", "clean", 0, False),
        ("charge", "unknown", 0, None),
        (None, "clean", 0, None),
        ("padWash", "clean", 0, False),
    ],
)
def test_mission_at_dock_uses_only_known_phase_cycle_and_error(phase, cycle, error, expected):
    robot = RobotState("fixture", "Robot", "X185240", True, 50, phase, cycle, 2, error)
    assert robot.mission_at_dock is expected


@pytest.mark.parametrize(
    "mismatch",
    [
        None,
        "first",
        "robot",
        "connection",
        "prior_connection",
        "manual",
        "fault",
        "phase",
        "cycle",
        "start",
        "number",
        "missing_start",
        "missing_number",
    ],
)
def test_automatic_emptying_requires_the_same_connected_cleaning_mission(mismatch):
    started = datetime(2026, 1, 1, tzinfo=UTC)
    telemetry = {"mission_started": started, "mission_number": 42}
    cleaning = RobotState("fixture", "Robot", "X185240", True, 50, "run", "clean", 2, 0, telemetry)
    emptying = replace(cleaning, phase="evac", cycle="evac", mode=None)
    previous = {
        "first": None,
        "robot": replace(cleaning, robot_id="other"),
        "prior_connection": replace(cleaning, connected=False),
        "manual": replace(cleaning, phase="charge", cycle="none"),
        "fault": replace(cleaning, phase="stuck", error=48),
    }.get(mismatch, cleaning)
    fields = {
        "connection": {"connected": None},
        "phase": {"phase": "stop"},
        "cycle": {"cycle": "none"},
        "start": {"telemetry": telemetry | {"mission_started": started + timedelta(seconds=1)}},
        "number": {"telemetry": telemetry | {"mission_number": 43}},
        "missing_start": {"telemetry": {"mission_number": 42}},
        "missing_number": {"telemetry": {"mission_started": started}},
    }.get(mismatch, {})
    observed = replace(emptying, **fields).with_mission_context(previous)
    assert observed.cleaning_mission_open is (mismatch is None)
    assert observed.live_mission_start == (started if mismatch is None else None)
    assert observed.mission_at_dock is False
    assert not observed.confirms("start")
    assert emptying.with_mission_context(observed).emptying_during_mission is (mismatch is None)


@pytest.mark.parametrize(
    ("phase", "cycle", "confirmed", "expected"),
    [
        ("evac", "evac", True, True),
        ("evac", "evac", False, None),
        ("evac", "clean", False, True),
        ("evac", "none", False, False),
        ("run", "clean", False, False),
        (None, "clean", False, None),
        ("evac", None, False, None),
    ],
)
def test_mission_emptying_keeps_unconfirmed_dock_activity_unknown(
    phase, cycle, confirmed, expected
):
    robot = RobotState(
        "fixture",
        "Robot",
        "X185240",
        True,
        70,
        phase,
        cycle,
        None,
        0,
        emptying_during_mission=confirmed,
    )
    assert robot.mission_bin_emptying is expected


@pytest.mark.parametrize(
    "phase,cycle,error,expected",
    [
        ("padWash", "clean", 0, True),
        ("padWash", "none", 0, False),
        ("refill", "clean", 0, True),
        ("padWash", "clean", 44, False),
        ("refill", None, 0, None),
        ("run", "clean", 0, False),
    ],
)
def test_mop_preparation_requires_an_active_cleaning_cycle(phase, cycle, error, expected):
    robot = RobotState("fixture", "Robot", "X185240", True, 50, phase, cycle, 4, error)
    assert robot.preparing_mop is expected


def test_reported_name_supersedes_account_label_without_entering_telemetry():
    details = {"name": "Cached account name"}
    actual = project_state(
        "fixture", details, {"rw-settings": {"state": {"reported": {"name": "Ático"}}}}
    )
    assert actual.name == actual.reported_name == "Ático"
    assert "robot_name" not in actual.telemetry
    malformed = project_state(
        "fixture", details, {"rw-settings": {"state": {"reported": {"name": " "}}}}
    )
    assert malformed.name == "Cached account name"
    assert malformed.reported_name is None


def test_unrecognized_phase_and_cycle_are_not_exposed_as_state_strings():
    result = project_state(
        "fixture",
        {},
        {
            "ro-currentstate": {
                "state": {
                    "reported": {
                        "cleanMissionStatus": {
                            "phase": "fixture-private-phase",
                            "cycle": "fixture-private-cycle",
                        }
                    }
                }
            }
        },
    )
    assert result.phase is result.cycle is None
    assert result.telemetry["mission_phase"] is result.telemetry["mission_cycle"] is None


@pytest.mark.parametrize(
    "battery,expected",
    [(0, 0), (100, 100), (None, None), (-1, None), (101, None), (True, None), ("0", None)],
)
def test_unknown_battery_is_not_coerced_to_zero(battery, expected):
    state = project_state(
        "fixture",
        {},
        {
            "ro-currentstate": {
                "state": {"reported": {"batPct": battery, "cleanMissionStatus": {"phase": "run"}}}
            }
        },
    )
    assert state.battery == expected


@pytest.mark.parametrize("connected", [True, False, None, "true", 1])
def test_connectivity_requires_a_boolean_fact(connected):
    state = project_state(
        "fixture", {}, {"rw-constatus": {"state": {"reported": {"connected": connected}}}}
    )
    assert state.connected is (connected if type(connected) is bool else None)


@pytest.mark.parametrize(
    "data,expected",
    [
        ({"connectedv2": 1}, True),
        ({"connectedv2": 0, "connected": True}, False),
        ({"connectedv2": 63}, None),
        ({"connectedv2": 63, "connected": False}, False),
        ({"connectedv2": True}, None),
    ],
)
def test_native_connection_code_can_confirm_state_without_the_legacy_flag(data, expected):
    state = project_state("fixture", {}, {"rw-constatus": {"state": {"reported": data}}})
    assert state.connected is expected
    assert state.capabilities.connectivity is (True if expected is not None else None)


@pytest.mark.parametrize("shadow", [None, [], {"state": None}, {"state": {"reported": None}}])
def test_malformed_shadow_remains_unknown(shadow):
    state = project_state("fixture", {}, {"ro-currentstate": shadow})
    assert state.battery is None and state.activity is None


@pytest.mark.parametrize(
    "command,phase,cycle",
    [
        ("start", "run", "clean"),
        ("pause", "stop", "clean"),
        ("stop", "stop", "none"),
        ("dock", "charge", "none"),
    ],
)
def test_confirmations_require_the_expected_physical_state_and_connectivity(command, phase, cycle):
    state = RobotState("fixture", "Robot", "X185240", True, 50, phase, cycle, 2, 0)
    assert state.confirms(command)
    assert not replace(state, connected=False).confirms(command)
    assert not state.confirms("unsupported")
    assert not replace(state, mode=6).confirms("start")


@pytest.mark.parametrize("mission", [None, [], "run"])
def test_malformed_mission_has_no_invented_activity_or_mode(mission):
    state = project_state(
        "fixture", {}, {"ro-currentstate": {"state": {"reported": {"cleanMissionStatus": mission}}}}
    )
    assert state.activity is None and state.mode is None and state.error is None


@pytest.mark.parametrize(
    ("phase", "cycle", "activity", "mode"),
    (
        ("charge", "none", "docked", None),
        ("run", "clean", "cleaning", 2),
        ("stop", "clean", "paused", 2),
        ("hmUsrDock", "dock", "returning", None),
    ),
)
def test_classic_state_is_vacuum_only_and_preserves_reported_activity(phase, cycle, activity, mode):
    state = project_classic_state(
        "fixture-robot",
        {"sku": "R981040", "name": "Classic robot", "cap": {"p2maps": 1}},
        {
            "classic-state": {
                "state": {
                    "reported": {
                        "batPct": 100,
                        "cleanMissionStatus": {"phase": phase, "cycle": cycle, "error": 0},
                    },
                },
            },
            "rw-constatus": {"state": {"reported": {"connected": True}}},
        },
    )
    assert (state.battery, state.connected, state.activity, state.mode) == (
        100,
        True,
        activity,
        mode,
    )
    assert state.capabilities.cleaning.modes == {"vacuum"}
    assert state.capabilities.docking is True
    assert state.capabilities.persistent_maps is False
