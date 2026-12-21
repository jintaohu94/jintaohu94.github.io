"""07  多步法的起步方法与精度分析。直接运行可在 output/07 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def rk_step(f, t, y, h):
    k1 = f(t, y)
    k2 = f(t + h/2, y + h*k1/2)
    k3 = f(t + h/2, y + h*k2/2)
    k4 = f(t + h, y + h*k3)
    return y + h*(k1 + 2*k2 + 2*k3 + k4)/6


def solve(N, use_rk4):
    h = 1/N
    t = np.linspace(0, 1, N+1)
    U = np.zeros((N+1, 2))


    def g(x):
        return x**2 + x

    def f(x, y):
        return g(x)-y

    # 固定起步区间，切换求前两个值的方法
    for n in range(2):
        if use_rk4:
            U[n+1, :] = rk_step(f, t[n], U[n, 0], h)
        else:
            U[n+1, :] = U[n, 0]+h*f(t[n], U[n, 0])
    for n in range(2, N):
        fn = f(t[n], U[n])
        fm = f(t[n-1], U[n-1])
        fmm = f(t[n-2], U[n-2, 0])
        U[n+1, 0] = U[n, 0]+h*(23*fn[0]-16*fm[0]+5*fmm)/12
        U[n+1, 1] = (12*U[n, 1]+h*(5*g(t[n+1])+8*fn[1]-fm[1]))/(12+5*h)
    ue = 1-np.exp(-t)+t**2-t
    return t, U, ue


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '07'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    Ns = np.array([10, 20, 40, 80, 160, 320])
    E = np.empty((len(Ns), 4))
    S = np.empty((len(Ns), 2))
    for i, N in enumerate(Ns):
        t, V, ue = solve(N, False)
        _, W, _ = solve(N, True)
        E[i] = np.max(np.abs(np.column_stack((V, W))-ue[:, None]), axis=0)
        S[i] = np.abs(np.array([V[2, 0], W[2, 0]])-ue[2])
    p = np.full_like(E, np.nan)
    p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
    data = np.column_stack((Ns, E, p, S))
    header = 'N,AB_Euler,AM_Euler,AB_RK4,AM_RK4,pAB_Euler,pAM_Euler,pAB_RK4,pAM_RK4,StartEuler,StartRK4'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode07_startup.csv', data, fmt='%.16g',
               delimiter=',', header=header, comments='')

    # 输出插图
    plt.rcParams.update({
        'font.family': 'sans-serif', 'font.sans-serif': ['Arial', 'DejaVu Sans'],
        'mathtext.default': 'regular', 'axes.linewidth': 0.65,
        'axes.edgecolor': '#262626', 'axes.labelcolor': '#202020',
        'xtick.color': '#202020', 'ytick.color': '#202020',
        'legend.fancybox': False, 'legend.framealpha': 1.0, 'legend.edgecolor': '#454545',
        'legend.fontsize': 10, 'legend.borderpad': 0.32, 'legend.labelspacing': 0.3,
    })
    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], '$log_{10} N$', '$log_{10} Error$',
               [1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1], 10.5, True)
    ax.plot(np.log10(Ns), np.log10(E[:, 0]), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 1]), '--+', color='#0000FF', lw=1,
            ms=3.8, mew=1, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 2]), '-.s', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 3]), ':d', color='#783C9C', lw=1.35,
            mfc='white', ms=5.5, mew=1.35, clip_on=False)
    ax.legend(['AB3, Euler start', 'AM3, Euler start', 'AB3, RK4 start', 'AM3, RK4 start'], loc='lower left', fontsize=9.5)
    save_plot(fig, out_dir, 'startup')
    t, V, ue = solve(20, False)
    _, W, _ = solve(20, True)
    fig = new_figure()
    ax = panel(fig, [0.15, 0.59, 0.79, 0.3], '', '$10^3 e_n$',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [-3, -2, -1, 0, 1], 9.5, True)
    ax.set_title('Euler start', fontsize=11, pad=5)
    ax.plot(t, 1e3*(V[:, 0]-ue), '-o', color='#FF0000', lw=1,
            mfc='white', ms=4.7, mew=1, clip_on=False)
    ax.plot(t, 1e3*(V[:, 1]-ue), '--+', color='#0000FF', lw=1,
            ms=3.8, mew=1, clip_on=False)
    ax.plot([0.1, 0.1], [-3,1], ':', color='#202635', lw=1.1)
    ax.legend(['AB3', 'AM3'], loc='upper right', fontsize=8.5)
    ax = panel(fig, [0.15, 0.125, 0.79, 0.3], 't', '$10^6 e_n$',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [-4, 0, 4, 8, 12, 16, 20], 9.5, True)
    ax.set_title('RK4 start', fontsize=11, pad=5)
    ax.plot(t, 1e6*(W[:, 0]-ue), '-o', color='#FF0000', lw=1,
            mfc='white', ms=4.7, mew=1, clip_on=False)
    ax.plot(t, 1e6*(W[:, 1]-ue), '--+', color='#0000FF', lw=1,
            ms=3.8, mew=1, clip_on=False)
    ax.plot([0.1, 0.1], [-4,20], ':', color='#202635', lw=1.1)
    ax.legend(['AB3', 'AM3'], loc='center right', fontsize=8.5)
    save_plot(fig, out_dir, 'history')


def new_figure():
    # 4:3 画布，印刷尺寸与 600 dpi 输出配套
    return plt.figure(figsize=(35/6, 35/8), facecolor='white')


def panel(fig, pos, xname, yname, xs, ys, fs, grid):
    ax = fig.add_axes(pos)
    ax.tick_params(direction='in', top=True, right=True, labelsize=fs, width=0.65, pad=4.8)
    ax.set_xticks(xs, [f'{x:g}' for x in xs])
    ax.set_yticks(ys, [f'{y:g}' for y in ys])
    ax.set_xlim(xs[0], xs[-1])
    ax.set_ylim(ys[0], ys[-1])
    ax.set_xlabel(xname, fontsize=fs+2)
    if yname == 'u':
        ax.set_ylabel(yname, rotation=0, fontsize=fs+2, ha='center', va='center')
        ax.yaxis.set_label_coords(-0.09/pos[2], 0.5)
    else:
        ax.set_ylabel(yname, fontsize=fs+2)
    ax.set_axisbelow(True)
    if grid:
        ax.grid(True, color='#dddddd', linewidth=0.6)
    return ax


def save_plot(fig, out_dir, name):
    fig.savefig(out_dir / (name + '.png'), dpi=600, facecolor='white')
    plt.close(fig)


if __name__ == '__main__':
    main()
