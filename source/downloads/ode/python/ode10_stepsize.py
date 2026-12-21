"""10  步长的选取与数值解的稳定性。直接运行可在 output/10 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def solve(N):
    T = 3
    h = T/N
    t = np.linspace(0, T, N+1)
    lam = -10
    z = lam*h
    # 显式 Euler、后退 Euler、梯形公式和经典 RK4
    R = np.array([1+z, 1/(1-z), (1+z/2)/(1-z/2),
                  1+z+z**2/2+z**3/6+z**4/24])
    U = np.zeros((N+1, 4))
    U[0] = 1
    for n in range(N):
        U[n+1] = R*U[n]
    return t, U, R


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '10'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    Ns = np.array([60, 20, 15, 12, 10])
    data = np.empty((len(Ns), 11))
    for i, N in enumerate(Ns):
        t, U, R = solve(N)
        h = 3/N
        data[i] = np.r_[N, h, -10*h, R, U[-1]]
    header = 'N,h,z,REuler,RBackward,RTrapezoidal,RRK4,EndEuler,EndBackward,EndTrapezoidal,EndRK4'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode10_stepsize.csv', data, fmt='%.16g',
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
    x = np.linspace(0, 3, 601)
    fig = new_figure()
    ax = panel(fig, [0.119, 0.595, 0.345, 0.31], 't', 'u',
               [0, 0.5, 1, 1.5], [0, 0.5, 1], 9, False)
    ax.set_title('h = 0.05', fontsize=10.5, pad=5)
    t, U, _ = solve(60)
    keep = t <= 1.5
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.1)
    ax.plot(t[keep], U[keep, 0], '--+', color='#FF0000', lw=1.05,
            ms=4.5, mew=1.05, clip_on=False)
    ax = panel(fig, [0.595, 0.595, 0.345, 0.31], 't', 'u',
               [0, 0.5, 1, 1.5], [-0.5, 0, 0.5, 1], 9, False)
    ax.set_title('h = 0.15', fontsize=10.5, pad=5)
    t, U, _ = solve(20)
    keep = t <= 1.5
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.1)
    ax.plot(t[keep], U[keep, 0], '--+', color='#FF0000', lw=1.05,
            ms=4.5, mew=1.05, clip_on=False)
    ax = panel(fig, [0.119, 0.123, 0.345, 0.31], 't', 'u',
               [0, 1, 2, 3], [-1, 0, 1], 9, False)
    ax.set_title('h = 0.20', fontsize=10.5, pad=5)
    t, U, _ = solve(15)
    keep = t <= 3
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.1)
    ax.plot(t[keep], U[keep, 0], '--+', color='#FF0000', lw=1.05,
            ms=4.5, mew=1.05, clip_on=False)
    ax = panel(fig, [0.595, 0.123, 0.345, 0.31], 't', 'u',
               [0, 1, 2, 3], [-100, -50, 0, 50, 100, 150], 9, False)
    ax.set_title('h = 0.25', fontsize=10.5, pad=5)
    t, U, _ = solve(12)
    keep = t <= 3
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.1)
    ax.plot(t[keep], U[keep, 0], '--+', color='#FF0000', lw=1.05,
            ms=4.5, mew=1.05, clip_on=False)
    save_plot(fig, out_dir, 'steps')
    t, U, _ = solve(12)
    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], 't', 'u',
               [0, 0.5, 1, 1.5, 2, 2.5, 3], [-0.2, 0, 0.2, 0.4, 0.6, 0.8, 1], 11, False)
    ax.plot(x, np.exp(-10*x), '-', color='#0000FF', lw=1.2)
    ax.plot(t, U[:, 1], '--+', color='#FF0000', lw=1.25,
            ms=7, mew=1.25, clip_on=False)
    ax.plot(t, U[:, 2], '-.s', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(t, U[:, 3], ':d', color='#783C9C', lw=1.25,
            mfc='white', ms=5.5, mew=1.25, clip_on=False)
    ax.legend(['Exact', 'Backward Euler', 'Trapezoidal', 'RK4'], loc='upper right', fontsize=10)
    save_plot(fig, out_dir, 'comparison')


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
