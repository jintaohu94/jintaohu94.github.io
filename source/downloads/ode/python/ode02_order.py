"""网格加密与收敛阶估计。直接运行可在 output/02 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def solve(N):
    h = 1/N
    t = np.linspace(0, 1, N+1)

    def g(x):
        return x**2 + x

    def f(x, u):
        return g(x) - u

    U = np.zeros((N+1, 4))
    for n in range(N):
        a, b = t[n], t[n+1]
        y = U[n]
        # 依次为显式 Euler、后退 Euler、梯形、改进 Euler
        U[n+1, 0] = y[0] + h*f(a, y[0])
        U[n+1, 1] = (y[1] + h*g(b))/(1+h)
        U[n+1, 2] = ((2-h)*y[2] + h*(g(a)+g(b)))/(2+h)
        k1 = f(a, y[3])
        k2 = f(b, y[3]+h*k1)
        U[n+1, 3] = y[3] + h*(k1+k2)/2
    ue = 1 - np.exp(-t) + t**2 - t
    return t, U, ue


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '02'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    Ns = np.array([10, 20, 40, 80, 160, 320])
    E = np.empty((len(Ns), 4))
    for i, N in enumerate(Ns):
        t, U, ue = solve(N)
        E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
    p = np.full_like(E, np.nan)
    p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
    data = np.column_stack((Ns, E, p))
    header = 'N,Euler,Backward,Trapezoidal,Heun,pEuler,pBackward,pTrapezoidal,pHeun'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode02_order.csv', data, fmt='%.16g',
               delimiter=',', header=header, comments='')

    # 输出插图
    plt.rcParams.update({
        'font.family': 'Times New Roman',
        'mathtext.fontset': 'custom', 'mathtext.default': 'regular',
        'mathtext.rm': 'Times New Roman', 'mathtext.it': 'Times New Roman:italic',
        'mathtext.bf': 'Times New Roman:bold', 'mathtext.cal': 'Times New Roman',
        'mathtext.sf': 'Times New Roman', 'mathtext.tt': 'Times New Roman',
        'axes.linewidth': 0.65,
        'axes.edgecolor': '#262626', 'axes.labelcolor': '#202020',
        'xtick.color': '#202020', 'ytick.color': '#202020',
        'legend.fancybox': False, 'legend.framealpha': 1.0, 'legend.edgecolor': '#454545',
        'legend.fontsize': 10, 'legend.borderpad': 0.32, 'legend.labelspacing': 0.3,
    })
    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], r'$\log_{10} N$', r'$\log_{10} E_N$',
               [1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], [-7, -6, -5, -4, -3, -2, -1], 11, True)
    ax.plot(np.log10(Ns), np.log10(E[:, 0]), '-o', color='#0000FF', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 1]), '--s', color='#FF0000', lw=1.15,
            mfc='white', ms=4, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 2]), '-.d', color='#00735F', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 3]), ':^', color='#783C9C', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.legend(['Euler', 'Backward Euler', 'Trapezoidal', 'Improved Euler'], loc='lower left', fontsize=10)
    save_plot(fig, out_dir, 'convergence')

    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], r'$\log_{10} N$', 'Observed order',
               [1.3, 1.6, 1.9, 2.2, 2.5, 2.8], [0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2], 11, True)
    ax.plot(np.log10(Ns[1:]), p[1:, 0], '-o', color='#0000FF', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns[1:]), p[1:, 1], '--s', color='#FF0000', lw=1.15,
            mfc='white', ms=4, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns[1:]), p[1:, 2], '-.d', color='#00735F', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns[1:]), p[1:, 3], ':^', color='#783C9C', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.legend(['Euler', 'Backward Euler', 'Trapezoidal', 'Improved Euler'], loc='center right', fontsize=10)
    save_plot(fig, out_dir, 'orders')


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
