---
title: Lesson 4 k 近邻法
date: 2026-12-22 11:23:01
updated: 2026-12-22 13:44:35
description: 换一种距离，最近的点会变吗？从三个点的距离算起，用三个近邻判断鸢尾花的品种，再看 kd 树为什么要回溯。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 4
cover: /images/SLM_4/cover.svg
---

1. $k$ 近邻法可用于分类与回归。给定一个新样本，先在训练集中找出离它最近的 $k$ 个样本。分类时可以用多数表决，回归时可以取这 $k$ 个样本输出值的平均。
2. 决定分类结果的三个因素是距离度量、$k$ 值和分类决策规则。遇到等距或同票的情形，还要约定如何取舍。
3. 搜索近邻时可以逐点计算距离，也可以先把训练样本存入 kd 树，查询时利用距离排除一部分区域。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch03-knn.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch03-knn.py)

在《感知机》一节，我们用萼片的长度和宽度把两种鸢尾花画在了平面上。上一篇又用 Matplotlib 画了散点图。现在往图上加一个点 $(6.0,3.0)$，先不画分类直线，只看它附近的几朵花，能不能判断它的品种？

## 距离度量

设 $x,z\in\mathbb R^d$，$1\leqslant p<\infty$。两点的 $L_p$ 距离为

$$
L_p(x,z)=\left(\sum_{j=1}^d
\left|x^{(j)}-z^{(j)}\right|^p\right)^{1/p}.
$$

$p=1$ 时是曼哈顿距离，$p=2$ 时是欧氏距离。当 $p$ 趋于无穷大时，取各分量差的绝对值中最大的一个，即切比雪夫距离。

### 例 3.1　哪个点更近？

取 $x_1=(1,1)$，$x_2=(5,1)$，$x_3=(4,4)$。我们分别求后两点到 $x_1$ 的距离。

```python
import numpy as np

def L(x, z, p=2):
    d = np.abs(np.asarray(x) - np.asarray(z))
    if p == np.inf:
        return d.max()
    return np.sum(d ** p) ** (1 / p)

x1, x2, x3 = [1, 1], [5, 1], [4, 4]
for p in (1, 2, 3, 4, np.inf):
    print(f"{p:>3}  {L(x1, x2, p):.4f}  {L(x1, x3, p):.4f}")
```

```text
1  4.0000  6.0000
  2  4.0000  4.2426
  3  4.0000  3.7798
  4  4.0000  3.5676
inf  4.0000  3.0000
```

第一列是 $p$，后两列依次是到 $x_2$、$x_3$ 的距离。为什么 $p$ 从 2 改为 3，最近的点就换了？

$$
L_p(x_1,x_2)=4,\qquad L_p(x_1,x_3)=3\cdot 2^{1/p}.
$$

令两式相等，得到临界值

$$
p_*=\frac{\log 2}{\log(4/3)}\approx 2.4094.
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

p0 = np.log(2) / np.log(4/3)
p = np.linspace(1, 5, 301)
fig, ax = plt.subplots(figsize=(6.4, 3.6))
ax.axhline(4, color=blue, label=r"$L_p(x_1,x_2)$")
ax.plot(p, 3 * 2**(1/p), color=red, label=r"$L_p(x_1,x_3)$")
ax.vlines(p0, 3.15, 4, color=green, ls="--", lw=1.2)
ax.scatter(p0, 4, s=46, color=green, zorder=3)
ax.text(p0 + 0.07, 4.18, rf"$p_*={p0:.3f}$", color=green)
ax.set(xlim=(1, 5), ylim=(3.15, 6.2), xlabel=r"$p$", ylabel=r"$L_p$")
ax.legend()
plt.show()
```

![两个候选点到 x₁ 的距离随 p 的变化](/images/SLM_4/image.png)

$x_2$ 只在一个方向上差了 4 个单位，$x_3$ 在两个方向上各差了 3 个单位。$p$ 越大，最大的那一项对距离的影响就越明显。

## 用三个近邻给鸢尾花分类

记距离 $x$ 最近的 $k$ 个训练样本的下标集合为 $N_k(x)$。若把 $x$ 分到类 $c$，在这 $k$ 个样本上的平均 0-1 损失为

$$
\begin{aligned}
R(c)&=\frac1k\sum_{i\in N_k(x)} I(y_i\ne c)\\
&=1-\frac1k\sum_{i\in N_k(x)} I(y_i=c).
\end{aligned}
$$

使 $R(c)$ 最小，就要使第二项中的计数最大。这便是多数表决的由来。

仍取 iris 数据集的前 100 行和前两列，依次为萼片长、萼片宽，单位都是厘米。类别 0 为 setosa，类别 1 为 versicolor。留出 20 个样本作测试，找近邻时只用其余 80 个样本。

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X, y = X[:100, :2], y[:100]
Xt, Xv, yt, yv = train_test_split(
    X, y, test_size=0.2, stratify=y, random_state=42
)

def knn(x, X, y, k=3, p=2):
    if not 1 <= k <= len(X):
        raise ValueError("k 超出范围")
    d = np.linalg.norm(X - x, ord=p, axis=1)
    ids = np.argsort(d, kind="stable")[:k]
    # 标签是非负整数，票数相等时取较小的标签
    return np.bincount(y[ids]).argmax(), ids, d[ids]

q = np.array([6., 3.])
label, idx, distance = knn(q, Xt, yt)
print(np.column_stack((Xt[idx], yt[idx], distance.round(4))))
print("预测类别", label)
```

```text
[[5.9 3.  1.  0.1]
 [6.1 3.  1.  0.1]
 [6.  2.9 1.  0.1]]
预测类别 1
```

前两列是近邻的坐标，第三列是类别，最后一列是到待测点的距离。三个点离它都是 $0.1$ 厘米，三票都投给了第 1 类。这里的下标 1 指的是 versicolor。

```python
fig, axes = plt.subplots(1, 2, figsize=(7.4, 3.6), layout="constrained")
for ax in axes:
    for c, color, marker in [(0, blue, "o"), (1, red, "^")]:
        ax.scatter(*Xt[yt == c].T, s=24, color=color, marker=marker,
                   alpha=0.8, label=rf"$y={c}$")
    ax.add_patch(plt.Circle(q, distance[-1], fill=False, ec=green, ls="--"))
    ax.scatter(*q, color="#172f43", s=103, marker="*", label=r"$x$", zorder=4)
    ax.set(xlabel=r"$x^{(1)}\;(\mathrm{cm})$", aspect="equal")
axes[0].set(xlim=(4.1, 7.4), ylim=(1.75, 4.65), ylabel=r"$x^{(2)}\;(\mathrm{cm})$")
axes[0].legend(ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1),
               columnspacing=0.6, handletextpad=0.1)
axes[1].scatter(*Xt[idx].T, s=120, facecolors="none", edgecolors=green)
axes[1].set(xlim=(5.82, 6.18), ylim=(2.82, 3.18),
            xticks=[5.9, 6, 6.1], yticks=[2.9, 3, 3.1])
plt.show()
```

![左图为训练样本，右图放大星号周围的三个近邻](/images/SLM_4/image-1.png)

图中有些样本的坐标相同，画在一起只能看到一个点。统计票数时要保留这些样本。`argsort` 采用稳定排序，距离相等时保留训练集中的先后顺序。

### scikit-learn 实例

```python
from sklearn.neighbors import KNeighborsClassifier

pred = np.array([knn(x, Xt, yt)[0] for x in Xv])
clf = KNeighborsClassifier(n_neighbors=3, p=2, weights="uniform")
clf.fit(Xt, yt)
print("手写与库函数的准确率", (pred == yv).mean(), clf.score(Xv, yv))
print("两个程序预测不同的点数", np.sum(pred != clf.predict(Xv)))
```

```text
手写与库函数的准确率 1.0 1.0
两个程序预测不同的点数 0
```

`n_neighbors` 指定 $k$，`p` 指定距离的阶数，`weights="uniform"` 表示每个近邻投一票。若改用 `"distance"`，距离近的样本权重更大。

取 $k=1$ 时，离待测点最近的一个样本就能决定结果。若取 $k=80$，每次参与表决的都是全部 80 朵花，两类各有 40 票，结果就完全依赖同票规则了。实际选择 $k$，可以在训练集内部做交叉验证，把测试集留到最后使用。

## kd 树

前面每预测一次就要算 80 个距离。样本再多一点，能不能少算几次？

### 例 3.2　构造与查找

取第 3 章的六个样本点

$$
(2,3),\ (5,4),\ (9,6),\ (4,7),\ (8,1),\ (7,2).
$$

先按第一个坐标排序，取下标为 `len(s)//2` 的点 $(7,2)$ 作根结点，以直线 $x^{(1)}=7$ 将平面一分为二。左右两个子区域再按第二个坐标排序，分别选出 $(5,4)$ 和 $(9,6)$。以后依次轮换坐标，直到没有点可分。

```python
def build(points, depth=0):
    if not points:
        return None
    j = depth % len(points[0])
    s = sorted(points, key=lambda x: x[j])
    m = len(s) // 2
    return s[m], j, build(s[:m], depth+1), build(s[m+1:], depth+1)

def nearest(node, x, best=(np.inf, None)):
    if node is None:
        return best
    pivot, j, left, right = node
    delta = x[j] - pivot[j]
    near, far = (left, right) if delta <= 0 else (right, left)
    best = nearest(near, x, best)
    r = L(x, pivot)
    if r < best[0]:
        best = (r, pivot)
    if abs(delta) <= best[0]:       # 到切分面的距离不超过当前半径
        best = nearest(far, x, best)
    return best

points = [[2, 3], [5, 4], [9, 6], [4, 7], [8, 1], [7, 2]]
target = [3, 4.5]
radius, hit = nearest(build(points), target)
print(hit, round(radius, 6))
```

```text
[2, 3] 1.802776
```

```python
fig, ax = plt.subplots(figsize=(6.4, 4.1))
ax.axvline(7, color=blue, lw=1.6)
ax.hlines([4, 6], [0, 7], [7, 11], color=blue, lw=1.2)
ax.scatter(*np.array(points).T, s=42, c=blue, zorder=3)
ax.scatter(*target, marker="*", color=red, s=120, zorder=4)
ax.add_patch(plt.Circle(target, radius, color=red, fill=False, ls="--"))
ax.plot([3, 2], [4.5, 3], color=red, lw=1.4)
ax.scatter(*hit, s=65, color=red, zorder=4)
for x, z in points:
    ax.text(x+0.14, z+0.17, rf"$({x},{z})$")
ax.text(2.48, 4.76, r"$q$", color=red)
ax.set(xlim=(0, 11), ylim=(0, 8.2), aspect="equal",
       xlabel=r"$x^{(1)}$", ylabel=r"$x^{(2)}$")
plt.show()
```

![kd 树前两层的切分线与以查询点为圆心的最近邻搜索圆](/images/SLM_4/image-2.png)

查找 $q=(3,4.5)$，先向左走，再向上走，到达 $(4,7)$。若到这里就停止，返回的距离为 $\sqrt{7.25}$。

回到 $(5,4)$，当前最短距离缩小到 $\sqrt{4.25}$。这时 $q$ 到水平切分线的距离只有 $0.5$，圆还伸到了线的下方，所以要下去看一看。果然，$(2,3)$ 到 $q$ 的距离只有 $\sqrt{3.25}$。

再回到根结点，$q$ 到竖直切分线的距离为 4，已经大于 $\sqrt{3.25}$，右边的点就都不用看了。图中的虚线圆画的是最后得到的半径。

这里用 kd 树查找一个最近邻。查找 $k$ 个时，可以保存当前找到的前 $k$ 个点，等收满后，用其中最远的距离来判断是否还要搜索另一侧。

### 在 40 万个点中查找一次

最后做一个大一点的实验。在单位立方体内均匀地产生 40 万个三维样本，查询点取 $(0.1,0.5,0.8)$。换用 scikit-learn 的 KDTree，把建树和查询分开，数一数单次查询实际计算了多少次点间距离。

```python
from sklearn.neighbors import KDTree

rng = np.random.default_rng(42)
cloud = rng.random((400_000, 3))
q3 = np.array([0.1, 0.5, 0.8])
index = KDTree(cloud, leaf_size=30)
index.reset_n_calls()                   # 单独统计这一次查询
d3, idx3 = index.query([q3], k=1)
print("查询时的距离计算次数", index.get_n_calls())
print("下标与距离", idx3[0, 0], round(d3[0, 0], 8))

brute = np.linalg.norm(cloud-q3, axis=1)
print("与逐点搜索一致", idx3[0, 0] == brute.argmin())
```

```text
查询时的距离计算次数 146
下标与距离 120678 0.00539985
与逐点搜索一致 True
```

逐点搜索需要计算 40 万个距离。这一次树只做了 146 次距离计算，就找到了同一个样本。这个数随点的分布、维数和叶结点的大小而变，不能直接当成运行时间的加速倍数。只查一次还要计入建树的开销，多次查询同一批数据时才可以反复利用已建好的树。

> 例 3.1 和例 3.2 取自李航《统计学习方法》第 3 章。距离与近邻搜索结果均用本篇程序重新计算。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
