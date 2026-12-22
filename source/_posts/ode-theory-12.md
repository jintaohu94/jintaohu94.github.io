---
title: 单步法的相容性与收敛性
date: 2026-12-17 07:41:42
permalink: /2026/12/22/ode-theory-12/
updated: 2026-12-22 07:41:42
description: 在增量函数连续和 Lipschitz 条件下证明相容与收敛的等价性，并说明一阶精度所需的附加条件。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 12
cover: /images/ode/theory/12/cover.svg
---

把步长取得越来越小，差分方程能否逼近原来的微分方程？用差分方程算出的整列数值解，能否逼近原初值问题的解？前一个问题是相容性，后一个问题是收敛性。下面说明在什么条件下二者等价。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 12 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 两个问题的数学表述

考虑初值问题及其单步离散格式

$$
\begin{aligned}
u'&=f(t,u),\qquad u(a)=u^0,\qquad a\le t\le b,\\
u_{n+1}&=u_n+h\Phi(t_n,u_n,h),\qquad t_n=a+nh.
\end{aligned}
$$

假定所考察的各初值问题都有唯一解，$f$ 连续。增量函数 $\Phi$ 可连续延拓到 $h=0$。以下定义针对所有允许的起点和初值，估计在任一固定的有限解区间上进行。

> **定义 1　相容性**
>
> 若在所讨论的区域内
>
> $$
> \Phi(t,v,0)=f(t,v),
> $$
>
> 则称单步法与原方程相容。

> **定义 2　收敛性**
>
> 取 $h=(b-a)/N$，当 $h\to0$ 时，若起始误差 $e_0=u(a)-u_0\to0$ 总能推出
>
> $$
> \max_{0\le n\le N}|e_n|
> =\max_{0\le n\le N}|u(t_n)-u_n|\longrightarrow0,
> $$
>
> 则称单步法在该区间上一致收敛。特别地，固定时刻 $t>a$ 并取 $h=(t-a)/n$，就有 $u_n\to u(t)$。

## 用局部截断误差表示相容性

沿真解曲线记

$$
\tau(t,h)=\frac{u(t+h)-u(t)}h-\Phi(t,u(t),h).
$$

由微分方程的积分形式，

$$
\begin{aligned}
\tau(t,h)
={}&\int_0^1\big[f(t+sh,u(t+sh))-f(t,u(t))\big]\,\mathrm ds\\
&+f(t,u(t))-\Phi(t,u(t),h).
\end{aligned}
$$

若方法相容，第一行由 $u'$ 的一致连续性趋于零，第二行由 $\Phi$ 在解曲线附近紧集上的一致连续性趋于零。故 $\max_{a\le t\le b-h}|\tau(t,h)|\to0$。

反过来，任取一点 $(t,v)$，考虑从此点出发的解。若 $\tau(t,h)\to0$，则差商趋于 $u'(t)=f(t,v)$，又由 $\Phi$ 的连续性知 $\Phi(t,v,0)=f(t,v)$。这说明相容性也可以用 $d(t,h)=h\tau(t,h)=o(h)$ 来刻画。

## 相容性和收敛性的等价定理

> **定理　相容性与收敛性的等价性**
>
> 设 $\Phi$ 连续，且对 $0\le h\le h_0$ 一致满足
>
> $$
> |\Phi(t,v,h)-\Phi(t,w,h)|\le L|v-w|.
> $$
>
> 则单步法对所有允许的初值问题收敛的充要条件是它与原方程相容。

### 充分性

由真解满足的带残差方程减去数值格式，

$$
e_{n+1}=e_n+h\big[\Phi(t_n,U_n,h)-\Phi(t_n,u_n,h)\big]+h\tau(t_n,h).
$$

记 $\tau_*=\max_n|\tau(t_n,h)|$。取绝对值并递推，得到

$$
\begin{aligned}
|e_n|&\le (1+hL)^n|e_0|+h\tau_*\sum_{j=0}^{n-1}(1+hL)^j\\
&\le e^{L(b-a)}\big[|e_0|+(b-a)\tau_*\big].
\end{aligned}
$$

由相容性知 $\tau_*\to0$，又 $e_0\to0$，右端与 $n$ 无关，故数值解一致收敛。

### 必要性

取精确初值，从任意 $a,u^0$ 出发。固定 $x>a$，令 $h=(x-a)/N$。对差分方程从 $0$ 到 $N-1$ 求和，

$$
u_N-u_0=h\sum_{j=0}^{N-1}\Phi(t_j,u_j,h).
$$

由收敛性，左端趋于 $u(x)-u(a)$。右端先把 $u_j$ 换成 $U_j$，这一步产生的差不超过

$$
hL\sum_{j=0}^{N-1}|e_j|\le L(x-a)\max_j|e_j|\longrightarrow0.
$$

再把 $\Phi(t_j,U_j,h)$ 换成 $\Phi(t_j,U_j,0)$，由一致连续性，所引起的差也趋于零。剩下的和式是 Riemann 和，故

$$
u(x)-u(a)=\int_a^x\Phi(s,u(s),0)\,\mathrm ds.
$$

对 $x$ 求导，得 $\Phi(x,u(x),0)=u'(x)=f(x,u(x))$。令 $x$ 趋于起点，由起点与初值的任意性得到整个区域上的相容性。证毕。

这里先求和再取极限很重要。仅从 $u_n\to U_n$ 出发，无法直接断言 $(u_{n+1}-u_n)/h$ 趋于真解导数，因为分母也在趋于零。

## 相容是否就有一阶精度

> **命题　相容性与一阶精度**
>
> 再假设 $u\in C^2$，且 $\partial_h\Phi$ 在所考察的解曲线附近有界，则相容等价于至少具有一阶精度。

**必要性**　若局部残差为 $O(h^{p+1})$，其中 $p\ge1$，则

$$
\frac{u(t+h)-u(t)}h=\Phi(t,u(t),h)+O(h^p).
$$

令 $h\to0$ 即得 $\Phi(t,u(t),0)=f(t,u(t))$。

**充分性**　由 Taylor 公式和关于 $h$ 的中值估计，

$$
\begin{aligned}
u(t+h)-u(t)&=hf(t,u(t))+O(h^2),\\
h\Phi(t,u(t),h)&=h\Phi(t,u(t),0)+O(h^2).
\end{aligned}
$$

相容性使两式的一次项抵消，所以 $d(t,h)=O(h^2)$。再用上面的误差估计，若 $e_0=O(h)$，则整体误差也是 $O(h)$。证毕。

![相容性、收敛性与至少一阶精度之间的逻辑关系](/images/ode/theory/12/logic.png)

图中上方两项分别为相容和收敛，下方是至少一阶的局部精度条件。I 表示连续性、对状态变量的一致 Lipschitz 条件以及对所有初值问题考察收敛性。II 表示在连续性的基础上，真解二阶光滑且 $\partial_h\Phi$ 有界。每条连线上的标记给出了相应等价关系的充分假设。

## 反例　相容但达不到一阶

取 $u'=0,\ u(0)=0$，在 $[0,1]$ 上用

$$
u_{n+1}=u_n+h\sqrt h.
$$

这里 $\Phi(t,v,h)=\sqrt h$ 连续，对 $v$ 的 Lipschitz 常数为零，且 $\Phi(t,v,0)=0$。方法相容。取 $N=1/h$，则

$$
u_N=Nh\sqrt h=\sqrt h,\qquad |e_N|=h^{1/2}.
$$

若改用 $\Phi=h$，则 $|e_N|=h$。

![相容单步法在两种步长正则性下的收敛速度](/images/ode/theory/12/consistency.png)

在对数坐标下，两条线的斜率分别为 $-1/2$ 和 $-1$。第一种方法在 $h=0$ 附近的 $\partial_h\Phi=1/(2\sqrt h)$ 无界。相容性在这里保证了误差趋于零，收敛速度还要看增量函数随步长变化得有多快。

## 配套数值实验

用不同阶的方法做网格加密实验，比较相容性所保证的误差极限和测得的收敛速度。

- 网格加密与收敛阶估计　[MATLAB](/2026/12/21/ode-matlab-02/) · [Python](/2026/12/21/ode-python-02/)
- 经典四阶 Runge-Kutta 方法　[MATLAB](/2026/12/21/ode-matlab-03/) · [Python](/2026/12/21/ode-python-03/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
