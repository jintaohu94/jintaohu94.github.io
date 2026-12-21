"""两级 Gauss 隐式 Runge-Kutta 方法。直接运行可在 output/05 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def rk_step(f, t, y, h):
    k1 = f(t, y)
    k2 = f(t + h/2, y + h*k1/2)
    k3 = f(t + h/2, y + h*k2/2)
    k4 = f(t + h, y + h*k3)
    return y + h*(k1 + 2*k2 + 2*k3 + k4)/6


def solve(N):
    h = 1/N
    t = np.linspace(0, 1, N+1)
    r = np.sqrt(3)/6
    A = np.array([[1/4, 1/4-r], [1/4+r, 1/4]])
    B = np.eye(2)-h*A
    U = np.ones((N+1, 2))

    def f(t, u):
        return u

    for n in range(N):
        # 第一列为两级 Gauss 法，第二列为经典 RK4
        Y = np.linalg.solve(B, [U[n, 0], U[n, 0]])
        U[n+1, 0] = U[n, 0] + h*(Y[0]+Y[1])/2
        U[n+1, 1] = rk_step(f, t[n], U[n, 1], h)
    ue = np.exp(t)
    return t, U, ue


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '05'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    Ns = np.array([5, 10, 20, 40, 80, 160])
    E = np.empty((len(Ns), 2))
    for i, N in enumerate(Ns):
        t, U, ue = solve(N)
        E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
    p = np.full_like(E, np.nan)
    p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
    data = np.column_stack((Ns, E, p))
    header = 'N,Gauss,RK4,pGauss,pRK4'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode05_gauss.csv', data, fmt='%.16g',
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
    t, U, ue = solve(10)
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], 12, False)
    ax.plot(x, np.exp(x), '-', color='#0000FF', lw=1.18)
    ax.plot(t, U[:, 0], '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'gauss')

    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], 't', '$10^6 (u_n-u(t_n))$',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [-2.5, -2, -1.5, -1, -0.5, 0, 0.5], 11, True)
    ax.plot(t, 1e6*(U[:, 0]-ue), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(t, 1e6*(U[:, 1]-ue), '--s', color='#0000FF', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.legend(['Gauss', 'RK4'], loc='lower left', fontsize=10)
    save_plot(fig, out_dir, 'differences')

    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], r'$\log_{10} N$', r'$\log_{10} E_N$',
               [0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4], [-12, -11, -10, -9, -8, -7, -6, -5, -4, -3], 11, True)
    ax.plot(np.log10(Ns), np.log10(E[:, 0]), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 1]), '-.s', color='#00735F', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), -1-4*np.log10(Ns), '--', color='#266AC6', lw=1)
    ax.legend(['Gauss', 'RK4'], loc='lower left', fontsize=10)
    ax.annotate('slope = -4', xy=(0.545, 0.58), xytext=(0.64, 0.71),
                xycoords='figure fraction', textcoords='figure fraction', fontsize=11,
                arrowprops=dict(arrowstyle='->', lw=0.9))
    save_plot(fig, out_dir, 'convergence')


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
