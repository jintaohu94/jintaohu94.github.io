"""09  常用数值方法绝对稳定域的绘制。直接运行可在 output/09 中查看图片和数据。"""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def factors(z, j):
    """返回 R(z) 的分子、分母，z 可以是数组。"""
    one = np.ones_like(z)
    if j == 1:
        return 1+z, one
    if j == 2:
        return one, 1-z
    if j == 3:
        return 1+z+z**2/2, one
    if j == 4:
        return 1+z/2, 1-z/2
    if j == 5:
        return 1+z+z**2/2+z**3/6+z**4/24, one
    if j == 6:
        return 1+z/2+z**2/12, 1-z/2+z**2/12
    raise ValueError('Unknown method.')


@plt.rc_context()
def main(out_dir=None):
    if out_dir is None:
        out_dir = Path(__file__).resolve().parent / 'output' / '09'
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    z = np.array([-4, -3, -2.8, -2.75, -2.5, -2, -1, 0])
    data = np.empty((len(z), 7))
    data[:, 0] = z
    for j in range(1, 7):
        P, Q = factors(z, j)
        data[:, j] = np.abs(P/Q)
    header = 'z,Euler,Backward,Heun,Trapezoidal,RK4,Gauss'
    print(header)
    print(data)
    np.savetxt(out_dir / 'ode09_stability.csv', data, fmt='%.16g',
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
    x = np.linspace(-4, 4, 501)
    X, Y = np.meshgrid(x, x)
    Z = X + 1j*Y
    methods = ['Euler', 'Backward Euler', 'Improved Euler', 'Trapezoidal', 'RK4', 'Gauss']
    for j, method in enumerate(methods, 1):
        P, Q = factors(Z, j)
        F = np.abs(P)-np.abs(Q)
        left = 0.083 + 0.319*((j-1) % 3)
        bot = 0.59 - 0.46*((j-1)//3)
        ticks = range(-4, 5, 2)
        ax = panel(fig, [left, bot, 0.24, 0.32], 'Re(z)', 'Im(z)', ticks, ticks, 8, False)
        inside = (F <= 0) & (Q != 0)
        ax.contourf(X, Y, inside.astype(float), [0.5, 1.5], colors=['#cce0ff'])
        ax.set_aspect('equal')
        ax.axvline(0, ls=':', color='#898989', lw=0.75)
        ax.axhline(0, ls=':', color='#898989', lw=0.75)
        ax.contour(X, Y, F, [0], colors=['#0000FF'], linewidths=1.15)
        ax.set_title(method, fontsize=10)
    save_plot(fig, out_dir, 'regions')

    fig = new_figure()
    x = np.linspace(-4, 0, 801)
    styles = ['-', '--', '-.']
    colors = ['#0000FF', '#FF0000', '#00735F']
    for i in range(2):
        ys = range(6) if i == 0 else [0, 0.3, 0.6, 0.9, 1.2]
        bot = [0.59, 0.13][i]
        ax = panel(fig, [0.14, bot, 0.80, 0.34], 'z', '|R(z)|',
                   np.linspace(-4, 0, 9), ys, 9.5, True)
        for k, j in enumerate(range(i+1, 7, 2)):
            P, Q = factors(x, j)
            ax.plot(x, np.abs(P/Q), styles[k], color=colors[k], lw=1.3, label=methods[j-1])
        ax.legend(loc=['upper right', 'center left'][i], fontsize=8)
        ax.axhline(1, ls=':', color='black', lw=0.9)
    save_plot(fig, out_dir, 'axis')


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
