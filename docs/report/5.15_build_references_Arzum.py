"""Build docs/report/5.15_references_Arzum.md from the References sections of the report.

Rules:
- Scan every .md file in docs/report (not the output file itself).
- A section starts at a Markdown heading (#, ##, ###, ...) whose text contains "References".
- The section ends at the next heading or at a line that is exactly "---".
- Every non-empty line in the section is one entry; a leading "- " is removed.
- Exact duplicates are kept once.
- Entries are sorted alphabetically, ignoring case and "*" characters.

Run from the repository root or from anywhere:  python docs/report/5.15_build_references_Arzum.py
"""

import datetime
import re
from pathlib import Path

REPORT_DIR = Path(__file__).resolve().parent
OUTPUT = REPORT_DIR / "5.15_references_Arzum.md"

# Entries added by hand. These two books are cited in 5.7_design-patterns_Batuhan.md
# under a "Sources" heading, not "References", so the scan below does not find them.
MANUAL_EXTRAS = [
    "Fowler, M. (2002). *Patterns of enterprise application architecture*. Addison-Wesley.",
    "Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). *Design patterns: Elements of reusable object-oriented software*. Addison-Wesley.",
]

HEADING = re.compile(r"^#{1,6}\s")


def collect(path):
    entries = []
    inside = False
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if HEADING.match(line):
            inside = "References" in line
            continue
        if line == "---":
            inside = False
            continue
        if not inside or not line:
            continue
        if line.startswith("- "):
            line = line[2:].strip()
        entries.append(line)
    return entries


def sort_key(entry):
    return entry.replace("*", "").casefold()


def main():
    files = sorted(p for p in REPORT_DIR.glob("*.md") if p != OUTPUT)
    seen = set()
    entries = []
    used_files = 0
    raw_count = 0
    for path in files:
        found = collect(path)
        if found:
            used_files += 1
            raw_count += len(found)
        for e in found:
            if e not in seen:
                seen.add(e)
                entries.append(e)
    for e in MANUAL_EXTRAS:
        if e not in seen:
            seen.add(e)
            entries.append(e)
    entries.sort(key=sort_key)

    today = datetime.date.today()
    date_text = f"{today.day} {today.strftime('%b')} {today.year}"
    lines = [
        "## 5.15 References",
        "",
        "**Owner.** Arzum",
        "",
        f"Generated: {date_text}. Entries: {len(entries)}.",
        "",
    ]
    for e in entries:
        lines.append(e)
        lines.append("")
    OUTPUT.write_text("\n".join(lines), encoding="utf-8", newline="\n")

    print(f"Files with a References section: {used_files} (of {len(files)} scanned)")
    print(f"Entries found: {raw_count}, manual extras: {len(MANUAL_EXTRAS)}, after removing duplicates: {len(entries)}")
    print(f"Written: {OUTPUT}")


if __name__ == "__main__":
    main()
