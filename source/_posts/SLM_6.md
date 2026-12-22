---
title: Lesson 6 决策树
date: 2026-12-22 11:25:06
updated: 2026-12-22 13:44:35
description: 15 条贷款申请记录里，先问年龄、工作还是住房？逐列计算信息增益，按 ID3 长出一棵树，再看剪枝会改变哪些判断。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 6
cover: /images/SLM_6/cover.svg
---

1. 分类决策树用内部结点表示特征检验，用分支表示检验结果，用叶结点表示类别。从根结点走到一个叶结点，就得到一条“如果……那么……”的规则。
2. 决策树的学习包括特征选择、树的生成和剪枝。ID3 用信息增益选择特征，C4.5 引入信息增益比，分类 CART 常用基尼指数选择二叉切分。
3. 训练样本分得越细，每个叶结点中的样本就越少。生成树以后还要考虑，保留一个分支所减少的误差是否值得增加这部分复杂度。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch05-decision-tree.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch05-decision-tree.py)

## 例 5.1　先问哪一个问题？

有 15 条贷款申请记录，已知申请人的年龄、是否有工作、是否有自己的房子和信贷情况。最后一列是这次申请的结果。我们想用尽可能少的提问来判断类别。

记四个特征依次为 $A_1,A_2,A_3,A_4$。先把原表中的“是”和“否”数一遍。

| 特征 | 取值 | 类别为是 | 类别为否 |
|---|---|---:|---:|
| 年龄 | 青年 / 中年 / 老年 | 2 / 3 / 4 | 3 / 2 / 1 |
| 有工作 | 是 / 否 | 5 / 4 | 0 / 6 |
| 有自己的房子 | 是 / 否 | 6 / 3 | 0 / 6 |
| 信贷情况 | 一般 / 好 / 非常好 | 1 / 4 / 4 | 4 / 2 / 0 |

问了“有没有自己的房子”以后，回答“有”的 6 条记录，类别全是“是”。回答“没有”的 9 条记录中，还有 3 条是“是”。怎样用一个数衡量这次提问的效果？

### 经验熵与条件熵

设 $D$ 中第 $k$ 类样本所占的比例为 $p_k$，约定 $0\log_2 0=0$。数据集的经验熵为

$$
H(D)=-\sum_{k=1}^Kp_k\log_2p_k.
$$

原表有 9 个“是”和 6 个“否”，所以

$$
\begin{aligned}
H(D)&=-\frac9{15}\log_2\frac9{15}-\frac6{15}\log_2\frac6{15}\\
&\approx0.9710.
\end{aligned}
$$

按特征 $A$ 分成 $D_1,\ldots,D_m$ 后，各组的熵应按样本数加权。以住房为例，记 $h(u)=-u\log_2u-(1-u)\log_2(1-u)$，则

$$
\begin{aligned}
H(D\mid A_3)
&=\sum_i\frac{|D_i|}{|D|}H(D_i)\\
&=\frac6{15}h(1)+\frac9{15}h(3/9)\\
&\approx0.5510.
\end{aligned}
$$

提问前后的熵之差就是信息增益，$g(D,A_3)=0.9710-0.5510=0.4200$ 比特。

```python
from collections import Counter
from math import log2

names = ["年龄", "有工作", "有自己的房子", "信贷情况"]
# 最后一列为类别，保留重复记录
rows = """青年 否 否 一般 否
青年 否 否 好 否
青年 是 否 好 是
青年 是 是 一般 是
青年 否 否 一般 否
中年 否 否 一般 否
中年 否 否 好 否
中年 是 是 好 是
中年 否 是 非常好 是
中年 否 是 非常好 是
老年 否 是 非常好 是
老年 否 是 好 是
老年 是 否 好 是
老年 是 否 非常好 是
老年 否 否 一般 否"""
D = [r.split() for r in rows.splitlines()]

def entropy(values):
    p = [n/len(values) for n in Counter(values).values()]
    return -sum(t * log2(t) for t in p)

def split(data, j):
    groups = {}
    for row in data:
        groups.setdefault(row[j], []).append(row)
    return groups

def gain(data, j):
    before = entropy([r[-1] for r in data])
    after = sum(len(g)/len(data) * entropy([r[-1] for r in g])
                for g in split(data, j).values())
    return before - after

for j, name in enumerate(names):
    print(name, f"{gain(D, j):.4f}")
```

```text
年龄 0.0830
有工作 0.3237
有自己的房子 0.4200
信贷情况 0.3630
```

四个值中住房最大，选 $A_3$ 作根结点。注意第 1 行和第 5 行的内容完全相同，这里每一行都是一次观测，去重会改变上面的概率。

## 例 5.3　用 ID3 生成决策树

“有房子”的 6 个样本已经同类，直接生成叶结点。再看“没有房子”的 9 个样本。其中有工作的 3 人全部属于“是”，其余 6 人全部属于“否”。再问一次有没有工作，条件熵就减到了 0。

```python
def id3(data, cols, eps=0.1):
    counts = Counter(r[-1] for r in data)
    default = counts.most_common(1)[0][0]
    if len(counts) == 1 or not cols:
        return default
    j = max(cols, key=lambda k: gain(data, k))
    if gain(data, j) < eps:
        return default
    rest = [k for k in cols if k != j]
    children = {v: id3(g, rest, eps) for v, g in split(data, j).items()}
    return j, default, children

def predict(tree, x):
    while isinstance(tree, tuple):
        j, fallback, children = tree
        tree = children.get(x[j], fallback)
    return tree

tree = id3(D, list(range(4)))
print(predict(tree, ["老年", "否", "否", "一般"]))
print("正确分类的记录数", sum(predict(tree, r[:-1]) == r[-1] for r in D))
```

```text
否
正确分类的记录数 15
```

程序将内部结点记为 `(特征下标, 本结点多数类, 子树字典)`。每次递归只从候选特征中删除已用过的下标，原始数据的列序保持不变。遇到训练时未见过的取值，就返回当前结点的多数类。

这里长出的两个内部结点恰好都只有“是”和“否”两个分支。下面按这一特点画图，用 1 表示“是”，0 表示“否”。一般的 ID3 树允许一个结点有多个分支。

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

fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.set(xlim=(0, 10), ylim=(-0.5, 5))
ax.axis("off")

def draw(node, pos, dx):
    x, y = pos
    if isinstance(node, tuple):
        j, _, children = node
        for sign, key in [(-1, "否"), (1, "是")]:
            u, v = x + sign*dx, y - 1.9
            ax.plot([x, u], [y, v], color="#8298a0", lw=1.6, zorder=1)
            ax.text((x+u)/2+sign*0.33, (y+v)/2+0.08, str(int(sign > 0)),
                    ha="center", va="center", color="#344c58")
            draw(children[key], (u, v), dx*0.64)
        text, color = rf"$A_{j+1}$", blue
    else:
        text = rf"$Y={int(node == '是')}$"
        color = green if node == "是" else red
    ax.text(x, y, text, color="white", ha="center", va="center", size=15,
            bbox=dict(boxstyle="round,pad=0.48", facecolor=color, edgecolor="none"))

draw(tree, (5.2, 4.25), 2.55)
plt.show()
```

![根据十五条记录生成的 ID3 决策树，分支 0 和 1 分别表示否和是](/images/SLM_6/image.png)

图中的 $A_3$ 是住房，$A_2$ 是工作。用原例中的“老年、否、否、一般”试一试。先沿 $A_3=0$ 向左，再沿 $A_2=0$ 向左，到达 $Y=0$。这一条路径中没有用到年龄和信贷情况。

## 信息增益比和基尼指数

如果再给每条记录编一个互不相同的序号，用序号分组，每组恰好一个人，条件熵也会变成 0。但下一位申请人会拿到一个从未见过的序号。

信息增益倾向于选择取值较多的特征。C4.5 考虑划分本身带来的信息量

$$
\begin{aligned}
H_A(D)&=-\sum_{i=1}^m\frac{|D_i|}{|D|}
\log_2\frac{|D_i|}{|D|},\\
g_R(D,A)&=\frac{g(D,A)}{H_A(D)}.
\end{aligned}
$$

分母按**特征取值**分组，$H(D)$ 则按**类别**分组。本例中住房恰好分成 6 人和 9 人，两个熵碰巧相同。改看年龄，三组各有 5 人，分母就是 $\log_2 3$。只有一个取值的特征没有切分作用，分母为 0 时跳过。

分类 CART 常用的基尼指数为

$$
\operatorname{Gini}(D)=1-\sum_k p_k^2.
$$

从当前结点按类别比例独立抽两次，抽到不同类别的概率就是这个数。按住房切分后，加权基尼指数为

$$
\frac6{15}\times0+\frac9{15}
\left[1-\left(\frac39\right)^2-\left(\frac69\right)^2\right]
=\frac4{15}.
$$

在候选二叉切分中，取切分后加权基尼指数最小的一个。

## 剪枝

设 $R(T)$ 为所有叶结点误分类的样本总数，$|T|$ 表示叶结点数。给每个叶结点加上代价 $\alpha$，比较

$$
R_\alpha(T)=R(T)+\alpha |T|.
$$

上面的树有 3 个叶结点，代价为 $3\alpha$。若剪掉询问工作的子树，直接把无房的 9 人判成“否”，会错 3 人，代价变为 $3+2\alpha$。只比较这两棵树，$\alpha>3$ 时会选择剪枝。若继续考虑把整棵树缩成根结点，还要比较 $6+\alpha$。

## scikit-learn 实例

鸢尾花的特征是连续量，树可以问“萼片长是否小于等于某个数”。下面直接限制树的最大深度，观察允许多问几次以后，分类区域怎样改变。

```python
import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True)
Xt, Xv, yt, yv = train_test_split(
    X[:100, :2], y[:100], test_size=0.3, stratify=y[:100], random_state=42
)
fig, axes = plt.subplots(1, 2, figsize=(7.2, 3.5), sharex=True, sharey=True)
u, v = np.meshgrid(np.linspace(4, 7.3, 301), np.linspace(1.8, 4.6, 241))
for ax, depth in zip(axes, [1, 3]):
    clf = DecisionTreeClassifier(criterion="gini", max_depth=depth, random_state=42)
    clf.fit(Xt, yt)
    print(depth, clf.get_n_leaves(), round(clf.score(Xt, yt), 3),
          round(clf.score(Xv, yv), 3))
    z = clf.predict(np.c_[u.ravel(), v.ravel()]).reshape(u.shape)
    ax.contourf(u, v, z, levels=[-0.5, 0.5, 1.5], colors=[blue, red], alpha=0.10)
    ax.contour(u, v, z, levels=[0.5], colors="#29475b", linewidths=1.5)
    for k, c, m in [(0, blue, "o"), (1, red, "^")]:
        ax.scatter(*Xt[yt == k].T, color=c, s=22, marker=m)
    ax.set(xlabel=r"$x^{(1)}\;(\mathrm{cm})$", title=rf"$d={depth}$")
axes[0].set_ylabel(r"$x^{(2)}\;(\mathrm{cm})$")
plt.show()
```

```text
1 2 0.914 0.833
3 5 1.0 0.933
```

![同一训练集上最大深度为 1 和 3 的分类树，圆点和三角形为两类训练样本](/images/SLM_6/image-1.png)

输出的四列依次为深度上限、叶结点数、训练准确率和测试准确率。左图只切了一刀，右图又沿着坐标轴切了几次。右图在训练集上已经全对，测试集上仍有 2 朵花被分错。

`max_depth` 在树生长时限制深度。若要比较生成以后再剪去子树的结果，可以考察 `ccp_alpha`，它使用按样本权重归一化的叶结点不纯度，数值不能直接套用前面按人数计算的 3。

> 例 5.1 和例 5.3 中的 15 条贷款申请记录取自《统计学习方法》第 5 章。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
