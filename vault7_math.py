from fractions import Fraction
from math import prod
from secrets import randbelow

def evaluate(c,x,p=None):
    y=0
    for a in reversed(c):
        y=y*x+a
        if p is not None: y%=p
    return y

def interpolate(points,x=0,p=None):
    if not points or len({a if p is None else a%p for a,b in points})!=len(points):
        raise ValueError("Distinct coordinates required")
    if p is None:
        return sum(Fraction(y)*prod(Fraction(x-a,b-a) for a,_ in points if a!=b) for b,y in points)
    return sum(y*prod((x-a)*pow((b-a)%p,-1,p) for a,_ in points if a!=b) for b,y in points)%p

def reconstruct(points,k,p=None):
    if len(points)<k: raise ValueError("Insufficient shares")
    basis=points[:k]
    if len({x for x,y in points})!=len(points): raise ValueError("Duplicate shares")
    if any(interpolate(basis,x,p)!=y for x,y in points[k:]): raise ValueError("Inconsistent shares")
    return interpolate(basis,0,p)

def prime_after(n):
    n+=1
    while any(n%d==0 for d in range(2,int(n**.5)+1)): n+=1
    return n

def demo(k,n,s):
    # Deliberately visible curvature in the educational model only.
    return [Fraction(s)]+[Fraction((-1)**i*2,n**i) for i in range(1,k-1)]+[Fraction(12,n**(k-1))]

def field(k,p,s):
    return [s]+[randbelow(p) for _ in range(k-1)]

def alternative(c,ids,x,s):
    return evaluate(c,x)+Fraction(s-c[0],prod(-i for i in ids))*prod(x-i for i in ids)
