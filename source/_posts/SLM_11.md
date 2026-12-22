---
title: Lesson 11 隐马尔可夫模型
date: 2026-12-22 11:33:41
updated: 2026-12-22 13:44:35
description: 看到红、白、红、白四个球，怎样反推取球的盒子？用前向、后向和维特比算法分别计算观测概率、状态后验与最优路径。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 11
cover: /images/SLM_11/cover.svg
---

1. 隐马尔可夫模型（HMM）用一条看不见的马尔可夫链产生状态序列，再由各个状态产生观测。模型参数记为 $\lambda=(A,B,\pi)$。
2. 给定模型和观测序列，求观测概率可以用前向算法或后向算法，求概率最大的整条状态序列可以用维特比算法。
3. 当训练样本中只给出观测序列时，把状态序列作为隐变量，用 EM 算法估计参数，就得到 Baum–Welch 算法。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch10-hmm.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch10-hmm.py)

上一节每次重新掷硬币 $A$ 来决定用 $B$ 还是 $C$。现在把硬币换成三个装有红球和白球的盒子，下一次从哪个盒子取球，要看这一次选中了哪个盒子。每次取出一个球，记下颜色再放回去。

## 模型的三个参数

用 $i_t$ 表示第 $t$ 次选中的盒子，$o_t$ 表示看到的颜色。我们知道颜色序列 $O=(o_1,\ldots,o_T)$，不知道盒子序列 $I=(i_1,\ldots,i_T)$。

- $\pi_i=P(i_1=i)$ 是第一次选盒子 $i$ 的概率。
- $a_{ij}=P(i_{t+1}=j\mid i_t=i)$ 是由盒子 $i$ 转到盒子 $j$ 的概率。
- $b_j(v)=P(o_t=v\mid i_t=j)$ 是从盒子 $j$ 中取到颜色 $v$ 的概率。

假定下一时刻的状态只依赖当前状态，给定当前状态后，观测只与这个状态有关。于是

$$
P(I,O\mid\lambda)=
\pi_{i_1} b_{i_1}(o_1)\prod_{t=2}^T
a_{i_{t-1}i_t} b_{i_t}(o_t).
$$

## 习题 10.1　红、白、红、白

取三个盒子，初始分布 $\pi=(0.2,0.4,0.4)$。转移矩阵和观测概率矩阵分别为

$$
\begin{gathered}
A=\begin{pmatrix}
0.5&0.2&0.3\\
0.3&0.5&0.2\\
0.2&0.3&0.5
\end{pmatrix},\\[4pt]
B=\begin{pmatrix}
0.5&0.5\\
0.4&0.6\\
0.7&0.3
\end{pmatrix}.
\end{gathered}
$$

$A$ 中的行是当前状态，列是下一状态。$B$ 的两列依次对应红、白。程序中盒子下标从 0 开始，输出时再加 1。

```python
import numpy as np

A = np.array([[0.5, 0.2, 0.3],
              [0.3, 0.5, 0.2],
              [0.2, 0.3, 0.5]])
B = np.array([[0.5, 0.5],
              [0.4, 0.6],
              [0.7, 0.3]])             # 每行依次是红球、白球的概率
pi1 = np.array([0.2, 0.4, 0.4])
o1 = np.array([0, 1, 0, 1])           # 红、白、红、白
```

### 前向概率

有 $3^4=81$ 条可能的路径。如果只求看到这四个颜色的概率，就要把 81 条路径的联合概率相加。许多路径在中间时刻会经过同一个盒子，走到这里时可以先把它们的概率加起来。

定义 $\alpha_t(j)=P(o_1,\ldots,o_t,i_t=j\mid\lambda)$。第一次取到红球，三个前向概率为

$$
\begin{aligned}
\alpha_1&=(0.2\times0.5,\ 0.4\times0.4,\ 0.4\times0.7)\\
&=(0.10,0.16,0.28).
\end{aligned}
$$

用 $\mathrm W$ 代表白球。第二次若选中 2 号盒子且取到白球，就有

$$
\begin{aligned}
\alpha_2(2)&=\left[\sum_i\alpha_1(i)a_{i2}\right]b_2(\mathrm W)\\
&=(0.020+0.080+0.084)\times0.6\\
&=0.1104.
\end{aligned}
$$

一般的递推式和终止式为

$$
\begin{aligned}
\alpha_{t+1}(j)&=\left[\sum_i\alpha_t(i)a_{ij}\right]b_j(o_{t+1}),\\
P(O\mid\lambda)&=\sum_j\alpha_T(j).
\end{aligned}
$$

### 后向概率

定义 $\beta_t(i)=P(o_{t+1},\ldots,o_T\mid i_t=i,\lambda)$。最后一个时刻已经没有后续观测，所以 $\beta_T(i)=1$。往前推一步，

$$
\beta_t(i)=\sum_j a_{ij} b_j(o_{t+1})\beta_{t+1}(j).
$$

前向概率已经计入了 $o_t$，所以后向递推中要从 $o_{t+1}$ 开始。任选时刻 $t$ 将两段接起来，都有

$$
P(O\mid\lambda)=\sum_i\alpha_t(i)\beta_t(i).
$$

```python
def forward_backward(A, B, pi, o):
    T, N = len(o), len(pi)
    alpha = np.zeros((T, N))
    beta = np.ones((T, N))
    alpha[0] = pi * B[:, o[0]]
    for t in range(1, T):
        alpha[t] = (alpha[t-1] @ A) * B[:, o[t]]
    for t in range(T-2, -1, -1):
        beta[t] = A @ (B[:, o[t+1]] * beta[t+1])
    p = alpha[-1].sum()
    assert np.allclose((alpha*beta).sum(axis=1), p, rtol=1e-12, atol=1e-15)
    return alpha, beta, p

alpha, beta, p1 = forward_backward(A, B, pi1, o1)
print(alpha.round(7))
print("前向与后向", round(p1, 9), round((pi1*B[:, o1[0]]) @ beta[0], 9))
```

```text
[[0.1       0.16      0.28     ]
 [0.077     0.1104    0.0606   ]
 [0.04187   0.035512  0.052836 ]
 [0.0210779 0.0251885 0.0138244]]
前向与后向 0.0600908 0.0600908
```

矩阵中一行对应一个时刻。第四行三个数相加，得到观测序列的概率 $0.0600908$。程序也在每一个时刻用前向、后向概率的乘积验算了这个数。

### 维特比算法

若求最可能的一条路径，到达同一个状态的各条路径就只需保留概率最大的那一条。因为以后再接同样的一段，它们乘上的因子相同，原来较小的路径不可能反超。

令 $\delta_1(j)=\pi_j b_j(o_1)$，并用 $\psi$ 记录从哪个状态走来。

$$
\begin{aligned}
\delta_t(j)&=\max_i[\delta_{t-1}(i)a_{ij}]\, b_j(o_t),\\
\psi_t(j)&=\arg\max_i[\delta_{t-1}(i)a_{ij}].
\end{aligned}
$$

还是计算第二次到 2 号盒子的情形。这次取的是 $\max(0.02,0.08,0.084)\times0.6=0.0504$，前驱为 3 号盒子。

```python
def viterbi(A, B, pi, o):
    delta = pi * B[:, o[0]]
    back = np.zeros((len(o), len(pi)), dtype=int)
    for t in range(1, len(o)):
        routes = delta[:, None] * A
        back[t] = routes.argmax(axis=0)
        delta = routes.max(axis=0) * B[:, o[t]]
    path = np.zeros(len(o), dtype=int)
    path[-1] = delta.argmax()
    for t in range(len(o)-1, 0, -1):
        path[t-1] = back[t, path[t]]
    return path, delta.max()

path, best = viterbi(A, B, pi1, o1)
print("最优路径", path+1)
print("联合概率", round(best, 9), "后验概率", round(best/p1, 6))
print("逐时刻选取", (alpha*beta).argmax(axis=1)+1)
```

```text
最优路径 [3 2 2 2]
联合概率 0.003024 后验概率 0.050324
逐时刻选取 [3 2 3 2]
```

```python
import matplotlib.pyplot as plt

plt.rcParams.update({
    "font.family": "serif", "font.serif": ["Times New Roman", "STIXGeneral"],
    "mathtext.fontset": "custom", "mathtext.rm": "Times New Roman",
    "mathtext.it": "Times New Roman:italic", "mathtext.bf": "Times New Roman:bold",
    "mathtext.cal": "STIXGeneral:italic", "font.size": 12, "axes.linewidth": 0.85,
    "axes.spines.top": False, "axes.spines.right": False,
    "axes.axisbelow": True, "axes.grid": True, "grid.alpha": 0.2,
    "lines.linewidth": 2, "legend.frameon": False, "figure.dpi": 120
})
blue, red, green = "#246483", "#c05634", "#298071"

fig, ax = plt.subplots(figsize=(6.3, 3.1))
for t in range(1, len(o1)):
    for i in range(1, 4):
        for j in range(1, 4):
            ax.plot([t, t+1], [i, j], color="#c3d0d5", lw=1.05)
for i in range(1, 4):
    ax.scatter(range(1, 5), [i]*4, s=96, facecolors="white", edgecolors=blue,
               linewidth=1.6, zorder=3)
ax.plot(np.arange(1, 5), path+1, "o-", ms=10, color=red, lw=2.5, zorder=4)
ax.set(xlim=(0.7, 4.3), ylim=(3.4, 0.6), xticks=range(1, 5),
       yticks=[1, 2, 3], xlabel=r"$t$", ylabel=r"$i_t$")
ax.grid(False)
plt.show()
```

![四次观测的状态路径，橙色折线为维特比回溯所得的最优路径](/images/SLM_11/image.png)

沿着图中的橙线，盒子依次为 $(3,2,2,2)$。把对应的概率逐个相乘，

$$
\begin{aligned}
&P(I^*,O\mid\lambda)\\
&\quad=(0.4\times0.7)(0.3\times0.6)\\
&\qquad\times(0.5\times0.4)(0.5\times0.6)\\
&\quad=0.003024.
\end{aligned}
$$

这是该路径与观测同时出现的概率。已知观测后，还要除以 $0.0600908$，所以最优路径的后验概率约为 $5.03\%$。

### 为什么逐次选出的盒子不同？

给定全部观测，第 $t$ 次使用盒子 $i$ 的后验概率为

$$
\gamma_t(i)=\frac{\alpha_t(i)\beta_t(i)}{P(O\mid\lambda)}.
$$

逐次使 $\gamma_t(i)$ 最大，得到 $(3,2,3,2)$。在第三个时刻，把所有经过 3 号盒子的路径概率加起来，比经过 2 号盒子的总和大。但概率最大的单条路径经过的是 2 号盒子。若按每个位置分别计错，应比较边缘后验。若整条路径必须完全正确，应比较路径后验。

## 习题 10.2　八次观测

这一次 $A,B$ 保持不变，初始分布换成 $(0.2,0.3,0.5)$，颜色依次为红、白、红、红、白、红、白、白。

```python
pi2 = np.array([0.2, 0.3, 0.5])
o2 = np.array([0, 1, 0, 0, 1, 0, 1, 1])
a, b, p2 = forward_backward(A, B, pi2, o2)
gamma = a*b/p2
print(f"前向 {p2:.11f}，后向 {(pi2*B[:, o2[0]]) @ b[0]:.11f}")
print("第 4 时刻的状态概率", gamma[3].round(6))
print("逐时刻的最大后验状态", gamma.argmax(axis=1)+1)
print("最优路径", viterbi(A, B, pi2, o2)[0]+1)
```

```text
前向 0.00385197358，后向 0.00385197358
第 4 时刻的状态概率 [0.301857 0.262332 0.435811]
逐时刻的最大后验状态 [3 2 3 3 2 3 2 2]
最优路径 [3 3 3 3 2 2 2 2]
```

```python
fig, ax = plt.subplots(figsize=(7.2, 2.65))
ax.imshow(gamma.T, cmap="Blues", vmin=0, vmax=0.65, aspect="auto")
for t, row in enumerate(gamma):
    for j, v in enumerate(row):
        ax.text(t, j, f"{v:.3f}", ha="center", va="center", size=11,
                color="white" if v > 0.4 else "#112e46")
ax.set_xticks(np.arange(8), labels=np.arange(1, 9))
ax.set_yticks(np.arange(3), labels=[1, 2, 3])
ax.set(xlabel=r"$t$", ylabel=r"$i_t$")
ax.grid(False)
plt.show()
```

![八次观测的状态后验概率，每一列在舍入前相加为 1](/images/SLM_11/image-1.png)

例如第四次看到的是红球，三个盒子中，3 号盒子的后验概率最大，约为 $0.436$。图中一列用到了整个观测序列，包括第四次以后取到的颜色。

## Baum–Welch 算法

如果知道盒子的次序，估计 $a_{ij}$ 时，只要用从 $i$ 转到 $j$ 的次数除以从 $i$ 出发的总次数。现在看不见盒子，用条件期望代替次数。

令 $\xi_t(i,j)$ 表示给定观测后，第 $t$ 次选 $i$ 且下一次选 $j$ 的概率。把路径在这条边的两端断开，得到

$$
\xi_t(i,j)=
\frac{\alpha_t(i)a_{ij} b_j(o_{t+1})\beta_{t+1}(j)}
{P(O\mid\lambda)}.
$$

对一条序列，参数更新式为

$$
\begin{aligned}
\pi_i'&=\gamma_1(i),\\
a_{ij}'&=\frac{\sum_{t=1}^{T-1}\xi_t(i,j)}{\sum_{t=1}^{T-1}\gamma_t(i)},\\
b_j'(v)&=\frac{\sum_{t=1}^{T}\gamma_t(j)I(o_t=v)}{\sum_{t=1}^{T}\gamma_t(j)}.
\end{aligned}
$$

```python
# 对习题 10.2 的一条短序列演示一次更新
xi = np.array([a[t, :, None] * A * (B[:, o2[t+1]] * b[t+1]) / p2
               for t in range(len(o2)-1)])
pi_new = gamma[0]
A_new = xi.sum(axis=0) / gamma[:-1].sum(axis=0)[:, None]
B_new = (gamma.T @ np.eye(B.shape[1])[o2]) / gamma.sum(axis=0)[:, None]
_, _, p_new = forward_backward(A_new, B_new, pi_new, o2)
print(f"更新前 {p2:.9f}，更新后 {p_new:.9f}")
```

```text
更新前 0.003851974，更新后 0.004196964
```

一共取球 8 次，盒子之间只发生 7 次转移，两个分母的求和上限因此相差 1。上述程序只演示一次更新。序列很长时，直接连乘会出现数值下溢，可以在每个时刻做缩放并保留缩放系数，或改在对数域中递推。

> 两组参数和观测序列来自《统计学习方法》习题 10.1、10.2。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
