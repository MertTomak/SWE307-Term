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
    # These entries are cited in the 5.8.5, 5.9 and 5.10 files under a "Sources" heading
    # or in the running text, not in APA form, so they are added by hand here.
    "OWASP Foundation. (2025). *OWASP Top 10:2025*. https://top10.owasp.org/2025/ (accessed 24 Nov 2026).",
    "OWASP Foundation. *Password Storage Cheat Sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html (accessed 24 Nov 2026).",
    "Node.js. *Crypto*. Node.js documentation. https://nodejs.org/api/crypto.html (accessed 25 Nov 2026).",
    "Law No. 6698 on the Protection of Personal Data (KVKK). https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=6698&MevzuatTertip=5 (accessed 23 and 24 Nov 2026).",
    "Law No. 6698 on the Protection of Personal Data, consolidated official text with Art. 9 as amended by Law No. 7499, Art. 34 (Official Gazette 12 Mar 2024, No. 32487). https://mevzuat.gov.tr/MevzuatMetin/1.5.6698.pdf (accessed 25 Nov 2026).",
    "Kişisel Verilerin Yurt Dışına Aktarılmasına İlişkin Usul ve Esaslar Hakkında Yönetmelik. (2024, 10 July). Resmî Gazete, No. 32598. https://www.resmigazete.gov.tr/eskiler/2024/07/20240710-2.htm (accessed 25 Nov 2026).",
    "Kişisel Verilerin Silinmesi, Yok Edilmesi veya Anonim Hale Getirilmesi Hakkında Yönetmelik. (2017, 28 October). Resmî Gazete, No. 30224. https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=7&MevzuatNo=24038&MevzuatTertip=5 (accessed 23 Nov 2026).",
    "MDN Web Docs. *MediaDevices: getUserMedia() method*. https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia (accessed 23 Nov 2026).",
    "Google. *Cloud Firestore locations*. https://firebase.google.com/docs/firestore/locations (accessed 25 Nov 2026).",
    "Google. *Cloud Firestore transactions*. https://firebase.google.com/docs/firestore/manage-data/transactions (accessed 25 Nov 2026).",
    "Microsoft. *Microsoft Power Apps pricing*. https://www.microsoft.com/en-us/power-platform/products/power-apps/pricing (accessed 25 Nov 2026).",
    "Google. *Google AppSheet pricing*. https://about.appsheet.com/pricing/ (accessed 25 Nov 2026).",
    # Added 4 Dec 2026 (Enes's agent): sources of 5.9 (Apple) and 5.10.2 (KVKK adequacy check).
    "Apple. *Apple Developer Program: Membership details*. https://developer.apple.com/programs/whats-included/ (accessed 4 Dec 2026).",
    "Apple. *App Review*. https://developer.apple.com/distribute/app-review/ (accessed 4 Dec 2026).",
    "Kişisel Verileri Koruma Kurumu. *Yurt dışına aktarım*. https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim (accessed 4 Dec 2026).",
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
    # Skip the merged draft (CampusSlot_Report_*): it repeats every section (H54).
    files = sorted(p for p in REPORT_DIR.glob("*.md")
                   if p != OUTPUT and not p.name.startswith("CampusSlot_Report"))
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
