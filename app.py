import math
from fractions import Fraction
from secrets import randbelow
import numpy as np
import plotly.graph_objects as go
import streamlit as st
from vault7_math import evaluate, interpolate, reconstruct, prime_after, demo, field, alternative

st.set_page_config(page_title="Vault7",page_icon="🔐",layout="wide")
st.sidebar.title("Vault7")
opacity=st.sidebar.slider("Glass opacity",0.0,1.0,0.18,0.02)
st.markdown(f"""<style>.block-container{{max-width:1200px;padding-top:2rem}} [data-testid="stMetric"]{{background:rgba(100,140,180,{opacity});backdrop-filter:blur(16px);border-radius:14px;padding:14px}} .stButton button{{border-radius:10px}}</style>""",unsafe_allow_html=True)
page=st.sidebar.radio("Workspace",["Overview","Shamir visualizer","Master vault","Documentation"],index=1)
st.sidebar.caption("Synthetic educational data only")
if page=="Overview":
    st.title("One secret. Multiple key holders.")
    st.write("Vault7 demonstrates why any k of n shares can reconstruct a secret, but fewer cannot uniquely determine it.")
    st.info("Open the Shamir visualizer and compare four keys with five.")
elif page=="Master vault":
    st.title("Master vault")
    st.warning("Production encryption and authentication are not implemented. Use the visualizer for simulated unlocking.")
elif page=="Documentation":
    st.title("How Shamir works")
    st.latex(r"f(x)=S+a_1x+\cdots+a_{k-1}x^{k-1}")
    st.write("The secret is the intercept f(0). Each holder receives a distinct nonzero coordinate and its evaluation. Any k distinct shares determine a unique polynomial of degree at most k−1.")
    st.latex(r"S=\sum_i y_i\prod_{j\ne i}\frac{-x_j}{x_i-x_j}")
    st.write("Real curves illustrate the idea. Uniform random coefficients over a prime field provide information-theoretic secrecy below the threshold.")
else:
    st.title("Shamir's Secret Sharing")
    st.caption("Select key holders and watch polynomial ambiguity resolve.")
    a,b=st.columns(2)
    n=a.number_input("Total holders",2,100,7)
    k=b.number_input("Required keys",2,n,min(n,5),key=f"k-{n}")
    mode=st.radio("Representation",["Continuous graph","Exact finite field"],horizontal=True)
    finite=mode=="Exact finite field" or k>9
    p=prime_after(max(n,16))
    cfg=(n,k,finite)
    if st.session_state.get("cfg")!=cfg:
        st.session_state.cfg=cfg
        st.session_state.ids=list(range(1,k))
        st.session_state.secret=randbelow(12)+2
        st.session_state.coeff=field(k,p,st.session_state.secret) if finite else demo(k,n,st.session_state.secret)
    a,b,c,d=st.columns(4)
    if a.button(f"{k-1} keys"): st.session_state.ids=list(range(1,k))
    if b.button(f"{k} keys"): st.session_state.ids=list(range(1,k+1))
    if c.button("Reset"): st.session_state.ids=[]
    if d.button("New secret"):
        st.session_state.secret=randbelow(12)+2
        st.session_state.coeff=field(k,p,st.session_state.secret) if finite else demo(k,n,st.session_state.secret)
        st.session_state.ids=[]
    ids=sorted(st.multiselect("Participating holders",list(range(1,n+1)),key="ids",format_func=lambda x:f"K{x}"))
    coeff=st.session_state.coeff
    pts=[(x,evaluate(coeff,x,p if finite else None)) for x in ids]
    ready=len(ids)>=k
    a,b,c=st.columns(3)
    a.metric("Shares",f"{len(ids)} / {k}")
    b.metric("Maximum degree",k-1)
    c.metric("Demo vault","Unlocked" if ready else "Locked")
    fig=go.Figure()
    if finite:
        if k>9: st.caption("High degrees use discrete finite-field points for clarity.")
        st.caption(f"Prime field GF({p})")
        if ready:
            s=reconstruct(pts,k,p)
            fig.add_scatter(x=list(range(p)),y=[interpolate(pts[:k],x,p) for x in range(p)],mode="markers",name="Reconstructed polynomial")
            fig.add_scatter(x=[0],y=[s],mode="markers",name="Recovered secret",marker=dict(size=15,color="#fbbf24"))
        else:
            fig.add_scatter(x=[0]*p,y=list(range(p)),mode="markers",name="All possible secrets")
    else:
        xmax=max(ids,default=k)+0.7
        xs=np.linspace(-0.5,xmax,240)
        xx=[Fraction(float(x)).limit_denominator(10000) for x in xs]
        if ready:
            s=reconstruct(pts,k)
            fig.add_scatter(x=xs,y=[float(interpolate(pts[:k],x)) for x in xx],mode="lines",name="Unique polynomial",line=dict(color="#34d399",width=4))
            fig.add_scatter(x=[0],y=[float(s)],mode="markers+text",text=[f"S = {s}"],textposition="top right",marker=dict(size=15,color="#fbbf24",symbol="diamond"),name="Secret")
        else:
            for offset,color in zip([-4,-2,2,4],["#a78bfa","#38bdf8","#f472b6","#fbbf24"]):
                target=coeff[0]+offset
                fig.add_scatter(x=xs,y=[float(alternative(coeff,ids,x,target)) for x in xx],mode="lines",name=f"Candidate S = {target}",line=dict(color=color,width=2))
                fig.add_scatter(x=[0],y=[float(target)],mode="markers",marker=dict(color=color,size=10),showlegend=False)
        fig.update_xaxes(range=[-.5,xmax])
    fig.add_scatter(x=ids,y=[float(y) for x,y in pts],mode="markers+text",text=[f"K{x}" for x in ids],textposition="top center",marker=dict(size=12,color="#60a5fa"),name="Selected shares")
    fig.update_layout(template="plotly_dark",height=540,margin=dict(l=20,r=20,t=20,b=30),legend=dict(orientation="h"),xaxis_title="Holder coordinate",yaxis_title="Polynomial value")
    st.plotly_chart(fig,use_container_width=True)
    if ready: st.success(f"Unique secret reconstructed: {s}")
    else: st.warning(f"Multiple secrets remain possible. Select {k-len(ids)} more key(s).")
    st.caption("Continuous curves are illustrative, not secure cryptographic shares.")
    with st.expander("How does this work?"):
        st.latex(r"f(0)=S,\quad \deg f\leq k-1")
        st.write("Fewer than k points allow different polynomials with different intercepts. With k distinct points, Lagrange interpolation determines the unique polynomial.")
        st.write(f"Minimum-sized unlocking groups: {math.comb(n,k):,}. Unavailable holders tolerated: {n-k}.")
