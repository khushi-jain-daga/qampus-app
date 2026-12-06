"""Timetable-based room status, not measured physical occupancy."""
from datetime import datetime, time, timezone, timedelta
IST = timezone(timedelta(hours=5, minutes=30))

def parse_time(value):
    return datetime.strptime(value.strip(), "%H:%M").time()

def room_status(records, room, day=None, at=None):
    now = datetime.now(IST)
    day = day or now.strftime("%A")
    at = at or now.time()
    room = room.strip().upper()
    def response(status, message, **extra):
        return dict(room_id=room, current_status=status, message=message,
                    day=day, checked_time=at.strftime("%H:%M"), source="static timetable", **extra)
    rows = [r for r in records if isinstance(r, dict) and str(r.get("room", "")).strip().upper() == room
            and r.get("day") == day] if isinstance(records, list) else []
    if not rows:
        return response("UNKNOWN", "No timetable coverage for this room and day.")
    parsed = []
    for r in rows:
        try:
            start, end = map(parse_time, r["time"].split("-"))
            if start >= end:
                return response("UNKNOWN", "Invalid timetable interval.")
            parsed.append((start, end, r))
        except (ValueError, TypeError, KeyError, AttributeError):
            return response("UNKNOWN", "Incomplete timetable data.")
    for start, end, r in parsed:
        if start <= at < end:
            return response("BUSY", "A class is scheduled; physical occupancy is not verified.",
                            subject=r.get("subject"), time_window=r.get("time"))
    return response("UNSCHEDULED", "No class listed at this time; confirm physical availability.")
