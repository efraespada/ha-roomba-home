"""Area identities and outcomes shared by live and archived missions."""

from dataclasses import dataclass

from .maps import map_identifier

REGION_TARGETS = {"rid": "rooms", "zid": "saved_zones", "tid": "temporary_zones"}
ROOM_STATUSES = {
    0: "finished",
    1: "finished_with_more_passes",
    2: "partial_incomplete",
    3: "partial_skipped",
    4: "kidnapped",
    5: "user_ended",
    6: "robot_aborted",
    7: "skipped",
    8: "skipped_will_return",
}


@dataclass(frozen=True, repr=False)
class AreaResult:
    identity: tuple[str, str, str]
    timestamp: int
    status: int | None
    area: int | None
    total_area: int | None
    pass_count: int | None
    kind: str = "room"
    confirmed_completed_passes: int | None = None
    ended_at: int | None = None
    completed_passes_sqft: int | None = None

    @property
    def current_saved_zone_pass(self) -> int | None:
        """Convert an open saved-zone event's index to a display number."""
        if self.kind == "saved_zone" and self.status is None and self.pass_count is not None:
            return self.pass_count + 1
        return None


def command_region_kind(region: dict) -> str | None:
    kind = region.get("type", region.get("region_type"))
    if isinstance(kind, str) and kind in REGION_TARGETS and region.get("region_type", kind) == kind:
        return kind
    return None


def confirmed_relocation_map(event: object) -> str | None:
    """Return the floor identified by a confirmed Roomba relocation."""
    if (
        isinstance(event, dict)
        and event.get("type") == "reloc"
        and isinstance(relocation := event.get("reloc"), dict)
        and map_identifier(map_id := relocation.get("confp2mapId"))
        and map_identifier(relocation.get("confp2mapvId"))
        and relocation.get("p2mapId") == map_id
    ):
        return map_id
    return None
