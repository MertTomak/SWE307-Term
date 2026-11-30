# Value analysis: speaker notes (about 60 seconds)

Presenter: Yağız Asker (Value/Finance Analyst, presentation of 5.11).
Source of every number: `docs/report/5.11_operating-costs_Mert.md` (especially 5.11.14 and 5.11.15) and the workbook
`docs/report/5.11_cost-benefit-workbook_Mert.xlsx`. If a number changes there, change it here.
Figures as of 30 Nov 2026 (eight team members, provisional join date 26 Nov). This version replaces the two earlier versions (the "positive but thin" talk and the "unproven" talk): the library interview of 30 Nov changed the result.

## The message in one sentence

On the figures we collected, **the staff time saved does not pay for the system**. We say that openly, and we show what the value is instead and what would have to be true for the numbers to work.

## Slides (use the template layouts)

| # | Layout | Title (states the main idea) | Content |
|---|---|---|---|
| 1 | Cards | What it costs | Card 1: **77,211 TL** development (432 h of team time). Card 2: **61,791 TL/year** paid hosting and support. Card 3: **4,468 TL/year** the staff time the library figures are worth (25 h at 178.73 TL/h) |
| 2 | Content with a key number | The staff-time case does not hold | Big number **−173,000 TL** (NPV, 3 years, 36%, library figures). Points: we first assumed 10 min per booking and 3,900 bookings (NPV +13,799 TL); the library says **1–2 min** and **20–50 bookings a week**; break-even would need about **18,000 bookings a year** |
| 3 | Content | Where the value is | 35 survey responses: 80% spend more than 5 min finding a free space; 74% find a no-show ban fair; 57% would use it. These benefits are real but **not valued in money**. Labs keep no records, their figure is an estimate ("a few minutes") |

(The big number is the middle library case: 1,000 bookings a year at 1.5 minutes, Scenario B. The range is −165,663 to −177,627 TL, see the table in 5.11.15.)

## Speech (Turkish)

Merhaba, ben Yağız. Değer analizini ben sunuyorum.

CampusSlot'u yapmanın bize maliyeti yaklaşık 77 bin lira: 432 saatlik ekip emeği, asgari ücret işveren maliyetiyle hesaplandı. Ücretli sunucuyla çalıştırmak yılda yaklaşık 62 bin lira.

Başta bir rezervasyonun personele 10 dakika sürdüğünü varsaymıştık ve net bugünkü değer yaklaşık artı 14 bin liraydı. Ama bu varsayımdı. Kütüphane görevlisine sorduk: rezervasyon yapıldıktan sonra kendi işi bir iki dakika sürüyor, haftada 20 ile 25 rezervasyon, sınav haftalarında 40 ile 50. Laboratuvarda kayıt tutulmuyor, tahmin "birkaç dakika".

Bu rakamlarla personel zamanı yılda birkaç bin liraya denk geliyor ve net bugünkü değer eksi 165 ile 178 bin lira arasında. Kendini ödemesi için yılda yaklaşık 18 bin rezervasyon gerekirdi.

Yani, personel zamanı üzerinden sistem kendini ödemiyor. Biz bunu açıkça yazıyoruz.

Değer başka yerde: ankete katılan 35 kişiden yüzde 80'i boş yer bulmak için beş dakikadan fazla harcıyor, yüzde 57'si sistemi kullanırdı. Bu kazancı parayla ölçmedik. Karar üniversitenin: bu öğrenci zamanı 77 bin liralık geliştirmeye değer mi?

## Speech (English)

Hi, I'm Yağız, and I'll present the value analysis.

Building CampusSlot costs about 77 thousand lira in team time: 432 hours, valued at the minimum-wage employer rate. Running it on paid hosting costs about 62 thousand lira a year.

We first assumed a booking takes staff 10 minutes, and the net present value was about plus 14 thousand lira. But that was an assumption. We asked the library: after a reservation is made, their work takes one to two minutes, with 20 to 25 reservations a week, 40 to 50 in exam weeks. The labs keep no records; the estimate is "a few minutes".

With those figures, staff time is worth a few thousand lira a year, and the net present value is between minus 165 and minus 178 thousand. To pay back, we would need about 18 thousand bookings a year.

So staff time alone does not pay for the system. We say that openly.

The value is elsewhere: of 35 survey respondents, 80 percent spend more than five minutes finding a free space, and 57 percent would use the system. We did not put a price on that. Whether it is worth 77 thousand lira of development is the university's decision.

## Likely questions

| Question | Answer |
|---|---|
| So the project is a loss? | On staff time, yes, on our figures. The report says so (5.11.15). The value is student time and fewer no-shows, which we state but did not value in money. |
| Where did the 10 minutes come from? | Our early proposal, not a measurement. The fact-finding did not support it, so it is withdrawn as a base case. |
| How reliable are the library figures? | One staff member, an answer by the person who does the work, not records. The survey is 35 responses, a convenience sample. Both show direction, not exact values. |
| Maybe the labs are different. | The labs keep no records. The lab instructor estimates "a few minutes", also well below break-even. We say it is an estimate. |
| Why does the break-even need 18,000 bookings? | The benefit must reach about 107,929 TL a year (61,791 operating plus the development cost spread over 3 years). At 2 minutes a booking, that is about 18,116 bookings (5.11.15). |
| Why a 36% discount rate? | The TCMB one-week repo rate, effective 23 Oct 2026 (5.11.4). It has no project-risk premium. |
| Why paid hosting as the base case? | The free tiers do not allow production use (C8). With free tiers the NPV is still negative (−93,164 to −105,129 TL for the library cases). |
| Is this real money? | No cash comes in. The benefit would be staff time that is freed, and it is a saving only if the university uses it elsewhere (5.11.12). |

## Before presenting, Yağız must be able to

1. Say what changed between the early proposal and the final numbers, and why (1–2 minutes and 600–1,500 bookings instead of 10 minutes and 3,900).
2. Recompute one row of the table in 5.11.15 himself, for example library middle: 1,000 × 1.5 / 60 = 25 h; 25 × 178.73 = 4,468.25 TL; NPV = −77,211.36 + (4,468.25 − 61,791.10) × 1.673494 = −173,141.
3. Open the workbook and change "Minutes per booking, base case" (Assumptions sheet) to 2 to see the NPV move. The workbook keeps 3,900 bookings, so it gives the "model volume, library minutes" row (−141,735 TL), not the library rows.
4. Explain in one sentence why the report says "not supported through staff time" and does not say "the project should not be built".
