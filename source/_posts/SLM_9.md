---
title: Lesson 9 提升方法
date: 2026-12-22 11:31:35
updated: 2026-12-22 13:44:35
description: 一个阈值分不开的十个点，为什么三个阈值合起来就能分开？逐轮计算 AdaBoost 的样本权重、分类器系数和训练误差。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 9
cover: /images/SLM_9/cover.svg
---

1. 提升方法逐步学习一组基本分类器，再把它们的输出按不同的系数组合起来。AdaBoost 在下一轮训练前会重新分配样本权重。
2. 在二分类中，AdaBoost 的加法模型为 $F_M(x)=\sum_{m=1}^M\alpha_m G_m(x)$，最后取 $F_M(x)$ 的符号作为类别。
3. 用指数损失衡量分类结果，按前向分步法每次加入一项，可以推导出基本分类器的系数和样本权重的更新公式。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch08-adaboost.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch08-adaboost.py)

## 例 8.1　一个阈值能分对几个点？

在数轴上从 0 到 9 依次放 10 个点。

| $x$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| $y$ | 1 | 1 | 1 | −1 | −1 | −1 | 1 | 1 | 1 | −1 |

只允许问一次“$x$ 是否小于等于 $v$”，左右两边各给一个类别。这就是一棵仅有一次分裂的决策树，常称为树桩。

取 $v=2.5$，左边判为 $+1$，右边判为 $-1$。数一数，错了 $6,7,8$ 三个点。如果第二次还用同样的样本和权重，完全可能又找到同一个阈值。怎样才能让下一棵树多照顾这三个点？

## AdaBoost 算法

设 $D_m=(w_{m1},\ldots,w_{mN})$ 是第 $m$ 轮开始时的样本权重分布，初值 $w_{1i}=1/N$。

1. 在当前权重分布下，选出加权误差最小的树桩 $G_m$。
2. 根据它的加权误差 $e_m$ 求出这个树桩在组合分类器中的系数 $\alpha_m$。
3. 增大分错样本的相对权重，归一化以后进入下一轮。

这里有两种权重。$w_{mi}$ 属于第 $i$ 个样本，$\alpha_m$ 属于第 $m$ 个分类器。

### 分类器的系数怎样求？

假设前 $m-1$ 项已经确定，这次加上一项 $\alpha G(x)$。令

$$
w_{mi}=\frac{\exp[-y_i F_{m-1}(x_i)]}
{\sum_j\exp[-y_j F_{m-1}(x_j)]}.
$$

去掉与本次选择无关的正因子，新的指数损失写成

$$
\begin{aligned}
Z(\alpha,G)
&=\sum_i w_{mi}\exp[-\alpha y_i G(x_i)]\\
&=(1-e)e^{-\alpha}+e\,e^\alpha,\\
e&=\sum_i w_{mi}I(y_i\ne G(x_i)).
\end{aligned}
$$

当 $\alpha>0$，误差 $e$ 越小，$Z$ 就越小。选定 $G_m$ 后，对 $\alpha$ 求导，令

$$
-(1-e_m)e^{-\alpha}+e_m e^\alpha=0,
$$

得到

$$
\begin{aligned}
\alpha_m&=\frac12\log\frac{1-e_m}{e_m},\\
Z_m&=2\sqrt{e_m(1-e_m)}.
\end{aligned}
$$

以上按 $0<e_m<1/2$ 推导。若误差为 $1/2$，这棵树桩的系数便为 0。若找到误差为 0 的树桩，在训练样本上单用这一条规则就已经够了。

### 手算第一轮

第一轮取 $e_1=3/10$，于是 $\alpha_1=\frac12\log(7/3)\approx0.4236$。权重更新为

$$
w_{m+1,i}=\frac{w_{mi}\exp[-\alpha_m y_iG_m(x_i)]}{Z_m}.
$$

把 $e_1$ 代进去，原来分对的 7 个点每个占 $1/14$，分错的 3 个点每个占 $1/6$。两组的总权重现在各是 $1/2$。

第二棵树桩取 $v=8.5$，左边判为 $+1$。它把 $6,7,8$ 分对了，错的是 $3,4,5$。虽然同样错三个点，加权误差已经变成 $3/14$。

## Python 实现

将每个特征相邻的不同取值的中点作为候选阈值，左右两个方向都试一遍。这样选切分点时，不需要事先猜测步长。程序中的 `rate` 单独控制每一项的系数缩减，手算时取 1。

```python
import numpy as np

def stump(X, j, threshold, left):
    return np.where(X[:, j] <= threshold, left, -left)

def boost(X, y, rounds=3, rate=1.):
    # 按特征、阈值、方向依次列出候选树桩
    rules = []
    for j in range(X.shape[1]):
        u = np.unique(X[:, j])
        for v in (u[1:] + u[:-1])/2:
            rules.extend([(j, v, 1), (j, v, -1)])
    rules.extend([(0, np.inf, 1), (0, np.inf, -1)])  # 两个常量规则
    H = np.array([stump(X, *r) for r in rules])
    wrong = (H != y).astype(float)
    D = np.full(len(y), 1/len(y))
    model, history = [], []
    for _ in range(rounds):
        errors = wrong @ D
        best = np.argmin(errors)
        e = errors[best]
        if e >= 0.5 - 1e-14:
            break
        if e == 0:                 # 训练集上已有一条完全正确的规则
            return [(1., rules[best])], history
        a = rate * 0.5 * np.log((1-e)/e)
        history.append((D.copy(), e))
        model.append((a, rules[best]))
        D *= np.exp(-a*y*H[best])
        D /= D.sum()
    return model, history

def score(X, model):
    s = np.zeros(len(X))
    for a, rule in model:
        s += a * stump(X, *rule)
    return s
```

```python
X = np.arange(10).reshape(-1, 1)
y = np.array([1, 1, 1, -1, -1, -1, 1, 1, 1, -1])
model, hist = boost(X, y)
for m, ((a, (_, v, left)), (D, e)) in enumerate(zip(model, hist), 1):
    F = score(X, model[:m])
    print(f"{m}  {v:.1f}  {left:+d}  {e:.4f}  {a:.4f}  {np.sum(F*y <= 0)}")
print("最终分类", np.sign(score(X, model)).astype(int))
```

```text
1  2.5  +1  0.3000  0.4236  3
2  8.5  +1  0.2143  0.6496  3
3  5.5  -1  0.1818  0.7520  0
最终分类 [ 1  1  1 -1 -1 -1  1  1  1 -1]
```

前六列依次为轮次、阈值、左侧类别、当前树桩的加权误差、系数和组合分类器分错的样本数。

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

fig, ax = plt.subplots(figsize=(6.8, 3.6))
for m, ((D, _), c) in enumerate(zip(hist, (blue, red, green)), 1):
    ax.bar(X[:, 0]+0.25*(m-2), D, width=0.23, color=c, label=rf"$D_{m}$")
ax.set(xlabel=r"$x_i$", ylabel=r"$w_{mi}$", xticks=np.arange(10), ylim=(0, 0.25))
ax.legend(ncol=3, loc="upper center")
plt.show()
```

![三轮训练开始时十个样本各自的权重](/images/SLM_9/image.png)

看 $x=6,7,8$ 上方的橙色柱子，它们就是第一轮更新得到的 $1/6$。接下来 $x=3,4,5$ 的权重又增加了。

```python
grid = np.linspace(-0.5, 9.5, 1001).reshape(-1, 1)
fig, ax = plt.subplots(figsize=(6.8, 3.6))
for m, color, ls in [(1, blue, ":"), (2, red, "--"), (3, green, "-")]:
    ax.step(grid[:, 0], score(grid, model[:m]), where="post",
            ls=ls, color=color, label=rf"$F_{m}(x)$")
ax.axhline(0, color="#41596a", lw=1)
ax.scatter(X[:, 0], y, color="#273849", s=35, zorder=4, label=r"$y_i$")
ax.set(xlim=(-0.5, 9.5), ylim=(-1.6, 1.75), xticks=np.arange(10),
       xlabel=r"$x$", ylabel=r"$F_m(x)$")
ax.legend(ncol=4, loc="upper center", columnspacing=1.0)
plt.show()
```

![一棵、两棵和三棵树桩组合以后得到的分段常值函数](/images/SLM_9/image-1.png)

以 $x=4$ 为例。前两轮的分数为 $-0.4236+0.6496=0.2260$，还会误分到正类。第三轮在 $5.5$ 处切分，左侧判负，分数变成 $0.2260-0.7520=-0.5260$，这次分对了。

## 训练误差会逐轮下降吗？

由于 $I(y_iF_M(x_i)\leqslant0)\leqslant\exp[-y_iF_M(x_i)]$，将权重更新式从第一轮连乘到第 $M$ 轮，并利用 $\sum_i w_{M+1,i}=1$，得到

$$
\begin{aligned}
&\frac1N\sum_i I(y_iF_M(x_i)\leqslant0)\\
&\quad\leqslant\frac1N\sum_i e^{-y_iF_M(x_i)}
=\prod_{m=1}^M Z_m.
\end{aligned}
$$

在前面未缩减系数的情形下，若每轮 $0<e_m<1/2$，就有 $Z_m<1$，这个上界逐轮减小。实际分错的点数却是 $3,3,0$，第二轮并没有减少。

## scikit-learn 实例

换回鸢尾花，先在相同的训练集和测试集上比较两种实现，再重复划分 100 次，看手写程序的结果有多大波动。

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.ensemble import AdaBoostClassifier

X, y = load_iris(return_X_y=True)
X, y = X[:100, :2], 2*y[:100]-1
def trial(seed):
    Xt, Xv, yt, yv = train_test_split(
        X, y, test_size=0.33, stratify=y, random_state=seed
    )
    fitted, _ = boost(Xt, yt, rounds=100, rate=0.5)
    pred = np.where(score(Xv, fitted) >= 0, 1, -1)
    return np.mean(pred == yv)

Xt, Xv, yt, yv = train_test_split(
    X, y, test_size=0.33, stratify=y, random_state=42
)
clf = AdaBoostClassifier(n_estimators=100, learning_rate=0.5, random_state=42)
clf.fit(Xt, yt)
print("同一次划分", round(trial(42), 4), round(clf.score(Xv, yv), 4))
acc = np.array([trial(seed) for seed in range(100)])
print(f"手写算法的平均准确率 {acc.mean():.2%}，标准差 {acc.std():.2%}")
```

```text
同一次划分 0.8788 0.9091
手写算法的平均准确率 95.12%，标准差 3.63%
```

手写程序直接以加权分类误差选树桩。这里运行的 scikit-learn 1.1.3 使用默认的 SAMME.R 和一层分类树，利用叶结点给出的类别概率。两种实现选出的切分和系数可能不同。100 次划分反复使用了同一批花，标准差反映划分变化带来的波动。

### 从分类树到回归树

若把损失换成平方损失，新的一项 $h_m$ 要使

$$
\sum_i[y_i-F_{m-1}(x_i)-h_m(x_i)]^2
$$

尽量小。把 $r_{mi}=y_i-F_{m-1}(x_i)$ 看作新的输出，就得到用一棵回归树拟合残差的做法。装袋法可以分别在各个自助抽样集上训练模型，提升树的这一步则必须先知道前面几棵树的预测结果。

> 十个样本对应《统计学习方法》例 8.1，鸢尾花实验沿用第 8 章学习笔记中的算例。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
