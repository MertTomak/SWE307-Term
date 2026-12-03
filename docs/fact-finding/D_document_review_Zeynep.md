# Appendix D – Document Review (Instrument)

Fact-finding technique: review of existing documents
Reviewer: Zeynep Çelik
Aim: to understand the current booking process, the data it collects and the rules it applies, using the documents that already exist.

## 1. Documents to look for

| DOC ID | Document | Where to get it | Found? (Y/N) |
|---|---|---|---|
| DOC-01 | Room or lab booking request form (paper or online) | Department secretary, lab staff | |
| DOC-02 | Equipment loan form or loan register | Lab staff | |
| DOC-03 | Sample booking request and reply e-mails (personal data removed) | Interviewees (INT-01, INT-02) | |
| DOC-04 | Weekly room / lab schedule posted on doors or shared online | Doors, department web page | |
| DOC-05 | Lab usage rules or notices posted in labs | Lab doors / notice boards | |
| DOC-06 | University directive or regulation on use of classrooms and facilities | University web page, administration | |
| DOC-07 | Announcements about room bookings in student messaging groups (screenshots, names hidden) | Classmates | |
| DOC-08 | Screenshots or user guide of the library's existing room booking system, and any usage statistics it produces (personal data removed) | Library staff (INT-02), library web page | Y (screenshots of public pages; no statistics) |
| DOC-09 | The university's KVKK privacy notice (aydınlatma metni) | University web page | |
| DOC-10 | Library web page "Grup Çalışma Odaları" (group study room usage rules and booking procedure) | Library web site | Y |
| DOC-11 | Library catalogue home page (shows which system the catalogue is built on) | Library catalogue web site | Y |

## 2. Review checklist (answer for each document found)

1. Which data fields does the document collect (name, student ID, date, time, purpose, number of people, etc.)?
2. Who fills it in, and who approves it?
3. Is there a time limit per booking, or a limit per person?
4. How is a booking cancelled? Is there a deadline for cancellation?
5. Is there any rule for not showing up or for late return of equipment?
6. How are conflicts (two requests for the same slot) handled?
7. Is usage recorded or reported anywhere (utilisation, no-shows)?
8. How long is the data kept, and who can see it?
9. What problems does the document show (missing fields, manual steps, duplicated work)?

## 3. Review record

| DOC ID | Title | Type (form / e-mail / notice / regulation / screenshot) | Owner / source | Date of document | Date reviewed | Key information found | Implication for requirements (FR / NFR / rule R1–R9) | Fishbone category | Evidence file name |
|---|---|---|---|---|---|---|---|---|---|
| DOC-01 | | | | | | | | | |
| DOC-02 | | | | | | | | | |
| DOC-03 | | | | | | | | | |
| DOC-04 | | | | | | | | | |
| DOC-05 | | | | | | | | | |
| DOC-06 | | | | | | | | | |
| DOC-07 | | | | | | | | | |
| DOC-08 | Library catalogue: "Hızlı Erişim" menu and room booking login page | Screenshot | University library catalogue, https://katalog.istinye.edu.tr/vufind/ | Not dated on the page | 30 Nov 2026 | The catalogue's quick-access menu has an "Oda Rezervasyonu – Çalışma odası ayırtın" (room booking) entry next to other library forms. Choosing it opens a login page ("İlk önce giriş yapmalısınız", user name and password), so booking needs a university login. The booking screen behind the login was not captured; no usage statistics are available to the public. | Confirms that the library booking is self-service and login-protected (compare FR on login, NFR on security). Room booking is one service among many library forms, not a campus-wide booking system (scope, 5.2.3). | Technology | DOC-08_kutuphane-oda-rezervasyonu-menu.png, DOC-08_kutuphane-oda-rezervasyonu-giris.png (saved on 30 Nov 2026) |
| DOC-09 | | | | | | | | | |
| DOC-10 | Grup Çalışma Odaları – Kullanım Kuralları and Odaların Rezerv Edilmesi | Web page (rules) | University library (Bilgi Kaynakları ve Kütüphane Daire Başkanlığı); https://kutuphane.istinye.edu.tr/tr/grup-calisma-odalari (accessed 28 Nov 2026) | Not dated on the page | 28 Nov 2026 | Group study rooms at Vadi Merkez and Topkapı libraries, students only. Booked online through the catalogue's room booking service (katalog.istinye.edu.tr/vufind/Services/RoomBooking). Booking up to 3 days ahead; 2 hours per booking; groups of 3–8, at least 3 present; one use per student per day; no two rooms in the same hour; extension only if nobody else booked, and no group member may extend for the next 2 hours. Arrival: the key is collected at the information desk against ID cards of all group members; a booking whose key is not collected within 15 minutes is cancelled. Rooms open 24/7, rules apply also 17:00–08:00; rooms must be vacated 15 minutes before closing; staff check rooms periodically. Rule violations: the right to use the rooms is cancelled and, if deemed necessary, rooms are not allocated again (staff decision); no automatic penalty for repeated no-shows is described. | Supports R1/R2-type limits and R8 (15-minute release). Arrival check is manual (key and ID at the desk), which CampusSlot replaces with QR check-in (R7, F5). Advance-booking limit (3 days) is evidence for the open "advance booking" point in 5.4 F3. Sanctions are manual and discretionary, not automatic (difference from R9). | Process; Policy; Technology | DOC-10_kutuphane-kurallari.pdf (page saved as PDF on 28 Nov 2026) |
| DOC-11 | İSÜ Kütüphane Kataloğu (home page) | Web page (catalogue) | University library; https://katalog.istinye.edu.tr/vufind/ (accessed 28 Nov 2026) | Not dated on the page | 28 Nov 2026 | The catalogue runs on a VuFind interface (URL path and header link "VuFind"). Its new-titles section reads "Koha kataloğuna en son eklenen 15 kitap", so the underlying library system is Koha. The room booking service (DOC-10) is part of this catalogue. | Names the existing system for 5.2 and 5.3: Koha with a VuFind interface; room booking is an add-on service of the library catalogue, limited to library study rooms. | Technology | DOC-11_kutuphane-katalogu.png and .pdf (saved on 28 Nov 2026) |

Evidence file naming: the record number followed by a short Turkish name, e.g. `DOC-10_kutuphane-kurallari.pdf`, so that each file matches its record number in the report. Files that show personal data are kept only in the team's private shared folder, after names and IDs are covered. Only the record table above goes into the report.

## 4. Summary (fill in after the review)

- Number of documents reviewed: 3 (DOC-08, DOC-10, DOC-11), all web pages of the university library. DOC-01 to DOC-07 and DOC-09 were not reviewed: no booking forms, loan registers or lab notices were obtained.
- Main findings:
  1. The library's booking is self-service and login-protected (DOC-08), and covers only its six group study rooms (DOC-10).
  2. The library's written rules limit a booking to 2 hours, once a day per student, up to 3 days ahead, for groups of 3–8 (DOC-10).
  3. A booking is cancelled if the key is not collected within 15 minutes (DOC-10), which is close to rule R8 of CampusSlot.
  4. Arrival is checked by hand at the information desk (key against ID cards), not by the system (DOC-10).
  5. The catalogue runs on Koha with a VuFind interface; room booking is one of several library services (DOC-11, DOC-08).
- Rules already written in existing documents vs. rules that exist only in practice: **Written** (DOC-10): booking limits, the 15-minute key rule, the key against ID cards, 24/7 opening and a staff-decided sanction for rule violations. **Only in practice** (interviews, not in the documents): staff approval of bookings between 09:00 and 17:00 (INT-02, K8), and in the laboratories every rule, including verbal permission for critical equipment (INT-01, L6). No automatic penalty for repeated no-shows exists in writing or in practice.
