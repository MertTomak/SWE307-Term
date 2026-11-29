# 5.4 fishbone diagram (Zeynep). Draws docs/diagrams/5.4_fishbone_Zeynep.png. Usage: python 5.4_fishbone_Zeynep.py docs/diagrams/5.4_fishbone_Zeynep.png (needs matplotlib)
import sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
INK='#0b0b0b'; INK2='#52514e'; MUTED='#898781'; BLUE='#2a78d6'; LINE='#52514e'; SURF='#ffffff'
plt.rcParams.update({'font.family':'Helvetica'})
problem='Campus resources\nare booked but not\nused efficiently'
cats={
'People':['Group meetings get cancelled and\nbookings are forgotten (Q7: 26%)','31% of students have never\nbooked a resource (Q3)','Lab requests go to student assistants;\nno single owner (INT-01)'],
'Process':['Booking by asking staff in person\nor by e-mail (Q3: 46%; INT-01)','Arrival checked by hand: key\nagainst ID at the desk (DOC-10)','Approvals verbal or only 09:00–17:00\n(INT-01 L6; INT-02)'],
'Technology':['No shared view of free places;\n80% need > 5 min to find one (Q5)','Only online system covers 6 library\nrooms, not labs or equipment (DOC-10, -11)','Equipment loans tracked in an\nExcel sheet (INT-01)'],
'Policy':['No consequence for repeated\nno-shows (INT-02; DOC-10; INT-01)','No written booking rules for the\nlabs ("rather open", INT-01)','74% would accept a short ban,\nbut none exists (Q10)'],
'Environment':['Resources spread over campuses and\nbuildings (Vadi, Topkapı, ANK)','Research labs used by volunteers\nwithout schedules (INT-01)','Lab hours depend on who stays;\nclosed at weekends (INT-01 L8)'],
'Measurement':['Lab requests are not recorded\n(INT-01 L1)','Staff could not give occupancy or\nno-show figures (INT-01; INT-02)','Rooms seen reserved but empty\nare not counted (Q6: 54% see it)'],
}
top=['People','Process','Technology']; bot=['Policy','Environment','Measurement']
fig,ax=plt.subplots(figsize=(17,9.6)); fig.patch.set_facecolor(SURF); ax.set_facecolor(SURF)
ax.set_xlim(0,17); ax.set_ylim(0,9.6); ax.axis('off')
Y=4.8; X0=0.6; XH=14.1
ax.annotate('',xy=(XH,Y),xytext=(X0,Y),arrowprops=dict(arrowstyle='-|>',color=LINE,lw=2.2,mutation_scale=22))
ax.text(XH+0.15,Y,problem,ha='left',va='center',fontsize=13,fontweight='bold',color=INK,
        bbox=dict(boxstyle='round,pad=0.5',fc='#eef4fc',ec=BLUE,lw=1.6))
xs=[1.6,6.0,10.4]
for row,(names,sign) in enumerate([(top,1),(bot,-1)]):
    for x,name in zip(xs,names):
        yend=Y+sign*3.9; xend=x
        xjoin=x+2.6
        ax.plot([xend,xjoin],[yend,Y],color=LINE,lw=1.6)
        ax.text(xend-0.1,yend+sign*0.28,name,ha='center',va='center',fontsize=12.5,fontweight='bold',color=BLUE)
        for k,cause in enumerate(cats[name]):
            t=(k+1)/4.0
            yy=yend+(Y-yend)*t; xx=xend+(xjoin-xend)*t
            ax.plot([xx-0.35,xx],[yy,yy],color=MUTED,lw=1.1)
            ax.text(xx-0.42,yy,cause,ha='right',va='center',fontsize=8.6,color=INK2,linespacing=1.15)
fig.text(0.012,0.012,'Sources: student survey (Q3–Q10, n = 35, Appendix A); INT-01 lab research assistant and INT-02 library staff (Appendix B); DOC-10 library room rules and DOC-11 library catalogue (Appendix D). Collected 26–28 Nov 2026.',fontsize=8.5,color=MUTED)
fig.savefig(sys.argv[1],dpi=200,bbox_inches='tight',facecolor=SURF); print('saved')
