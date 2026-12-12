from itertools import combinations
import pytest
from vault7_math import evaluate,reconstruct,demo,field,alternative

def test_quorum():
    c=demo(5,7,7)
    pts=[(x,evaluate(c,x)) for x in range(1,8)]
    for group in combinations(pts,5):
        assert reconstruct(list(group),5)==7
    with pytest.raises(ValueError): reconstruct(pts[:4],5)
    for s in (1,4,10):
        assert alternative(c,[1,2,3,4],0,s)==s
        assert all(alternative(c,[1,2,3,4],x,s)==y for x,y in pts[:4])

def test_field():
    c=field(5,17,7)
    pts=[(x,evaluate(c,x,17)) for x in range(1,8)]
    for group in combinations(pts,5):
        assert reconstruct(list(group),5,17)==7

def test_parabola():
    c=demo(3,7,7)
    assert c[2]!=0
    assert evaluate(c,2)-2*evaluate(c,1)+evaluate(c,0)==2*c[2]
