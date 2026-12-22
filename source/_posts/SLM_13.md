---
title: Lesson 13 监督学习方法总结
date: 2026-12-22 11:38:06
updated: 2026-12-22 13:44:35
description: 把感知机、近邻法、决策树、支持向量机和序列模型放在一起，按问题、模型、策略与算法对照，再用同一组分数比较四种损失。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 13
cover: /images/SLM_13/cover.svg
---

1. 监督学习中，给定输入 $x$，希望预测与之对应的输出 $y$。分类、回归和标注的差别首先在于输出是什么。
2. 朴素贝叶斯法和隐马尔可夫模型从联合分布出发。逻辑斯谛回归、条件随机场直接对条件分布建模。感知机和支持向量机可以直接给出分类决策。
3. 回到《概论》中讲的模型、策略和算法。模型规定可以学到什么函数，策略规定按什么标准比较，算法说明这个标准怎样落实到计算中。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch12-supervised-learning.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch12-supervised-learning.py)

前面几篇反复用同一批鸢尾花做实验。有的程序只分错一朵，有的得到了 100% 的准确率。把这些结果直接排个名合不合适？先把各节所用的输入、输出和学习方法理一遍，最后再把它们放在相同的样本划分上试一次。

## 1　适用问题

| 问题 | 输入 | 输出 | 前面用过的例子 |
|---|---|---|---|
| 回归 | 自变量或特征向量 | 连续数值 | 用多项式拟合带噪声的正弦曲线 |
| 分类 | 一朵花的测量值 | 一个品种 | 用萼片长、宽区分两种鸢尾花 |
| 标注 | 从左到右的观测序列 | 与各位置对应的标记序列 | 由红白球序列推测使用的盒子 |

每个位置有 $K$ 种标记，长度为 $T$ 的序列就有 $K^T$ 种候选结果。若相邻位置有关联，分别找每个位置上概率最大的标记，拼起来未必得到概率最大的整条序列。上一节的 111 和 121 正好说明了这一点。

## 2　模型

生成方法学习 $P(X,Y)$，由它求 $P(Y\mid X)$。判别方法直接学习 $P(Y\mid X)$ 或决策函数 $f(X)$。例如，测得某朵花的四个特征以后，朴素贝叶斯法比较各类的先验概率与类条件密度的乘积，逻辑斯谛回归直接给出属于某一类的概率。

| 方法 | 模型的主要形式 | 学习时做的计算 | 预测时做的计算 |
|---|---|---|---|
| 感知机 | 线性判别函数 | 在误分类点上更新权值 | 取线性函数的符号 |
| $k$ 近邻法 | 邻域上的局部规则 | 保存样本，可建立搜索树 | 找近邻并表决或平均 |
| 朴素贝叶斯法 | 先验分布与类条件分布 | 计数或按类估计参数 | 比较后验概率 |
| 决策树 | 特征空间的递归划分 | 选特征、分裂、剪枝 | 沿分支到达叶结点 |
| 逻辑斯谛回归、最大熵模型 | 对数线性条件分布 | 极大化条件似然，可加正则项 | 对各类分数作归一化 |
| 支持向量机 | 线性或核判别函数 | 求解带约束的凸二次规划 | 对支持向量的贡献求和 |
| AdaBoost | 基本分类器的加权和 | 前向分步拟合，调整样本权重 | 取加权和的符号 |
| 隐马尔可夫模型 | 状态与观测的联合分布 | 状态已知时计数，未知时可用 EM | 前向、后向或维特比递推 |
| 线性链条件随机场 | 给定输入的标记序列分布 | 比较经验特征计数与模型期望 | 计算边缘概率或最优路径 |

表里没有单独列出 EM 分类器。三枚硬币、高斯混合模型和隐马尔可夫模型的分布形式不同，含隐变量时却都能用 EM 估计参数。模型和求参数的算法要分开看。

## 3　学习策略

用 $\mathcal H$ 表示假设空间，$L$ 表示损失，$J(f)$ 衡量复杂度。一类常用的学习准则是

$$
\min_{f\in\mathcal H}\left\{\frac1N\sum_{i=1}^N
L(y_i,f(x_i))+\lambda J(f)\right\}.
$$

第一项为经验风险，第二项为正则项。回顾第一篇九次多项式拟合的例子，训练点几乎全部落在曲线上，可是曲线在点与点之间摆动得很厉害。对系数的平方和加以限制，就在控制后一项。

### 用函数间隔比较四种损失

设 $y\in\{-1,+1\}$，$f(x)$ 是取符号以前的实数分数，记 $z=yf(x)$。$z$ 为正表示分对，为负表示分错。这里约定落在边界上的点也计一次错误。

$$
\begin{aligned}
L_{0\text{-}1}(z)&=I(z\leqslant0),\\
L_{\mathrm{hinge}}(z)&=\max(0,1-z),\\
L_{\mathrm{log}}(z)&=\log_2(1+e^{-z}),\\
L_{\mathrm{exp}}(z)&=e^{-z}.
\end{aligned}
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

z = np.linspace(-1, 2, 1001)
hinge = np.maximum(0, 1-z)
logistic = np.logaddexp(0, -z)/np.log(2)
exponential = np.exp(-z)
fig, ax = plt.subplots(figsize=(6.65, 4.0))
ax.plot(z, hinge, color=blue, label="Hinge")
ax.plot(z, logistic, color=red, label="Logistic")
ax.plot(z, exponential, color=green, ls="--", label="Exponential")
ax.hlines([1, 0], [-1, 0], [0, 2], colors="#293745", lw=2, label="0–1")
ax.scatter([0, 0], [1, 0], s=36, facecolors=["#293745", "white"],
           edgecolors="#293745", zorder=4)
ax.set(xlim=(-1, 2), ylim=(-0.13, 2.9), xlabel=r"$z=yf(x)$", ylabel=r"$L(z)$")
ax.legend(loc="upper right")
plt.show()
```

![在同一个函数间隔下比较 0-1 损失、合页损失、逻辑斯谛损失和指数损失](/images/SLM_13/image.png)

程序里为什么把自然对数除以 $\log 2$？在 $z=0$ 处，$\log(1+e^{-z})=\log 2<1$。换成以 2 为底的对数以后，这条曲线恰好经过 $(0,1)$。当 $z\leqslant0$，三种代理损失都至少为 1，当 $z>0$，三者都非负，所以图中的三条曲线都是 0-1 损失的上界。

若目标中只有损失项，整体乘一个正常数不影响最小值点。若还加有正则项，要保持两项的相对大小，正则项的系数也要相应调整。

### 同样错一个样本

假定两次分类得到的函数间隔分别为

$$
z_A=(-0.1,1,1,1),\qquad z_B=(-2,1,1,1).
$$

```python
def losses(z):
    return np.array([(z <= 0).mean(), np.maximum(0, 1-z).mean(),
                     np.logaddexp(0, -z).mean()/np.log(2), np.exp(-z).mean()])

for z in [np.array([-0.1, 1., 1., 1.]), np.array([-2., 1., 1., 1.])]:
    print(losses(z).round(4))
```

```text
[0.25   0.275  0.6074 0.5522]
[0.25   0.75   1.1061 2.1232]
```

两行依次是 $A,B$ 的平均损失，列的顺序和上面的公式一致。第一列都是 $0.25$。第一个样本从刚分错变成错得很远以后，指数损失由约 $0.55$ 增至 $2.12$。再看图的右边，合页损失在 $z\geqslant1$ 时已经等于 0，继续增大这些样本的分数不会再减少这部分损失。

### 概率模型的负对数似然

对于条件概率模型，单个样本的损失可以写成 $-\log P_\theta(y\mid x)$。二分类逻辑斯谛回归采用 $\pm1$ 编码时，

$$
P_\theta(y\mid x)=\frac1{1+\exp[-yf(x)]}.
$$

取负对数就得到了前面逻辑斯谛损失的自然对数形式。若再给参数一个零均值、协方差为 $\tau^2 I$ 的高斯先验，负对数先验除去常数后就是 $\|\theta\|^2/(2\tau^2)$。这说明二次正则项也可以从最大后验估计得到。

## 4　学习算法

同样是极大化似然，求解方法也会不同。

- 高斯朴素贝叶斯法在类别已知时，把样本按类分开，各自计算均值和方差。
- 逻辑斯谛回归与条件随机场的对数似然可求导，可以用梯度法或拟牛顿法。在线性可分的二分类数据上，不加正则的逻辑斯谛回归可能沿某个方向不断增大权值，有限的极大似然估计未必存在。
- 支持向量机的对偶问题有等式约束，SMO 每次选两个乘子进行更新。
- ID3 每一步选当前信息增益最大的特征。AdaBoost 保持之前的项不动，再拟合一个新的基本分类器。两者都将一个大的选择问题分成逐步进行的小问题。

这里还要分清训练与预测。维特比算法给定参数以后找最优路径，Baum–Welch 算法给定观测以后更新参数。

## 5　让七种分类器使用同一份考卷

统一取前两种鸢尾花的前两个特征，把 100 个样本分为 5 份。每次取 4 份训练，余下 1 份验证。每个样本恰好作一次验证样本。把标准化放进 `Pipeline`，使均值和标准差每次仅由相应训练折计算。

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Perceptron, LogisticRegression
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import SVC
from sklearn.ensemble import AdaBoostClassifier

X, y = load_iris(return_X_y=True)
X, y = X[:100, :2], y[:100]
folds = list(StratifiedKFold(5, shuffle=True, random_state=42).split(X, y))
models = {
    "Perceptron": Perceptron(max_iter=1000, random_state=42),
    "3-NN": KNeighborsClassifier(n_neighbors=3),
    "Gaussian NB": GaussianNB(),
    "CART": DecisionTreeClassifier(max_depth=3, random_state=42),
    "Logistic": LogisticRegression(C=1., max_iter=1000),
    "Linear SVM": SVC(kernel="linear", C=1.),
    "AdaBoost": AdaBoostClassifier(n_estimators=30, learning_rate=0.5,
                                   random_state=42)
}
wrong = []
for name, model in models.items():
    pipe = make_pipeline(StandardScaler(), model)
    pred = cross_val_predict(pipe, X, y, cv=folds)
    a = np.array([np.mean(pred[v] == y[v]) for _, v in folds])
    wrong.append(pred != y)
    print(f"{name:12}  {a.mean():.3f}  {a.min():.2f}  {a.max():.2f}")
wrong = np.array(wrong)
```

```text
Perceptron    0.990  0.95  1.00
3-NN          0.990  0.95  1.00
Gaussian NB   0.980  0.95  1.00
CART          0.970  0.95  1.00
Logistic      0.990  0.95  1.00
Linear SVM    0.990  0.95  1.00
AdaBoost      0.960  0.95  1.00
```

三列数依次为五折准确率的平均值、最小值和最大值。每折只有 20 朵花，错一朵，准确率就从 1 降到 0.95。感知机、3 近邻、逻辑斯谛回归和线性支持向量机的平均准确率都是 0.99。它们错的是同一朵花吗？

```python
ids = np.flatnonzero(wrong.any(axis=0))
print("样本下标", ids)
print("分错它的模型数", wrong[:, ids].sum(axis=0))
fig, ax = plt.subplots(figsize=(6.45, 3.95))
for j in range(len(models)):
    ax.scatter(np.arange(len(ids)), np.full(len(ids), j), color="#d3e3ea",
               s=48, zorder=2)
    miss = np.flatnonzero(wrong[j, ids])
    ax.scatter(miss, np.full(len(miss), j), marker="x", color=red,
               linewidth=2.3, s=70, zorder=3)
ax.set_yticks(np.arange(len(models)), labels=list(models))
ax.set_xticks(np.arange(len(ids)), labels=ids)
ax.set(xlabel=r"$i$", xlim=(-0.55, len(ids)-0.45), ylim=(len(models)-0.45, -0.55))
plt.show()
```

```text
样本下标 [14 36 41 57 84]
分错它的模型数 [1 1 7 2 2]
```

![至少有一种方法误分的五个样本，叉号表示误分，圆点表示正确](/images/SLM_13/image-1.png)

下标为 41 的一列全是叉号。回到原始数据，看看这朵花的另外两个测量值。保持上面的五折划分不变，仍用三个近邻，再试一次。

```python
X4 = load_iris().data[:100]
pipe = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=3))
p4 = cross_val_predict(pipe, X4, y, cv=folds)
print("第 41 号样本", X4[41], "类别", y[41])
print("加入花瓣测量后", p4[41], "全部误分数", np.sum(p4 != y))
```

```text
第 41 号样本 [4.5 2.3 1.3 0.3] 类别 0
加入花瓣测量后 0 全部误分数 0
```

这朵花的萼片宽只有 2.3 厘米，花瓣却只有 1.3 厘米长、0.3 厘米宽。加入花瓣信息后，近邻法把它分对了。前面几个模型只差一两朵花的结果，也就有了一个更值得追问的问题，现有的特征有没有把两个品种的差别表示出来？

这次补充实验是在看过误分结果以后做的，适合解释这个例子。若要报告选好特征以后的泛化误差，还应在未用于选择特征的样本上检验。
