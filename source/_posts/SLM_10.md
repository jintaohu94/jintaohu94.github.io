---
title: Lesson 10 EM 算法及其推广
date: 2026-12-22 11:32:52
updated: 2026-12-22 13:44:35
description: 只记下十次抛硬币的结果，能反推出三枚硬币各自的正面概率吗？从两组初值手算 E 步和 M 步，解释相同似然背后的不同解。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 10
cover: /images/SLM_10/cover.svg
---

1. 含有隐变量的概率模型中，我们只观测到 $Y$，还缺少一部分数据 $Z$。直接极大化观测数据的对数似然 $\ell(\theta)=\log P(Y\mid\theta)$ 有时很困难。
2. EM 算法交替进行两步。E 步用当前参数计算隐变量的后验分布，求完全数据对数似然的条件期望。M 步对参数极大化这个期望。
3. 每次迭代后观测数据的似然不会减小。仅凭似然不再变化，还不能判定找到了唯一的一组参数。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch09-em.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch09-em.py)

## 三枚硬币

把一枚硬币抛 10 次，出现 6 次正面。若每次正面概率为 $r$，记录下来的这个特定次序的概率是 $r^6(1-r)^4$。把记录固定，把 $r$ 当作变量，同一个式子就是关于 $r$ 的似然函数。

现在准备三枚硬币 $A,B,C$。每次先掷 $A$，若为正面就掷 $B$，否则掷 $C$。只记下第二次投掷的结果，正面记 1，反面记 0。每轮都重新掷 $A$。第 9 章给出的记录为

$$
Y=(1,1,0,1,0,0,1,0,1,1).
$$

设 $A,B,C$ 出现正面的概率依次为 $\pi,p,q$，记 $\theta=(\pi,p,q)$。第 $i$ 轮选到 $B$ 记为 $z_i=1$，选到 $C$ 记为 $z_i=0$。这些 $z_i$ 没有记下来，构成隐变量 $Z$。

### 观测数据的似然

记 $b_i(u)=u^{y_i}(1-u)^{1-y_i}$。对两种选择求和，得到

$$
P(Y\mid\theta)=\prod_{i=1}^n
\left[\pi b_i(p)+(1-\pi)b_i(q)\right].
$$

取对数后，括号里面仍是两项相加。若知道每次抛的是哪一枚硬币，完全数据的对数似然就可以拆开。

$$
\begin{aligned}
&\log P(Y,Z\mid\theta)\\
&=\sum_i z_i[\log\pi+\log b_i(p)]\\
&\quad+\sum_i(1-z_i)[\log(1-\pi)+\log b_i(q)].
\end{aligned}
$$

## E 步

用上标 $(t)$ 表示第 $t$ 次迭代得到的参数。根据贝叶斯公式，第 $i$ 轮使用硬币 $B$ 的后验概率为

$$
\gamma_i^{(t)}
=\frac{\pi^{(t)}b_i(p^{(t)})}
{\pi^{(t)}b_i(p^{(t)})+(1-\pi^{(t)})b_i(q^{(t)})}.
$$

因为 $z_i$ 只有 0、1 两个取值，它的条件期望正好是 $\gamma_i^{(t)}$。把完全数据对数似然中的 $z_i$ 换成这个数，就得到了

$$
\begin{aligned}
&Q(\theta,\theta^{(t)})\\
&\quad=\sum_Z P(Z\mid Y,\theta^{(t)})\log P(Y,Z\mid\theta).
\end{aligned}
$$

注意有两组参数。用旧参数算出来的权重固定不动，下面要调整的是对数里的 $\theta$。

## M 步

略去迭代上标，先取出 $Q$ 中含 $p$ 的部分。

$$
Q_p=\sum_i\gamma_i[y_i\log p+(1-y_i)\log(1-p)].
$$

对 $p$ 求导，令 $\sum_i\gamma_i[y_i/p-(1-y_i)/(1-p)]=0$，得到加权的正面频率。对另外两个参数做同样的计算，有

$$
\begin{aligned}
\pi^{(t+1)}&=\frac1n\sum_i\gamma_i,\\
p^{(t+1)}&=\frac{\sum_i\gamma_i y_i}{\sum_i\gamma_i},\\
q^{(t+1)}&=\frac{\sum_i(1-\gamma_i)y_i}{\sum_i(1-\gamma_i)}.
\end{aligned}
$$

第三式的分子很好记。只有 $y_i=1$ 的那几轮才贡献正面次数，每次按选到 $C$ 的概率 $1-\gamma_i$ 计数。

### 代入两组初值

先取 $\theta^{(0)}=(0.5,0.5,0.5)$，无论出现正面还是反面，都有 $\gamma_i=0.5$。于是 $\pi^{(1)}=0.5$，$p^{(1)}=q^{(1)}=3/5$。

再取 $(0.4,0.6,0.7)$。看到正面时，选到 $B$ 的概率为 $0.24/0.66=4/11$，看到反面时为 $0.16/0.34=8/17$。按六次正面、四次反面代入上式即可。

```python
import numpy as np

y = np.array([1, 1, 0, 1, 0, 0, 1, 0, 1, 1])

def mean_coin(theta):
    pi, p, q = theta
    return pi*p + (1-pi)*q

def loglik(y, theta):
    r = mean_coin(theta)
    return y.sum()*np.log(r) + (len(y)-y.sum())*np.log1p(-r)

def em_step(y, theta):
    pi, p, q = theta
    b = pi * np.where(y == 1, p, 1-p)
    c = (1-pi) * np.where(y == 1, q, 1-q)
    gamma = b / (b+c)
    theta_new = (gamma.mean(), gamma @ y / gamma.sum(),
                 (1-gamma) @ y / (1-gamma).sum())
    return theta_new, gamma

for theta in [(0.5, 0.5, 0.5), (0.4, 0.6, 0.7)]:
    for k in range(3):
        print(k, *(f"{v:.5f}" for v in (*theta, mean_coin(theta), loglik(y, theta))))
        theta, gamma = em_step(y, theta)
```

```text
0 0.50000 0.50000 0.50000 0.50000 -6.93147
1 0.50000 0.60000 0.60000 0.60000 -6.73012
2 0.50000 0.60000 0.60000 0.60000 -6.73012
0 0.40000 0.60000 0.70000 0.66000 -6.80833
1 0.40642 0.53684 0.64324 0.60000 -6.73012
2 0.40642 0.53684 0.64324 0.60000 -6.73012
```

各列依次为迭代次数、$\pi,p,q$、总的正面概率 $r$ 和对数似然。第二次更新时，两组参数各自都不动了。仔细看最后两列，两次实验得到的数竟然完全相同。

## 为什么第一步就停住了？

每轮只留下一个 0 或 1，观察到正面的概率为

$$
r=\pi p+(1-\pi)q.
$$

把观测似然重新整理，就回到了开头的一枚硬币。

$$
\begin{aligned}
\ell(r)&=6\log r+4\log(1-r),\\
\ell'(r)&=\frac6r-\frac4{1-r}.
\end{aligned}
$$

令导数等于 0 得 $\widehat r=0.6$。再把 M 步的三个式子代回去，发现只要两组权重之和都非零，

$$
\begin{aligned}
&r^{(t+1)}
=\pi^{(t+1)}p^{(t+1)}
+(1-\pi^{(t+1)})q^{(t+1)}\\
&\quad=\frac{\sum_i\gamma_i y_i+\sum_i(1-\gamma_i)y_i}{n}\\
&\quad=\frac1n\sum_i y_i.
\end{aligned}
$$

所以这个实验不论从哪组内部初值出发，更新一次以后，总的正面概率就等于样本频率了。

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

r = np.linspace(0.05, 0.95, 401)
fig, axes = plt.subplots(1, 2, figsize=(7.4, 3.45), layout="constrained")
axes[0].plot(r, 6*np.log(r)+4*np.log1p(-r), color=blue)
axes[0].axvline(0.6, color=green, ls="--", lw=1.2)
axes[0].scatter(0.6, 6*np.log(0.6)+4*np.log(0.4), color=red, zorder=3)
axes[0].set(xlabel=r"$r$", ylabel=r"$\ell(r)$")
p, q = np.meshgrid(r, r)
u = (p+q)/2
ell = 6*np.log(u) + 4*np.log1p(-u)
axes[1].contourf(p, q, ell, levels=15, cmap="Blues")
axes[1].plot([0.25, 0.95], [0.95, 0.25], color=red)
axes[1].scatter([0.4, 0.6, 0.8], [0.8, 0.6, 0.4], c="white",
                edgecolors=red, linewidths=1.5, zorder=3)
axes[1].set(xlabel=r"$p$", ylabel=r"$q$", title=r"$\pi=0.5$", aspect="equal")
plt.show()
```

![左图为关于总正面概率的对数似然，右图为固定选择概率后的等高线](/images/SLM_10/image.png)

当 $\pi=0.5$ 时，右图红线上的点都满足 $p+q=1.2$。例如 $(0.4,0.8)$ 和 $(0.6,0.6)$，只看这列 0 和 1，无法区分两种机制。这就是参数不可辨识。即使再记录很多次同样的试验，也只能把 $r$ 估得更准。

## 为什么 EM 迭代不会降低似然？

取隐变量上的任意分布 $s(Z)$，定义

$$
\mathcal F(s,\theta)=
\sum_Z s(Z)\log\frac{P(Y,Z\mid\theta)}{s(Z)}.
$$

用 $P(Y,Z\mid\theta)=P(Y\mid\theta)P(Z\mid Y,\theta)$ 展开，得

$$
\ell(\theta)=\mathcal F(s,\theta)
+D_{\mathrm{KL}}\!\left(s\,\|\,P(Z\mid Y,\theta)\right).
$$

相对熵非负，所以 $\mathcal F$ 是下界。E 步取 $s_t=P(Z\mid Y,\theta^{(t)})$，此时相对熵为 0。固定 $s_t$ 后，$\mathcal F$ 与 $Q$ 只差一个与新参数无关的熵项。因此

$$
\begin{aligned}
\ell(\theta^{(t+1)})
&\geqslant\mathcal F(s_t,\theta^{(t+1)})\\
&\geqslant\mathcal F(s_t,\theta^{(t)})=\ell(\theta^{(t)}).
\end{aligned}
$$

第二个不等式只需要新参数使 $Q$ 不减。若每一步只改进 $Q$ 而不要求精确取得最大值，就是广义 EM（GEM）的做法。一般情形下，上面的证明没有保证到达全局最大点。

## 高斯混合模型

在朴素贝叶斯一节中，知道每朵花的品种，求均值时按类别分组就可以了。现在把品种一列遮住，只给出 100 个花瓣长度，假定来自两个正态总体。

E 步计算每朵花属于第 $k$ 个成分的概率 $\gamma_{ik}$。M 步令 $N_k=\sum_i\gamma_{ik}$，按下式更新。

$$
\begin{aligned}
\pi_k&=\frac{N_k}{n},\\
\mu_k&=\frac{\sum_i\gamma_{ik}x_i}{N_k},\\
\sigma_k^2&=\frac{\sum_i\gamma_{ik}(x_i-\mu_k)^2}{N_k}.
\end{aligned}
$$

```python
from scipy.stats import norm
from sklearn.datasets import load_iris

x = load_iris().data[:100, 2]       # 忽略类别，只取花瓣长
weight = np.array([0.5, 0.5])
mu, var = np.array([2., 3.]), np.array([1., 1.])
trajectory = []

def joint(u, weight, mu, var):
    return weight * norm.pdf(u[:, None], loc=mu, scale=np.sqrt(var))

for _ in range(200):
    a = joint(x, weight, mu, var)
    total = a.sum(axis=1)
    trajectory.append(np.log(total).sum())
    if len(trajectory) > 1 and abs(trajectory[-1]-trajectory[-2]) < 1e-9:
        break
    resp = a / total[:, None]                      # E 步
    Nk = resp.sum(axis=0)
    weight = Nk / len(x)                          # M 步
    mu = (resp.T @ x) / Nk
    var = (resp * (x[:, None]-mu)**2).sum(axis=0) / Nk
    var = np.maximum(var, 1e-6)

print("混合权重", weight.round(3))
print("均值", mu.round(3), "标准差", np.sqrt(var).round(3))
print("对数似然", np.round(trajectory, 3))
assert np.all(np.diff(trajectory) >= -1e-8)
```

```text
混合权重 [0.5 0.5]
均值 [1.462 4.26 ] 标准差 [0.172 0.465]
对数似然 [-190.317 -173.199 -162.265 -122.727  -87.064  -84.906  -84.906  -84.906]
```

```python
u = np.linspace(0.4, 6., 601)
a = joint(u, weight, mu, var)
fig, ax = plt.subplots(figsize=(6.5, 3.65))
ax.hist(x, bins=np.arange(0.7, 5.61, 0.2), density=True,
        color="#dce5e7", edgecolor="white")
for j, c in enumerate((blue, red)):
    ax.fill_between(u, a[:, j], color=c, alpha=0.36,
                    label=rf"$\pi_{j+1}p_{j+1}(x)$")
ax.plot(u, a.sum(axis=1), color="#283f52", lw=1.7, label=r"$p(x)$")
ax.set(xlim=(0.4, 6), xlabel=r"$x\;(\mathrm{cm})$", ylabel=r"$p(x)$")
ax.legend(loc="upper right")
plt.show()
```

![不使用品种标签，由花瓣长度拟合出的两个高斯成分与混合密度](/images/SLM_10/image-1.png)

图中每块彩色区域的面积等于相应的混合权重。两个成分的均值约为 1.46 厘米和 4.26 厘米。这次用的是前 100 朵花的全部花瓣长度，和前面按品种取一部分训练样本计算的均值略有出入。

程序给方差设置了一个很小的下限，防止某个成分只贴住一个数据点时方差趋于 0。若把初始的两个均值、方差和权重都设成相同的值，两个成分会怎样变化？从 E 步开始看，每个样本的两份权重完全相等，下一轮仍然无法把它们分开。

> 三硬币实验的观测数据和两组初值沿用《统计学习方法》第 9 章学习笔记中的设置。 [算例来源](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/REFERENCES.md)
