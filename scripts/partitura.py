"""Ľavá ruka · XVADUR. Zostavenie parametrov priestorovej kresby.
Jednotkou je polomer vonkajšej kružnice. Súradnice nepochádzajú
z rasterizácie fotografie. Ide o autorskú geometrickú interpretáciu.
"""
import json
from pathlib import Path
from math import pi, tau, sin, cos, sqrt, dist
from cmath import exp

part=[]
def curve(depth,points):
    part.append([depth,[[round(x,5),round(y,5)]for x,y in points]])
def circle(d,r,x=0,y=0):
    curve(d, [(x+r*cos(a*tau/192),y+r*sin(a*tau/192)) for a in range(193)])
def line(d,*p):
    a=[]
    for u,v in zip(p,p[1:]):
        n=max(3,round(56*dist(u,v)))
        a.extend([[u[0]+(v[0]-u[0])*i/n,u[1]+(v[1]-u[1])*i/n]for i in range(n)])
    curve(d,a+[p[-1]])
def fork(d,size,x,y):
    # Tri hroty, samostatný stred a vratná krivka.
    def f(u,v):return (x+u*size,y+v*size)
    for k in (-1,0,1):
        a,b=.65*k,.65 if k else .94
        curve(d,[f(a*sin(pi*i/104),b-(b+.69)*cos(pi*i/104)) for i in range(53)])
        line(d,f(a-.16,b-.2),f(a,b),f(a+.16,b-.2))
    line(d,f(0,-.69),f(0,-1.03))
    curve(d, [f(.98*sin(j*tau/144),.30*sin(2*j*tau/144)) for j in range(145)])
circle(-1,1)
a=sqrt(3)/2
line(-.55,(0,1),(-a,-.5),(a,-.5),(0,1))
s=3/(2+sqrt(3))
t=s-.5
line(0,(-s/2,-.5),(-s/2,t),(s/2,t),(s/2,-.5),(-s/2,-.5))
circle(.37,s/2,0,-.5+s/2)
circle(.69,.038,0,.146)
for angle in (18,52,90,128,162):
    w=exp(1j*angle*pi/180)
    m=.854/(w.imag+sqrt(3)*abs(w.real))
    line(.73,(.065*w.real,.146+.065*w.imag),(.95*m*w.real,.146+.95*m*w.imag))
fork(1,.235,0,-.5+s/2)
assert len(part)==18 and abs(t-(1-sqrt(3)*s/2))<1e-12
data={'mark':part,'duration':28,'sides':14,'r':s/2}
Path(__file__).resolve().parents[1].joinpath('src/ink.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
