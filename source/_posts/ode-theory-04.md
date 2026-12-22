---
title: 梯形公式与改进 Euler 方法
date: 2026-12-09 07:41:34
permalink: /2026/12/22/ode-theory-04/
updated: 2026-12-22 07:41:34
description: 从梯形求积导出隐式公式，分析一次预估校正后主误差项怎样改变，并比较两种二阶方法。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 4
cover: /images/ode/theory/04/cover.svg
---

在一步的左右端点各取一次斜率，用它们的平均值推进，可以得到梯形公式。右端点的解尚未求出，若先用 Euler 法给一个预估值，再校正一次，就得到改进 Euler 法。两种方法都是二阶，它们的主误差项却不一样。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 04 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 由梯形求积得到隐式格式

在相邻两个节点之间，

$$
U_{n+1}=U_n+\int_{t_n}^{t_{n+1}}f(t,u(t))\,\mathrm dt.
$$

对右端积分应用梯形公式，并将节点值换成数值解，

$$
\boxed{u_{n+1}=u_n+\frac h2[f(t_n,u_n)+f(t_{n+1},u_{n+1})]}.
$$

若 $f$ 关于 $u$ 的 Lipschitz 常数为 $L$，以右端为不动点迭代函数，压缩因子至多为 $hL/2$。当 $hL/2<1$ 且迭代函数将一个闭区间映回自身时，可以从一个近似值出发逐次校正。

### 梯形公式的截断误差

> **定义　梯形公式的局部残差**
>
> 记 $U_n=u(t_n)$。把真解代入，定义
>
> $$
> d_{n+1}^{\mathrm T}
> =U_{n+1}-U_n-\tfrac h2[u'(t_n)+u'(t_{n+1})].
> $$

由梯形求积余项，$u\in C^3$ 时，存在 $\xi_n\in(t_n,t_{n+1})$ 使

$$
d_{n+1}^{\mathrm T}=-\frac{h^3}{12}u'''(\xi_n).
$$

也可以直接比较 Taylor 系数。以下导数均在 $t_n$ 处取值，假设 $u\in C^4$，

$$
\begin{aligned}
U_{n+1}-U_n
 &=hu'+\tfrac12h^2u''+\tfrac16h^3u'''+O(h^4),\\
\tfrac h2[u'(t_n)+u'(t_{n+1})]
 &=hu'+\tfrac12h^2u''+\tfrac14h^3u'''+O(h^4).
\end{aligned}
$$

相减后，三次项系数为 $1/6-1/4=-1/12$。从精确起点解隐式方程走一步，实际一步误差 $\ell_{n+1}^{\mathrm T}$ 满足

$$
|\ell_{n+1}^{\mathrm T}|\leqslant
\frac{|d_{n+1}^{\mathrm T}|}{1-hL/2}.
$$

这是将两个右端斜率的差移到不等式左侧得到的。于是一步误差也是 $O(h^3)$。

## 先预估，再校正

先取一个显式 Euler 步，得到右端点的预估值。将它代入梯形公式的右端，只校正一次，

$$
\begin{aligned}
\bar u_{n+1}&=u_n+h f(t_n,u_n),\\
u_{n+1}&=u_n+\tfrac h2[f(t_n,u_n)+f(t_{n+1},\bar u_{n+1})].
\end{aligned}
$$

这就是改进 Euler 方法，也称 Heun 方法。它所用的两个斜率都能显式计算。

### 一次校正为何已有二阶精度

从 $U_n$ 出发，预估值 $\bar U_{n+1}=U_n+h u'(t_n)$ 与真解相差

$$
U_{n+1}-\bar U_{n+1}=\tfrac12h^2u''(t_n)+O(h^3).
$$

在改进 Euler 的局部残差里加减精确右端斜率，

$$
\begin{aligned}
d_{n+1}^{\mathrm H}
={}&d_{n+1}^{\mathrm T}\\
&+\tfrac h2[f(t_{n+1},U_{n+1})-f(t_{n+1},\bar U_{n+1})].
\end{aligned}
$$

中括号内的差由 Lipschitz 条件可知为 $O(h^2)$，再乘 $h/2$ 就是 $O(h^3)$。因此一次校正保留了二阶方法所需要的局部精度。

若 $f$ 足够光滑，再展开一次，得到

$$
d_{n+1}^{\mathrm H}
=h^3\left[-\frac1{12}u'''(t_n)
+\frac14 f_u(t_n,U_n)u''(t_n)\right]+O(h^4).
$$

预估所引入的第二项正是两种方法的主误差区别。当 $f$ 只依赖 $t$ 时，预估值不影响斜率，两种公式完全相同。

## 例 1　把几个右端点画在一起

取 $u'=u,\ u(0)=1$。分别用显式 Euler、改进 Euler 和隐式梯形公式走一步，得

$$
\bar u_1=1+h,\qquad
u_1^{\mathrm H}=1+h+\frac{h^2}{2},\qquad
u_1^{\mathrm T}=\frac{1+h/2}{1-h/2}.
$$

取 $h=0.8$，预估值为 $1.8$，一次校正给出 $2.12$，解出隐式方程得 $2.333333$，真解是 $e^{0.8}\approx2.225541$。

![指数增长方程一步预估、校正和隐式求解的几何比较](/images/ode/theory/04/correction.png)

继续用 $X^{(m+1)}=1+0.4(1+X^{(m)})$ 迭代，所得序列趋向梯形公式的解。迭代收敛只能保证隐式方程被解准，时间离散带来的误差依然存在。

## 例 2　改进 Euler 方法的数值解与误差

考虑 $u'=t^2+t-u,\ u(0)=0$。记 $g_n=t_n^2+t_n$。将预估式代回校正式并整理，

$$
u_{n+1}=
\left(1-h+\frac{h^2}{2}\right)u_n
+\frac h2[(1-h)g_n+g_{n+1}].
$$

取 $h=0.1$，得 $u_1=0.0055$，第二步为

$$
u_2=0.905\times0.0055+0.05(0.9\times0.11+0.24)
=0.0219275.
$$

![步长为 0.1 的改进 Euler 法数值解与真解](/images/ode/theory/04/heun-solution.png)

图中每个红色加号是一次校正后接受的数值。由于点与曲线十分接近，下面用 $U_n=1-e^{-t_n}+t_n^2-t_n$ 计算最大误差 $E_N=\max_n|U_n-u_n|$。

| $N$ | 梯形公式 | 改进 Euler |
|---:|---:|---:|
| 10 | $3.06899\times10^{-4}$ | $2.66192\times10^{-3}$ |
| 20 | $7.66623\times10^{-5}$ | $6.51026\times10^{-4}$ |
| 40 | $1.91617\times10^{-5}$ | $1.60977\times10^{-4}$ |

![梯形公式与改进 Euler 法在网格加密时的最大误差](/images/ode/theory/04/heun-order.png)

两列误差在步长减半时都约缩小到四分之一。在对数坐标下，两条线的斜率均趋于 $-2$。本题 $f_u=-1$，且 $u''=2-e^{-t}>0$，代入两种方法的残差主项就能解释为什么它们同阶却有这一段精度差距。

## 配套数值实验

将一次校正值和直接解出的梯形公式数值放在一起，核对两列最大误差。

- Euler 方法与梯形公式　[MATLAB](/2026/12/21/ode-matlab-01/) · [Python](/2026/12/21/ode-python-01/)
- 网格加密与收敛阶估计　[MATLAB](/2026/12/21/ode-matlab-02/) · [Python](/2026/12/21/ode-python-02/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
