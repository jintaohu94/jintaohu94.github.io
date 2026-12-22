---
title: Lesson 12 条件随机场
date: 2026-12-22 11:36:48
updated: 2026-12-22 13:44:35
description: 三个位置各有两个标记，一共八条路径。把其中一条的得分算到 3.2，再用枚举和前向递推求出它的条件概率。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 12
cover: /images/SLM_12/cover.svg
---

1. 条件随机场（CRF）直接建立给定观测 $X$ 时标记 $Y$ 的条件概率分布。固定 $X=x$，标记变量之间的条件独立关系用无向图表示。
2. 在线性链条件随机场中，每个位置有状态特征，相邻的两个位置还有转移特征。一条标记序列的得分是这些特征的加权和。
3. 将所有可能路径的权重相加，可以求得归一化因子。前向、后向算法用来求概率，维特比算法用来求得分最高的一条路径。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch11-crf.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch11-crf.py)

在隐马尔可夫模型中，我们既规定了从一个盒子转到另一个盒子的概率，又规定了每个盒子里红球和白球所占的比例。做标注时，如果只关心看到这些颜色以后，最可能的盒子序列是什么，能否直接计算 $P(Y\mid X)$？

## 从无向图到线性链

对严格正的马尔可夫随机场，联合分布可以写成各个最大团上势函数乘积的归一化形式。在线性链上，给定观测以及相邻标记之后，一个中间位置的标记与其余标记条件独立。以三个位置为例，有

$$
P(y_2\mid x,y_1,y_3)\propto
\psi_2(y_1,y_2,x)\psi_3(y_2,y_3,x).
$$

这里的势函数只需取正值。它可以利用整条观测序列的信息。例如做词性标注，既可以看当前的字，也可以看它前后出现的字。

用 $s_l$ 表示状态特征，$t_k$ 表示转移特征，线性链的得分为

$$
\begin{aligned}
F_w(x,y)=&
\sum_{i=1}^n\sum_l\mu_l s_l(y_i,x,i)\\
&+\sum_{i=2}^n\sum_k\lambda_k t_k(y_{i-1},y_i,x,i).
\end{aligned}
$$

取指数使权重为正，再对所有可能的标记序列归一化。

$$
\begin{aligned}
P_w(y\mid x)&=\frac{\exp F_w(x,y)}{Z_w(x)},\\
Z_w(x)&=\sum_{y'}\exp F_w(x,y').
\end{aligned}
$$

这与最大熵模型的形式相同。区别在于，这里每一个候选结果都是一整条序列。

## 例 11.1　一条标记序列的权重

固定输入 $x$，共有三个位置，每个位置可以标为 1 或 2。把已乘好权值的状态特征之和写成矩阵 $S$，行是位置，列是候选标记。两次转移的分数分别记为 $T_1,T_2$。

$$
\begin{gathered}
S=\begin{pmatrix}1&0.5\\0.8&0.5\\0.8&0.5\end{pmatrix},\\[4pt]
T_1=\begin{pmatrix}0.6&1\\1&0\end{pmatrix},\quad
T_2=\begin{pmatrix}0&1\\1&0.2\end{pmatrix}.
\end{gathered}
$$

转移矩阵的行对应前一个标记，列对应后一个标记。这里的数是分数，各行不必加成 1。例如 $T_2(1,1)=0$ 表示这次转移给总分增加 0，所乘的因子是 $e^0=1$，这条边仍可以走。

取 $y=(1,2,2)$，沿这条路径从左到右计算

$$
\begin{aligned}
F(x,y)&=S_1(1)+T_1(1,2)+S_2(2)\\
&\quad+T_2(2,2)+S_3(2)\\
&=1+1+0.5+0.2+0.5=3.2.
\end{aligned}
$$

```python
import numpy as np
from itertools import product
from scipy.special import logsumexp

S = np.array([[1.0, 0.5], [0.8, 0.5], [0.8, 0.5]])
T = np.array([[[0.6, 1.0], [1.0, 0.0]],
              [[0.0, 1.0], [1.0, 0.2]]])
path = np.array([1, 2, 2]) - 1

def score(path, S, T):
    nodes = S[np.arange(len(path)), path].sum()
    edges = T[np.arange(len(path)-1), path[:-1], path[1:]].sum()
    return nodes + edges

s = score(path, S, T)
print("路径得分", round(s, 5), "未归一化权重", round(np.exp(s), 6))
```

```text
路径得分 3.2 未归一化权重 24.53253
```

$e^{3.2}\approx24.53253$ 大于 1。要把它变成概率，还得知道分母。

### 直接列出八条路径

```python
paths = np.array(list(product(range(2), repeat=3)))
names = ["".join(map(str, y+1)) for y in paths]
scores = np.array([score(y, S, T) for y in paths])
logZ = logsumexp(scores)
prob = np.exp(scores-logZ)
print(f"Z = {np.exp(logZ):.6f}")
for name, value, p in zip(names, scores, prob):
    print(f"{name}  {value:.1f}  {p:.6f}")
```

```text
Z = 260.985033
111  3.2  0.094000
112  3.9  0.189292
121  4.3  0.282391
122  3.2  0.094000
211  3.1  0.085054
212  3.8  0.171279
221  2.8  0.063010
222  1.7  0.020974
```

第一列用 122 简写 $(1,2,2)$，第二列是路径得分，第三列是除以 $Z$ 后的概率。所以原例中指定的这条路径有

$$
P(1,2,2\mid x)=\frac{24.53253}{260.98503}\approx0.0940.
$$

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

colors = [red if n == "122" else blue for n in names]
colors[prob.argmax()] = green
fig, ax = plt.subplots(figsize=(6.6, 3.5))
ax.bar(names, prob, width=0.62, color=colors)
ax.set(xlabel=r"$y_1y_2y_3$", ylabel=r"$P(y\mid x)$", ylim=(0, prob.max()*1.23))
for i, p in enumerate(prob):
    ax.text(i, p+0.007, f"{p:.3f}", size=10, ha="center")
plt.show()
```

![八条路径的条件概率，橙色为指定路径，绿色为最优路径](/images/SLM_12/image.png)

路径 111 和 122 恰好同分。最高的柱子是 121，第三个标记换成 1 后，最后一段的分数从 $0.2+0.5$ 变成了 $1+0.8$，整条路就多了 1.1 分。

## 例 11.2　把边和终点合在一起

令 $F_i(a,b)=T_i(a,b)+S_{i+1}(b)$。例如从 1 走到 2，$F_1(1,2)=1+0.5=1.5$。这样一来，只要单独保留第一个位置的状态分数，其余的状态分数都包含在矩阵中。

$$
F_1=\begin{pmatrix}1.4&1.5\\1.8&0.5\end{pmatrix},\qquad
F_2=\begin{pmatrix}0.8&1.5\\1.8&0.7\end{pmatrix}.
$$

令 $M_i(a,b)=\exp F_i(a,b)$，这里逐元素取指数。则

$$
Z=(e^{1},e^{0.5}) M_1 M_2
\begin{pmatrix}1\\1\end{pmatrix}.
$$

把矩阵的乘法展开，正好得到八条路径的权重之和。若标记有 $K$ 种，序列长为 $n$，枚举要考虑 $K^n$ 条路径，依次做向量与矩阵的乘法只需 $O(nK^2)$ 次运算。

### 前向与后向

程序在对数域中做递推。前向的第一个向量为 $a_1=S_1$，后向的最后一个向量为 $b_n=0$，因为 $\log 1=0$。记 $\operatorname{LSE}(u)=\log\sum_j e^{u_j}$，就有

$$
\begin{aligned}
a_{i+1}(v)&=\log\sum_u \exp[a_i(u)+F_i(u,v)],\\
b_i(u)&=\log\sum_v \exp[F_i(u,v)+b_{i+1}(v)],\\
\log Z&=\operatorname{LSE}(a_n).
\end{aligned}
$$

```python
def chain(S, T):
    # F[t, i, j] 是从第 t 个位置走到下一位置的边分数加终点分数
    F = T + S[1:, None, :]
    a = np.zeros_like(S, dtype=float)
    b = np.zeros_like(a)
    a[0] = S[0]
    for t in range(1, len(S)):
        a[t] = logsumexp(a[t-1, :, None] + F[t-1], axis=0)
    for t in range(len(S)-2, -1, -1):
        b[t] = logsumexp(F[t] + b[t+1, None, :], axis=1)
    z = logsumexp(a[-1])
    return z, np.exp(a+b-z)

z, marginal = chain(S, T)
print(T[0] + S[1])
print(T[1] + S[2])
print("两种方法的 Z 相同", np.isclose(z, logZ))
print("各位置的边缘概率")
print(marginal.round(5))
```

```text
[[1.4 1.5]
 [1.8 0.5]]
[[0.8 1.5]
 [1.8 0.7]]
两种方法的 Z 相同 True
各位置的边缘概率
[[0.65968 0.34032]
 [0.53963 0.46037]
 [0.52446 0.47554]]
```

取第二个位置验算。把 111、112、211、212 四条路径的概率加起来，就得到 $P(Y_2=1\mid x)\approx0.53963$。程序用 $\exp(a_2(1)+b_2(1)-\log Z)$ 算的是同一个量。

### 求最优标记序列

对给定的 $x$，所有路径共用一个分母。求概率最大的路径，只需比较总分。把前向递推中的对数求和换成取最大值，并保存取得最大值的前驱。

```python
def decode(S, T):
    d = S[0].copy()
    back = []
    for matrix, node in zip(T, S[1:]):
        steps = d[:, None] + matrix + node
        back.append(steps.argmax(axis=0))
        d = steps.max(axis=0)
    best = [d.argmax()]
    for prev in back[::-1]:
        best.append(prev[best[-1]])
    return np.array(best[::-1])+1, d.max()

best, top = decode(S, T)
print("最优标记序列", best, "概率", round(np.exp(top-z), 6))
```

```text
最优标记序列 [1 2 1] 概率 0.282391
```

三个位置分别取边缘概率最大的标记，得到 111。维特比算法得到 121，与上面八条路径中最高的柱子一致。

## 只改一条边，其他路径的概率会变吗？

把 $T_2(2,2)$ 从原来的 0.2 改为 $u$，保持其余分数不动。只有 122 和 222 的权重乘上了 $\exp(u-0.2)$，但所有路径共用的分母也随之改变。

```python
u = np.linspace(-2, 3, 241)
# 只改变第 2 个位置到第 3 个位置的 2 -> 2 的得分
hit = (paths[:, 1] == 1) & (paths[:, 2] == 1)
new = scores[None, :] + (u[:, None]-T[1, 1, 1])*hit
P = np.exp(new - logsumexp(new, axis=1, keepdims=True))
fig, ax = plt.subplots(figsize=(6.4, 3.45))
for name, c, ls in [("122", red, "-"), ("121", green, "--"), ("222", blue, ":")]:
    ax.plot(u, P[:, names.index(name)], color=c, ls=ls, label=rf"$y={name}$")
ax.axvline(0.2, color="#667f8c", lw=1.2, ls="-.")
ax.set(xlim=(-2, 3), ylim=(0, 0.62), xlabel=r"$T_2(2,2)$", ylabel=r"$P(y\mid x)$")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1), ncol=3, columnspacing=1.1)
plt.show()
```

![改变最后一次从 2 到 2 的转移分数，三条路径的条件概率随之变化](/images/SLM_12/image-1.png)

看绿色虚线。121 没有经过这条边，自己的总分始终为 4.3，概率仍然下降了。橙线和绿线相交时两条路径同分，解 $3.2+u-0.2=4.3$，得 $u=1.3$。

### 参数怎样学习？

把全路径上的各项特征合并成向量 $f(x,y)$，令 $F_w=w^\mathsf T f$。对一对已标注的样本，求条件对数似然的梯度得

$$
\begin{aligned}
&\nabla_w\log P_w(y\mid x)\\
&\quad=f(x,y)-\nabla_w\log Z_w(x)\\
&\quad=f(x,y)-\sum_{y'}P_w(y'\mid x)f(x,y').
\end{aligned}
$$

第一项由训练标记直接计数，第二项是模型下的特征期望。对只依赖单个位置或相邻位置的特征，可以通过前向、后向概率求这个期望，再用梯度法或拟牛顿法更新参数。

> 两组矩阵对应《统计学习方法》例 11.1、例 11.2。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
