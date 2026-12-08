"""Draws the 5.2 power/interest grid as a PNG.
Same coordinates as 5.2_power-interest-grid_Zeynep.mmd (team assessment, see 5.2.4).
Run: python3 5.2_power-interest-grid_Zeynep.py <output_dir>
"""
import sys
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

BLUE, INK, MUTED, GRID = "#2a78d6", "#0b0b0b", "#898781", "#e1e0d9"

# id, label, interest (x), influence (y), label side
POINTS = [
    ("S1", "Students", 0.85, 0.20, "left"),
    ("S2", "Academic staff", 0.40, 0.60, "right"),
    ("S3", "Resource Admins", 0.90, 0.80, "left"),
    ("S4", "Library staff", 0.60, 0.25, "right"),
    ("S5", "University management", 0.45, 0.85, "right"),
    ("S6", "IT department", 0.20, 0.75, "right"),
    ("S7", "Data protection", 0.15, 0.65, "right"),
    ("S8", "Project team", 0.95, 0.95, "left"),
    ("S9", "Course instructor", 0.80, 0.90, "left"),
]

out = sys.argv[1] if len(sys.argv) > 1 else "."
fig, ax = plt.subplots(figsize=(8, 6.4), dpi=200)
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.axvline(0.5, color=GRID, lw=1.5)
ax.axhline(0.5, color=GRID, lw=1.5)
for text, x, y in [("Keep satisfied", 0.02, 0.98), ("Manage closely", 0.52, 0.98),
                   ("Monitor", 0.02, 0.02), ("Keep informed", 0.52, 0.02)]:
    ax.text(x, y, text, ha="left", va="top" if y > 0.5 else "bottom",
            color=MUTED, fontsize=11, fontweight="bold")
for sid, name, x, y, side in POINTS:
    ax.scatter(x, y, s=70, color=BLUE, zorder=3, edgecolor="white", linewidth=1.5)
    dx = -0.02 if side == "left" else 0.02
    ax.text(x + dx, y, f"{sid} {name}", ha="right" if side == "left" else "left",
            va="center", fontsize=9.5, color=INK)
ax.set_xlabel("Interest  (low  →  high)", color=INK)
ax.set_ylabel("Influence  (low  →  high)", color=INK)
ax.set_xticks([])
ax.set_yticks([])
for s in ax.spines.values():
    s.set_color(GRID)
ax.set_title("CampusSlot stakeholders: power/interest grid", color=INK,
             fontsize=13, loc="left", pad=12)
fig.tight_layout()
fig.savefig(f"{out}/5.2_power-interest-grid_Zeynep.png")
