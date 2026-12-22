---
title: 一般 Runge-Kutta 方法与 Butcher 表
date: 2026-12-13 07:41:38
permalink: /2026/12/22/ode-theory-08/
updated: 2026-12-22 07:41:38
description: 从阶段值写出 Butcher 表，通过配点和 Lagrange 插值构造两级 Gauss 方法并验证四阶条件。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 8
cover: /images/ode/theory/08/cover.svg
---

一套 Runge-Kutta 公式有时要写十几行，把节点、阶段系数和权重排成一张表，便能看清每次求斜率需要哪些已知量。本节从一般格式出发，用积分插值构造一个只有两级的四阶隐式方法。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 08 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 阶段值和阶段斜率

> **定义　阶段值与阶段斜率**
>
> 设 $s$ 为阶段数，$A=(a_{ij})_{s\times s}$，$b=(b_i)$，$c=(c_i)$。用 $Y_i$ 表示一步内部的阶段值，$K_i$ 表示相应斜率，则
>
> $$
> \begin{aligned}
> Y_i&=u_n+h\sum_{j=1}^s a_{ij}K_j,\qquad i=1,\ldots,s,\\
> K_i&=f(t_n+c_i h,Y_i),\\
> u_{n+1}&=u_n+h\sum_{i=1}^s b_i K_i.
> \end{aligned}
> $$

消去 $Y_i$ 得斜率形式

$$
K_i=f\left(t_n+c_i h,u_n+h\sum_{j=1}^s a_{ij}K_j\right).
$$

消去 $K_i$ 则得到关于 $Y_1,\ldots,Y_s$ 的方程组。对于线性问题，后一种写法常能直接化为线性代数方程组。以下采用行和条件 $c=A\mathbf 1$，其中 $\mathbf 1=(1,\ldots,1)^{\mathsf T}$。

## Butcher 表怎样读

$$
\begin{array}{c|cccc}
c_1&a_{11}&a_{12}&\cdots&a_{1s}\\
c_2&a_{21}&a_{22}&\cdots&a_{2s}\\
\vdots&\vdots&\vdots&&\vdots\\
c_s&a_{s1}&a_{s2}&\cdots&a_{ss}\\ \hline
&b_1&b_2&\cdots&b_s
\end{array}
\qquad
\begin{array}{c|c}
c&A\\ \hline
&b^{\mathsf T}
\end{array}
$$

- $A$ 严格下三角时，第 $i$ 个阶段只用前 $i-1$ 个斜率，方法是显式的。
- $A$ 为下三角且有非零对角元时，可逐级求解隐式方程，称为对角隐式方法。
- 如果阶段相互依赖，一般要联立求解。例如本节的两级 Gauss 方法，第一阶段需要 $K_2$，第二阶段又需要 $K_1$。

### 例 1　从表恢复公式

下列三张表依次表示显式 Euler 法、后退 Euler 法和隐式中点法，

$$
\begin{array}{c|c}0&0\\ \hline &1\end{array}
\qquad
\begin{array}{c|c}1&1\\ \hline &1\end{array}
\qquad
\begin{array}{c|c}1/2&1/2\\ \hline &1\end{array}.
$$

第三张表给出 $Y_1=u_n+hK_1/2$，而 $u_{n+1}=u_n+hK_1$。消去 $K_1$ 得 $Y_1=(u_n+u_{n+1})/2$，所以

$$
u_{n+1}=u_n+h f\left(t_n+\tfrac h2,\tfrac{u_n+u_{n+1}}2\right).
$$

与第 06 节的显式中点法相比，这里中点的纵坐标含有未知的 $u_{n+1}$。

经典四阶公式的表为

$$
\begin{array}{c|cccc}
0&0&0&0&0\\
1/2&1/2&0&0&0\\
1/2&0&1/2&0&0\\
1&0&0&1&0\\ \hline
&1/6&1/3&1/3&1/6
\end{array}.
$$

$K_2$ 和 $K_3$ 的底部权重相同，表的中间两行却取了不同的阶段斜率。

## 用配点法构造两级 Gauss 公式

换元 $t=t_n+sh$，在一步内部有

$$
u(t_n+xh)=U_n+h\int_0^x f(t_n+sh,u(t_n+sh))\,\mathrm ds.
$$

设在 $c_1,c_2$ 两点取斜率，用一次 Lagrange 插值多项式 $\ell_1(s)K_1+\ell_2(s)K_2$ 近似被积函数。在 $x=c_i$ 处得到阶段值，在 $x=1$ 处得到下一步数值解。

### 第一步　确定节点

要求两点求积对不超过三次的多项式精确。节点多项式 $\omega(s)=(s-c_1)(s-c_2)=s^2+ps+q$ 在两个节点均为零，故 $\omega$ 和 $s\omega$ 的积分都应为零，

$$
\tfrac13+\tfrac p2+q=0,\qquad \tfrac14+\tfrac p3+\tfrac q2=0.
$$

解得 $p=-1,\ q=1/6$，故

$$
c_1=\tfrac12-r,\qquad c_2=\tfrac12+r,\qquad r=\tfrac{\sqrt3}{6}.
$$

任一次数不超过三的多项式均可写成 $\omega(s)(as+b)+cs+d$。第一部分积分为零，第二部分由线性插值精确表示，这也证明了上述选择的充分性。

### 第二步　对基函数积分

$$
\ell_1(s)=\frac{c_2-s}{2r},\qquad
\ell_2(s)=\frac{s-c_1}{2r}.
$$

![两级 Gauss 节点和对应的两个 Lagrange 基函数](/images/ode/theory/08/gauss.png)

图中每条直线在自己的节点取 $1$，在另一个节点取 $0$。对两条直线分别积分，

$$
\begin{aligned}
a_{i1}&=\int_0^{c_i}\ell_1(s)\,\mathrm ds
=\frac{c_2c_i-c_i^2/2}{2r},\\
a_{i2}&=\int_0^{c_i}\ell_2(s)\,\mathrm ds
=\frac{c_i^2/2-c_1c_i}{2r},\\
b_j&=\int_0^1\ell_j(s)\,\mathrm ds=\tfrac12.
\end{aligned}
$$

整理成表，

$$
\begin{array}{c|cc}
1/2-r&1/4&1/4-r\\
1/2+r&1/4+r&1/4\\ \hline
&1/2&1/2
\end{array}.
$$

### 第三步　验证四阶条件

求积对三次多项式精确，只解决了 $f$ 与 $u$ 无关时的问题。为检查其余项，记 $c^m=(c_i^m)$，$C=\operatorname{diag}(c_i)$。沿用上一节的自治方程和导数记号，对第 $i$ 个阶段展开，

$$
\begin{aligned}
K_i={}&F+h c_i JF\\
&+h^2\big[(Ac)_i J^2F+\tfrac12 c_i^2 H(F,F)\big]\\
&+h^3\big[(A^2c)_iJ^3F+\tfrac12(Ac^2)_i JH(F,F)\\
&\qquad +(CAc)_iH(F,JF)+\tfrac16c_i^3 B(F,F,F)\big]+O(h^4).
\end{aligned}
$$

乘 $b_i$ 后求和，与真解差商比较，可得四阶以内的八个条件。前四个是求积矩条件 $b^{\mathsf T}c^m=1/(m+1)$，$m=0,1,2,3$，其中 $c^0=\mathbf1$。另外四个为

$$
\begin{aligned}
b^{\mathsf T}Ac&=\tfrac16,& b^{\mathsf T}CAc&=\tfrac18,\\
b^{\mathsf T}Ac^2&=\tfrac1{12},& b^{\mathsf T}A^2c&=\tfrac1{24}.
\end{aligned}
$$

由插值对 $s$ 精确，$(Ac)_i=\int_0^{c_i}s\,\mathrm ds=c_i^2/2$，故前两式立即成立。由表直接相加有 $(b^{\mathsf T}A)_j=b_j(1-c_j)$，于是

$$
b^{\mathsf T}Ac^2=b^{\mathsf T}c^2-b^{\mathsf T}c^3
=\tfrac13-\tfrac14=\tfrac1{12},\qquad
b^{\mathsf T}A^2c=\tfrac12 b^{\mathsf T}Ac^2=\tfrac1{24}.
$$

这样便验证了两级 Gauss 方法的四阶精度。

## 例 2　解一个隐式阶段方程组

设 $u'=u,\ u(0)=1$，取 $h=0.1$。此时 $K_i=Y_i$，故

$$
\begin{pmatrix}
1-h/4&-h(1/4-r)\\
-h(1/4+r)&1-h/4
\end{pmatrix}
\binom{Y_1}{Y_2}=\binom{u_n}{u_n}.
$$

**解**　行列式为 $\Delta=1-h/2+h^2/12$。解得 $Y_1=(1-hr)u_n/\Delta$，$Y_2=(1+hr)u_n/\Delta$。代回加权公式，

$$
u_{n+1}=u_n+\tfrac h2(Y_1+Y_2)
=\frac{1+h/2+h^2/12}{1-h/2+h^2/12}\,u_n.
$$

第一步 $u_1=1261/1141\approx1.1051709027$，真值为 $e^{0.1}\approx1.1051709181$。这个有理式在 $h=0$ 处与 $e^h$ 一直到四次项相同，五次项为 $h^5/144$，因而本法的阶数恰为四。

## 配套数值实验

联立求出两个阶段值，检查求解后的方程残差，再与显式四阶方法比较。

- 两级 Gauss 隐式 Runge-Kutta 方法　[MATLAB](/2026/12/21/ode-matlab-05/) · [Python](/2026/12/21/ode-python-05/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
