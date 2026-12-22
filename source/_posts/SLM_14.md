---
title: Lesson 14 无监督学习概论
date: 2026-12-22 11:39:12
updated: 2026-12-22 13:44:35
description: 拿掉鸢尾花的品种标签，还能从四个测量值中看出什么？用主成分分析、K 均值和高斯混合模型分别观察投影、分组和归属概率。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 14
cover: /images/SLM_14/cover.svg
---

1. 无监督学习从没有标注的数据出发，寻找样本之间的关系、变量之间的关系或数据可能服从的分布。聚类、降维和概率模型估计是三类常见问题。
2. 对同一张数据表，聚类可以把若干行归为一组，降维可以用较少的坐标表示各行，概率模型还可以描述一个样本属于各个潜在成分的可能性。
3. 数据也可以是一批文章或一张图。话题分析关心哪些词经常共同出现，链接分析关心结点之间的连接能反映出怎样的结构。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch13-unsupervised-learning.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch13-unsupervised-learning.py)

上一节给鸢尾花补上了花瓣长、宽两列。这一次把 150 朵花都取出来，保留四个测量值，去掉最后的品种标签。

若给出一张 $150\times4$ 的表，能不能用一幅平面图把它表示出来？把图上的点分成几组，处在两组之间的花又该怎样处理？

## 从一张数据表出发

设 $X\in\mathbb R^{n\times d}$，每一行是一个样本，每一列是一个特征。用 $z$ 表示从观测 $x$ 中想要找出的结构。

| 问题 | 希望得到什么 | 一个例子 |
|---|---|---|
| 聚类 | 簇编号 $z=g(x)$ | 用一个中心代表一组相近的花 |
| 降维 | 低维坐标 $z=g(x)$ | 用两个坐标近似表示四个测量值 |
| 概率估计 | $P(z)$、$p(x\mid z)$，进而求 $P(z\mid x)$ | 给每朵花分配一组归属概率 |

三种处理都可以从压缩数据的角度理解。若直接把所有样本都记成同一个数，压缩程度很高，却什么差别也看不出来。因此还要说明，希望保留什么信息，用什么量衡量损失。

## 1　降维

### 主成分分析

先把每一列减去均值，再除以该列的标准差，得到 $U$。虽然四列的单位都是厘米，各列的变化范围却不同。标准化以后，我们比较的是各测量值相对自身波动的变化。

先试着只保留一个方向。取单位向量 $v$，第 $i$ 个样本的投影坐标为 $z_i=v^\mathsf T u_i$，由这个坐标还原的点为 $\widehat u_i=z_i v$。由于 $v^\mathsf T v=1$，

$$
\begin{aligned}
\sum_i\|u_i-\widehat u_i\|^2
&=\sum_i\|u_i\|^2-\sum_i(v^\mathsf T u_i)^2\\
&=\|U\|_F^2-v^\mathsf T U^\mathsf T Uv.
\end{aligned}
$$

第一项与方向无关。要使重构误差最小，就要使投影后的平方和最大。令 $S=U^\mathsf T U/(n-1)$，得到

$$
\max_{v^\mathsf T v=1}v^\mathsf T S v.
$$

对 $v^\mathsf T S v-\lambda(v^\mathsf T v-1)$ 求导，得 $Sv=\lambda v$。取最大特征值对应的单位特征向量，便得第一主成分方向。第二个方向在与第一个方向正交的条件下再取方差最大的方向。

```python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

X = load_iris().data               # 只读四列测量值
scaler = StandardScaler().fit(X)
U = scaler.transform(X)
pca = PCA(svd_solver="full").fit(U)
Z = pca.transform(U)[:, :2]
ratio = pca.explained_variance_ratio_
U2 = Z @ pca.components_[:2] + pca.mean_
print("原矩阵与投影矩阵的形状", U.shape, Z.shape)
print("各主成分的方差贡献率", ratio.round(4))
print("前两个的累计贡献率", round(ratio[:2].sum(), 4))
print("相对平方重构误差", round(np.sum((U-U2)**2) / np.sum(U**2), 4))
```

```text
原矩阵与投影矩阵的形状 (150, 4) (150, 2)
各主成分的方差贡献率 [0.7296 0.2285 0.0367 0.0052]
前两个的累计贡献率 0.9581
相对平方重构误差 0.0419
```

由四列变成两列，保留的方差比例为

$$
\frac{\lambda_1+\lambda_2}{\lambda_1+\lambda_2+\lambda_3+\lambda_4}
\approx0.9581.
$$

从两个坐标重构，再与原来的标准化矩阵相减，得到相对平方误差约为 $0.0419$。这两个数相加为 1。这里的 $95.81\%$ 衡量保留的方差，和前面有类别标记时计算的分类准确率含义不同。

## 2　聚类

### K 均值聚类

假设先分成 $K$ 组，记第 $k$ 组为 $C_k$，中心为 $m_k$。要求同一组中的点尽量靠近自己的中心，可以极小化

$$
J=\sum_{k=1}^K\sum_{i\in C_k}\|u_i-m_k\|_2^2.
$$

固定各组中心，把每个样本分给离它最近的中心。固定样本的分组，对 $m_k$ 求导，有

$$
2\sum_{i\in C_k}(m_k-u_i)=0,\qquad
m_k=\frac{1}{|C_k|}\sum_{i\in C_k}u_i.
$$

所以非空簇的新中心就是该簇的平均值。反复做分配和求平均两件事，每一步都不会增大 $J$。初始中心不同，最后的分组可能不同。

这里先指定 $K=3$ 作实验，在标准化后的**四维空间**中聚类。将各簇中心换算回厘米，再按花瓣长度由小到大编号。

```python
from sklearn.cluster import KMeans

km = KMeans(n_clusters=3, n_init=20, random_state=42).fit(U)
centers = scaler.inverse_transform(km.cluster_centers_)
order = np.argsort(centers[:, 2])      # 按各簇中心的花瓣长从小到大编号
group = np.argsort(order)[km.labels_]
print("各簇样本数", np.bincount(group))
print("换算回厘米后的三个中心")
print(centers[order].round(3))
```

```text
各簇样本数 [50 53 47]
换算回厘米后的三个中心
[[5.006 3.428 1.462 0.246]
 [5.802 2.674 4.37  1.413]
 [6.781 3.096 5.511 1.972]]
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

colors = (blue, red, green)
fig, ax = plt.subplots(figsize=(6.6, 4.0))
for k, mark in enumerate(["o", "^", "s"]):
    ax.scatter(*Z[group == k].T, marker=mark, color=colors[k],
               s=25, alpha=0.77, label=rf"$C_{k+1}$")
projected = pca.transform(km.cluster_centers_[order])[:, :2]
ax.scatter(*projected.T, marker="X", color="#1d3146", s=124,
           edgecolors="white", linewidth=1.2, zorder=4)
ax.set(xlabel=rf"$\mathrm{{PC}}_1$ ({ratio[0]:.1%})",
       ylabel=rf"$\mathrm{{PC}}_2$ ({ratio[1]:.1%})")
ax.legend(ncol=3, loc="lower center", bbox_to_anchor=(0.5, 1), handletextpad=0.1)
plt.show()
```

![四维空间中的 K 均值分组投影到前两个主成分上，深色叉形标记为簇中心的投影](/images/SLM_14/image.png)

看横坐标较小的一团，它有 50 个样本，中心的花瓣长度为 1.462 厘米。另一边的两团挨得近一些。仔细看，投影后个别点似乎离另一种颜色的中心更近。原来用来计算距离的还有第三、第四个主成分，投影时这两部分已被舍去了。

这里的 3 是预先给定的组数。若想从数据中考察分几组比较合适，可以改变 $K$，比较轮廓系数、重复抽样时分组是否稳定，也可以用层次聚类看各组在什么距离下合并。只比较类内平方和会有问题，当每朵花自成一组时，平方和就等于 0 了。

## 3　概率模型估计

K 均值给每朵花一个确定的编号，称为硬聚类。若一朵花恰好挨着两组的交界，我们还可以给出它属于各组的后验概率。

在 EM 算法一节中，只用一列花瓣长度拟合了两个正态成分。现在用四个特征和三个多元正态成分，记第 $k$ 个成分的权重为 $\pi_k$，均值为 $\mu_k$，协方差矩阵为 $\Sigma_k$。则

$$
p(u)=\sum_{k=1}^3\pi_k\mathcal N(u\mid\mu_k,\Sigma_k),
$$

$$
P(Z=k\mid u)=
\frac{\pi_k\mathcal N(u\mid\mu_k,\Sigma_k)}
{\sum_j\pi_j\mathcal N(u\mid\mu_j,\Sigma_j)}.
$$

用 EM 估计参数后，取每个样本最大的后验概率，从小到大排一遍。排在最前面的样本，模型最难把它明确地分给某一个成分。

```python
from sklearn.mixture import GaussianMixture

gm = GaussianMixture(n_components=3, covariance_type="full",
                     n_init=5, reg_covar=1e-6, random_state=42).fit(U)
order_g = np.argsort(gm.means_[:, 2])
P = gm.predict_proba(U)[:, order_g]
ids = np.argsort(P.max(axis=1))[:6]
i = ids[0]
print("下标和测量值", i, X[i])
print("K 均值分组", group[i]+1)
print("三个后验概率", P[i].round(4))
print("后验概率和", np.allclose(P.sum(axis=1), 1))
```

```text
下标和测量值 77 [6.7 3.  5.  1.7]
K 均值分组 3
三个后验概率 [0.     0.3652 0.6348]
后验概率和 True
```

```python
fig, ax = plt.subplots(figsize=(6.5, 3.35))
left = np.zeros(len(ids))
for k, c in enumerate(colors):
    width = P[ids, k]
    ax.barh(np.arange(len(ids)), width, left=left, color=c, height=0.62,
            label=rf"$k={k+1}$")
    left += width
ax.set_yticks(np.arange(len(ids)), labels=ids)
ax.invert_yaxis()
ax.set(xlim=(0, 1), xlabel=r"$P(Z=k\mid x_i)$", ylabel=r"$i$")
ax.legend(loc="lower center", ncol=3, bbox_to_anchor=(0.5, 1))
plt.show()
```

![最大后验概率最小的六朵花，每一行三段长度之和为 1](/images/SLM_14/image-1.png)

下标为 77 的花，四个测量值为 $(6.7,3.0,5.0,1.7)$。K 均值把它分到第 3 簇。混合模型给第 2、3 个成分的概率分别约为 $0.3652$ 和 $0.6348$。若只保留最大的那个编号，看不见它还有相当一部分概率落在另一个成分上。

两个算法都按中心的花瓣长度排过序，编号方便对照。K 均值按欧氏距离分组，高斯混合还考虑各成分的形状和权重，同一编号下的样本集合未必相同。没有使用品种标签，也就不能把簇编号直接当作品种名称。

## 4　话题分析

把每篇文章看作一个样本，每个词作为一列，单元格填入词频。例如只看下面四个词，得到一张很小的文档词频表。

| 文档 | 花瓣 | 萼片 | 盒子 | 红球 |
|---|---:|---:|---:|---:|
| 甲 | 5 | 3 | 0 | 0 |
| 乙 | 0 | 0 | 4 | 6 |
| 丙 | 2 | 1 | 2 | 1 |

甲、乙各有一组经常同时出现的词。丙的两组词都有出现，允许一篇文章同时涉及几个话题，比强行只给它一个类别能保留更多信息。

潜在语义分析可以把文档词频矩阵作低秩近似。概率潜在语义分析用话题 $z$ 把文档 $d$ 与词 $w$ 联系起来，

$$
P(w\mid d)=\sum_zP(w\mid z)P(z\mid d).
$$

一个分布说明某个话题常出现哪些词，另一个分布说明一篇文章中各话题占多大比例。潜在狄利克雷分配（LDA）还给文档的话题比例引入狄利克雷先验。

## 5　图分析

若数据是网页之间的链接，一行和一列都可以表示网页。设页面 1 等概率链接到 2 和 3，页面 2 只链接到 3，页面 3 只链接到 1。用 $M_{ij}$ 表示从 $i$ 顺着链接走到 $j$ 的概率。

PageRank 在这个例子中可以理解为随机浏览网页。每一步以 $0.85$ 的概率沿链接走，以 $0.15$ 的概率从三个页面中等概率重新选一个。用行向量记当前位置分布，有

$$
r^{(t+1)}=0.85r^{(t)}M+0.15(1/3,1/3,1/3).
$$

```python
# 三个页面，按行记录从当前页面点到其他页面的概率
M = np.array([[0., 0.5, 0.5], [0., 0., 1.], [1., 0., 0.]])
v = np.full(3, 1/3)
r = v.copy()
for _ in range(200):
    new = 0.85*(r @ M) + 0.15*v
    if np.linalg.norm(new-r, 1) < 1e-12:
        r = new
        break
    r = new
print(r.round(4))
```

```text
[0.3878 0.2148 0.3974]
```

第 1 页和第 2 页都只有一个入链接，为什么第 1 页的数值大得多？第 3 页的链接全部指向第 1 页，第 1 页的链接却只有一半指向第 2 页。写出平稳时的两个分量，$r_1=0.85r_3+0.05$，$r_2=0.425r_1+0.05$，差别就清楚了。

回头看开头的鸢尾花表，PCA 给每一行两个坐标，K 均值给每一行一个编号，高斯混合给每一行三个概率。它们处理的是同一批观测。决定保留哪一种结果，要看下一步是想把花画出来、给它们分组，还是找出最难判断的那几朵花。
