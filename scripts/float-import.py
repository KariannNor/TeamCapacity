"""Import a Float weekly-hours export into the app (src/data/floatData.ts).

Usage:
    npm run import:float                 # all .csv files in float-import/
    python3 scripts/float-import.py [export.csv ...]

Expects Float "People" reports exported as CSV (semicolon-separated, one column
per week). Week dates come from the header row when the export has one, else
the weeks start on the Monday of the export date. Several exports (e.g. one per
Float department) are merged. A full week is derived per person (37.5h in
Norway, 40h in Sweden), so percentages are relative to each person's own
working week. Department per person
is read from float-import/departments.json; people missing there are guessed
from their project names and listed so the file can be completed.

float-import/ and src/data/floatData.ts are git-ignored: they contain real names.
"""
import glob
import hashlib
import json
import math
import os
import sys
from datetime import date, datetime, timedelta

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMPORT_DIR = os.path.join(ROOT, "float-import")
DEPARTMENTS_FILE = os.path.join(IMPORT_DIR, "departments.json")
OUT = os.path.join(ROOT, "src", "data", "floatData.ts")

DEFAULT_FULL_WEEK = 37.5
DEPARTMENTS = ("dynamics", "powerplatform", "dynamicspp")
DYNAMICS_HINTS = ("dynamics", "d365", "contact center", "rapidstart")
POWER_PLATFORM_HINTS = ("power platform", "power pages", "power automate", "copilot",
                        "sharepoint", "microsoft 365", "portal")
ROLES = {"Consultant": "Konsulent", "Architect": "Arkitekt", "Frontend": "Frontend-utvikler",
         "Designer": "Designer", "Advisor": "Rådgiver", "Developer": "Utvikler",
         "Marketing": "Marketing", "": "Konsulent"}
COLORS = ["#3498db", "#2ecc71", "#e74c3c", "#9b59b6", "#f39c12", "#1abc9c", "#e67e22",
          "#34495e", "#16a085", "#c0392b", "#8e44ad", "#27ae60", "#d35400", "#2980b9",
          "#7f8c8d", "#f1c40f", "#6c5ce7", "#00b894", "#e84393", "#0984e3", "#b33939",
          "#218c74", "#cc8e35", "#474787", "#ff793f", "#706fd3", "#33d9b2", "#84817a"]


def num(s):
    return float(s.replace(",", ".")) if s.strip() else 0.0


def find_exports():
    if len(sys.argv) > 1:
        return sys.argv[1:]
    files = sorted(glob.glob(os.path.join(IMPORT_DIR, "*.csv")))
    if not files:
        sys.exit(f"Fant ingen .csv i {IMPORT_DIR}. Legg Float-eksporten der.")
    return files


def parse(path):
    with open(path, encoding="utf-8-sig") as f:
        lines = [l.rstrip("\r\n").split(";") for l in f]
    exported = datetime.strptime(lines[1][0].strip(), "%d %b %Y %I:%M %p").date()
    first_monday = exported - timedelta(days=exported.weekday())
    weeks = None
    people, cur = [], None
    for c in lines[2:]:
        if not any(x.strip() for x in c) or c[0].startswith("Filters:"):
            continue
        if c[0] == "Name":  # header row with week dates
            weeks = [datetime.strptime(x.strip(), "%d %b %Y").date() for x in c[8:] if x.strip()]
            continue
        if c[0] == "SCHEDULED":
            cur["sched"] = [num(x) for x in c[8:]]
        elif c[0] == "CAPACITY":
            cur["cap"] = [num(x) for x in c[8:]]
        else:
            if cur is None or cur["name"] != c[0]:
                cur = {"name": c[0], "role": c[1], "company": c[2], "rows": [], "pto": None}
                people.append(cur)
            hours = [num(x) for x in c[8:]]
            if c[6].strip():  # time off, e.g. "Paid Time Off"
                cur["pto"] = [a + b for a, b in zip(cur["pto"] or [0] * len(hours), hours)]
            elif c[4].strip():
                cur["rows"].append((c[4].strip(), c[5].strip(), hours))
    n = len(people[0]["sched"]) if people else 0
    monday = weeks or [first_monday + timedelta(weeks=w) for w in range(n)]
    for p in people:
        p["monday"] = monday
        p["pto"] = p["pto"] or [0] * n
        p["avail"] = [p["sched"][w] - p["pto"][w] + p["cap"][w] for w in range(n)]
    return people


def full_weeks(people):
    """Normal working week per person: most common available hours in weeks
    where they had spare capacity; else their company's; else 37.5."""
    def mode(values):
        values = [round(v * 2) / 2 for v in values if v > 0]
        return max(set(values), key=values.count) if values else None

    own = {p["name"]: mode([a for a, c in zip(p["avail"], p["cap"]) if c > 0]) for p in people}
    company = {}
    for p in people:
        if own[p["name"]]:
            company.setdefault(p["company"], []).append(own[p["name"]])
    return {p["name"]: own[p["name"]] or mode(company.get(p["company"], [])) or DEFAULT_FULL_WEEK
            for p in people}


def guess_department(person):
    score = {"dynamics": 0.0, "powerplatform": 0.0}
    for project, _, hours in person["rows"]:
        p = project.lower()
        is_dyn = any(k in p for k in DYNAMICS_HINTS)
        is_pp = any(k in p for k in POWER_PLATFORM_HINTS)
        if is_dyn != is_pp:
            score["dynamics" if is_dyn else "powerplatform"] += sum(hours)
    return "powerplatform" if score["powerplatform"] > score["dynamics"] else "dynamics"


def segments(hours, std, monday, full_week):
    """Split weekly hours into allocation periods with a constant percentage."""
    n = len(hours)
    day = full_week / 5
    pct = [round(hours[w] / full_week * 100) if hours[w] > 0 and std[w] else None for w in range(n)]
    # Short weeks (holidays/time off) inherit the neighbouring full-week percentage.
    for w in range(n):
        if hours[w] > 0 and pct[w] is None:
            prev = next((pct[k] for k in range(w - 1, -1, -1) if pct[k] is not None and hours[k] > 0), None)
            nxt = next((pct[k] for k in range(w + 1, n) if pct[k] is not None and hours[k] > 0), None)
            pct[w] = prev if prev is not None else nxt if nxt is not None else round(hours[w] / full_week * 100)
    segs = []  # [pct, start, end, lastWeek]
    for w in range(n):
        if hours[w] <= 0:
            continue
        if segs and segs[-1][3] == w - 1:
            prev_pct = segs[-1][0]
            if pct[w] == prev_pct:
                segs[-1][2:] = [monday[w] + timedelta(days=4), w]
                continue
            if std[w] and pct[w] < prev_pct and all(h <= 0 for h in hours[w + 1:]):
                # Allocation ends mid-week: extend the previous period by the days worked.
                days = max(math.ceil(hours[w] / (prev_pct / 100 * day) - 1e-9), 1)
                segs[-1][2:] = [monday[w] + timedelta(days=days - 1), w]
                continue
        segs.append([pct[w], monday[w], monday[w] + timedelta(days=4), w])
    return [(p, s, e) for p, s, e, _ in segs]


def main():
    exports = find_exports()
    people, seen = [], set()
    for export in exports:
        for p in parse(export):
            if p["name"] in seen:
                print(f"Hopper over {p['name']} i {os.path.basename(export)} (finnes i en annen eksport).")
                continue
            seen.add(p["name"])
            people.append(p)
    people.sort(key=lambda p: p["name"].lower())
    full_week = full_weeks(people)
    today = date.today()

    departments = {}
    if os.path.exists(DEPARTMENTS_FILE):
        with open(DEPARTMENTS_FILE, encoding="utf-8") as f:
            departments = json.load(f)
    guessed = []

    members, raw_allocs, ranges, clients = [], [], {}, {}
    for i, p in enumerate(people, 1):
        mid = f"m{i}"
        dept = departments.get(p["name"])
        if dept not in DEPARTMENTS:
            dept = guess_department(p)
            guessed.append((p["name"], dept))
        parts = p["name"].split()
        members.append({"id": mid, "name": p["name"], "role": ROLES.get(p["role"], p["role"]),
                        "department": dept, "initials": (parts[0][0] + parts[-1][0]).upper(),
                        "maxCapacity": 100})
        fw = full_week[p["name"]]
        # A "standard" week is a full working week for this person (no holiday/time off).
        std = [a >= fw - 0.01 for a in p["avail"]]
        for project, client, hours in p["rows"]:
            for pct, start, end in segments(hours, std, p["monday"], fw):
                raw_allocs.append((mid, project, pct, start, end))
                r = ranges.setdefault(project, [start, end])
                r[0], r[1] = min(r[0], start), max(r[1], end)
            clients[project] = client

    projects, pid = [], {}
    for i, name in enumerate(sorted(ranges, key=str.lower), 1):
        start, end = ranges[name]
        pid[name] = f"p{i}"
        client = clients[name]
        projects.append({
            "id": f"p{i}", "name": name, "color": COLORS[(i - 1) % len(COLORS)],
            "status": "completed" if end < today else "planned" if start > today else "active",
            "startDate": start.isoformat(), "endDate": end.isoformat(),
            "description": "Internt / uten kunde" if client in ("", "No Client") else f"Kunde: {client}",
        })
    allocations = [{"id": f"a{i}", "memberId": m, "projectId": pid[proj], "percentage": pct,
                    "startDate": s.isoformat(), "endDate": e.isoformat()}
                   for i, (m, proj, pct, s, e) in enumerate(raw_allocs, 1)]

    def ts(v):
        return json.dumps(v, ensure_ascii=False, indent=2)

    # Changes whenever the imported data changes, so browsers drop their cached copy.
    version = hashlib.sha256(ts([members, projects, allocations]).encode()).hexdigest()[:12]
    sources = ", ".join(os.path.basename(e) for e in exports)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(f"""// GENERERT av scripts/float-import.py fra {sources}.
// Inneholder ekte navn og kunder - ikke commit (filen er i .gitignore).
import type {{ TeamMember, Project, Allocation }} from "@/types";

export const FLOAT_DATA_VERSION = "{version}";

export const FLOAT_MEMBERS: TeamMember[] = {ts(members)} as TeamMember[];

export const FLOAT_PROJECTS: Project[] = {ts(projects)} as Project[];

export const FLOAT_ALLOCATIONS: Allocation[] = {ts(allocations)};
""")

    print(f"Importerte {sources}: {len(members)} konsulenter, "
          f"{len(projects)} prosjekter, {len(allocations)} allokeringer.")
    for hours in sorted(set(full_week.values())):
        print(f"  Full uke {hours}t: {sum(1 for v in full_week.values() if v == hours)} personer")
    if guessed:
        print(f"\n{len(guessed)} personer mangler i float-import/departments.json - gjettet ut fra prosjektnavn:")
        for name, dept in guessed:
            print(f"  {name}: {dept}")
        print(f'Legg dem inn i departments.json ({" / ".join(DEPARTMENTS)}) og kjør importen på nytt.')


if __name__ == "__main__":
    main()
