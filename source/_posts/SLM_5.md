---
title: Lesson 5 朴素贝叶斯法
date: 2026-12-22 11:23:42
updated: 2026-12-22 13:44:35
description: 已知花瓣长 1.3 厘米，怎样判断它更像哪一种鸢尾花？从贝叶斯公式推到对数后验，用四个测量值核对手写分类器和 GaussianNB。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 5
cover: /images/SLM_5/cover.svg
---

1. 朴素贝叶斯法先从训练样本估计先验概率 $P(Y=c_k)$ 和类条件分布，再由贝叶斯公式求后验概率，是一种生成方法。
2. “朴素”指给定类别以后，假设各个特征相互独立。这样就可以分别估计各维特征的分布。
3. 在 0-1 损失下，将样本分给后验概率最大的类，可以使给定这个样本的条件风险最小。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch04-naive-bayes.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch04-naive-bayes.py)

上一节只量了鸢尾花的萼片。这次再量一下花瓣，得到一组数据

$$
x=(4.4,\ 3.2,\ 1.3,\ 0.2)^\mathsf T.
$$

如果知道它是 setosa，花瓣长 1.3 厘米常不常见？反过来，已经知道花瓣长 1.3 厘米，它是 setosa 的可能性有多大？这两个问题的条件正好换了个位置。

## 贝叶斯公式

先考虑离散情形。设 $Y$ 有 $K$ 个类别，输入为 $x=(x^{(1)},\ldots,x^{(d)})^\mathsf T$。记 $\pi_k=P(Y=c_k)$，把 $P(Y=c_k\mid X=x)$ 简写成 $P(c_k\mid x)$。根据贝叶斯公式，有

$$
P(c_k\mid x)=
\frac{\pi_kP(x\mid c_k)}
{\sum_{\ell=1}^K \pi_\ell P(x\mid c_\ell)}.
$$

假定在给定类别的条件下特征相互独立，就有

$$
P(x\mid c_k)=\prod_{j=1}^d P(x^{(j)}\mid c_k).
$$

例如有 4 个特征，每个有 3 种取值。直接列表，每一类需要列出 $3^4=81$ 种联合取值。分开列表，只要列出 $4\times3=12$ 个数。代价是忽略了同一品种中花瓣长与花瓣宽之间可能还存在的关联。

### 为什么取后验概率最大的类？

把 $x$ 分给 $c_k$，分对损失为 0，分错损失为 1。给定 $x$ 的平均损失为

$$
\begin{aligned}
R(c_k\mid x)
&=\sum_{\ell=1}^K I(c_\ell\ne c_k)P(Y=c_\ell\mid x)\\
&=1-P(Y=c_k\mid x).
\end{aligned}
$$

因此只要比较各类的后验概率。贝叶斯公式的分母与所比较的类别无关，求最大值时可以约去。

### 训练样本中没有出现过的取值

设某个特征有三种可能的取值，在某一类的 5 个样本中分别出现了 3、2、0 次。直接按频率估计，第三个取值的概率为 0，一旦遇到它，整个乘积就变成了 0。

记 $N_k$ 为第 $k$ 类样本数，$N_{kjv}$ 为其中第 $j$ 个特征取值 $v$ 的样本数，$S_j$ 为该特征可能的取值个数。加上平滑项以后，

$$
\widehat P(X^{(j)}=v\mid Y=c_k)
=\frac{N_{kjv}+\lambda}{N_k+\lambda S_j}.
$$

取 $\lambda=1$ 称为拉普拉斯平滑。上面的三个概率依次变为 $4/8,3/8,1/8$，相加仍为 1。

## 高斯朴素贝叶斯

鸢尾花的四个测量值是连续的。这里假定在每个品种内，第 $j$ 个特征服从一维正态分布，使用概率密度

$$
p(x^{(j)}\mid c_k)=
\frac{1}{\sqrt{2\pi\sigma_{kj}^2}}
\exp\left[-\frac{(x^{(j)}-\mu_{kj})^2}{2\sigma_{kj}^2}\right].
$$

对每一类单独求均值和方差。极大似然估计中的方差分母是 $N_k$。

$$
\begin{aligned}
\widehat\mu_{kj}&=\frac1{N_k}\sum_{i:y_i=c_k}x_i^{(j)},\\
\widehat\sigma^2_{kj}&=\frac1{N_k}\sum_{i:y_i=c_k}(x_i^{(j)}-\widehat\mu_{kj})^2.
\end{aligned}
$$

```python
import numpy as np
from scipy.special import logsumexp
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X, y = X[:100], y[:100]         # 萼片长、萼片宽、花瓣长、花瓣宽
Xt, Xv, yt, yv = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)
classes, counts = np.unique(yt, return_counts=True)
prior = counts / len(yt)
mu = np.array([Xt[yt == k].mean(axis=0) for k in classes])
var = np.array([Xt[yt == k].var(axis=0) for k in classes])
var += 1e-9 * Xt.var(axis=0).max()   # 给每个方差同样的小增量
print(prior)
print(mu.round(4))
```

```text
[0.5 0.5]
[[4.9886 3.4257 1.4857 0.24  ]
 [5.9486 2.7314 4.2371 1.3086]]
```

每一行表示一个品种。只看第三列，两类花瓣长度的平均值约为 1.49 厘米和 4.24 厘米。把这一列的密度画出来。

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

u = np.linspace(0.35, 6, 501)
fig, ax = plt.subplots(figsize=(6.4, 3.6))
for k, color in enumerate((blue, red)):
    v, m = var[k, 2], mu[k, 2]
    density = np.exp(-(u-m)**2/(2*v)) / np.sqrt(2*np.pi*v)
    ax.plot(u, density, color=color, label=rf"$Y={k}$")
    ax.fill_between(u, density, color=color, alpha=0.12)
    ax.plot(Xt[yt == k, 2], np.zeros(counts[k]), "|", ms=9, color=color)
ax.axvline(1.3, color=green, ls="--", lw=1.4, label=r"$x^{(3)}=1.3$")
ax.set(xlabel=r"$x^{(3)}\;(\mathrm{cm})$", ylabel=r"$p(x^{(3)}\mid Y)$",
       xlim=(0.35, 6))
ax.legend()
plt.show()
```

![两类鸢尾花的花瓣长度密度，横轴上的短线对应训练样本](/images/SLM_5/image.png)

虚线落在蓝色曲线的高处。纵坐标是密度，可以大于 1。要求花瓣长度落在某个区间内的概率，要计算这个区间上曲线下的面积。

## 用 Python 计算后验概率

很多个很小的数连乘，计算机中容易下溢。取对数后把乘法改写为加法，比较下面的分数就可以完成分类。

$$
\begin{aligned}
s_k(x)&=\log\pi_k-\frac12\sum_{j=1}^d u_{kj},\\
u_{kj}&=\log(2\pi\sigma_{kj}^2)
+\frac{(x^{(j)}-\mu_{kj})^2}{\sigma_{kj}^2}.
\end{aligned}
$$

若还要求出概率，要把分母补回来。令 $a=\max_k s_k(x)$，就有

$$
P(Y=c_k\mid x)=
\frac{\exp(s_k-a)}{\sum_\ell\exp(s_\ell-a)}.
$$

```python
def log_joint(X):
    # 样本数 × 类别数 × 特征数
    diff = np.atleast_2d(X)[:, None, :] - mu[None, :, :]
    terms = -0.5 * (np.log(2*np.pi*var) + diff**2/var)
    return np.log(prior) + terms.sum(axis=2)

def posterior(X):
    scores = log_joint(X)
    return np.exp(scores - logsumexp(scores, axis=1, keepdims=True))

x = [4.4, 3.2, 1.3, 0.2]
print(log_joint(x).round(4))
print("预测类别", classes[log_joint(x).argmax(axis=1)][0])
```

```text
[[ -0.792  -43.8833]]
预测类别 0
```

`diff[i, k, j]` 表示第 $i$ 朵花的第 $j$ 个测量值与第 $k$ 类相应均值的差。本例中两类先验概率相等，比较时可以抵消。若两个品种在训练集中的比例不同，`np.log(prior)` 这一项就会影响判断。

### scikit-learn 实例

```python
from sklearn.naive_bayes import GaussianNB

clf = GaussianNB(var_smoothing=1e-9).fit(Xt, yt)
result = classes[log_joint(Xv).argmax(axis=1)]
print("手写与库函数的准确率", np.mean(result == yv), clf.score(Xv, yv))
print("两组后验概率是否一致", np.allclose(posterior(Xv), clf.predict_proba(Xv)))
print("新样本的后验概率", clf.predict_proba([x]))
```

```text
手写与库函数的准确率 1.0 1.0
两组后验概率是否一致 True
新样本的后验概率 [[1.000000e+00 1.930569e-19]]
```

这 30 朵花都分对了。这里仅选用了容易分开的前两个品种，不能据此推断在另外两个品种上也有同样的结果。

### 只改变花瓣长度

把另外三个测量值固定为 $5.5,3.0,0.7$，让花瓣长度从小变到大，重新算一遍。

```python
# 固定萼片长、宽与花瓣宽，仅改变花瓣长
line = np.tile([5.5, 3.0, 0., 0.7], (len(u), 1))
line[:, 2] = u
prob = posterior(line)
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(u, prob[:, 0], color=blue, label=r"$P(Y=0\mid x)$")
ax.plot(u, prob[:, 1], color=red, ls="--", label=r"$P(Y=1\mid x)$")
ax.axhline(0.5, color=green, ls=":", lw=1.3)
ax.set(xlim=(0.35, 6), ylim=(-0.06, 1.06), xlabel=r"$x^{(3)}\;(\mathrm{cm})$",
       ylabel=r"$P(Y=k\mid x)$")
ax.legend(loc="center right", bbox_to_anchor=(1, 0.7))
plt.show()
```

![固定其他三个测量值后，两个类别的后验概率随花瓣长度的变化](/images/SLM_5/image-1.png)

第一张图给定品种，看花瓣长度怎样分布。这张图给定四个测量值，看品种的概率怎样变化。同一个横坐标上，两条曲线的高度之和恰好为 1。

若改做文本分类，特征为词出现的次数，可以考虑 `MultinomialNB`。若只记一个词在文中有没有出现，则可以考虑 `BernoulliNB`。三种模型的差别在于对特征分布所作的假设。

> 本节采用《统计学习方法》第 4 章学习笔记中的鸢尾花算例。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
