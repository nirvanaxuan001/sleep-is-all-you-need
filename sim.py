from random import Random
from statistics import median
r=Random(996)
worlds=[[(r.randint(1,6)+6*i,r.random()) for i in range(5)] for _ in range(5000)]
def run(world,mode,wait):
    t=w=p=0
    m=1
    e=100
    goal=[10000,10000,8500][mode]
    releases={6*d:(.35 if u<.55 else 1 if u<.9 else 3) for d,u in world}
    while t<180:
        if wait==-2 and t<120 and p+211.2*m>=goal*.4: n,c,b=1,20,0
        elif (t<wait*6 if wait!=-1 else t<120 and m<2.5): n,c,b=6,100,0
        elif e>=60: n,c,b=2,-40,1.2
        elif e>=40: n,c,b=1,-15,1
        elif e>=25: n,c,b=1,20,0
        else: n,c,b=3,55,0
        for _ in range(n):
            if b:
                p+=80*m*b*(1.2 if e>=80 else 1 if e>=50 else .75)
                w+=4
            e=min(100,e+c/n)
            t+=1
            if p>=goal:return w
            if t==180:return None
            if mode==2 and t in (60,120) and p>=goal*.4:goal+=5000
        for i in range(t-n+1,t+1):
            if i in releases:
                x=releases[i]
                m+= (0.1 if x<1 else .6 if x==1 else 8) if mode==1 else x
for mode in range(3):
    for wait in (0,10,15,20,24,-1,-2):
        if wait==-2 and mode!=2:continue
        wins=[w for a in worlds if (w:=run(a,mode,wait))]
        print(mode,wait,len(wins)/50,median(wins) if wins else '-')
