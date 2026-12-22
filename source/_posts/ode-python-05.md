---
title: 两级 Gauss 隐式 Runge-Kutta 方法（Python）
date: 2026-11-25 17:42:11
permalink: /2026/12/21/ode-python-05/
updated: 2026-12-22 07:41:48
description: 用 Python 联立求解两级 Gauss 方法的阶段方程，与经典四阶 Runge-Kutta 方法比较。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 5
cover: /images/ode/covers/05.svg
---

经典 RK4 依次计算四个斜率。两级 Gauss 方法的两个阶段相互依赖，需要联立求解。本节选取 $u'=u$，用 Python 解一个二元线性方程组，比较这两种四阶方法。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-05/)

</nav>

## 线性初值问题

$$
\begin{cases}
u'=u, & 0\leqslant t\leqslant 1,\\
u(0)=1.
\end{cases}
\qquad u(t)=e^t.
$$

这个算例的右端函数 $f(t,u)=u$ 很简单，适合把注意力放在阶段方程的求解上。

### 从 Butcher 表读出数值格式

令 $r=\sqrt3/6$。两级四阶 Gauss 方法的 Butcher 表为

$$
\begin{array}{c|cc}
\dfrac12-r & \dfrac14 & \dfrac14-r\\[3pt]
\dfrac12+r & \dfrac14+r & \dfrac14\\ \hline
 & \dfrac12 & \dfrac12
\end{array}
$$

左列给出节点位置 $c_i$，右上角的四个数构成矩阵 $A=(a_{ij})$，最后一行给出权重 $b_j$。阶段值 $Y_i$ 满足

$$
Y_i=u_n+h\sum_{j=1}^2 a_{ij}f(t_n+c_jh,Y_j),\qquad i=1,2.
$$

第一行含有 $Y_2$，第二行又含有 $Y_1$。如果只用刚算出的第一个阶段直接计算第二个阶段，就改变了这组方程。

### 联立求两个阶段值

对本题，$f(t_n+c_jh,Y_j)=Y_j$，时间节点不再显式出现。整理得

$$
\underbrace{\begin{pmatrix}
1-h/4 & -h(1/4-r)\\
-h(1/4+r) & 1-h/4
\end{pmatrix}}_{I-hA}
\begin{pmatrix}Y_1\\Y_2\end{pmatrix}
=\begin{pmatrix}u_n\\u_n\end{pmatrix}.
$$

解出 $Y_1,Y_2$ 后，

$$
u_{n+1}=u_n+\frac h2(Y_1+Y_2).
$$

步长固定时，左端矩阵也固定，可以在循环外构造。若右端换成非线性函数，一般要对两个阶段组成的非线性方程组做迭代。

## Python 程序

`np.eye(2)` 构造二阶单位矩阵，`np.linalg.solve(B, rhs)` 直接求解方程组。右端是一维数组时，返回的 `Y[0]` 和 `Y[1]` 分别是两个阶段值。

矩阵 `U` 的第一列存 Gauss 方法，第二列存经典 RK4。两列使用相同的初值和步长，各自从上一步的值出发。

将下列代码保存为 `ex05.py` 并运行。程序输出数值表 `data`，并画出两种四阶方法的带符号误差。每行先列出 $N$，再依次列出 Gauss 与 RK4 的最大误差和两种方法各自的实验阶。

[下载完整程序（ode05_gauss.py）](/downloads/ode/python/ode05_gauss.py) · [下载本节数据（CSV）](/downloads/ode/python/ode05_gauss.csv)

```python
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


Ns = np.array([5, 10, 20, 40, 80, 160])
E = np.empty((len(Ns), 2))
for i, N in enumerate(Ns):
    t, U, ue = solve(N)
    E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
p = np.full_like(E, np.nan)
p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
data = np.column_stack((Ns, E, p))
print(data)

t, U, ue = solve(10)
with plt.rc_context({
    'font.family': 'Times New Roman',
    'mathtext.fontset': 'custom', 'mathtext.default': 'regular',
    'mathtext.rm': 'Times New Roman', 'mathtext.it': 'Times New Roman:italic',
    'mathtext.bf': 'Times New Roman:bold', 'mathtext.cal': 'Times New Roman',
    'mathtext.sf': 'Times New Roman', 'mathtext.tt': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.15, 0.155, 0.79, 0.77])
    ax.tick_params(direction='in', top=True, right=True, labelsize=11)
    ax.set(xticks=[0, 0.2, 0.4, 0.6, 0.8, 1], yticks=[-2.5, -2, -1.5, -1, -0.5, 0, 0.5])
    ax.set(xlim=(0, 1), ylim=(-2.5, 0.5))
    ax.set_xlabel('t', fontsize=13)
    ax.set_ylabel('$10^6 (u_n-u(t_n))$', fontsize=13)
    ax.grid(True, color='#dddddd', lw=0.6)
    ax.plot(t, 1e6*(U[:, 0]-ue), '-o', color='#FF0000', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.plot(t, 1e6*(U[:, 1]-ue), '--s', color='#0000FF', lw=1.2,
            mfc='white', ms=5.5, mew=1.2, clip_on=False)
    ax.legend(['Gauss', 'RK4'], fancybox=False, framealpha=1, loc='lower left', fontsize=10)
    plt.show()
```

## 输出结果

### 数值解与阶段方程的核对

![两级 Gauss 方法求解指数增长方程](/images/ode/python/05/gauss.png)

从上面的二元方程组消去两个阶段值，还可以得到一个只适用于本算例的递推式

$$
u_{n+1}=\frac{1+h/2+h^2/12}{1-h/2+h^2/12}\,u_n.
$$

令 $h=0.1$，应有 $u_1=1261/1141\approx1.10517090$。用这个数核对程序第一步，可以排查系数和步长写错等问题。

### 两种四阶方法的误差

![两级 Gauss 方法与经典 RK4 的带符号误差](/images/ode/python/05/differences.png)

图中画的是 $10^6[u_n-u(t_n)]$。在 $N=10$ 时，两个解都略低于真解。将误差放大后，可以分清两条曲线。

| $N$ | Gauss 误差 | RK4 误差 | Gauss 阶 | RK4 阶 |
|---:|---:|---:|---:|---:|
| 5 | 6.05500e-06 | 3.06919e-05 | — | — |
| 10 | 3.77764e-07 | 2.08432e-06 | 4.0026 | 3.8802 |
| 20 | 2.35997e-08 | 1.35803e-07 | 4.0006 | 3.9400 |
| 40 | 1.47482e-09 | 8.66619e-09 | 4.0002 | 3.9700 |
| 80 | 9.21734e-11 | 5.47305e-10 | 4.0000 | 3.9850 |
| 160 | 5.75850e-12 | 3.43854e-11 | 4.0006 | 3.9925 |

![两种四阶方法的最大误差与参考线](/images/ode/python/05/convergence.png)

两个实验阶都趋近于 4。本题在 $N=20$ 时，Gauss 方法的最大误差约为 $2.36\times10^{-8}$，经典 RK4 约为 $1.36\times10^{-7}$。两种方法的单步代价不同，若要比较运行效率，还得把解方程组的开销计算在内。

## 配套理论笔记

- [08 · 一般 Runge-Kutta 方法与 Butcher 表](/2026/12/22/ode-theory-08/)　从插值基函数推导 Gauss 节点与权重，再用指数增长方程核对两个阶段值和四阶条件。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-05/)

</nav>
