---
title: Lesson 8 支持向量机
date: 2026-12-22 11:29:04
updated: 2026-12-22 13:44:35
description: 两类鸢尾花之间可以画出许多条直线，哪一条留出的间隔最大？从点到直线的距离推到对偶问题，手写 SMO 并标出支持向量。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 8
cover: /images/SLM_8/cover.svg
---

1. 在线性可分的情形下，把离分离超平面最近的样本到它的距离尽量放大，就得到硬间隔支持向量机。
2. 引入松弛变量以后，可以允许一部分样本落在间隔之内，甚至分错。参数 $C$ 决定这些偏离在目标函数中所占的分量。
3. 对偶问题中，训练样本以内积的形式出现。用核函数代替内积，可以在原来的输入空间得到非线性的分类边界。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch07-svm.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch07-svm.py)

学感知机时，同一批点换一个训练次序，可能得到另一条分类直线。若有许多条直线都能把样本分开，我们还可以再提一个要求，让最近的点离这条直线尽可能远。

## 函数间隔与几何间隔

设 $y_i\in\{-1,+1\}$，$g(x)=w^\mathsf T x+b$，$w\ne0$。点 $x_i$ 到超平面 $g(x)=0$ 的距离为

$$
r_i=\frac{|w^\mathsf T x_i+b|}{\|w\|_2}.
$$

为了区别分对和分错，把绝对值换成乘以类别标记。样本的函数间隔和几何间隔分别为

$$
\widehat\gamma_i=y_i g(x_i),\qquad
\gamma_i=\frac{y_i g(x_i)}{\|w\|_2}.
$$

将 $w,b$ 同时乘以 10，直线的位置没有变化，函数间隔却扩大到原来的 10 倍。几何间隔的分子分母同时扩大，数值不变。

对于严格可分的数据，可以把最小函数间隔缩放为 1。此时最大化最小几何间隔 $1/\|w\|_2$，等价于求

$$
\begin{aligned}
&\min_{w,b}\quad \frac12\|w\|_2^2\\
&\text{s.t.}\quad y_i(w^\mathsf T x_i+b)\geqslant1,\quad i=1,\ldots,N.
\end{aligned}
$$

这里正类满足 $g(x_i)\geqslant1$，负类满足 $g(x_i)\leqslant-1$。两条间隔边界之间的宽度是 $2/\|w\|_2$。

### 先看三个点

取两个正例 $(3,3),(4,3)$ 和一个负例 $(1,1)$。连接 $(1,1)$ 与 $(3,3)$，线段中点为 $(2,2)$，它的垂直平分线为 $x^{(1)}+x^{(2)}=4$。

任何分开这两个点的直线，到二者的较小距离都不会超过点间距离的一半，即 $\sqrt2$。这条垂直平分线恰好达到上界，另一个正例 $(4,3)$ 离它还要远一些，所以它也是三个点的最大间隔分离直线。按前面的约定缩放，有

$$
w=(1/2,1/2)^\mathsf T,\qquad b=-2.
$$

```python
import numpy as np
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

positive = np.array([[3., 3.], [4., 3.]])
negative = np.array([[1., 1.]])
u = np.linspace(0, 5, 201)
fig, ax = plt.subplots(figsize=(5.5, 4.05))
ax.fill_between(u, 2-u, 6-u, color=green, alpha=0.09)
for level in (-1, 0, 1):
    ax.plot(u, 4+2*level-u, color=green,
            ls="--" if level else "-", lw=1.3 if level else 2.1)
ax.scatter(*positive.T, color=red, marker="^", s=60, label=r"$y=+1$")
ax.scatter(*negative.T, color=blue, s=56, label=r"$y=-1$")
ax.scatter([1, 3], [1, 3], s=190, facecolors="none", edgecolors="#233e4e")
ax.plot([1, 3], [1, 3], color="#233e4e", lw=1.2, ls=":", zorder=1)
ax.set(xlim=(0, 5), ylim=(0, 4.4), aspect="equal",
       xlabel=r"$x^{(1)}$", ylabel=r"$x^{(2)}$")
ax.legend(loc="upper right", ncol=2, columnspacing=0.45, handletextpad=0.1)
plt.show()
```

![三个样本的最大间隔分离直线，圆圈标出两个支持向量](/images/SLM_8/image.png)

## 对偶问题的推导

将约束写成 $1-y_i(w^\mathsf T x_i+b)\leqslant0$，引入拉格朗日乘子 $\alpha_i\geqslant0$。

$$
L(w,b,\alpha)=\frac12w^\mathsf T w+
\sum_{i=1}^N\alpha_i[1-y_i g(x_i)].
$$

固定 $\alpha$，分别对 $w,b$ 求偏导。

$$
\begin{aligned}
\nabla_w L&=w-\sum_i\alpha_i y_i x_i=0,\\
\frac{\partial L}{\partial b}&=-\sum_i\alpha_i y_i=0.
\end{aligned}
$$

因而 $w=\sum_i\alpha_i y_i x_i$，且 $\sum_i\alpha_i y_i=0$。代入拉格朗日函数，含 $b$ 的一项消去。

$$
\begin{aligned}
\inf_{w,b}L
&=\frac12 w^\mathsf T w+\sum_i\alpha_i
-w^\mathsf T\sum_i\alpha_i y_i x_i\\
&=\sum_i\alpha_i-\frac12 w^\mathsf T w\\
&=\sum_i\alpha_i-\frac12\sum_{i,j}
\alpha_i\alpha_j y_i y_j x_i^\mathsf T x_j.
\end{aligned}
$$

在 $\alpha_i\geqslant0,\ \sum_i\alpha_i y_i=0$ 下极大化上式，就得到了对偶问题。严格可分时可以把分离超平面的系数放大，使全部不等式严格成立，所以这个凸问题满足强对偶。

再由互补松弛条件

$$
\alpha_i[y_i(w^\mathsf T x_i+b)-1]=0
$$

可知，函数间隔大于 1 的样本对应 $\alpha_i=0$，它在 $w$ 的展开式中没有贡献。上图中 $(4,3)$ 就是这样的点。

## 软间隔

加入 $\xi_i\geqslant0$，原问题变为

$$
\begin{aligned}
\min_{w,b,\xi}\quad &\frac12\|w\|_2^2+C\sum_i\xi_i,\\
\text{subject to}\quad &y_i g(x_i)\geqslant1-\xi_i,\quad \xi_i\geqslant0.
\end{aligned}
$$

给定 $w,b$ 且 $C>0$，使目标最小的 $\xi_i$ 恰好是 $\max(0,1-y_i g(x_i))$。这就是合页损失。分对的样本如果离直线太近，损失仍然可以大于 0。

若给 $-\xi_i\leqslant0$ 配上乘子 $\mu_i$，对 $\xi_i$ 求导得 $C-\alpha_i-\mu_i=0$。所以对偶目标保持不变，而约束改成 $0\leqslant\alpha_i\leqslant C$。由 KKT 条件得到

| 乘子 | 函数间隔 |
|---|---|
| $\alpha_i=0$ | $y_i g(x_i)\geqslant1$ |
| $0<\alpha_i<C$ | $y_i g(x_i)=1$ |
| $\alpha_i=C$ | $y_i g(x_i)\leqslant1$ |

## 用 Python 实现 SMO

只改一个 $\alpha_i$，等式 $\sum_i\alpha_i y_i=0$ 就被破坏了。序列最小最优化算法（SMO）每次选择两个变量。下面把这两个变量的变化写成

$$
\alpha_i'=\alpha_i+y_i t,\quad
\alpha_j'=\alpha_j-y_j t,\quad t\geqslant0.
$$

由于 $y_i^2=y_j^2=1$，两项对等式约束的影响正好抵消。令 $K_{ij}=x_i^\mathsf T x_j$，并记

$$
\begin{aligned}
r_i&=y_i-\sum_\ell\alpha_\ell y_\ell K_{\ell i},\\
\eta&=K_{ii}+K_{jj}-2K_{ij}.
\end{aligned}
$$

把更新式代入对偶目标，得到目标的增量

$$
\Delta W(t)=(r_i-r_j)t-\frac12\eta t^2.
$$

在还能沿正方向移动的下标中取 $r_i$ 最大者，在还能沿负方向移动的下标中取 $r_j$ 最小者。若 $\eta>0$ 且 $r_i>r_j$，先取 $t=(r_i-r_j)/\eta$，再按两个乘子的可行范围截断。若 $\eta=0$，目标沿这条线是一次函数，取允许的最大步长。

```python
def smo(K, y, C=1., tol=1e-7, max_iter=50000):
    a = np.zeros(len(y))
    for _ in range(max_iter):
        r = y - K @ (a*y)
        # 沿着 +y[i] 和 -y[j] 两个方向还能移动多远
        up = np.where(y > 0, C-a, a)
        down = np.where(y > 0, a, C-a)
        i = np.argmax(np.where(up > 1e-12, r, -np.inf))
        j = np.argmin(np.where(down > 1e-12, r, np.inf))
        gap = r[i] - r[j]
        if gap <= tol:
            return a, (r[i]+r[j])/2
        eta = K[i, i] + K[j, j] - 2*K[i, j]
        t = min(up[i], down[j])
        if eta > 1e-12:
            t = min(t, gap/eta)
        a[i] += y[i]*t
        a[j] -= y[j]*t
    raise RuntimeError("未达到 KKT 容差")

X0 = np.vstack((positive, negative))
y0 = np.array([1, 1, -1])
a0, b0 = smo(X0 @ X0.T, y0)
print("alpha =", a0.round(5))
print("w =", (a0*y0) @ X0, "b =", round(b0, 5))
```

```text
alpha = [0.25 0.   0.25]
w = [0.5 0.5] b = -2.0
```

前面的三个点依次为两个正例和一个负例。计算出的两个非零乘子都是 $1/4$，代回 $w=\sum_i\alpha_i y_i x_i$ 就得到了手算结果。这里 $C=1$ 大于两个非零乘子，所以软间隔的上界没有改变这个解。

停止时怎样求 $b$？根据上表，能沿 $+y_i$ 方向移动的下标要求 $b\geqslant r_i$，能沿 $-y_j$ 方向移动的下标要求 $b\leqslant r_j$。当两边界的违反量小于容差时，程序取它们的中点。

## scikit-learn 实例

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC

X, y = load_iris(return_X_y=True)
X, y = X[:100, :2], 2*y[:100]-1
Xt, Xv, yt, yv = train_test_split(X, y, test_size=0.25,
                                  stratify=y, random_state=42)
a, b = smo(Xt @ Xt.T, yt)
w = (a*yt) @ Xt
margin = yt * (Xt @ w + b)
pred = np.where(Xv @ w + b >= 0, 1, -1)
linear = SVC(C=1., kernel="linear", tol=1e-7).fit(Xt, yt)
print("w 和 b", w.round(5), round(b, 5))
print("支持向量个数", np.sum(a > 1e-6))
print("准确率", np.mean(pred == yv), linear.score(Xv, yv))
print("分类结果一致", np.array_equal(pred, linear.predict(Xv)))
```

```text
w 和 b [ 2.18317 -1.83168] -6.01931
支持向量个数 12
准确率 1.0 1.0
分类结果一致 True
```

这里把原来的类别 0 改成 $-1$，类别 1 保持不变。手写程序与 `SVC` 都采用线性核和相同的 $C$，再比较留出的 25 朵花。

### 换一个核函数

若存在特征映射 $\phi$，使 $K(x,z)=\langle\phi(x),\phi(z)\rangle$，对偶问题中就可以直接使用 $K$。例如高斯径向基核为

$$
K(x,z)=\exp(-\gamma\|x-z\|_2^2),\qquad \gamma>0.
$$

对于这样一个核，任取有限个样本得到的 Gram 矩阵都半正定，因为对任意实向量 $c$，有 $c^\mathsf T Kc=\|\sum_i c_i\phi(x_i)\|^2\geqslant0$。

```python
from sklearn.metrics.pairwise import rbf_kernel

gamma = 1.5
K = rbf_kernel(Xt, Xt, gamma=gamma)
ar, br = smo(K, yt)
rbf = SVC(kernel="rbf", gamma=gamma, C=1., tol=1e-7).fit(Xt, yt)
score = rbf_kernel(Xv, Xt, gamma=gamma) @ (ar*yt) + br
print("RBF 核准确率", np.mean(np.sign(score) == yv), rbf.score(Xv, yv))
```

```text
RBF 核准确率 0.96 0.96
```

```python
u, v = np.meshgrid(np.linspace(4, 7.4, 240), np.linspace(1.8, 4.65, 210))
grid = np.c_[u.ravel(), v.ravel()]
fig, axes = plt.subplots(1, 2, figsize=(7.4, 3.65), sharey=True)
for ax, clf, title in zip(axes, [linear, rbf], ["Linear", "RBF"]):
    s = clf.decision_function(grid).reshape(u.shape)
    ax.contourf(u, v, s, levels=[-1, 1], colors=[green], alpha=0.10)
    ax.contour(u, v, s, levels=[-1, 0, 1], colors=[green],
               linestyles=["--", "-", "--"], linewidths=[1.2, 2., 1.2])
    for c, color, mark in [(-1, blue, "o"), (1, red, "^")]:
        ax.scatter(*Xt[yt == c].T, c=color, marker=mark, s=24)
    ax.scatter(*clf.support_vectors_.T, s=81, facecolors="none",
               edgecolors="#243c50", linewidths=0.9)
    ax.set(xlabel=r"$x^{(1)}\;(\mathrm{cm})$", title=title)
axes[0].set_ylabel(r"$x^{(2)}\;(\mathrm{cm})$")
plt.show()
```

![线性核与高斯核的决策边界、两条间隔等值线和支持向量](/images/SLM_8/image-1.png)

图中实线对应 $g(x)=0$，两条虚线对应 $g(x)=\pm1$。右图中它们在原坐标系下的距离会变化，最大间隔的几何解释要放到特征空间中去理解。

换成高斯核以后，这次测试多分错了一朵花。要比较两种核，还应在训练集上选择 $C$ 和 $\gamma$，再用保留的样本检验。

> 鸢尾花实验沿用《统计学习方法》第 7 章学习笔记中的数据。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
