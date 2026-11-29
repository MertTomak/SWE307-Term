# Value analysis: speaker notes (about 60 seconds)

Presenter: Yağız Asker (Value/Finance Analyst, presentation of 5.11).
Source of every number: `docs/report/5.11_operating-costs_Mert.md` (especially 5.11.14) and the workbook
`docs/report/5.11_cost-benefit-workbook_Mert.xlsx`. If a number changes there, change it here.
Figures as of 29 Nov 2026 (eight team members, provisional join date 26 Nov).

## Read this first: which version do I use?

The result depends on one number that is still not measured: **minutes of staff time per manual booking (C15)**. The break-even point is **9.3 minutes**. Check 5.11.14 on the day before you record, and choose:

| What 5.11.14 says on recording day | Use |
|---|---|
| Still no measured figure, only "a few minutes" (the lab instructor's estimate) | **Speech A** (today's evidence) |
| A measured figure of 9.3 minutes or more (for example from the library statistics) | **Speech B** |
| A measured figure below 9.3 minutes | **Speech A**, and replace "a few minutes" by the measured number |

The cost side does not change in any version: 77,211 TL development (432 h of team time) and 61,791 TL per year hosting and support. Only the benefit and the sign of the result change. If the join date of Yağız or the hours change, Mert reruns the workbook and these figures change too.

## Slides (use the template layouts)

| # | Layout | Title (states the main idea) | Content |
|---|---|---|---|
| 1 | Cards | What it costs | Card 1: **77,211 TL** development (432 h of team time). Card 2: **61,791 TL/year** paid hosting and support. Card 3: **9.3 min** the staff time per booking the system must save to pay back |
| 2 | Content with a key number | One number decides it | Big number **9.3 min**. Points: at 10 min the NPV is **+13,799 TL**; at 5 min it is **−83,410 TL**; the NPV changes sign between 8 and 10 min |
| 3 | Content | What the survey and interviews tell us | 35 survey responses: 80% spend more than 5 min finding a free space; 74% find a no-show ban fair; 57% would use it. Staff time per booking: **not measured**, the lab instructor estimates "a few minutes" |

If Speech B applies, slide 2 gets the title "The value is positive, but thin" and the big number **+13,799 TL** (payback 1.4 years, 2.4 discounted; discounted ROI 7.6%), but keep 9.3 min on the page.

## Speech A (Turkish), current evidence

Merhaba, ben Yağız. Değer analizini ben sunuyorum.

CampusSlot'u yapmanın bize maliyeti yaklaşık 77 bin lira: 432 saatlik ekip emeği, asgari ücret işveren maliyetiyle hesaplandı. Ücretli sunucuyla çalıştırmak yılda yaklaşık 62 bin lira.

Kazanç, personelin rezervasyon için harcadığı zaman. Sonuç tek bir sayıya bağlı: bir rezervasyon personelin kaç dakikasını alıyor. Bu süre yaklaşık 9,3 dakikanın üstündeyse proje üç yılda kendini ödüyor, 10 dakikada net bugünkü değer yaklaşık artı 14 bin lira. Beş dakikada ise eksi 83 bin lira.

Peki gerçekte kaç dakika? Bunu ölçemedik. Laboratuvarda kayıt tutulmuyor, tek tahmin "birkaç dakika". Yani bugünkü kanıtla personel zamanı tek başına yatırımı karşılamıyor.

Anketimiz öğrenci tarafını gösteriyor: 35 kişiden yüzde 80'i boş yer bulmak için beş dakikadan fazla harcıyor, yüzde 57'si sistemi kullanırdı. Bu zaman parayla ölçülmedi.

Özet: ekonomik olarak kanıtlanmadı. Neyin onu değiştireceğini, 9,3 dakikayı, açıkça gösteriyoruz.

## Speech A (English)

Hi, I'm Yağız, and I'll present the value analysis.

Building CampusSlot costs about 77 thousand lira in team time: 432 hours, valued at the minimum-wage employer rate. Running it on paid hosting costs about 62 thousand lira a year.

The gain is staff time. The result rests on one number: how many minutes a manual booking takes staff today. Above about 9.3 minutes, the project pays back over three years; at 10 minutes the net present value is about plus 14 thousand lira. At 5 minutes it is minus 83 thousand.

So how long does it really take? We could not measure it. The lab keeps no records, and the only estimate is "a few minutes". So on today's evidence, staff time alone does not pay for the system.

Our survey shows the students' side: of 35 respondents, 80 percent spend more than five minutes finding a free space, and 57 percent would use the system. That time is not valued in money.

So: economically unproven, and we show exactly what would change it: 9.3 minutes.

## Speech B (Turkish), only if a measured figure of 9.3 minutes or more exists

Merhaba, ben Yağız. Değer analizini ben sunuyorum.

CampusSlot'u yapmanın maliyeti yaklaşık 77 bin lira (432 saatlik ekip emeği); ücretli sunucu yılda yaklaşık 62 bin lira.

Ölçülen [X] dakikalık rezervasyon süresiyle, yılda yaklaşık [Y] personel saati boşa çıkıyor. Yüzde 36 iskonto ve üç yıllık hesapla net bugünkü değer pozitif: [Z] lira. Başabaş noktası 9,3 dakika, bu yüzden sonuç ince ve bu sayıya bağlı.

Özet: pozitif ama ince; neyin onu değiştireceğini gösteriyoruz.

([X], [Y], [Z]: Mert verir, 5.11.14 ile aynı olmalı.)

## Likely questions

| Question | Answer |
|---|---|
| Is this real money? | No cash comes in. The benefit is staff time that is freed. It becomes a saving only if the university uses that time elsewhere or avoids a hire (5.11.12). |
| Why 77 thousand lira for unpaid students? | The team is unpaid, so the effort is an opportunity cost, valued at the minimum-wage employer cost, which is a lower bound (C4, C17). |
| Where does 10 minutes come from? | It was our proposal, not a measurement (C15). The fact-finding did not confirm it. That is why the report shows a sensitivity table and the break-even point of 9.3 minutes (5.11.11, 5.11.14). |
| So is the project worth it? | On staff time alone, we cannot show it. The case rests on student time (80% of 35 respondents spend more than 5 minutes finding space) and no-show reduction, which we state but did not value in money (5.11.14). |
| Why a 36% discount rate? | The TCMB one-week repo rate set on 22 Oct 2026, effective 23 Oct (5.11.4). It has no project-risk premium. |
| Why paid hosting as the base case? | The free tiers do not allow production use (C8), so the paid scenario is the realistic one. With free tiers the NPV would be higher (at 5 min: −10,911 TL instead of −83,410 TL). |
| Why only 3 years? | At 36% the discount factors shrink fast, so years 4 and 5 add little (C18). |
| Is the survey reliable? | 35 responses shared in class and dormitory groups: a convenience sample, not representative. It shows direction, not a measurement of the whole campus (5.11.14). |

## Before presenting, Yağız must be able to

1. Recompute the NPV himself from the table in 5.11.8: −77,211.36 + 54,383.40 × 1.673494 = +13,798.92 (that is the 10-minute case, not the current evidence).
2. Say what the 9.3-minute break-even means and where it comes from (5.11.13, 5.11.14).
3. Open the workbook and change "Minutes per booking, base case" (Assumptions sheet) to 5 and to 10 to see the NPV move from −83,410 to +13,799.
4. Explain in one sentence why the report calls the economic case "not demonstrated" and not "negative".
