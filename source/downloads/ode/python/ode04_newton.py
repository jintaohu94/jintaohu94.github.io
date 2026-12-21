"""用 Newton 迭代求解非线性初值问题。直接运行可在 output/04 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def solve(N):
    h = 1/N
    t = np.linspace(0, 1, N+1)
    u = np.zeros(N+1)
    u[0] = 1
    it = np.zeros(N, dtype=int)
    gap = 0.0
    for n in range(N):
        b = t[n+1]
        x = u[n]
        for k in range(1, 31):
            F = (1-h)*x - u[n] + 2*h*b/x
            dF = 1-h - 2*h*b/x**2
            if abs(dF) < 1e-14:
                raise ArithmeticError('Newton derivative is too small.')
            dx = -F/dF
            x += dx
            if abs(dx) <= 1e-13*(1+abs(x)):
                it[n] = k
                break
        if not it[n] or x <= 0:
            raise ArithmeticError(f'Newton iteration failed at step {n+1}.')
        # 同一时间步的二次方程大根，仅用于核对
        D = u[n]**2 - 8*h*(1-h)*b
        if D < 0:
            raise ArithmeticError('No real root. Reduce the step size.')
        root = (u[n]+np.sqrt(D))/(2*(1-h))
        gap = max(gap, abs(x-root))
        u[n+1] = x
    ue = np.sqrt(1+2*t)
    return t, u, ue, it, gap


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '04'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    Ns = np.array([10, 20, 40, 80, 160, 320])
    E = np.empty(len(Ns))
    iterations = np.empty((len(Ns), 3))
    for i, N in enumerate(Ns):
        t, u, ue, it, gap = solve(N)
        E[i] = np.max(np.abs(u-ue), axis=0)
        iterations[i] = np.mean(it), np.max(it), gap
    p = np.full_like(E, np.nan)
    p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])
    data = np.column_stack((Ns, E, p, iterations))
    header = 'N,MaxError,Order,MeanIterations,MaxIterations,RootGap'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode04_newton.csv', data, fmt='%.16g',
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
    t, u, ue, it, gap = solve(20)
    x = np.linspace(0, 1, 501)
    fig = new_figure()
    ax = panel(fig, [0.135, 0.14, 0.8, 0.785], 't', 'u',
               [0, 0.2, 0.4, 0.6, 0.8, 1], [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8], 12, False)
    ax.plot(x, np.sqrt(1+2*x), '-', color='#0000FF', lw=1.18)
    ax.plot(t, u, '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], loc='upper left', fontsize=11)
    save_plot(fig, out_dir, 'newton')

    fig = new_figure()
    ax = panel(fig, [0.15, 0.155, 0.79, 0.77], r'$\log_{10} N$', r'$\log_{10} E_N$',
               [1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], [-3, -2.5, -2, -1.5, -1, -0.5], 11, True)
    ax.plot(np.log10(Ns), np.log10(E), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(np.log10(Ns), 0.15-1*np.log10(Ns), '--', color='#266AC6', lw=1)
    ax.annotate('slope = -1', xy=(0.536, 0.557), xytext=(0.63, 0.72),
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
