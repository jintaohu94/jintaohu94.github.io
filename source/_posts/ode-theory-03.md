---
title: Euler 方法的误差分析
date: 2026-12-08 07:41:33
permalink: /2026/12/22/ode-theory-03/
updated: 2026-12-22 07:41:33
description: 将每一步新产生的误差和已有误差分开，推导 Euler 整体误差界，用两种方法求后退 Euler 的局部误差。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 3
cover: /images/ode/theory/03/cover.svg
---

Euler 方法每走一步产生 $O(h^2)$ 的误差，为什么在固定终点通常只得到一阶精度？关键在于步长减半时，走到终点所需的步数也加倍了。下面从显式 Euler 的误差递推式出发，再用两种办法计算后退 Euler 的局部误差。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 03 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 三种误差量

记 $U_n=u(t_n)$，数值解为 $u_n$。为配合 Taylor 余项，本系列理论推导采用

$$
e_n=U_n-u_n.
$$

配套实验的带符号误差图取 $u_n-U_n$，两者符号相反，最大绝对误差相同。

> **定义　一步误差与局部残差**
>
> 令 $\widehat u_{n+1}$ 表示从**精确起点** $U_n$ 出发，按数值格式走一步所得的值。定义
>
> $$
> \ell_{n+1}=U_{n+1}-\widehat u_{n+1}.
> $$
>
> 这是一步误差。把真解直接代入差分方程，以左端减右端所得的量记为 $d_{n+1}$，称为未除步长的局部截断误差或局部残差。将它除以步长，记为 $\tau_{n+1}=d_{n+1}/h$。

对已解出新值的显式递推式，$\ell_{n+1}=d_{n+1}$。对于尚含未知新值的隐式方程，二者的联系还要通过方程本身来求。

## 显式 Euler 法的局部误差

从精确起点出发有 $\widehat u_{n+1}=U_n+h f(t_n,U_n)$。Taylor 公式给出

$$
U_{n+1}=U_n+h u'(t_n)+\frac{h^2}{2}u''(\xi_n).
$$

两式相减，得

$$
\ell_{n+1}=d_{n+1}=\frac{h^2}{2}u''(\xi_n),
\qquad \tau_{n+1}=\frac h2 u''(\xi_n).
$$

若 $M=\max_{[0,T]}|u''(t)|$，则每一步的局部残差绝对值不超过 $Mh^2/2$。

## 整体误差估计

> **定理　显式 Euler 法的整体误差界**
>
> 设 $f$ 关于 $u$ 的 Lipschitz 常数为 $L>0$，真解有连续二阶导数。对 $t_n=nh\leqslant T$，显式 Euler 解满足
>
> $$
> |e_n|\leqslant e^{Lt_n}|e_0|+\frac{Mh}{2L}(e^{Lt_n}-1).
> $$

**证明**　在真解与数值解之间加减 $\widehat u_{n+1}$，

$$
\begin{aligned}
e_{n+1}
&=(U_{n+1}-\widehat u_{n+1})+(\widehat u_{n+1}-u_{n+1})\\
&=d_{n+1}+e_n+h[f(t_n,U_n)-f(t_n,u_n)].
\end{aligned}
$$

因此

$$
|e_{n+1}|\leqslant(1+hL)|e_n|+\frac{Mh^2}{2}.
$$

令 $q=1+hL$，连续代入前面的不等式，

$$
\begin{aligned}
|e_1|&\leqslant q|e_0|+Mh^2/2,\\
|e_2|&\leqslant q^2|e_0|+(1+q)Mh^2/2,\\
|e_n|&\leqslant q^n|e_0|+\frac{Mh^2}{2}\sum_{j=0}^{n-1}q^j\\
&=q^n|e_0|+\frac{Mh}{2L}(q^n-1).
\end{aligned}
$$

用 $q^n\leqslant e^{nhL}$ 即得结论。当 $L=0$ 时，直接将 $n$ 个局部界相加，得到 $|e_n|\leqslant|e_0|+Mt_nh/2$。

初值精确时，固定区间上的整体误差为 $O(h)$。求和中有 $n$ 项，每项为 $O(h^2)$，而 $n=t_n/h$。这就是相差一阶的来由。

## 例 1　求隐式 Euler 方法的局部误差

给定

$$
u_{n+1}=u_n+h f(t_{n+1},u_{n+1}).
$$

### 方法一　加减右端的精确斜率

假定 $u_n=U_n$，真解为三阶连续可微，且 $f$ 关于 $u$ 满足 Lipschitz 条件。在 $t_n$ 处展开真解和右端点斜率，

$$
\begin{aligned}
U_{n+1}&=U_n+h u'(t_n)+\tfrac12h^2u''(t_n)+O(h^3),\\
h u'(t_{n+1})&=h u'(t_n)+h^2u''(t_n)+O(h^3).
\end{aligned}
$$

加减 $hf(t_{n+1},U_{n+1})$，得到

$$
\begin{aligned}
\ell_{n+1}
={}&-\tfrac12h^2u''(t_n)+O(h^3)\\
&+h\big[f(t_{n+1},U_{n+1})-f(t_{n+1},\widehat u_{n+1})\big].
\end{aligned}
$$

从而 $(1-hL)|\ell_{n+1}|\leqslant Ch^2$。取足够小的 $h$ 使 $hL\leqslant1/2$，就有 $|\ell_{n+1}|\leqslant 2Ch^2$。

### 方法二　先求归一化残差

$$
\tau_{n+1}=\frac{U_{n+1}-U_n}{h}-f(t_{n+1},U_{n+1}).
$$

在右端点向后展开，立刻得到

$$
d_{n+1}=h\tau_{n+1}=-\frac{h^2}{2}u''(\eta_n).
$$

若 $u\in C^3$，则 $d_{n+1}=-h^2u''(t_n)/2+O(h^3)$。方法一已证明 $\ell_{n+1}=O(h^2)$，故 $|\ell_{n+1}-d_{n+1}|\leqslant hL|\ell_{n+1}|=O(h^3)$。两者的二阶主项相同。

## 例 2　用线性方程核对符号与阶数

对 $u'=t^2+t-u,\ u(0)=0$，有 $u''(t)=2-e^{-t}>0$。取 $0<h<1$，两种方法的误差递推式分别为

$$
e_{n+1}^{\mathrm E}=(1-h)e_n^{\mathrm E}+d_{n+1}^{\mathrm E},
\qquad
e_{n+1}^{\mathrm B}=\frac{e_n^{\mathrm B}+d_{n+1}^{\mathrm B}}{1+h}.
$$

显式 Euler 的残差为正，后退 Euler 的残差为负。从 $e_0=0$ 起逐步递推，前者数值解偏低，后者数值解偏高。取 $h=0.1$，在 $t=1$ 处两者的带符号误差约为 $0.0459312$ 和 $-0.0437818$。

![显式 Euler 的最大一步误差与最大整体误差](/images/ode/theory/03/euler-orders.png)

对每个 $N$，从各精确节点分别起步，取一步误差绝对值的最大值，得到一个红点。再从初值连续递推，取整体误差绝对值的最大值，得到一个蓝点。横坐标取 $\log_{10}N$，两条直线的斜率分别趋近 $-2$ 和 $-1$。

## 配套数值实验

在同一组网格上分别计算一步误差和最大整体误差，比较步长减半时二者缩小的倍数。

- Euler 方法与梯形公式　[MATLAB](/2026/12/21/ode-matlab-01/) · [Python](/2026/12/21/ode-python-01/)
- 网格加密与收敛阶估计　[MATLAB](/2026/12/21/ode-matlab-02/) · [Python](/2026/12/21/ode-python-02/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
