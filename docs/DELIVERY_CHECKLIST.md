# CampusSlot: delivery checklist

Last checked: 27 Nov 2026, 02:00, against `main`. Owner of this file: Mert.
Final submission: **6 Dec 2026, 23:59**. Code freeze: **2 Dec** (moved from 1 Dec on 30 Nov, H50). Group registration: **30 Nov, 23:59** (no changes after).
Grades are 0 / 50 / 100 only, so a missing mandatory part matters more than a weak one.

Status: ✅ done · 🟡 draft exists, work left · ❌ missing · ❓ not verified by Mert

## A. What every student must hand in (each student submits individually)

| Item | Status | Note |
|---|---|---|
| Report PDF with 5.1–5.15 | 🟡 | `python3 docs/report/merge_report.py --pdf`. Only 5.15 is missing in the merge. |
| Presentation (slides) | ✅ | 18 slides in `docs/presentation/CampusSlot_presentation.pptx`, with speaker notes for each presenter. Moved from Arzum to Yağız by team decision on 4 Dec (H59). Each presenter checks their own slides. |
| Video, 2 minutes at most | ✅ | 1 min 40 s, no voice (team decision 4 Dec): `docs/presentation/CampusSlot_video.mp4`; contents and sources in `docs/presentation/video-notes_Yagiz.md`. Moved from Arzum to Yağız on 4 Dec (H59). It is uploaded as its own file, not inside the slides. |
| Working software | 🟡 | Backend and frontend are on `main`. Needs a demo run, README steps, demo hosting. |
| 5.14 AI usage statement | 🟡 | Mandatory. Blank rows below. |
| At least 8 peer-reviewed sources | 🟡 | 5.3 has 9 core sources, source 8 is unconfirmed. |
| Every member can explain their own part | ❓ | A member who cannot may get an individual 0. Each owner rehearses. |

## B. Report sections

| § | Owner | Status | What is left | When |
|---|---|---|---|---|
| 5.1 Executive Summary | Mert | 🟡 | Narrow the sentence "no check-in, no automatic release" after the library interview; re-read after 5.12 results | 5 Dec |
| 5.2 Problem, scope, stakeholders | Zeynep | 🟡 | Draft v1 has 16 `[TBD]` (evidence from survey and interviews) | 29 Nov |
| 5.3 Literature review | Arzum | 🟡 | Add the library system to the comparison; confirm source 8; 10 `[TBD]` | 30 Nov |
| 5.4 Fact-finding and requirements | Zeynep / Mert | 🟡 | Method draft done; fill the Evidence column (96 `[TBD]`); **fishbone diagram missing**; survey needs 30 answers by 28 Nov | 29 Nov |
| 5.5 Process model, planning, FPA, COCOMO | Mert | ✅ | Re-run numbers only if Yağız's join date changes | – |
| 5.6 Analysis models | Zeynep / Görkem / Arzum | 🟡 | Use cases, decision tables, user stories done. **DFD context, Level 0, Level 1 missing.** Activity diagram text (PNGs exist) missing in the report | 1 Dec |
| 5.7 Software design | Batuhan / Enes / Erol | 🟡 | **Sequence diagram missing** (Enes). Class diagram PNG pending (H47) | 1 Dec |
| 5.8 Technical architecture | Batuhan / Erol | ✅ | Open points SEC-O1/O2 are stated as open in 5.10.2 | – |
| 5.9 Alternatives | Batuhan | ✅ | – | – |
| 5.10 Feasibility | Mert | 🟡 | 5.10.4 (operational) waits for the survey | 29 Nov |
| 5.11 Value and benefit | Mert | 🟡 | Replace C13–C16 with Zeynep's measured numbers (minutes per booking decides the sign of NPV); rerun model and workbook | 29 Nov |
| 5.12 Implementation and testing | Görkem | 🟡 | Test plan done. k6 load test script for TC-48 done (PR #11). ST-01–ST-15 pre-checked 28 Nov, all passed (H27). To do: formal run (`npm run test:full`, manual cases, k6 on the demo), results and screenshots. Manual cases on the six skeleton screens (H50) are tested through the API if the screens are not ready, and 5.12 says so | 1–3 Dec |
| 5.13 Team roles matrix | Mert | 🟡 | Full name, student ID, section for Mert, Zeynep, Erol, Enes, Görkem, Yağız | 30 Nov |
| 5.14 AI usage | everyone | ✅ | All 19 rows filled, each with a reviewer, no [TBD] left (checked 8 Dec) | 4 Dec |
| 5.15 References | Arzum | ❌ | Assemble last from every section's references | 4 Dec |

## C. Software

| Item | Status | Note |
|---|---|---|
| Backend on `main` (API, R1–R9, scheduler) | ✅ | Mert ran `npm run test:full` on 27 Nov: 55 of 55 passed, nothing skipped |
| Frontend on `main` (14 pages) | ❓ | Enes reports it works against the real backend; not run by Mert |
| QR check-in on Android Chrome | ✅ | Enes, 27 Nov |
| QR check-in on iPhone Safari (H23, NFR-17) | ❌ | Steps in `frontend/README.md`. Needs an iPhone |
| CI (GitHub Actions) | ❌ | Still zero runs after the 29 Nov merges (H35). The workflow itself works: unchanged, it passes 55/55 on PostgreSQL 16 in Görkem's fork. Only the repo owner can fix it: Settings → Actions → General |
| Seed password (H27) | ✅ | Team decision 28 Nov: the demo keeps the known password (fictional data, reseeded on the presentation morning). Open: 5.8.5 (A02, SEC-O4) and `DEPLOY.md` still say "secret" (Batuhan) |
| `npm audit` before the freeze (H27) | ✅ | 0 vulnerabilities in backend and frontend (PR #8, merged 29 Nov) |
| Demo hosting on Render (H24) | ❌ | Batuhan; checklist is in the repo |
| Manual end-to-end run: login, reserve, check in, no-show release | ❌ | Nobody has done this on `main` yet |
| `engines: node >=22` (H42), backend port in README (H19) | 🟡 | H19 done, H42 open |

## D. Team admin

| Item | Status | Note |
|---|---|---|
| Registration Excel (Group 9) | 🟡 | Eight members are in. Missing: 8 student IDs, group name "CampusSlot" (shows "team 9"), Yağız's responsibility text. Repo link can be added. Deadline 30 Nov 23:59 |
| H10 PM defaults D1–D4 | ✅ | Closed by Erol's merge; Zeynep confirmed on her side |
| H29 / H30(b) KVKK open questions | 🟡 | Ask the instructor in the meeting; H30(b) is a manual check of kvkk.gov.tr |
| Library interview and instructor meeting | 🟡 | 27 Nov, 13:00. Bring the answers to Mert for 5.1, 5.3, 5.11 |
| Yağız's join date and agreed work | ✅ | 26 Nov, confirmed by Yağız on 2 Dec (H44), so the 5.11 figures do not change. Work: 5.6 DFDs, the value-analysis talk, and since 4 Dec the slides and the video (H59) |

## E. Calendar

| Date | Must be true |
|---|---|
| 27 Nov | Library and instructor interviews; survey shared; iPhone test |
| 28 Nov 23:59 | Survey has 30 answers |
| 29 Nov | Survey results and C13–C16 numbers to Mert; Mert updates 5.11, 5.10.4, 5.1 |
| 30 Nov 23:59 | Registration Excel final |
| 1 Dec | DFDs and sequence diagram in (done) |
| 2 Dec | Code freeze: all 12 screens built or marked as skeleton in the report |
| 1–3 Dec | Test run, screenshots, 5.12 results, usability test (NFR-15) |
| 4 Dec | 5.14 complete; 5.15 assembled; slides final |
| 5 Dec | Final PDF built and read end to end; video recorded; everyone checks their own part |
| 6 Dec, 23:59 | Every student submits individually |
