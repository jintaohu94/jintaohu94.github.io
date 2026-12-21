"""常微分方程数值解 · 方法与理论
运行 python plot_theory.py 可在同级 output 文件夹重绘全部插图。
允许 python plot_theory.py --only 2 6 14 或 --output 路径。
依赖 NumPy、Matplotlib 和 Times New Roman（常规、斜体）。
所有公式、图例和刻度都交给 Matplotlib 的 TeX 数学排版器 MathText。
"""
from pathlib import Path
import argparse
import warnings
import numpy as np
import matplotlib as mpl
mpl.use("Agg")
from matplotlib import pyplot as plt, font_manager
from matplotlib.mathtext import MathTextParser
from matplotlib.text import Text
from matplotlib.patches import Circle, Polygon

FONT = "Times New Roman"
B, R, G, V, K, GR = "#0000FF", "#E00012", "#00735F", "#733495", "#202020", "#717171"
SOFT = "#cce0ff"
STYLE = {
    "font.family": FONT, "font.size": 12,
    "mathtext.fontset": "custom", "mathtext.default": "it", "mathtext.fallback": None,
    "mathtext.rm": FONT, "mathtext.it": FONT+":italic", "mathtext.bf": FONT+":bold",
    "mathtext.cal": FONT, "mathtext.sf": FONT, "mathtext.tt": FONT,
    "axes.linewidth": .7, "axes.edgecolor": K, "axes.labelcolor": K,
    "xtick.color": K, "ytick.color": K, "axes.axisbelow": True,
    "legend.framealpha": 1., "legend.fancybox": False, "legend.edgecolor": "#454545",
    "legend.fontsize": 10.5, "legend.borderpad": .42, "legend.labelspacing": .33,
    "figure.facecolor": "white", "savefig.facecolor": "white"
}
parser = MathTextParser("path")
seen = set()


def tex(s):
    return "$"+str(s)+"$"


def ticks(ax, axis, values, names=None):
    lab = names if names is not None else [f"{v:g}" if abs(v)>1e-12 else "0" for v in values]
    (ax.set_xticks if axis == "x" else ax.set_yticks)(values, [tex(v) for v in lab])


def panel(xlab, ylab, xs, ys, *, grid=True, square=False, xnames=None, ynames=None,
          margins=None, caption=None):
    fig = plt.figure(figsize=(35/6,35/8), dpi=120)
    pos = margins or ([.225,.157,.555,.74] if square else [.168,.163,.783,.756])
    ax = fig.add_axes(pos)
    ax.tick_params(direction="in", top=True, right=True, labelsize=11, width=.7, pad=4.6)
    ticks(ax, "x", xs, xnames)
    ticks(ax, "y", ys, ynames)
    ax.set_xlim(xs[0], xs[-1])
    ax.set_ylim(ys[0], ys[-1])
    ax.set_xlabel(tex(xlab), fontsize=14, labelpad=6)
    if ylab in ("u","v","y","f"):
        ax.set_ylabel(tex(ylab), fontsize=14, rotation=0, va="center", ha="center")
        ax.yaxis.set_label_coords(-.102/pos[2], .5)
    else:
        ax.set_ylabel(tex(ylab), fontsize=13, labelpad=5)
    if grid:
        ax.grid(True, color="#dddddd", lw=.55)
    if square:
        ax.set_aspect("equal", adjustable="box")
    if caption:
        ax.set_title(tex(caption), fontsize=14, pad=7)
    return ax


def curve(ax, x, y, c=B, ls="-", marker=None, label=None, size=5.7, **kw):
    lw = kw.pop("lw", 1.36)
    ax.plot(x, y, color=c, ls=ls, marker=marker, ms=size, mfc="white",
            mew=1.15, lw=lw, label=tex(label) if label else None, **kw)


def note(ax, x, y, s, dx=0, dy=0, color=K, where="center", size=12):
    ax.annotate(tex(s),(x,y),xytext=(dx,dy),textcoords="offset points",
                ha=where,va="center",fontsize=size,color=color,zorder=7)


def finish(ax, out, n, slug):
    """核对每个可见文字对象的 TeX 标记、字体来源和画布边界。"""
    fig = ax.figure
    fig.canvas.draw()
    ren = fig.canvas.get_renderer()
    for artist in fig.findobj(Text):
        s = artist.get_text()
        if not artist.get_visible() or not s.strip():
            continue
        if not (s.startswith("$") and s.endswith("$")):
            raise ValueError(f"标签缺少数学定界符 {s}")
        if s not in seen:
            for face, _, _, _, _ in parser.parse(s,dpi=120).glyphs:
                if face.family_name!=FONT:
                    raise RuntimeError(f"{s} 使用了替代字体 {face.family_name}")
            seen.add(s)
        bb = artist.get_window_extent(ren)
        if bb.x0 < -1 or bb.y0 < -1 or bb.x1 > fig.bbox.width+1 or bb.y1 > fig.bbox.height+1:
            raise ValueError(f"{slug} 标签越界 {s} {bb.bounds}")
    folder = out/f"{n:02d}"
    folder.mkdir(exist_ok=True,parents=True)
    fig.savefig(folder/(slug+".png"),dpi=600)
    plt.close(fig)
    print(f"{n:02d}/{slug}.png",flush=True)


def exact(t):
    return 1-np.exp(-t)+t*t-t


def euler(N):
    t = np.linspace(0,1,N+1)
    u = np.zeros_like(t)
    for j in range(N):
        u[j+1] = u[j]+(t[j]**2+t[j]-u[j])/N
    return t,u


def linear_pair(n):
    """线性例题，分别用隐式梯形公式和改进 Euler 法递推。"""
    h=1/n
    t=np.linspace(0,1,n+1)
    T,H=np.zeros_like(t),np.zeros_like(t)
    g=t*t+t
    for j in range(n):
        T[j+1]=((1-h/2)*T[j]+h*(g[j]+g[j+1])/2)/(1+h/2)
        k=g[j]-H[j]
        guess=H[j]+h*k
        H[j+1]=H[j]+h*(k+g[j+1]-guess)/2
    return t,T,H


def solution_axes():
    ax=panel("t","u",np.arange(0,1.01,.2),np.arange(0,.71,.1),grid=False)
    ax.set_xlim(-.025,1.025)
    ax.set_ylim(-.025,.7)
    fine=np.linspace(0,1,501)
    curve(ax,fine,exact(fine),B,label=r"u(t)")
    return ax


def fig01(out):
    ax = panel("t","u",np.arange(0,1.01,.2),np.arange(-.2,.81,.2),grid=False)
    t = np.linspace(0,1,501)
    for a,c,ls,label in [(0,B,"-",r"u_0=0"),(.15,R,"--",r"u_0=0.15"),(-.15,G,"-.",r"u_0=-0.15")]:
        curve(ax,t,exact(t)+a*np.exp(-t),c,ls,label=label)
    ax.legend(loc="upper left")
    finish(ax,out,1,"initial")


def fig02(out):
    ax = panel("t","u",[0,1/3,2/3,1],[-.2,0,.2,.4,.6,.8],
               xnames=[r"t_0",r"t_1",r"t_2",r"t_3"],grid=False)
    ax.set_xlim(-.055,1.095)
    t,u = euler(3)
    s = np.linspace(0,1.04,400)
    for a,v in zip(t[1:],u[1:]):
        w = exact(a)
        ax.vlines(a,-.2,w,color=GR,linestyle=":",lw=.95)
        f = exact(s)+(v-w)*np.exp(a-s)
        curve(ax,s,f,GR,lw=.87)
    curve(ax,s,exact(s))
    curve(ax,t,u,R,"--","+",size=9)
    for j in range(1,4):
        note(ax,t[j],exact(t[j]),rf"u(t_{j})",-9,14,B)
        note(ax,t[j],u[j],rf"u_{j}",10,-8,R)
    note(ax,0,0,"u_0",1,13)
    finish(ax,out,2,"polygon")
    t,u=euler(10)
    v=np.zeros_like(t)
    for j,x in enumerate(t[1:],1):
        v[j]=(v[j-1]+.1*(x*x+x))/1.1
    ax=solution_axes()
    curve(ax,t,v,G,"None","s",r"u_n\;(\mathrm{Backward\ Euler})",size=5.5)
    curve(ax,t,u,R,"None","+",r"u_n\;(\mathrm{Euler})",size=9)
    ax.legend(loc="upper left")
    finish(ax,out,2,"euler-solution")


def fig03(out):
    N = 10*2**np.arange(6)
    D, E = [], []
    for k in N:
        t,u = euler(k)
        y = exact(t)
        D.append(np.max(np.abs(y[1:]-y[:-1]-(t[:-1]**2+t[:-1]-y[:-1])/k)))
        E.append(np.max(np.abs(y-u)))
    ax = panel(r"\log_{10} N",r"\log_{10}\,\mathrm{Error}",np.arange(.9,2.71,.3),range(-6,1))
    curve(ax,np.log10(N),np.log10(E),B,"-","s",r"\max_n |e_n|")
    curve(ax,np.log10(N),np.log10(D),R,"--","o",r"\max_n |d_{n+1}|")
    ax.legend(loc="lower left")
    finish(ax,out,3,"euler-orders")


def fig04(out):
    h=.8
    ax=panel("t","u",[0,.2,.4,.6,.8],[1,1.25,1.5,1.75,2,2.25,2.5],grid=False)
    ax.set_xlim(-.035,.98)
    ax.set_ylim(.90,2.56)
    x=np.linspace(0,h,401)
    P,H,T=1+h,1+h+h*h/2,(1+h/2)/(1-h/2)
    ax.vlines(h,1,T,color=GR,lw=1,ls=":")
    for y,c,ls in [(P,GR,":"),(H,R,"--"),(T,G,"-.")]:
        curve(ax,[0,h],[1,y],c,ls)
    curve(ax,x,np.exp(x),B)
    for y,c,label,dy in [(P,GR,r"\bar u_1",0),(H,R,r"u_1^{\mathrm{H}}",-6),
                        (np.exp(h),B,"u(h)",0),(T,G,r"u_1^{\mathrm{T}}",8)]:
        curve(ax,[h],[y],c,"None","o",size=4)
        note(ax,h,y,label,9,dy,c,"left")
    note(ax,.17,1.77,r"u(t)=e^t",color=B)
    finish(ax,out,4,"correction")
    t,_,u=linear_pair(10)
    ax=solution_axes()
    curve(ax,t,u,R,"None","+",r"u_n\;(\mathrm{Heun})",size=9)
    ax.legend(loc="upper left")
    finish(ax,out,4,"heun-solution")
    N=10*2**np.arange(6)
    a,b=[],[]
    for n in N:
        t,ut,uh=linear_pair(n)
        a.append(np.max(abs(ut-exact(t))))
        b.append(np.max(abs(uh-exact(t))))
    ax=panel(r"\log_{10} N",r"\log_{10} E_N",np.arange(.9,2.71,.3),np.arange(-7,-1))
    curve(ax,np.log10(N),np.log10(a),B,"-","s",r"\mathrm{Trapezoidal}")
    curve(ax,np.log10(N),np.log10(b),R,"--","o",r"\mathrm{Heun}")
    ax.legend(loc="lower left")
    finish(ax,out,4,"heun-order")


def fig05(out):
    ax=panel("t",r"|e_n|",np.arange(0,1.01,.2),np.arange(0,.201,.04))
    t=np.linspace(0,1,11)
    # u'=u，初值的真值为 1，起步值为 0.98
    ax.set_xlim(-.025,1.025)
    ax.set_ylim(-.007,.202)
    q=1.1**np.arange(11)
    d=np.exp(t)-q
    curve(ax,t,d+.02*q,B,"-","o",r"|e_n|")
    curve(ax,t,.02*q,G,"-.","s",r"0.02\,(1+h)^n")
    curve(ax,t,d,R,"--","+",r"e^{t_n}-(1+h)^n",size=7)
    ax.legend(loc="upper left")
    finish(ax,out,5,"propagation")


def fig06(out):
    ax=panel("t",r"f(t,u)",np.arange(0,1.01,.2),np.arange(0,1.01,.2),grid=False)
    ax.set_ylim(-.06,1.12)
    ax.set_xlim(-.03,1.05)
    x=np.linspace(0,1,401)
    ax.fill_between(x,0,x*x,color=SOFT)
    curve(ax,x,x*x,B,label=r"f=t^2")
    curve(ax,[0,1],[0,1],R,"--","o",r"\mathrm{Heun}")
    curve(ax,[0,1],[.25,.25],G,"-.",label=r"\mathrm{Midpoint}")
    curve(ax,[.5],[.25],G,"None","s")
    ax.vlines(.5,0,.25,ls=":",color=GR,lw=1)
    ax.legend(loc="upper left")
    finish(ax,out,6,"rk2")
    # 显式中点法，第二个斜率在预估的中点取得，然后平移到初值。
    ax=panel("t","u",[0,.25,.5,.75,1],np.arange(1,3.51,.5),grid=False)
    ax.set_xlim(-.045,1.11)
    ax.set_ylim(.84,3.66)
    x=np.linspace(0,1,401)
    curve(ax,x,2*np.exp(x)-1-x,B,label=r"u(t)")
    curve(ax,[0,.5],[1,1.5],G,"--",label=r"1+t")
    curve(ax,[.29,.74],[1.08,1.98],R,"--")
    curve(ax,[0,1],[1,3],R,label=r"1+2t")
    ax.vlines(.5,.84,2,color=GR,ls=":",lw=.95)
    curve(ax,[0,.5,1],[1,1.5,3],R,"None","o",size=5)
    note(ax,.21,1.21,r"K_1",0,-17,G)
    note(ax,.69,1.88,r"K_2",9,-10,R)
    note(ax,1,3,r"u_1",15,-1,R)
    ax.legend(loc="upper left")
    finish(ax,out,6,"midpoint")


def fig07(out):
    ax=panel("t","u",[0,.5,1.],[1,1.5,2,2.5,3],grid=False)
    ax.set_xlim(-.09,1.12)
    ax.set_ylim(.85,3.08)
    x=np.linspace(0,1,401)
    curve(ax,x,np.exp(x),B)
    for i,(x,y,dx,dy) in enumerate([(0,1,0,14),(.5,1.5,0,-15),(.5,1.75,-3,17),(1,2.75,-12,13)],1):
        a=np.linspace(max(-.04,x-.12),min(1.06,x+.12),21)
        curve(ax,a,y+y*(a-x),R)
        curve(ax,[x],[y],R,"None","o",size=4)
        note(ax,x,y,rf"K_{i}",dx,dy,R)
    ax.vlines(.5,1,1.43,color=GR,ls=":",lw=1)
    note(ax,.18,2.48,r"u(t)=e^t",color=B)
    finish(ax,out,7,"rk4")
    ax=panel(r"\log_{10}N",r"\log_{10} E_N",np.arange(.6,2.41,.3),np.arange(-12,-2))
    ns=5*2**np.arange(6)
    err=[]
    for n in ns:
        t=np.linspace(0,1,n+1)
        u=np.zeros_like(t)
        def f(x,y):
            return x*x+x-y
        h=1/n
        for j in range(n):
            v=u[j]
            a=f(t[j],v)
            b=f(t[j]+h/2,v+h*a/2)
            c=f(t[j]+h/2,v+h*b/2)
            d=f(t[j]+h,v+h*c)
            u[j+1]=v+h*(a+2*b+2*c+d)/6
        err.append(np.max(np.abs(u-exact(t))))
        if n==10:
            sol=solution_axes()
            curve(sol,t,u,R,"None","+",r"u_n\;(\mathrm{RK4})",size=9)
            sol.legend(loc="upper left")
            finish(sol,out,7,"rk4-solution")
    z=np.log10(ns)
    curve(ax,z,np.log10(err),R,"-","o",r"\mathrm{RK4}")
    curve(ax,z,-1-4*z,B,"--",label=r"10^{-1}N^{-4}",lw=1)
    ax.legend(loc="lower left")
    ax.annotate(tex(r"p=4"),(1.56,-7.24),xytext=(1.82,-6.15),
                arrowprops=dict(arrowstyle="->",color=B,lw=1),color=B,fontsize=12)
    finish(ax,out,7,"rk4-order")


def fig08(out):
    a,b=.5-np.sqrt(3)/6,.5+np.sqrt(3)/6
    ax=panel("s",r"\ell_j(s)",[0,a,.5,b,1],[-.5,0,.5,1,1.5],
             xnames=["0","c_1","1/2","c_2","1"],grid=False)
    x=np.linspace(0,1,501)
    for c in [a,b]:
        ax.axvline(c,color=GR,lw=.9,ls=":")
    ax.axhline(0,color=GR,lw=.9)
    curve(ax,x,(x-b)/(a-b),B,label=r"\ell_1")
    curve(ax,x,(x-a)/(b-a),R,"--",label=r"\ell_2")
    curve(ax,[a,b],[1,0],B,"None","o")
    curve(ax,[a,b],[0,1],R,"None","s")
    ax.legend(loc="upper center",ncol=2)
    finish(ax,out,8,"gauss")


def fig09(out):
    ax=panel("s",r"f(t_n+sh,u(t_n+sh))",[-2,-1,0,1],[0,.5,1,1.5,2,2.5,3],grid=False)
    ax.set_xlim(-2.18,1.12)
    x=np.linspace(-2,1,400)
    # f=e^t，在 t_n=0 和 h=1 下考察斜率外插
    q=np.polyfit([-2,-1,0],np.exp([-2.,-1.,0]),2)
    s=np.linspace(0,1,100)
    ax.fill_between(s,0,np.polyval(q,s),color=SOFT)
    curve(ax,x,np.exp(x),B,label=r"e^s")
    curve(ax,x,np.polyval(q,x),R,"--",label=r"P_2(s)")
    for j in [-2,-1,0]:
        ax.vlines(j,0,np.exp(j),ls=":",lw=.95,color=GR)
        curve(ax,[j],[np.exp(j)],R,"None","o")
    ax.legend(loc="upper left")
    finish(ax,out,9,"stencil")


def fig10(out):
    ax=panel(r"\log_{10} N",r"\log_{10}|d|",np.arange(.5,2.01,.25),np.arange(-11,-1))
    N=4*2**np.arange(5)
    h=1/N
    p,a,b,c=[np.exp(j*h) for j in (1,-1,-2,-3)]
    vals=[
        (p-1-h*(55-59*a+37*b-9*c)/24,B,"-","o","AB4"),
        (p-1-h*(9*p+19-5*a+b)/24,R,"--","s","AM4"),
        (p-c-4*h*(2-a+2*b)/3,G,"-.","d","Milne"),
        (p-(9-b)/8-3*h*(p+2-a)/8,V,":","+","Hamming")
    ]
    for d,co,ls,m,l in vals:
        curve(ax,np.log10(N),np.log10(abs(d)),co,ls,m,r"\mathrm{"+l+"}",size=9 if l in ("AB4","AM4") else 4.3)
    ax.legend(loc="lower left",fontsize=9.5)
    finish(ax,out,10,"defects")


def fig11(out):
    # 与 Adams 预估校正实验完全相同的线性初值问题，独立重算。
    N=8
    t=np.linspace(0,1,N+1)
    h=1/N
    U=np.zeros((N+1,5))
    def f(s,y):
        return s*s+s-y
    for i in range(3):
        a=f(t[i],U[i])
        b=f(t[i]+h/2,U[i]+h*a/2)
        c=f(t[i]+h/2,U[i]+h*b/2)
        d=f(t[i]+h,U[i]+h*c)
        U[i+1]=U[i]+h*(a+2*b+2*c+d)/6
    for i in range(3,N):
        a,b,c,d=[f(t[i-j],U[i-j]) for j in range(4)]
        base=U[i]+h*(19*a-5*b+c)/24
        p=U[i]+h*(55*a-59*b+37*c-9*d)/24
        for m in range(4):
            x=p[m]
            for j in range(m):
                x=base[m]+3*h*f(t[i+1],x)/8
            U[i+1,m]=x
        U[i+1,4]=(base[4]+3*h*f(t[i+1],0)/8)/(1+3*h/8)
    E=np.max(abs(U[:,:4]-exact(t)[:,None]),axis=0)
    D=np.max(abs(U[:,:4]-U[:,4:5]),axis=0)
    ax=panel("m",r"\log_{10}\,\mathrm{Error}",range(4),range(-9,-3))
    ax.set_xlim(-.09,3.09)
    curve(ax,np.arange(4),np.log10(E),B,"-","o","E_m")
    curve(ax,np.arange(4),np.log10(D),R,"--","s","D_m")
    ax.legend(loc="lower left")
    finish(ax,out,11,"iteration")


def fig12(out):
    fig=plt.figure(figsize=(35/6,35/8),dpi=120)
    ax=fig.add_axes([.03,.05,.94,.9])
    ax.set(xlim=(0,1),ylim=(0,1))
    ax.set_axis_off()
    for x,y,s in [(.25,.79,r"\Phi(t,u,0)=f(t,u)"),
                  (.75,.79,r"\max_n|e_n|\to0"),
                  (.50,.23,r"\max_n|d_{n+1}|=O(h^2)")]:
        ax.text(x,y,tex(s),ha="center",va="center",fontsize=13,
                bbox=dict(boxstyle="square,pad=.58",edgecolor=B,facecolor="#eef5ff",lw=1.1))
    for p,q in [((.43,.79),(.59,.79)),((.29,.705),(.46,.325)),((.54,.325),(.71,.705))]:
        ax.annotate("",xy=q,xytext=p,arrowprops=dict(arrowstyle="<->",lw=1.35,color=K))
    note(ax,.51,.86,r"\mathrm{I}",color=B)
    note(ax,.29,.51,r"\mathrm{II}",color=B)
    note(ax,.73,.51,r"\mathrm{I+II}",color=B)
    finish(ax,out,12,"logic")
    ax=panel(r"\log_{10} N",r"\log_{10}|e_N|",np.arange(.5,3.01,.5),np.arange(-3,0.01,.5))
    ns=5*2**np.arange(8)
    for p,c,ls,m,label in [(.5,R,"--","o",r"\Phi=\sqrt{h}"),(1,B,"-","s",r"\Phi=h")]:
        curve(ax,np.log10(ns),-p*np.log10(ns),c,ls,m,label)
    ax.legend(loc="lower left")
    finish(ax,out,12,"consistency")


def plane(width=3):
    z=np.arange(-width,width+1)
    ax=panel(r"\mathrm{Re}\,z",r"\mathrm{Im}\,z",z,z,square=True,grid=False)
    ax.axhline(0,lw=.85,color=GR,ls=":",zorder=2)
    ax.axvline(0,lw=.85,color=GR,ls=":",zorder=2)
    return ax


def fig13(out):
    ax=plane(2)
    ax.set_xlim(-2.4,1.6)
    ax.add_patch(Circle((-1,0),1,facecolor=SOFT,edgecolor=B,lw=1.4,zorder=1))
    ax.annotate("",(-1.72,1.72),(0,0),arrowprops=dict(arrowstyle="->",lw=1.3,color=K))
    for j,h in enumerate([.5,1,1.5],1):
        curve(ax,[-h],[h],R,"None","o",size=5.4,zorder=4)
        note(ax,-h,h,f"z_{j}",13 if j==1 else 11,0 if j==1 else 12)
    note(ax,-1,-.49,r"|1+z|<1",color=B)
    finish(ax,out,13,"ray")


def fig14(out):
    z=np.linspace(-3,3,801)
    X,Y=np.meshgrid(z,z)
    Z=X+1j*Y
    funcs=[
        ("forward",1+Z,1,r"|1+z|\leq 1"),
        ("backward",1,1-Z,r"|1-z|\geq 1"),
        ("heun",1+Z+Z**2/2,1,r"|1+z+z^2/2|\leq 1"),
        ("trapezoid",1+Z/2,1-Z/2,r"\mathrm{Re}\,z\leq 0"),
        ("classical",1+Z+Z**2/2+Z**3/6+Z**4/24,1,r"|R_4(z)|\leq 1")
    ]
    for slug,P,Q,title in funcs:
        ax=plane()
        F=abs(P)-abs(Q)
        ax.contourf(X,Y,F,[-1000,0],colors=[SOFT],zorder=1)
        ax.contour(X,Y,F,[0],colors=[B],linewidths=1.25,zorder=3)
        ax.set_title(tex(title),fontsize=13,pad=7)
        finish(ax,out,14,slug)
    x=np.linspace(0,20,601)
    ax=panel(r"x=-z",r"R(-x)",np.arange(0,21,4),np.arange(-1,1.01,.25))
    curve(ax,x,1/(1+x),B,label=r"\mathrm{Backward\ Euler}")
    curve(ax,x,(1-x/2)/(1+x/2),R,"--",label=r"\mathrm{Trapezoidal}")
    curve(ax,x,(1-x/2+x*x/12)/(1+x/2+x*x/12),G,"-.",label=r"\mathrm{Gauss}")
    ax.legend(loc="upper center",fontsize=10)
    finish(ax,out,14,"damping")


def fig15(out):
    ax=panel(r"\mathrm{Re}\,\xi",r"\mathrm{Im}\,\xi",[-1,0,1,2],[-1,0,1],grid=False,square=True)
    ax.set_xlim(-1.4,2.6)
    ax.set_ylim(-2,2)
    ax.axvline(0,color=GR,lw=.8)
    ax.axhline(0,color=GR,lw=.8)
    ax.add_patch(Circle((0,0),1,facecolor="#f1f6ff",edgecolor=B,lw=1.3))
    curve(ax,[0,0],[1,-1],B,"None","o",size=6)
    curve(ax,[2],[0],R,"None","o",size=11)
    curve(ax,[2],[0],R,"None","o",size=5)
    note(ax,0,1,r"\mathrm{i}",10,10)
    note(ax,0,-1,r"-\mathrm{i}",12,-9)
    note(ax,2,0,r"\xi=2",-1,17,R)
    note(ax,-.65,1.56,r"|\xi|=1",color=B)
    finish(ax,out,15,"roots")


def fig16(out):
    N=16
    j=np.arange(1,N+1)
    ax=panel("n",r"\log_{10}|e_n|",np.arange(0,17,2),range(-2,5))
    ax.set_xlim(0,16.5)
    curve(ax,j,np.log10((2.**j-1)/N),R,"-","o",r"h(2^n-1)",size=4.4)
    curve(ax,j,np.log10(np.full_like(j,1/N,dtype=float)),B,"--","+",r"h",size=7)
    ax.legend(loc="upper left")
    finish(ax,out,16,"zero")


def fig17(out):
    ns=4*2**np.arange(7)
    h=1/ns
    # 使用 expm1，减少小步长下常量相减造成的有效数字损失
    a=np.expm1(h)
    ratio=((1+a)*a-h*(1+1.5*a))/h**3
    ax=panel("h",r"d(h)/h^3",np.arange(0,.251,.05),np.arange(.40,.551,.025))
    ax.set_xlim(-.006,.26)
    curve(ax,h,ratio,R,"-","o",r"d(h)/h^3")
    ax.axhline(5/12,color=B,lw=1.25,ls="--",label=tex("5/12"))
    ax.legend(loc="upper left")
    finish(ax,out,17,"constant")


def main():
    cli=argparse.ArgumentParser(description="重绘常微分方程课程配图")
    cli.add_argument("--only",nargs="+",type=int,choices=range(1,18))
    cli.add_argument("--output",type=Path,default=Path(__file__).resolve().parent/"output")
    opt=cli.parse_args()
    for name in (FONT, FONT+":italic"):
        font_manager.findfont(name, fallback_to_default=False)
    warnings.filterwarnings("error", message=r"Glyph .*missing.*")
    with plt.rc_context(STYLE):
        for n in (opt.only or range(1,18)):
            globals()[f"fig{n:02d}"](opt.output)
    print(f"已核对 {len(seen)} 个不同的 TeX 标签，字体为 {FONT}。")


if __name__=="__main__":
    main()
