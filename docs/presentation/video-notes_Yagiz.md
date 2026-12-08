# CampusSlot video

Owner: Yağız Asker (slides and video moved to Yağız by team decision on 4 Dec 2026, H59).
Requirement (task document): at most 2 minutes, in English, showing the problem, the architecture, the value and a demo of the working application.

File: `CampusSlot_video.mp4` (1920×1080, H.264, 1 min 40 s, 22 MB). The team decided on 4 Dec 2026 not to add a voice-over: every part carries its message on screen.

## Contents

| Time | Part | On screen |
|---|---|---|
| 0:00–0:05 | Title | CampusSlot, one-line description |
| 0:05–0:21 | 1 Problem | Informal booking; survey: 80%, 54%, 57% |
| 0:21–0:38 | 2 Architecture | Web app (React 19) → REST API (Express 5, rules R1–R9) → PostgreSQL; scheduler releases no-shows after 15 minutes |
| 0:38–0:58 | 3 Value | 77,211 TL to build; 61,791 TL a year to run; NPV −173,141 TL; break-even about 18,000 bookings a year |
| 0:58–1:33 | 4 Demo | Student finds and books Computer Lab 2 and checks in with the door code; admin approves an equipment request and opens the usage report |
| 1:33–1:40 | Closing | Live app and GitHub links, the eight members |

## How the demo was recorded

On 4 Dec 2026 the app was built from `main` (commit `3148d4c`) and run locally with the real backend, a local PostgreSQL (PGlite) and the seed data. A browser script did the clicks at phone size (390×844): Computer Lab 2 was booked for 12:00–13:00 and checked in with the door code `100007` at 11:50, then the admin approved the waiting Projector P-01 request and opened the report. Nothing on the phone screen was edited afterwards.

## Sources of the numbers

| On screen | Source |
|---|---|
| 35 answers, 80%, 54%, 57% | Student survey 26–28 Nov 2026 (5.4; Zeynep confirms the figures) |
| 23 endpoints, rules R1–R9, scheduler every 60 s, no-show after 15 minutes | 5.8 architecture and API design; `backend/src/domain/time.ts` |
| 77,211 TL (432 hours); 61,791 TL a year | 5.11 (development cost; operating cost, Scenario B) |
| −173,141 TL; break-even about 18,000 bookings a year; library 600 to 1,500 | 5.11.15 (library middle case: 1.5 minutes, 1,000 bookings a year, 3 years, 36%) |
