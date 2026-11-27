# Appendix B – Interview Guides (Instrument)

Fact-finding technique: semi-structured interview, face to face
Number of interviews: 2
- INT-01: Laboratory staff member responsible for lab and equipment bookings (current manual process; main target of CampusSlot)
- INT-02: Library staff member responsible for the library's existing study room booking system (an existing solution on our own campus)

Planned length: about 15 minutes each, 10 questions
Language: Turkish (questions below are given in Turkish with an English translation)
Interviewer: Zeynep [surname TBD]

The guides were shortened on 27 Nov 2026, before the interviews, from 18 to 10 questions each so that each interview fits into about 15 minutes. Related questions were merged; every figure the team needs (Section 4) is still asked.

---

## 1. Opening script (read before each interview)

**TR:** Merhaba, ben Zeynep. SWE307 dersi için kampüs rezervasyon sistemi tasarlıyoruz. [INT-01: Lab ve ekipman ayırma sürecini / INT-02: Kütüphanedeki rezervasyon sistemini] sizden dinlemek istiyorum, 15 dakika sürer. Raporda sadece unvanınız yer alacak. Not almamda ve ses kaydı almamda sakınca var mı?

**EN:** Hello, I am Zeynep. For the SWE307 course we are designing a campus booking system. I would like to hear about [INT-01: how lab and equipment bookings work / INT-02: the library's booking system]; it takes about 15 minutes. The report will mention only your job title. Do you mind if I take notes and make an audio recording?

---

## 2. INT-01 – Laboratory staff (lab and equipment bookings)

| No. | Question (Turkish) | English translation | Purpose |
|---|---|---|---|
| L1 | Lab ya da ekipman talebi size nasıl geliyor (e-posta, yüz yüze, kâğıt) ve kayıtları nerede tutuyorsunuz? | How do lab or equipment requests reach you (e-mail, in person, paper), and where do you keep the records? | Current process (DFD, Fishbone *Process*, *Technology*) |
| L2 | Tek bir talebi baştan sona işlemek kaç dakikanızı alıyor? | How many minutes does it take you to handle one request from start to end? | 5.11 C15 (decisive parameter) |
| L3 | Haftada kaç talep geliyor ve bu işlere haftada toplam kaç saat ayırıyorsunuz? | How many requests do you get per week, and how many hours a week do you spend on this work in total? | 5.11 C14; cross-check of C15 |
| L4 | Kaç lab ve kaç ödünç ekipmandan sorumlusunuz? | How many labs and how many loanable equipment items are you responsible for? | 5.11 C13 (pilot scale) |
| L5 | Ayrılıp kimsenin gelmediği durumlar ne sıklıkla oluyor? Yaklaşık yüzde kaç? | How often does nobody show up for a booking? Roughly what percentage? | 5.11 C16; evidence for R8 |
| L6 | Ekipman verirken bir onay adımı var mı, onayı kim veriyor? | Is there an approval step when equipment is lent, and who approves? | R5, F7 |
| L7 | Gelmeyenler için bir kural ya da yaptırım var mı? Sizce olmalı mı? | Is there a rule or sanction for people who do not show up? Should there be? | R9; Fishbone *Policy* |
| L8 | Lablar hangi saatler arasında açık, hafta sonu açık mı? | Between which hours are the labs open, and are they open at weekends? | HANDOFFS H08 (occupancy rate) |
| L9 | 30 günde 3 kez gelmeyen öğrenci 7 gün yasak alsa, yasak bitince bu 3 gelmeme tekrar sayılmalı mı, yoksa sayaç sıfırlanmalı mı? "30 gün" rezervasyon tarihinden mi sayılmalı, gelmeme kaydından mı? | If a student who did not show up 3 times in 30 days gets a 7-day ban, should those 3 no-shows count again after the ban ends, or should the count restart? Should "30 days" be counted from the reservation date or from when the no-show was recorded? | HANDOFFS H09 (R9 details) |
| L10 | Kapıda QR kodla giriş yapılan ve gelinmeyen rezervasyonu 15 dakika sonra otomatik iptal eden bir sistem işinizi kolaylaştırır mı? En çok hangi özellik işinize yarar? | Would a system with QR check-in at the door that cancels a reservation automatically 15 minutes after the start if nobody comes make your work easier? Which feature would help you most? | R7, R8; admin needs (F8) |

**Closing:** Eklemek istediğiniz bir şey var mı? Kullandığınız bir form ya da liste varsa paylaşabilir misiniz? Notlarımın özetini göndermek için e-posta adresinizi alabilir miyim? / Is there anything you would like to add? Could you share any form or list you use? May I have your e-mail address to send you a summary of my notes?

**If time is short:** ask L2, L3, L4, L5 and L8 first.

---

## 3. INT-02 – Library staff (existing study room booking system)

Context: the university library already uses an online system for booking study rooms. This interview studies that system as an existing solution on our own campus. The findings feed 5.2 (scope), 5.3 (existing solutions, shared with Arzum), 5.4 (requirements) and 5.11 (benefit figures).

| No. | Question (Turkish) | English translation | Purpose |
|---|---|---|---|
| K1 | Hangi rezervasyon sistemini kullanıyorsunuz, ne zamandan beri? Hangi kaynaklar bu sistemde; lab ya da ekipman da var mı? | Which booking system do you use, and since when? Which resources are in it; are labs or equipment included? | Existing solution; 5.2 scope; 5.3 |
| K2 | Öğrenci rezervasyonu nasıl yapıyor? Süre ya da kişi başı rezervasyon sınırı var mı? | How does a student make a booking? Is there a time limit or a limit per person? | Compare with R1, R2 |
| K3 | Öğrenci odaya geldiğini nasıl bildiriyor: QR, kod, kart ya da personele söyleyerek? | How does a student confirm that they have arrived: QR, code, card, or by telling staff? | Compare with R7, F5 |
| K4 | Gelmeyen öğrencinin rezervasyonu otomatik iptal oluyor mu, kaç dakika sonra? Rezervasyonların yaklaşık yüzde kaçına gelinmiyor? | Is the booking of a student who does not show up cancelled automatically, and after how many minutes? Roughly what percentage of bookings end with nobody coming? | Compare with R8; 5.11 C16 |
| K5 | Sık gelmeyenlere ceza ya da yasak var mı? Yoksa neden yok, sizce olmalı mı? | Is there a penalty or ban for students who often do not show up? If not, why not, and should there be? | R9; difference from CampusSlot |
| K6 | Sistemden önce bir rezervasyonu işlemek kaç dakikanızı alıyordu? Bugün sistemle kaç dakika sürüyor? | Before the system, how many minutes did handling one booking take you? How many minutes does it take today with the system? | 5.11 C15 (before/after evidence) |
| K7 | Kaç oda var, haftada kaç rezervasyon yapılıyor ve bu işlere haftada kaç saat ayırıyorsunuz? Sistemin istatistiklerini paylaşabilir misiniz? | How many rooms are there, how many bookings are made per week, and how many hours a week do you spend on this work? Could you share the system's statistics? | 5.11 C13, C14; F8 reports |
| K8 | Çalışma odaları hangi saatler arasında açık, hafta sonu açık mı? | Between which hours are the study rooms open, and are they open at weekends? | HANDOFFS H08 (occupancy rate) |
| K9 | 30 günde 3 kez gelmeyen öğrenci 7 gün yasak alsa, yasak bitince bu 3 gelmeme tekrar sayılmalı mı, yoksa sayaç sıfırlanmalı mı? "30 gün" rezervasyon tarihinden mi sayılmalı, gelmeme kaydından mı? | If a student who did not show up 3 times in 30 days gets a 7-day ban, should those 3 no-shows count again after the ban ends, or should the count restart? Should "30 days" be counted from the reservation date or from when the no-show was recorded? | HANDOFFS H09 (R9 details) |
| K10 | Sistemin en çok şikâyet edilen ya da eksik bulduğunuz yanı ne? | What is the most common complaint about the system, or what do you find missing? | Pain points; FR and NFR candidates |

**Closing:** Eklemek istediğiniz bir şey var mı? Sistemin bir ekran görüntüsünü ya da istatistiklerini, kişisel bilgiler olmadan paylaşabilir misiniz? Notlarımın özetini göndermek için e-posta adresinizi alabilir miyim? / Is there anything you would like to add? Could you share a screenshot of the system or its statistics, without personal data? May I have your e-mail address to send you a summary of my notes? (Screenshots and statistics go to Appendix D as DOC-08.)

**If time is short:** ask K1, K4, K5, K6 and K7 first.

---

## 4. Figures the team needs and where they are asked

If the interviewee gives a range ("5–10"), the range is recorded; if they do not know, "not known" is recorded. The team never fills in a guess.

| Figure | Needed for | INT-01 | INT-02 |
|---|---|---|---|
| Number of bookable resources | 5.11 C13 (pilot scale) | L4 | K7 |
| Bookings or requests per week | 5.11 C14 (booking volume) | L3 | K7 |
| Staff minutes per booking | 5.11 C15 (decisive parameter; NPV changes sign between 8 and 10 minutes) | L2 | K6 (before and after the system) |
| Staff hours per week on bookings | Cross-check of C14 × C15 | L3 | K7 |
| No-show rate | 5.11 C16 | L5 | K4 |
| Opening hours | HANDOFFS H08 | L8 | K8 |
| R9 recount and 30-day window | HANDOFFS H09 | L9 | K9 |

---

## 5. Interview record template (one copy per interview)

| Field | Value |
|---|---|
| Interview ID | INT-01 / INT-02 |
| Date and time | [TBD] |
| Place / mode | Face to face, [TBD: place] |
| Interviewee role (no name) | [TBD] |
| Interviewer | Zeynep |
| Consent to notes / audio | [Yes/No] / [Yes/No] |
| Duration | [TBD] minutes |

**Answers:** one short paragraph per question (L1–L10 or K1–K10). Write what the person said; mark direct quotes with quotation marks.

**Key findings (3–5 bullet points):** [TBD]

**Figures (Section 4):** resources [TBD] · bookings per week [TBD] · minutes per booking [TBD] · hours per week [TBD] · no-show rate [TBD] · opening hours [TBD] · R9 recount and window [TBD]

**Documents obtained:** list with DOC IDs from Appendix D. [TBD]

**Summary confirmed by the interviewee:** [by e-mail on date / read back at the end of the interview]

Raw notes and any audio recording stay in the team's private shared folder. Only the anonymised summary goes into the report and this repository.
