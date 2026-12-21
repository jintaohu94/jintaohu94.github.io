"""Euler 方法与梯形公式。直接运行可在 output/01 中查看图片和数据。"""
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
        out_dir = Path(__file__).resolve().parent / 'output' / '01'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    t, U, ue = solve(10)
    data = np.column_stack((t, ue, U))
    header = 't,Exact,Euler,Backward,Trapezoidal,Heun'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode01_basic.csv', data, fmt='%.16g',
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
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], 12, False)
    ax.plot(x, 1-np.exp(-x)+x**2-x, '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 0], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'Euler1')
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], 12, False)
    ax.plot(x, 1-np.exp(-x)+x**2-x, '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 1], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'Euler2')
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], 12, False)
    ax.plot(x, 1-np.exp(-x)+x**2-x, '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 2], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'Trapezoidal')
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7], 12, False)
    ax.plot(x, 1-np.exp(-x)+x**2-x, '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 3], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'EulerPro')

    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], 't', '$u_n-u(t_n)$',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [-0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.04, 0.05], 11, True)
    ax.plot(t, U[:, 0]-ue, '-o', color='#0000FF', lw=1.15,
            mfc='white', ms=5.5, mew=1.15, clip_on=False)
    ax.plot(t, U[:, 1]-ue, '--s', color='#FF0000', lw=1.15,
            mfc='white', ms=4, mew=1.15, clip_on=False)
    ax.plot(t, U[:, 2]-ue, '-.d', color='#00735F', lw=1.15,
            mfc='white', ms=5.5, mew=1.15, clip_on=False)
    ax.plot(t, U[:, 3]-ue, ':^', color='#783C9C', lw=1.15,
            mfc='white', ms=5.5, mew=1.15, clip_on=False)
    ax.legend(['Euler', 'Backward Euler', 'Trapezoidal', 'Improved Euler'], loc='upper left', fontsize=10)
    save_plot(fig, out_dir, 'errors')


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
