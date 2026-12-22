---
title: 常用单步法的稳定性分析
date: 2026-12-19 07:41:44
permalink: /2026/12/22/ode-theory-14/
updated: 2026-12-22 07:41:44
description: 逐一求出 Euler、改进 Euler、梯形公式和经典 RK4 的稳定函数与稳定区间，并比较隐式方法的衰减性质。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 14
cover: /images/ode/theory/14/cover.svg
---

把几种单步法都用于 $u'=\lambda u$，就能在同一个复平面上比较步长限制。下面逐个求出稳定函数，先看负实轴能走多远，再看衰减很快的分量在一步之后还剩多少。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 14 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 统一的计算方法

令 $z=h\lambda$，将递推写成 $u_{n+1}=R(z)u_n$。绝对稳定域取 $|R(z)|\le1$，阴影表示稳定域，蓝线表示边界。图中横、纵坐标采用相同的单位长度。

对于一般 Runge-Kutta 方法，试验方程的阶段向量满足

$$
(I-zA)Y=\mathbf1 u_n,\qquad
u_{n+1}=u_n+z b^{\mathsf T}Y.
$$

当 $I-zA$ 可逆时，

$$
R(z)=1+z b^{\mathsf T}(I-zA)^{-1}\mathbf1.
$$

显式方法的 $A$ 严格下三角，$A^s=0$，逆矩阵可以展开成有限和 $I+zA+\cdots+z^{s-1}A^{s-1}$。于是相容的显式 Runge-Kutta 方法有非常数多项式作为稳定函数，沿负实轴走到足够远时模必超过 $1$，故它不可能 A-稳定。

## 显式 Euler 方法

$$
u_{n+1}=u_n+h\lambda u_n,\qquad R(z)=1+z.
$$

若 $z=x+\mathrm iy$，稳定条件为

$$
(1+x)^2+y^2\le1.
$$

![显式 Euler 的绝对稳定域](/images/ode/theory/14/forward.png)

稳定域为以 $(-1,0)$ 为圆心的闭单位圆盘。令 $y=0$，得到实轴区间 $[-2,0]$。在 $z=-2$ 处，每步放大因子为 $-1$。

## 后退 Euler 方法

$$
u_{n+1}=u_n+h\lambda u_{n+1},\qquad R(z)=\frac1{1-z}.
$$

由 $|1-z|\ge1$，得到

$$
(1-x)^2+y^2\ge1.
$$

![后退 Euler 的绝对稳定域](/images/ode/theory/14/backward.png)

稳定域是以 $(1,0)$ 为圆心的单位圆的外部及圆周，包含整个闭左半平面。若只看衰减方程，负实轴上没有步长限制。右边的 $[2,+\infty)$ 也满足模的条件，但此时真解本来应当增长，数值衰减会给出错误的长期行为。

## 改进 Euler 方法

用显式 Euler 法先预估 $\bar u_{n+1}=(1+z)u_n$，然后取两端斜率的平均，

$$
u_{n+1}=u_n+\tfrac z2(u_n+\bar u_{n+1})
=\left(1+z+\tfrac{z^2}2\right)u_n.
$$

稳定域满足

$$
\left(1+x+\frac{x^2-y^2}2\right)^2+y^2(1+x)^2\le1.
$$

![改进 Euler 的绝对稳定域](/images/ode/theory/14/heun.png)

令 $y=0$，有 $R(x)=((x+1)^2+1)/2>0$，所以只须解 $R(x)\le1$，仍得 $-2\le x\le0$。在 $x=-2$ 处，改进 Euler 法给出 $R=1$，与显式 Euler 法的端点行为不同。

令 $z=\mathrm iy$ 可得 $|R(\mathrm iy)|^2=1+y^4/4$。因而改进 Euler 法的稳定域虽在平面上变大，仍没有包含虚轴上的非零点。

## 梯形公式

把试验方程代入隐式梯形公式，

$$
(1-z/2)u_{n+1}=(1+z/2)u_n,\qquad R(z)=\frac{1+z/2}{1-z/2}.
$$

计算分母与分子模平方之差，

$$
|1-z/2|^2-|1+z/2|^2=-2\operatorname{Re}z.
$$

因此 $|R(z)|\le1$ 当且仅当 $\operatorname{Re}z\le0$。

![梯形公式的绝对稳定域](/images/ode/theory/14/trapezoid.png)

梯形公式是 A-稳定的。在虚轴上 $|R|=1$，振幅保持不变。第 08 节的隐式中点法对这个试验方程也给出同一个有理式，尽管两者在非线性方程上的更新公式不同。

## 经典四阶 Runge-Kutta 方法

按四个阶段依次代入，

$$
\begin{aligned}
K_1&=\lambda u_n,\\
K_2&=\lambda(1+z/2)u_n,\\
K_3&=\lambda(1+z/2+z^2/4)u_n,\\
K_4&=\lambda(1+z+z^2/2+z^3/4)u_n.
\end{aligned}
$$

加权相加，得

$$
R_4(z)=1+z+\frac{z^2}2+\frac{z^3}6+\frac{z^4}{24}.
$$

![经典四阶 Runge-Kutta 方法的绝对稳定域](/images/ode/theory/14/classical.png)

### 负实轴上的左端点

令 $z=-r,\ r>0$。由指数函数的 Taylor 余项知 $R_4(-r)>e^{-r}>0$。因此只需找 $R_4(-r)\le1$ 的范围。整理得

$$
R_4(-r)-1=\frac r{24}(r^3-4r^2+12r-24).
$$

令 $g(r)=r^3-4r^2+12r-24$。由于 $g'(r)=3r^2-8r+12>0$，且 $g(2)<0,\ g(3)>0$，在 $(2,3)$ 内有唯一正根。由迭代 $r_{j+1}=r_j-g(r_j)/g'(r_j)$ 求得

$$
r_*=2.7852935634\ldots
$$

所以实际使用的负实轴稳定区间为 $[-r_*,0]$。

### 虚轴上的截距

$$
\begin{aligned}
|R_4(\mathrm iy)|^2
&=\left(1-\tfrac{y^2}2+\tfrac{y^4}{24}\right)^2+
\left(y-\tfrac{y^3}6\right)^2\\
&=1+\frac{y^6(y^2-8)}{576}.
\end{aligned}
$$

故虚轴上的稳定段为 $|y|\le2\sqrt2$。这也解释了图中稳定域为什么会越过虚轴。

## 两级 Gauss 方法

将第 08 节的阶段方程中的 $h$ 换成 $z$，得

$$
R_G(z)=\frac{1+z/2+z^2/12}{1-z/2+z^2/12}=\frac{P(z)}{Q(z)}.
$$

设 $a=1+z^2/12,\ b=z/2$。利用 $|a-b|^2-|a+b|^2=-4\operatorname{Re}(a\bar b)$，得

$$
|Q(z)|^2-|P(z)|^2=-2\operatorname{Re}z\left(1+\frac{|z|^2}{12}\right).
$$

分母的两个零点为 $3\pm\mathrm i\sqrt3$，都在右半平面。因此两级 Gauss 法的稳定域与梯形公式完全相同，为上图所示的闭左半平面。

## 例题　A-稳定方法对快速衰减分量的作用

令 $x=-z>0$，在负实轴上比较三个 A-稳定方法，

$$
\begin{aligned}
R_{\mathrm{BE}}(-x)&=\frac1{1+x}\longrightarrow0,\\
R_{\mathrm T}(-x)&=\frac{2-x}{2+x}\longrightarrow-1,\\
R_G(-x)&=\frac{12-6x+x^2}{12+6x+x^2}\longrightarrow1.
\end{aligned}
$$

![三个 A-稳定方法在负实轴上的放大因子](/images/ode/theory/14/damping.png)

例如 $u'=-1000u$，取 $h=0.02$，即 $x=20$。真解一步后只剩 $e^{-20}$ 倍。后退 Euler、梯形、两级 Gauss 方法给出的因子分别为 $1/21,-9/11,73/133$。后两种方法可能使本应迅速消失的分量在数值解中保留多步。

> **定义　L-稳定性**
>
> 一个 A-稳定方法若在左半平面内 $|z|\to\infty$ 时还有 $R(z)\to0$，就称为 **L-稳定**。后退 Euler 法满足这个条件。

## 稳定区间汇总

下表列出稳定域与非正实轴的交集，包含等号成立的边界点。

| 方法 | 稳定区间 | A-稳定 | L-稳定 |
|---|---|:---:|:---:|
| 显式 Euler | $[-2,0]$ | 否 | 否 |
| 后退 Euler | $(-\infty,0]$ | 是 | 是 |
| 改进 Euler | $[-2,0]$ | 否 | 否 |
| 梯形公式 | $(-\infty,0]$ | 是 | 否 |
| 经典 RK4 | $[-2.7852935634\ldots,0]$ | 否 | 否 |
| 两级 Gauss | $(-\infty,0]$ | 是 | 否 |

对 $\lambda<0$，把有限区间的长度除以 $|\lambda|$ 即得临界步长。若要求严格衰减，还要避开 $|R|=1$ 的端点。

## 配套数值实验

先由负实轴截距算出临界步长，再比较临界点内外的数值轨道。

- 六种单步法的绝对稳定域　[MATLAB](/2026/12/21/ode-matlab-09/) · [Python](/2026/12/21/ode-python-09/)
- 步长的选择与数值稳定性　[MATLAB](/2026/12/21/ode-matlab-10/) · [Python](/2026/12/21/ode-python-10/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
