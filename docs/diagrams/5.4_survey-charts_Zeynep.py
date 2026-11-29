# 5.4 survey charts (Zeynep). Draws docs/diagrams/5.4_survey-Q1..Q11_Zeynep.png from the survey CSV.
# The CSV (raw responses) is kept only in the team's private folder, not in this repository.
# Usage: python 5.4_survey-charts_Zeynep.py "<path to CampusSlot Anketi.csv>" docs/diagrams   (needs matplotlib)
import csv,sys,collections,statistics,os
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import MaxNLocator
from matplotlib.patches import FancyBboxPatch
rows=list(csv.reader(open(sys.argv[1],encoding='utf-8-sig'))); h,d=rows[0],rows[1:]; N=len(d)
OUT=sys.argv[2]
BLUE='#2a78d6'; INK='#0b0b0b'; INK2='#52514e'; MUTED='#898781'; GRID='#e1e0d9'; BASE='#c3c2b7'; SURF='#fcfcfb'
plt.rcParams.update({'font.family':'Helvetica','font.size':10,'axes.edgecolor':BASE,'axes.labelcolor':INK2,'xtick.color':MUTED,'ytick.color':INK2,'figure.facecolor':SURF,'axes.facecolor':SURF,'savefig.facecolor':SURF})
def col(i): return [r[i].strip() for r in d]
def finish(fig,ax,title,sub,fname,note=None):
    fig.text(0.02,0.97,title,ha='left',va='top',fontsize=12.5,fontweight='bold',color=INK)
    fig.text(0.02,0.905,sub,ha='left',va='top',fontsize=9.5,color=INK2)
    fig.text(0.02,0.02,(note+'  ' if note else '')+'Source: CampusSlot student survey, 26–28 Nov 2026 (Appendix A).',ha='left',va='bottom',fontsize=8,color=MUTED)
    for s in ['top','right']: ax.spines[s].set_visible(False)
    fig.savefig(os.path.join(OUT,fname),dpi=200); plt.close(fig); print('saved',fname)
def hbar(labels,counts,denom,title,sub,fname,note=None,pct_of='respondents'):
    fig,ax=plt.subplots(figsize=(8,0.48*len(labels)+1.9)); fig.subplots_adjust(left=0.40,right=0.88,top=0.80,bottom=0.16)
    y=list(range(len(labels)))[::-1]
    ax.barh(y,counts,height=0.62,color=BLUE,edgecolor=SURF,linewidth=2)
    mx=max(counts) if max(counts)>0 else 1
    for yi,c in zip(y,counts): ax.text(c+mx*0.015,yi,f'{c}  ({100*c/denom:.0f}%)',va='center',fontsize=9,color=INK)
    ax.set_yticks(y); ax.set_yticklabels(labels); ax.set_xlim(0,mx*1.25)
    ax.xaxis.grid(True,color=GRID,linewidth=0.8); ax.set_axisbelow(True); ax.spines['left'].set_visible(False); ax.tick_params(axis='y',length=0)
    ax.xaxis.set_major_locator(MaxNLocator(integer=True))
    ax.set_xlabel(f'Number of {pct_of}')
    finish(fig,ax,title,sub,fname,note)
def scale(i,labels,title,fname,note=None):
    v=[int(x) for x in col(i) if x.isdigit()]; c=collections.Counter(v); n=len(v); m=statistics.mean(v)
    fig,ax=plt.subplots(figsize=(8,3.8)); fig.subplots_adjust(left=0.08,right=0.97,top=0.78,bottom=0.25)
    xs=[1,2,3,4,5]; cs=[c.get(k,0) for k in xs]
    ax.bar(xs,cs,width=0.62,color=BLUE,edgecolor=SURF,linewidth=2)
    for x,k in zip(xs,cs): ax.text(x,k+max(cs)*0.03,f'{k}  ({100*k/n:.0f}%)',ha='center',va='bottom',fontsize=9,color=INK)
    ax.set_xticks(xs); ax.set_xticklabels([f'{x}\n{labels[x]}' if x in labels else str(x) for x in xs])
    ax.set_ylim(0,max(cs)*1.22); ax.yaxis.grid(True,color=GRID,linewidth=0.8); ax.set_axisbelow(True); ax.set_ylabel('Respondents'); ax.yaxis.set_major_locator(MaxNLocator(integer=True))
    top=c[4]+c[5]
    finish(fig,ax,title,f'n = {n}  ·  mean {m:.2f} on a 1–5 scale  ·  {top} ({100*top/n:.0f}%) chose 4 or 5',fname,note)
    return n,m
EN={'Hazırlık':'Preparatory','1. sınıf':'1st year','2. sınıf':'2nd year','3. sınıf':'3rd year','4. sınıf':'4th year','Yüksek lisans / doktora':'Graduate',
'Hiç':'Never','1–2 kez':'1–2 times','3–5 kez':'3–5 times','6–10 kez':'6–10 times',"10'dan fazla":'More than 10',
'5 dakikadan az':'Less than 5 min','5–15 dakika':'5–15 min','15–30 dakika':'15–30 min','30 dakikadan fazla':'More than 30 min','Genelde bulamıyorum':'Usually cannot find one',
'Nadiren':'Rarely','Bazen':'Sometimes','Sık sık':'Often','Neredeyse her zaman':'Almost always',
'Hiç olmadı':'Never happened','Planım değişti ama iptal etmeyi unuttum':'Plans changed, forgot to cancel','İptal etmenin kolay bir yolu yoktu':'No easy way to cancel','Grup toplantısı / çalışma iptal oldu':'Group meeting was cancelled','Garanti olsun diye birden fazla yer ayırmıştım':'Booked several places to be safe','Geç kaldım, yerim başkasına verilmişti':'Was late; place given away'}
def dist(i,order): c=collections.Counter(col(i)); return [EN[o] for o in order],[c.get(o,0) for o in order]
l,cnt=dist(2,['Hazırlık','1. sınıf','2. sınıf','3. sınıf','4. sınıf','Yüksek lisans / doktora'])
hbar(l,cnt,N,'Q1. Most respondents are third-year students',f'Year of study, n = {N}','5.4_survey-Q1_Zeynep.png')
l,cnt=dist(3,['Hiç','1–2 kez','3–5 kez','6–10 kez',"10'dan fazla"])
hbar(l,cnt,N,'Q2. Just under half needed a free place in the last month',f'Times a free room, lab or equipment item was needed outside lectures in the last month, n = {N}','5.4_survey-Q2_Zeynep.png')
opts=[('Lab sorumlusuna ya da ilgili personele yüz yüze sorarak','Ask lab or other staff in person'),('Hiç ayırma yapmadım','Never reserved'),('Üniversitenin bir online sistemi üzerinden','A university online system'),('Bölüm sekreterliğine / idari personele e-posta atarak','E-mail to department / admin staff'),('Kâğıt form ya da kapıdaki listeye yazarak','Paper form or list on the door'),('WhatsApp vb. mesaj grupları üzerinden','Messaging groups (e.g., WhatsApp)'),('Ayırmadan, o an boş bulduğum yeri kullanarak','Use a free room without reserving')]
cc=collections.Counter()
for v in col(4):
    for o,_ in opts:
        if o in v: cc[o]+=1
hbar([e for _,e in opts],[cc[o] for o,_ in opts],N,'Q3. Asking staff in person is the most common way to book',f'How respondents reserve or use a room, lab or equipment today (more than one answer allowed), n = {N}','5.4_survey-Q3_Zeynep.png',note='Percentages are of respondents and add up to more than 100%.')
scale(5,{1:'Very easy',5:'Very difficult'},'Q4. Finding a free room or lab is moderately difficult','5.4_survey-Q4_Zeynep.png')
l,cnt=dist(6,['5 dakikadan az','5–15 dakika','15–30 dakika','30 dakikadan fazla','Genelde bulamıyorum'])
hbar(l,cnt,N,'Q5. Four in five spend more than 5 minutes finding a free place',f'Time usually spent finding a free place, n = {N}','5.4_survey-Q5_Zeynep.png')
l,cnt=dist(7,['Hiç','Nadiren','Bazen','Sık sık','Neredeyse her zaman'])
hbar(l,cnt,N,'Q6. Over half sometimes or often see booked rooms standing empty',f'How often respondents see a room or lab shown as reserved but unused, n = {N}','5.4_survey-Q6_Zeynep.png')
l,cnt=dist(8,['Hiç olmadı','Grup toplantısı / çalışma iptal oldu','Planım değişti ama iptal etmeyi unuttum','Geç kaldım, yerim başkasına verilmişti','İptal etmenin kolay bir yolu yoktu','Garanti olsun diye birden fazla yer ayırmıştım'])
hbar(l,cnt,N,'Q7. More than a third have not shown up for a booking',f'Did you ever not show up for a place you reserved? Most common reason, n = {N}','5.4_survey-Q7_Zeynep.png')
scale(9,{1:'Not difficult',5:'Very difficult'},'Q8. Borrowing equipment is of average difficulty','5.4_survey-Q8_Zeynep.png',note='Optional question; answered only by students who have borrowed equipment.')
feat=[]
names={'Boş derslik/lab/ekipmanı anlık görmek (müsaitlik takvimi)':'Availability calendar','Tip, kapasite ve konuma göre arama ve filtreleme':'Search and filter','Online rezervasyon ve anında onay':'Online booking, instant confirmation','Tek tıkla kolay iptal':'One-click cancellation','Hatırlatma ve uygulama içi bildirimler':'Reminders and in-app notifications','Kapıdaki QR kodu telefonla okutarak giriş (check-in)':'QR check-in at the door','Gelinmeyen rezervasyonun otomatik iptal edilip yerin boşa çıkması':'Automatic release of no-shows','Ekipman ödünç talebinin online onaylanması':'Online approval of equipment'}
for i in range(10,18):
    key=h[i][h[i].rfind('[')+1:-1]; v=[int(x) for x in col(i)]; c=collections.Counter(v)
    feat.append((names[key],statistics.mean(v),c[4]+c[5]))
feat.sort(key=lambda t:t[1])
fig,ax=plt.subplots(figsize=(8,5.4)); fig.subplots_adjust(left=0.40,right=0.88,top=0.84,bottom=0.14)
y=range(len(feat)); ax.barh(list(y),[f[1] for f in feat],height=0.62,color=BLUE,edgecolor=SURF,linewidth=2)
for yi,f in zip(y,feat): ax.text(f[1]+0.05,yi,f'{f[1]:.2f}   ({f[2]} of {N} chose 4–5)',va='center',fontsize=9,color=INK)
ax.set_yticks(list(y)); ax.set_yticklabels([f[0] for f in feat]); ax.set_xlim(1,5.6); ax.set_xticks([1,2,3,4,5])
ax.xaxis.grid(True,color=GRID,linewidth=0.8); ax.set_axisbelow(True); ax.spines['left'].set_visible(False); ax.tick_params(axis='y',length=0); ax.set_xlabel('Mean importance (1 = not important, 5 = very important)')
finish(fig,ax,'Q9. All eight features rate above the midpoint; search and filter rates lowest',f'Importance of eight candidate features, n = {N}; bars start at 1, the lowest possible score','5.4_survey-Q9_Zeynep.png')
scale(18,{1:'Strongly disagree',5:'Strongly agree'},'Q10. Three in four find a short ban for repeated no-shows fair','5.4_survey-Q10_Zeynep.png')
scale(19,{1:'Would never use',5:'Would definitely use'},'Q11. More than half would use such an application','5.4_survey-Q11_Zeynep.png')
