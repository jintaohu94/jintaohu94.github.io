---
title: Lesson 7 逻辑斯谛回归与最大熵模型
date: 2026-12-22 11:28:07
updated: 2026-12-22 13:44:35
description: 同一条分类直线还能告诉我们什么？用鸢尾花计算分类概率，再用 14 条天气记录说明特征约束怎样决定最大熵模型。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 7
cover: /images/SLM_7/cover.svg
---

1. 逻辑斯谛回归（Logistic Regression）直接建立给定 $x$ 时类别 $Y$ 的条件概率模型。二分类时，对数几率是 $x$ 的线性函数。
2. 最大熵模型要求某些特征在模型下的期望与从样本得到的期望相同。在满足约束的条件分布中，选择条件熵最大的一个。
3. 两者都可以写成对数线性模型。前面用到的萼片长度可以作为数值特征，“天气为阴且适合外出”也可以写成一个取 0 或 1 的特征函数。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch06-logistic-maxent.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch06-logistic-maxent.py)

在 $k$ 近邻法中，我们取了一朵萼片长 6.0 厘米、宽 3.0 厘米的花，三个近邻都属于第 1 类。如果把萼片宽度增加一点，预测的把握会怎样变化？

## 二项逻辑斯谛回归

设 $p=P(Y=1\mid x)$，$1-p=P(Y=0\mid x)$。比值 $p/(1-p)$ 称为几率。例如 $p=0.8$，几率为 4，表示第 1 类的概率是第 0 类的 4 倍。

令对数几率为 $z=b+w^\mathsf T x$，解出 $p$。

$$
\begin{aligned}
\log\frac{p}{1-p}&=z,\\
p&=\frac{\exp z}{1+\exp z}=\frac1{1+\exp(-z)}.
\end{aligned}
$$

右边的函数记为 $\sigma(z)$。它的导数为 $\sigma(z)[1-\sigma(z)]$，在 $z=0$ 处斜率最大。

```python
import numpy as np
from scipy.special import expit, softmax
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

z = np.linspace(-7, 7, 401)
fig, ax = plt.subplots(figsize=(6.3, 3.3))
ax.plot(z, expit(z), color=blue)
ax.vlines(0, 0, 0.5, color=green, linestyles="--", lw=1.2)
ax.hlines(0.5, -7, 0, color=green, linestyles="--", lw=1.2)
ax.scatter([-2, 0, 2], expit([-2, 0, 2]), color=red, zorder=3)
ax.set(xlim=(-7, 7), ylim=(-0.03, 1.03), xlabel=r"$z$", ylabel=r"$\sigma(z)$")
plt.show()
```

![逻辑斯谛函数在负二、零、正二处的取值](/images/SLM_7/image.png)

取 $0.5$ 作为分类阈值，$p=0.5$ 恰好对应 $w^\mathsf T x+b=0$。如果只看这条直线，好像又回到了感知机。两者在学习参数时有什么差别？

## 从极大似然到梯度下降

第 $i$ 个样本的标签 $y_i\in\{0,1\}$。记 $p_i=\sigma(z_i)$，在给定输入且样本相互独立时，条件似然为

$$
L(w,b)=\prod_{i=1}^N p_i^{y_i}(1-p_i)^{1-y_i}.
$$

利用 $\log p_i=z_i-\log(1+e^{z_i})$ 和 $\log(1-p_i)=-\log(1+e^{z_i})$，得到负对数似然

$$
-\log L=\sum_{i=1}^N\left[\log(1+e^{z_i})-y_i z_i\right].
$$

对 $z_i$ 求导，第 $i$ 项的导数正好是 $p_i-y_i$。例如 $y_i=1$ 时，即使 $p_i=0.8$ 已经分对，这个样本仍然对梯度有贡献。

把截距放在第一位，令 $\theta=(b,w^\mathsf T)^\mathsf T$，设计矩阵 $A$ 的第 $i$ 行为 $(1,x_i^\mathsf T)$。给斜率加上二次惩罚，目标和梯度分别为

$$
\begin{aligned}
J(\theta)&=-\log L+\frac{1}{2C}\|w\|_2^2,\\
\nabla J(\theta)&=A^\mathsf T(p-y)+\frac1C
\begin{pmatrix}0\\w\end{pmatrix}.
\end{aligned}
$$

### 用 Python 求参数

仍取两类鸢尾花的萼片数据。先划分样本，再用训练集的均值和标准差做标准化。逐个样本更新时用 $(p_i-y_i)(1,x_i^\mathsf T)^\mathsf T$ 计算单个样本的梯度，下面把所有样本合到一起更新。

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

X, y = load_iris(return_X_y=True)
Xt, Xv, yt, yv = train_test_split(
    X[:100, :2], y[:100], test_size=0.3, stratify=y[:100], random_state=42
)
scaler = StandardScaler().fit(Xt)
U = scaler.transform(Xt)
A = np.c_[np.ones(len(U)), U]     # 第一列对应截距
theta = np.zeros(A.shape[1])
C = 1.0

def objective(t):
    z = A @ t
    loss = np.logaddexp(0., z) - yt*z
    return loss.sum() + (t[1:] @ t[1:]) / (2*C)

for step in range(3000):
    p = expit(A @ theta)
    grad = A.T @ (p - yt) + np.r_[0., theta[1:] / C]
    if np.linalg.norm(grad) < 1e-8:
        break
    theta -= 0.5 * grad / len(U)

print("截距和斜率", theta.round(4))
print("目标函数", round(objective(theta), 5))
```

```text
截距和斜率 [ 0.2382  2.4638 -1.9403]
目标函数 10.59339
```

`np.logaddexp(0., z)` 稳定地计算 $\log(1+e^z)$。注意这三个系数是对标准化以后的变量而言的。

### scikit-learn 实例

```python
from sklearn.linear_model import LogisticRegression

clf = LogisticRegression(solver="lbfgs", C=C, tol=1e-10, max_iter=1000)
clf.fit(U, yt)
V = scaler.transform(Xv)
p = expit(theta[0] + V @ theta[1:])
print("手写与库函数的准确率", np.mean((p >= 0.5) == yv), clf.score(V, yv))
print("两组概率的最大差小于 0.0001",
      np.max(np.abs(p - clf.predict_proba(V)[:, 1])) < 1e-4)
q = scaler.transform([[6., 3.]])
print("第 1 类的概率", round(clf.predict_proba(q)[0, 1], 4))
```

```text
手写与库函数的准确率 1.0 1.0
两组概率的最大差小于 0.0001 True
第 1 类的概率 0.9313
```

两次拟合分别用梯度下降法和 L-BFGS 法，使用相同的训练样本、惩罚系数和截距约定。开头那朵花属于第 1 类的估计概率约为 $0.9313$。

把标准化公式代入 $z$，即可把斜率和截距换回厘米对应的坐标。令 $p=t$，等概率线满足

$$
w_1 x^{(1)}+w_2x^{(2)}+b=\log\frac{t}{1-t}.
$$

```python
u = np.linspace(4.1, 7.3, 200)
fig, ax = plt.subplots(figsize=(6.4, 4.1))
for c, color, mark in [(0, blue, "o"), (1, red, "^")]:
    ax.scatter(*Xt[yt == c].T, color=color, marker=mark, s=28, alpha=0.8)
w = theta[1:] / scaler.scale_
b = theta[0] - w @ scaler.mean_
for t, style in [(0.2, ":"), (0.5, "-"), (0.8, "--")]:
    v = (np.log(t/(1-t)) - b - w[0]*u) / w[1]
    ax.plot(u, v, ls=style, color=green, label=rf"$p={t}$")
ax.scatter(6, 3, marker="*", color="#172f43", s=100, zorder=5)
ax.set(xlim=(4.1, 7.3), ylim=(1.85, 4.6), xlabel=r"$x^{(1)}\;(\mathrm{cm})$",
       ylabel=r"$x^{(2)}\;(\mathrm{cm})$")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1), ncol=3, columnspacing=1.4)
plt.show()
```

![鸢尾花的三条等概率线，星号表示萼片长 6.0 厘米、宽 3.0 厘米的样本](/images/SLM_7/image-1.png)

蓝色圆点为第 0 类，橙色三角形为第 1 类。固定横坐标，沿竖直方向向上走，由于第二个斜率为负，$z$ 逐渐减小，属于第 1 类的概率也随之减小。三条直线平行，只是截距不同。

## 从二分类到最大熵模型

若 $Y$ 可以取 $K$ 个值，给第 $k$ 类一个分数 $z_k$，则

$$
P(Y=k\mid x)=\frac{e^{z_k}}{\sum_{\ell=1}^K e^{z_\ell}}.
$$

给所有分数同时减去 $z_K$，概率不变。因此可以把最后一类的分数固定为 0。当 $K=2$，两类的分数取 $0,z$，就回到了开头的式子。

### 特征约束

现在把输入换成天气。第 6 章给了 14 天的记录，每行依次是是否外出、天气、温度、湿度和是否有风。定义一个特征函数

$$
f(x,y)=I(\text{outlook}=\text{overcast},\ y=\text{yes}).
$$

逐行数一下，14 天中有 4 天满足条件，经验期望是 $4/14$。若用模型计算，应该先固定每天的天气，对两种结果求期望，再对 14 天取平均。

$$
\begin{aligned}
\widetilde E(f)&=\frac1N\sum_i f(x_i,y_i),\\
E_P(f)&=\frac1N\sum_i\sum_y P(y\mid x_i)f(x_i,y).
\end{aligned}
$$

要求各个特征的两种期望相等，还要满足 $\sum_y P(y\mid x)=1$。在这些限制下极大化条件熵

$$
H(P)=-\sum_x \widetilde P(x)\sum_y P(y\mid x)\log P(y\mid x).
$$

给特征约束引入乘子 $w_j$，给归一化约束引入只依赖于 $x$ 的乘子。对每一个 $P(y\mid x)$ 求偏导并令其为 0，整理得

$$
\log P(y\mid x)=\sum_j w_jf_j(x,y)+c(x).
$$

两边取指数，再将各类的概率相加，便可以消去 $c(x)$。

$$
\begin{aligned}
P_w(y\mid x)&=\frac{\exp(\sum_j w_j f_j(x,y))}{Z_w(x)},\\
Z_w(x)&=\sum_{y'}\exp\left(\sum_j w_j f_j(x,y')\right).
\end{aligned}
$$

### 用天气数据做一次迭代尺度实验

```python
rows = """no sunny hot high FALSE
no sunny hot high TRUE
yes overcast hot high FALSE
yes rainy mild high FALSE
yes rainy cool normal FALSE
no rainy cool normal TRUE
yes overcast cool normal TRUE
no sunny mild high FALSE
yes sunny cool normal FALSE
yes rainy mild normal FALSE
yes sunny mild normal TRUE
yes overcast mild high TRUE
yes overcast hot normal FALSE
no rainy mild high TRUE"""
D = np.array([r.split() for r in rows.splitlines()])
labels = np.array(["no", "yes"])
values = [(j, v) for j in range(4) for v in np.unique(D[:, j+1])]

def encode(X):
    return np.column_stack([(X[:, j] == v).astype(float) for j, v in values])

F = encode(D[:, 1:])
Y = (D[:, :1] == labels).astype(float)
print("四个属性共几种取值", F.shape[1])
print("每行激活几个特征", np.unique(F.sum(axis=1)))
```

```text
四个属性共几种取值 10
每行激活几个特征 [4.]
```

`F` 有 10 列，表示四个属性各自可能的取值。每行有四个 1，每个取值再分别和 `no`、`yes` 配对，权值矩阵就有 $10\times2$ 个元素。

每个样本与一个候选标签配对时，恰好有 $M=4$ 个特征被激活，可以使用广义迭代尺度法（GIS）同时更新各个参数。

$$
w_j^{(r+1)}=w_j^{(r)}
+\frac1M\log\frac{\widetilde E(f_j)}{E_{P_{w^{(r)}}}(f_j)}.
$$

这里有个小问题。四个阴天的记录全是 `yes`，所以“阴天且 `no`”的经验期望为 0，直接取对数会出错。下面把类别指示向量 $Y$ 换成 $(1-\varepsilon)Y+\varepsilon/2$，用平滑后的期望作约束，并试两种平滑程度。

```python
def gis(F, Y, eps=0.02, tol=1e-8):
    n, d = F.shape
    M = F.sum(axis=1)[0]
    W = np.zeros((d, Y.shape[1]))
    target = (1-eps)*Y + eps/Y.shape[1]
    empirical = F.T @ target / n
    for step in range(30000):
        P = softmax(F @ W, axis=1)
        expected = F.T @ P / n
        if np.max(np.abs(expected - empirical)) < tol:
            return W, step
        W += np.log(empirical / expected) / M
    raise RuntimeError("特征期望尚未达到指定精度")

x = np.array([["overcast", "mild", "high", "FALSE"]])
for eps in (0.02, 0.10):
    W, steps = gis(F, Y, eps=eps)
    prob = softmax(encode(x) @ W, axis=1)[0]
    print(f"{eps:.2f}  {steps:5d}  {prob[0]:.8f}  {prob[1]:.8f}")
```

```text
0.02  14468  0.00000342  0.99999658
0.10   1269  0.00353985  0.99646015
```

各列依次为 $\varepsilon$、迭代次数、预测 `no` 和 `yes` 的概率。两次都判断为 `yes`，给出的概率却不同。再看原始记录，阴天只出现过四次，接近 1 的计算结果并不能说明今后遇到阴天就一定外出。

> 鸢尾花与天气记录沿用《统计学习方法》第 6 章学习笔记中的算例。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
