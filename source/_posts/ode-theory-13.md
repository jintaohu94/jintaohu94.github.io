---
title: 数值方法的绝对稳定性
date: 2026-12-18 07:41:43
permalink: /2026/12/22/ode-theory-13/
updated: 2026-12-22 07:41:43
description: 从试验方程和误差传播导出稳定函数，区分边界有界与严格衰减，说明步长如何受稳定域约束。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 13
cover: /images/ode/theory/13/cover.svg
---

方程 $u'=-100u$ 的真解迅速趋于零。若用显式 Euler 法取步长 $h=0.03$，每走一步，数值解却变号并扩大到原来的两倍。这个现象和 Euler 法在 $h\to0$ 时收敛并不矛盾。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 13 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 从试验方程出发

考虑标量线性试验方程

$$
u'=\lambda u,\qquad u(t_0)=u^0,\qquad \lambda\in\mathbb C.
$$

精确解为 $u(t)=u^0e^{\lambda(t-t_0)}$，沿网格有

$$
U_{n+1}=e^{\lambda h}U_n,\qquad |U_{n+1}|=e^{h\operatorname{Re}\lambda}|U_n|.
$$

当 $\operatorname{Re}\lambda<0$ 时，真解的模逐步衰减。设某一步的初值有扰动 $\delta$，则经过 $m$ 步，真解之间的差为 $e^{m\lambda h}\delta$。数值解会有同样的衰减性质吗？

对常用单步法，令 $z=h\lambda$，代入试验方程后可以写成

$$
u_{n+1}=R(z)u_n.
$$

$R$ 称为**稳定函数**或放大因子。若从第 $n$ 步开始的两次数值计算相差 $\delta_n$，以后采用同一格式且无新扰动，相减得到

$$
\delta_{n+1}=R(z)\delta_n,\qquad
\delta_{n+m}=R(z)^m\delta_n.
$$

因此只需考察一个复数的模。

## 绝对稳定域与边界

> **定义　绝对稳定域**
>
> 在方法有定义且各阶段方程可唯一求解的点上，记
>
> $$
> \mathcal S=\{z\in\mathbb C:|R(z)|\le1\},\qquad
> \mathcal S_{<}=\{z\in\mathbb C:|R(z)|<1\}.
> $$
>
> 以下画绝对稳定域时把边界画在内。若按“扰动逐步衰减”来表述，则须使用严格不等式。

| 条件 | 一个初始扰动在 $m$ 步后的表现 |
|---|---|
| $\lvert R(z)\rvert<1$ | 模趋于零 |
| $\lvert R(z)\rvert=1$ | 模保持不变，相位可能变化 |
| $\lvert R(z)\rvert>1$ | 非零扰动的模按几何级数增长 |

特别地，$R=-1$ 时误差正负交替，$R=1$ 时误差原样保留。判断稳定性时要同时说明是否要求扰动衰减。

> **定义　A-稳定性**
>
> 若绝对稳定域包含整个左半平面，即 $\operatorname{Re}z\le0$ 时均有 $|R(z)|\le1$，则称该方法是 A-稳定的。对于衰减型试验方程，A-稳定性消除了由这一稳定条件带来的步长上限。步长还要满足精度要求。

## 例 1　显式 Euler 法的允许步长

将 $u'=\lambda u$ 代入显式 Euler 公式，

$$
u_{n+1}=u_n+h\lambda u_n=(1+z)u_n.
$$

设 $\lambda=a+\mathrm ib$，其中 $a<0$。要使 $|1+h\lambda|<1$，须有

$$
\begin{aligned}
(1+ha)^2+h^2b^2&<1,\\
2ha+h^2(a^2+b^2)&<0.
\end{aligned}
$$

因 $h>0$，故允许的步长为

$$
0<h<-\frac{2a}{a^2+b^2}
=-\frac{2\operatorname{Re}\lambda}{|\lambda|^2}.
$$

若 $\lambda$ 为负实数，这就是 $0<h<2/|\lambda|$。若 $\lambda$ 为非零纯虚数，则 $|1+h\lambda|^2=1+h^2|\lambda|^2>1$，任意正步长都会放大振幅。

### 在复平面上怎样选步长

固定 $\lambda=-1+\mathrm i$，随 $h$ 增大，$z=h\lambda$ 从原点沿一条射线向外移动。$|1+z|=1$ 是圆心为 $-1$、半径为 $1$ 的圆。

![复特征值对应的步长射线与 Euler 稳定圆盘](/images/ode/theory/13/ray.png)

图中三个点的计算如下。

| 点 | $h$ | $z$ | $\lvert 1+z\rvert$ | 结果 |
|---|---:|---|---:|---|
| $z_1$ | $1/2$ | $-1/2+\mathrm i/2$ | $1/\sqrt2$ | 衰减 |
| $z_2$ | $1$ | $-1+\mathrm i$ | $1$ | 等幅旋转 |
| $z_3$ | $3/2$ | $-3/2+3\mathrm i/2$ | $\sqrt{10}/2$ | 增长 |

射线和圆周在原点以外的交点为 $z_2$。这与代入公式得到的步长上限 $h=1$ 一致。

## 例 2　每一步都有新误差时

若每一步都有新扰动 $\eta_{n+1}$，则误差方程为

$$
\delta_{n+1}=R(z)\delta_n+\eta_{n+1}.
$$

逐次代入得

$$
\delta_n=R^n\delta_0+\sum_{j=1}^nR^{n-j}\eta_j.
$$

设 $|\eta_j|\le\varepsilon$。若 $|R|<1$，则

$$
|\delta_n|\le |R|^n|\delta_0|
+\varepsilon\frac{1-|R|^n}{1-|R|}.
$$

若 $R=1$ 且每次 $\eta_j=\varepsilon$，则 $\delta_n=\delta_0+n\varepsilon$。可见临界点即使能保持单次扰动的模，也可能让以后加入的舍入误差不断积累。

## 收敛、绝对稳定与局部线性化

回到开头的方程。取 $h=0.03$ 时 $R=1-100h=-2$，取 $h=0.015$ 则 $R=-0.5$，振幅逐步减半。后者虽然稳定，真解的放大因子却是 $e^{-1.5}>0$，数值解仍出现了真解没有的交替变号。

第 12 节讨论在固定区间上让 $h\to0$。绝对稳定性固定 $z$，考察同一放大因子反复作用的结果。第 16 节还会讨论多步法在 $h\to0$、步数同时增多时对起步扰动的控制，这称为零稳定性。

对非线性标量方程 $u'=f(t,u)$，两条相邻解之差在一阶近似下满足 $\delta'=f_u(t,u(t))\delta$。在一步内冻结系数，取 $\lambda=f_u(t_n,u_n)$，可以借用稳定域估计步长。系数随时间变化时，这只是局部判断。对于方程组，还要考虑 Jacobian 矩阵的各个模态及其相互作用。

## 配套数值实验

把不同步长对应的复数标在稳定域上，再对照时间序列判断振幅的变化。

- 六种单步法的绝对稳定域　[MATLAB](/2026/12/21/ode-matlab-09/) · [Python](/2026/12/21/ode-python-09/)
- 步长的选择与数值稳定性　[MATLAB](/2026/12/21/ode-matlab-10/) · [Python](/2026/12/21/ode-python-10/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
