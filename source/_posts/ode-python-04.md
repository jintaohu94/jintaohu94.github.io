---
title: 用 Newton 迭代求解非线性初值问题（Python）
date: 2026-11-23 17:42:09
permalink: /2026/12/21/ode-python-04/
updated: 2026-12-22 07:41:48
description: 用 Python 在后退 Euler 的每一个时间步内求解非线性方程，检验 Newton 迭代的精度和代价。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 4
cover: /images/ode/covers/04.svg
---

在线性算例里，后退 Euler 公式移项以后就能算出下一步。本节换一个含有 $1/u$ 的方程，用 Python 在每个时间步里做 Newton 迭代，并检验迭代误差与时间离散误差各有多大。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-04/)

</nav>

## 非线性初值问题

$$
\begin{cases}
u'=u-\dfrac{2t}{u}, & 0\leqslant t\leqslant 1,\\
u(0)=1.
\end{cases}
$$

真解为 $u(t)=\sqrt{1+2t}$。代入可得 $u-2t/u=(u^2-2t)/u=1/u=u'$，并且整个区间上 $u(t)>0$。

### 后退 Euler 方法

$$
u_{n+1}=u_n+h\left(u_{n+1}-\frac{2t_{n+1}}{u_{n+1}}\right).
$$

已知 $u_n$ 后，记 $X=u_{n+1}$。这一时间步要解的非线性方程为

$$
F(X)=(1-h)X-u_n+\frac{2ht_{n+1}}{X}=0.
$$

### Newton 迭代

对 $X$ 求导时，$t_{n+1}$ 和 $u_n$ 都是常数。特别注意，$1/X$ 的导数为 $-1/X^2$。于是

$$
F'(X)=1-h-\frac{2ht_{n+1}}{X^2},\qquad
X^{(k+1)}=X^{(k)}-\frac{F(X^{(k)})}{F'(X^{(k)})}.
$$

用上一步的数值解 $X^{(0)}=u_n$ 起步。令 $\Delta X=-F/F'$，更新后若满足

$$
|\Delta X|\leqslant10^{-13}(1+|X^{(k+1)}|),
$$

就结束迭代。程序还限制最多迭代 30 次，并在导数过小时停止。外层下标 $n$ 控制时间，内层下标 $k$ 只在求同一个节点的值。

### 用求根公式检查迭代

对本题，还可以把 $F(X)=0$ 两边乘以 $X$，得到

$$
(1-h)X^2-u_nX+2ht_{n+1}=0.
$$

在本节所取的步长下，选取随 $h\to 0$ 趋近于正值 $u_n$ 的大根

$$
X_+=\frac{u_n+\sqrt{u_n^2-8h(1-h)t_{n+1}}}{2(1-h)}.
$$

用同一个 $u_n$ 算出 $X_+$，再与 Newton 迭代的结果相减。这样可以单独检查非线性方程是否解准。实际推进仍采用 Newton 迭代得到的值。

## Python 程序

`range(1, 31)` 依次给出 1 至 30。`it[n]` 初始为零，达到停止条件后才写入次数，因而循环结束时可以识别未收敛的时间步。

将下列代码保存为 `ex04.py` 并运行。程序输出数值表 `data`，并画出非线性方程的解曲线。前三列是 $N$、最大误差和实验阶，后三列是平均迭代次数、最多迭代次数和与二次方程大根的最大偏差。

[下载完整程序（ode04_newton.py）](/downloads/ode/python/ode04_newton.py) · [下载本节数据（CSV）](/downloads/ode/python/ode04_newton.csv)

```python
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
print(data)

t, u, ue, it, gap = solve(20)
x = np.linspace(0, 1, 501)
with plt.rc_context({
    'font.family': 'Times New Roman',
}):
    fig = plt.figure(figsize=(35/6, 35/8))
    ax = fig.add_axes([0.135, 0.14, 0.8, 0.785])
    ax.tick_params(direction='in', top=True, right=True, labelsize=12)
    ax.set(xticks=[0, 0.2, 0.4, 0.6, 0.8, 1], yticks=[1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8])
    ax.set(xlim=(0, 1), ylim=(1, 1.8))
    ax.set_xlabel('t', fontsize=14)
    ax.set_ylabel('u', fontsize=14, rotation=0, labelpad=11, va='center')
    ax.plot(x, np.sqrt(1+2*x), '-', color='#0000FF', lw=1.18)
    ax.plot(t, u, '+', color='#FF0000', lw=1.33,
            ms=7, mew=1.33, clip_on=False)
    ax.legend(['Exact', 'Numerical'], fancybox=False, framealpha=1, loc='upper left', fontsize=11)
    plt.show()
```

## 输出结果

![后退 Euler 和 Newton 迭代求得的数值解](/images/ode/python/04/newton.png)

图中步长 $h=0.05$。终点真解为 $\sqrt3\approx 1.732051$，数值解约为 $1.699818$。把 Newton 迭代容许误差设得很小，数值解和真解之间仍有一段肉眼可见的距离。

### 迭代次数与整体误差

下面的 $E_N$ 是与微分方程真解相比的最大节点误差，$D_N$ 是所有时间步中 Newton 结果与对应大根之差的最大绝对值。

| $N$ | $E_N$ | 实验阶 $p$ | 平均迭代次数 | 最多迭代次数 | $D_N$ |
|---:|---:|---:|---:|---:|---:|
| 10 | 7.02438e-02 | — | 4.0 | 4 | 2.22045e-16 |
| 20 | 3.22331e-02 | 1.1238 | 4.0 | 4 | 2.22045e-16 |
| 40 | 1.55063e-02 | 1.0557 | 3.0 | 3 | 2.22045e-16 |
| 80 | 7.61187e-03 | 1.0265 | 3.0 | 3 | 2.22045e-16 |
| 160 | 3.77190e-03 | 1.0130 | 3.0 | 3 | 2.22045e-16 |
| 320 | 1.87759e-03 | 1.0064 | 3.0 | 3 | 2.22045e-16 |

![非线性问题的最大误差与一阶参考线](/images/ode/python/04/convergence.png)

在 $N=20$ 时，每步迭代 4 次，$D_N$ 已在 $10^{-16}$ 量级，而 $E_N$ 仍约为 $3.22\times10^{-2}$。进一步减小 Newton 容许误差对这一差距帮助很小。将步长减半后，整体误差却由 $0.0322$ 降至 $0.0155$，继续加密可以观察到一阶收敛。

若换一个没有解析根的非线性方程，可以同时检查更新量与残差 $|F(X)|$，并保留最大迭代次数和失败提示。

## 配套理论笔记

- [02 · Euler 方法及其推导](/2026/12/22/ode-theory-02/)　查看后退 Euler 的隐式方程，并区分方程可解与不动点迭代收敛的条件。
- [05 · 一般单步法及其误差估计](/2026/12/22/ode-theory-05/)　从隐式单步法的误差界理解，为什么 Newton 迭代收敛后仍有时间离散误差。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-04/)

</nav>
