"""Project bounded Roomba position captures without filling gaps in observation."""

from dataclasses import dataclass
from datetime import datetime

from .errors import ProtocolError
from .live_coverage import CELL_SIZE, MAX_SAMPLES, LiveCoverage
from .live_maps import RoutePoint
from .telemetry import integer

MAX_LOCAL_ROUTES = 12
ROUTE_CHECKPOINT_SECONDS = 60
_MODES = {0: ("traveling",), 4: ("mopping",), 5: ("vacuuming",), 6: ("vacuuming", "mopping")}


@dataclass(frozen=True, repr=False)
class RouteCaptureKey:
    started: datetime
    number: int
    floor: tuple[str, str]

    def storage_key(self) -> list:
        return [self.started.isoformat(), self.number, *self.floor]


def merge_samples(previous, current):
    """Keep the newest bounded set of native point indices."""
    points = {point[0]: point for point in previous}
    for index, point in current.items():
        points[index] = [index, point.x, point.y, point.modes]
    return [points[index] for index in sorted(points)[-MAX_SAMPLES:]]


def checkpoint_prefix(samples, before: int) -> tuple[tuple[int, RoutePoint], ...]:
    """Read the validated portion that precedes a fresh native position batch."""
    if not isinstance(samples, list) or len(samples) > MAX_SAMPLES:
        raise ProtocolError("The local mission route is damaged.")
    points = []
    previous = -1
    for sample in samples:
        if not isinstance(sample, list) or len(sample) != 4:
            raise ProtocolError("The local mission route is damaged.")
        index, x, y, mode = sample
        if (
            integer(index) is None
            or index <= previous
            or not all(type(value) in (int, float) and -1e9 <= value <= 1e9 for value in (x, y))
            or integer(mode) is None
        ):
            raise ProtocolError("The local mission route is damaged.")
        if index < before:
            points.append((index, RoutePoint(x, y, mode)))
        previous = index
    return tuple(points)


def captured_geometry(samples):
    coverage = LiveCoverage()
    coverage.observe((index, RoutePoint(x, y, mode)) for index, x, y, mode in samples)
    trajectories = []
    previous_index = None
    previous_point = None
    for index, x, y, mode in samples:
        modes = _MODES.get(mode, ())
        point = (x, y)
        consecutive = previous_index is not None and index == previous_index + 1
        if consecutive and trajectories[-1]["modes"] == modes:
            trajectories[-1]["points"].append(point)
        else:
            path = [previous_point, point] if consecutive else [point]
            trajectories.append({"index": index, "modes": modes, "points": path})
        previous_index, previous_point = index, point
    result = {"trajectories": trajectories}
    if rows := coverage.rows():
        result["estimated_coverage"] = {"cell_size": CELL_SIZE, "rows": sorted(rows.items())}
    return result
