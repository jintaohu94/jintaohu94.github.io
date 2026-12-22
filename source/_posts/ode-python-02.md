---
title: 网格加密与收敛阶估计（Python）
date: 2026-11-19 17:42:05
permalink: /2026/12/21/ode-python-02/
updated: 2026-12-22 07:41:48
description: 用 Python 加密网格，从最大节点误差和双对数图判断四种方法的收敛阶。
categories: Note
tags:
  - ODE
  - python
series: 常微分方程数值解 · Python 编程与实验
subject: 计算数学
lesson: 2
cover: /images/ode/covers/02.svg
---

把步长减半，误差会减小多少？本节用 Python 重复计算同一个初值问题，整理最大误差表，并从相邻两组结果估计方法的收敛阶。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 MATLAB 版](/2026/12/21/ode-matlab-02/)

</nav>

## 误差的计算

考虑初值问题

$$
\begin{cases}
u'(t)=t^2+t-u, & 0\leqslant t\leqslant 1,\\
u(0)=0.
\end{cases}
$$

方程的真解为

$$
u(t)=1-e^{-t}+t^2-t.
$$

仍用 Euler 方法、后退 Euler 方法、梯形公式和改进 Euler 方法。

> **定义　最大绝对误差**
>
> 上一节画出了每个节点上的偏差。现在把每一条误差曲线用一个数概括，
>
> $$
> E_N=\max_{0\leqslant n\leqslant N}|u_n-u(t_n)|,\qquad h=\frac1N.
> $$

每次加密都要在**当前网格**上重算真解。若直接把两个长度不同的数值解数组相减，数组下标相同的元素通常并不对应同一时刻。

### 后退 Euler 公式的实现

以程序的第二列为例，

$$
(1+h)u_{n+1}=u_n+h(t_{n+1}^2+t_{n+1}).
$$

先计算右端点 $b=t_{n+1}$ 处的 $g(b)=b^2+b$，再除以 $1+h$。这样每步只需一次除法。其余三列沿用《Euler 方法与梯形公式》中的算法。

## 由误差估计收敛阶

当步长足够小，且主误差项占优时，设 $E_N\approx Ch^p$。在两个网格 $N_1<N_2$ 上消去常数 $C$，有

$$
p\approx\frac{\log(E_{N_1}/E_{N_2})}{\log(N_2/N_1)}.
$$

当 $N_2=2N_1$ 时，可以简写成 $p\approx\log_2(E_{N_1}/E_{N_2})$。例如，Euler 方法的前两次计算给出

$$
\log_2\frac{0.04593115}{0.02268219}\approx 1.0179.
$$

程序保留一般形式，这样把网格改成 $10,50,100,500$ 时，分母仍然正确。

## Python 程序

`ue` 的形状是 `(N+1,)`。用 `ue[:, None]` 将其变成单列，才能与 `(N+1, 4)` 的数值解逐行相减。`axis=0` 沿节点方向取最大值，留下四种方法各自的误差。

将下列代码保存为 `ex02.py` 并运行。程序输出数值表 `data`，并画出四种方法的误差曲线。第 1 列为 $N$，随后四列为各方法的最大误差，最后四列为同一顺序的实验阶。

[下载完整程序（ode02_order.py）](/downloads/ode/python/ode02_order.py) · [下载本节数据（CSV）](/downloads/ode/python/ode02_order.csv)

```python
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


Ns = np.array([10, 20, 40, 80, 160, 320])
E = np.empty((len(Ns), 4))
for i, N in enumerate(Ns):
    t, U, ue = solve(N)
    E[i] = np.max(np.abs(U-ue[:, None]), axis=0)
p = np.full_like(E, np.nan)
p[1:] = np.log(E[:-1]/E[1:]) / np.log(Ns[1:]/Ns[:-1])[:, None]
data = np.column_stack((Ns, E, p))
print(data)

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
    ax.set(xticks=[1, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8], yticks=[-7, -6, -5, -4, -3, -2, -1])
    ax.set(xlim=(1, 2.8), ylim=(-7, -1))
    ax.set_xlabel(r'$\log_{10} N$', fontsize=13)
    ax.set_ylabel(r'$\log_{10} E_N$', fontsize=13)
    ax.grid(True, color='#dddddd', lw=0.6)
    ax.plot(np.log10(Ns), np.log10(E[:, 0]), '-o', color='#0000FF', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 1]), '--s', color='#FF0000', lw=1.15,
            mfc='white', ms=4, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 2]), '-.d', color='#00735F', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.plot(np.log10(Ns), np.log10(E[:, 3]), ':^', color='#783C9C', lw=1.15,
            mfc='white', ms=6.5, mew=1.15, clip_on=False)
    ax.legend(['Euler', 'Backward Euler', 'Trapezoidal', 'Improved Euler'], fancybox=False, framealpha=1, loc='lower left', fontsize=10)
    plt.show()
```

## 输出结果

### 最大节点误差

| $N$ | Euler | 后退 Euler | 梯形公式 | 改进 Euler |
|---:|---:|---:|---:|---:|
| 10 | 4.59312e-02 | 4.37818e-02 | 3.06899e-04 | 2.66192e-03 |
| 20 | 2.26822e-02 | 2.21455e-02 | 7.66623e-05 | 6.51026e-04 |
| 40 | 1.12722e-02 | 1.11381e-02 | 1.91617e-05 | 1.60977e-04 |
| 80 | 5.61910e-03 | 5.58557e-03 | 4.79018e-06 | 4.00237e-05 |
| 160 | 2.80533e-03 | 2.79695e-03 | 1.19753e-06 | 9.97845e-06 |
| 320 | 1.40161e-03 | 1.39952e-03 | 2.99381e-07 | 2.49119e-06 |

![网格加密时四种基本方法的最大误差](/images/ode/python/02/convergence.png)

图中横坐标是 $\log_{10} N$，纵坐标是 $\log_{10} E_N$。因为 $\log E_N\approx\log C-p\log N$，所以直线斜率是 $-p$。若横坐标换成 $\log_{10}h$，斜率就变成 $p$。两条 Euler 曲线几乎重合，从图上还可以看出，两种二阶方法的曲线近似平行，却相隔一段距离。

### 实验收敛阶

| $N$ | Euler | 后退 Euler | 梯形公式 | 改进 Euler |
|---:|---:|---:|---:|---:|
| 10 | — | — | — | — |
| 20 | 1.0179 | 0.9833 | 2.0012 | 2.0317 |
| 40 | 1.0088 | 0.9915 | 2.0003 | 2.0159 |
| 80 | 1.0044 | 0.9957 | 2.0001 | 2.0079 |
| 160 | 1.0022 | 0.9979 | 2.0000 | 2.0040 |
| 320 | 1.0011 | 0.9989 | 2.0000 | 2.0020 |

![用相邻网格估计四种方法的收敛阶](/images/ode/python/02/orders.png)

每一行的阶数都由本行和上一行共同算出。第一行缺少可比较的粗网格，程序记作 `NaN`，表中用短横线表示。

从最后两行可以看出，显式和后退 Euler 方法每次加密后误差大约减半，梯形公式和改进 Euler 方法则约减为原来的四分之一。同样是二阶方法，两者的主误差常数在本例中明显不同。

### 计算时的一个细节

收敛阶应由未舍入的误差计算。若先把 $2.99\times10^{-7}$ 按四位小数显示，再拿显示值算对数，就会把非零误差当成零。可以用科学计数法显示结果，计算时仍使用原数组。

## 配套理论笔记

- [03 · Euler 方法的误差分析](/2026/12/22/ode-theory-03/)　比较 Euler 法的一步误差与整体误差，解释它们为什么相差一阶。
- [04 · 梯形公式与改进 Euler 方法](/2026/12/22/ode-theory-04/)　从三次局部残差看出，为什么两种二阶方法的误差常数不同。
- [05 · 一般单步法及其误差估计](/2026/12/22/ode-theory-05/)　由误差递推式推到固定区间上的最大误差界。
- [12 · 单步法的相容性与收敛性](/2026/12/22/ode-theory-12/)　区分误差趋于零与具有一阶精度，理解网格加密时测得的斜率。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 MATLAB 版](/2026/12/21/ode-matlab-02/)

</nav>
