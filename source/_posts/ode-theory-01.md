---
title: 常微分方程初值问题与数值解法
date: 2026-12-06 07:41:31
permalink: /2026/12/22/ode-theory-01/
updated: 2026-12-22 07:41:31
description: 从积分方程和 Lipschitz 条件说明初值问题的适定性，以线性初值问题建立网格与误差记号。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 1
cover: /images/ode/theory/01/cover.svg
---

把 $[0,1]$ 分成十个小区间，计算十次，能否得到一条近似的积分曲线？先要弄清楚给定的初值究竟确定了哪一条曲线。本节从初值问题的积分形式入手，讨论解的存在性、唯一性和对初值的连续依赖性。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 01 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 一阶常微分方程初值问题

设 $f(t,u)$ 在区域 $G=[0,T]\times\mathbb R$ 上连续，给定初值 $u_0$，求函数 $u=u(t)$ 满足

$$
\begin{cases}
\dfrac{\mathrm du}{\mathrm dt}=f(t,u), & 0<t\leqslant T,\\
u(0)=u_0.
\end{cases}
$$

右端 $f(t,u)$ 给出积分曲线经过点 $(t,u)$ 时的斜率。初值指定曲线经过的点。若解存在、唯一，并且对初值连续依赖，就称这个初值问题是**适定的**。

从 $0$ 到 $t$ 积分，得到

$$
u(t)=u_0+\int_0^t f(s,u(s))\,\mathrm ds.
$$

反过来，若连续函数 $u$ 满足此积分方程，由微积分基本定理，$u$ 可微且 $u'(t)=f(t,u(t))$。令 $t=0$ 又得到初值。两种写法是等价的。

## 为什么要加 Lipschitz 条件

> **定义　Lipschitz 条件**
>
> 若存在常数 $L\geqslant 0$，使得对任意 $t\in[0,T]$ 及 $v,w\in\mathbb R$ 都有
>
> $$
> |f(t,v)-f(t,w)|\leqslant L|v-w|,
> $$
>
> 就称 $f$ 关于第二个变量一致满足 Lipschitz 条件。

若 $f_u$ 存在且 $|f_u|\leqslant L$，由中值定理即可得到这个不等式。

**例 1　连续的右端也可能产生多条解曲线**

考虑 $u'=2\sqrt{|u|},\ u(0)=0$。对任意 $a\in[0,T]$，令

$$
u_a(t)=
\begin{cases}
0,&0\leqslant t\leqslant a,\\
(t-a)^2,&a<t\leqslant T.
\end{cases}
$$

在 $t=a$ 处左右导数都等于零，在其余各点也有 $u_a'=2\sqrt{|u_a|}$。因此每一个 $a$ 都给出一条解。再看

$$
\frac{|2\sqrt v-0|}{|v-0|}=\frac{2}{\sqrt v}\longrightarrow\infty
\quad(v\downarrow0).
$$

右端在零点附近不满足 Lipschitz 条件。这个例子说明只假定连续还不能保证唯一性。

## 存在唯一性和初值扰动估计

> **定理　解的存在唯一性与初值扰动估计**
>
> 设 $f$ 在 $G$ 上连续，且关于 $u$ 一致满足上述 Lipschitz 条件。则对任意 $u_0$，初值问题在 $[0,T]$ 上存在唯一解。若另一个解 $v$ 满足 $v(0)=v_0$，则
>
> $$
> |u(t)-v(t)|\leqslant e^{Lt}|u_0-v_0|.
> $$

**证明　第一步，构造一列逐次逼近。** 从常函数 $u^{[0]}(t)=u_0$ 开始，依次定义

$$
u^{[m+1]}(t)=u_0+\int_0^t f(s,u^{[m]}(s))\,\mathrm ds.
$$

方括号表示迭代次数。令 $M=\max_{0\leqslant s\leqslant T}|f(s,u_0)|$。先有 $|u^{[1]}(t)-u^{[0]}(t)|\leqslant Mt$，再由 Lipschitz 条件得到

$$
\begin{aligned}
|u^{[2]}(t)-u^{[1]}(t)|
&\leqslant L\int_0^t Ms\,\mathrm ds=\frac{MLt^2}{2!},\\
|u^{[m+1]}(t)-u^{[m]}(t)|
&\leqslant \frac{ML^m t^{m+1}}{(m+1)!}.
\end{aligned}
$$

最后一式由归纳法即得。把相邻两项的差相加，右端由收敛的数项级数控制，故 $u^{[m]}$ 在 $[0,T]$ 上一致收敛。记极限为 $u$。由 Lipschitz 条件，被积函数也一致收敛，取极限即得积分方程，解的存在性得证。

**第二步，估计两条解曲线之间的距离。** 将两个积分方程相减，记 $w(t)=|u(t)-v(t)|$，则

$$
w(t)\leqslant |u_0-v_0|+L\int_0^t w(s)\,\mathrm ds=:W(t).
$$

因为 $W'(t)=Lw(t)\leqslant LW(t)$，所以

$$
\frac{\mathrm d}{\mathrm dt}\big(e^{-Lt}W(t)\big)\leqslant0.
$$

从而 $w(t)\leqslant W(t)\leqslant e^{Lt}W(0)$。当 $u_0=v_0$ 时两解处处相等。当初值相差很小时，在固定区间上的最大偏差不超过 $e^{LT}|u_0-v_0|$。唯一性和连续依赖性同时得证。

这里采用了整个条带上的条件。若 $f$ 只在某个矩形内满足条件，还应确认解在所讨论的时间段内没有离开它。

## 例 2　贯穿本系列的线性初值问题

$$
u'=t^2+t-u,\qquad 0\leqslant t\leqslant1,\qquad u(0)=u_0.
$$

这里 $f_u=-1$，可取 $L=1$。方程两边乘 $e^t$，

$$
(e^tu)'=e^t(t^2+t)=\big[e^t(t^2-t+1)\big]'.
$$

积分并代入初值，得

$$
u(t;u_0)=t^2-t+1+(u_0-1)e^{-t}.
$$

![同一微分方程在三个初值下的积分曲线](/images/ode/theory/01/initial.png)

图中三条曲线分别从 $0,0.15,-0.15$ 出发。由精确解直接相减，

$$
|u(t;u_0)-u(t;v_0)|=e^{-t}|u_0-v_0|.
$$

本题的扰动随时间衰减，而定理给出的上界为 $e^t|u_0-v_0|$。取绝对值估计时丢掉了 $f_u$ 的负号，因此一般上界可能偏宽。

## 从积分曲线到网格函数

将 $[0,T]$ 等分为 $N$ 份，令

$$
h=\frac TN,\qquad t_n=nh,\qquad n=0,1,\ldots,N.
$$

记 $U_n=u(t_n)$ 为真解在节点上的值，$u_n$ 为数值解。由积分方程相减得

$$
U_{n+1}=U_n+\int_{t_n}^{t_{n+1}} f(s,u(s))\,\mathrm ds.
$$

即使 $U_n$ 已知，右端仍含一段未知曲线。把这段积分换成可计算的矩形面积或梯形面积，就得到最基本的递推公式。下一节从这一点以及 Taylor 展开、差商三个角度推导 Euler 方法。

## 配套数值实验

改变线性算例的初始值，比较两条积分曲线的距离与初始扰动的比值。

- Euler 方法与梯形公式　[MATLAB](/2026/12/21/ode-matlab-01/) · [Python](/2026/12/21/ode-python-01/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
