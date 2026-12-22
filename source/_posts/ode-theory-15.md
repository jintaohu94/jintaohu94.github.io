---
title: 常系数差分方程与根条件
date: 2026-12-20 07:41:45
permalink: /2026/12/22/ode-theory-15/
updated: 2026-12-22 07:41:45
description: 从常系数递推的特征方程出发，解含重根和复根的四阶差分初值问题，证明根条件的等价表述。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 15
cover: /images/ode/theory/15/cover.svg
---

令微分方程的右端为零，一个线性多步法就退化为常系数差分方程。它仍然可能使很小的初值误差逐步放大。要看清哪些误差会留下来，先求差分方程的通解，再考察特征根的位置和重数。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 15 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 常系数齐次差分方程

考虑 $k$ 阶差分方程

$$
\alpha_k u_{n+k}+\alpha_{k-1}u_{n+k-1}+\cdots+\alpha_0u_n=0,
\qquad \alpha_k\ne0.
$$

除以 $\alpha_k$ 可使首项系数为 $1$。任给 $u_0,\ldots,u_{k-1}$ 就能依次确定以后的各项，所以齐次解空间的维数为 $k$。

试取 $u_n=\xi^n$，代入可得

$$
\sum_{j=0}^k\alpha_j\xi^{n+j}=\xi^n\rho(\xi),\qquad
\rho(\xi)=\sum_{j=0}^k\alpha_j\xi^j.
$$

称 $\rho(\xi)=0$ 为特征方程。若有 $k$ 个不同的特征根 $\xi_1,\ldots,\xi_k$，则相应解的前 $k$ 项构成 Vandermonde 矩阵，其行列式为 $\prod_{i<j}(\xi_j-\xi_i)\ne0$。因此通解为

$$
u_n=C_1\xi_1^n+\cdots+C_k\xi_k^n.
$$

## 共轭复根和重根

### 共轭复根怎样写成实解

若系数为实数，非实根成对出现。设 $\xi=r(\cos\theta+\mathrm i\sin\theta)$，由 Euler 公式，

$$
\xi^n=r^n(\cos n\theta+\mathrm i\sin n\theta).
$$

取实部和虚部，便得到两个实值解 $r^n\cos n\theta$ 与 $r^n\sin n\theta$。例如 $\pm\mathrm i$ 对应 $\cos(n\pi/2)$ 与 $\sin(n\pi/2)$。

### 重根为什么会多出一个 $n$

设 $\xi_0$ 是 $s$ 重根，则 $\rho(\xi_0)=\rho'(\xi_0)=\cdots=\rho^{(s-1)}(\xi_0)=0$。把恒等式

$$
\sum_{j=0}^k\alpha_j\xi^{n+j}=\xi^n\rho(\xi)
$$

对 $\xi$ 求导，再取 $\xi=\xi_0$。若 $s\ge2$，右端为零，故 $n\xi_0^{n-1}$ 也是一个解。继续求导，得到

$$
v_n^{(m)}
=\left.\frac1{m!}\frac{\mathrm d^m}{\mathrm d\xi^m}\xi^n\right|_{\xi=\xi_0},
\qquad 0\le m<s.
$$

当 $n<m$ 时它为零，当 $n\ge m$ 时它为 $\binom nm\xi_0^{n-m}$。若 $\xi_0\ne0$，由多项式换基，可把这组解写成

$$
\xi_0^n,\quad n\xi_0^n,\quad\ldots,\quad n^{s-1}\xi_0^n.
$$

对零根，保留导数写法即可。此时第 $m$ 个序列仅在 $n=m$ 处取 $1$，其余各项均为零。

这些解放在一起为什么线性无关？把它们的前 $k$ 项作为矩阵的列。若各行按系数 $p_0,\ldots,p_{k-1}$ 作线性组合得到零，则多项式 $P(x)=\sum_{j=0}^{k-1}p_jx^j$ 在每个根处连同相应阶数以下的导数都为零。因此 $\rho$ 整除 $P$，又 $\deg P<k$，只能有 $P\equiv0$。矩阵可逆，所取的 $k$ 个解便构成基本解组。

## 例题　解四阶非齐次差分初值问题

$$
\begin{cases}
u_{n+4}-4u_{n+3}+5u_{n+2}-4u_{n+1}+4u_n=4,\\
u_0=5,\quad u_1=0,\quad u_2=-4,\quad u_3=-12.
\end{cases}
$$

**解**　先求一个常数特解。令 $u_n=C$，代入有 $(1-4+5-4+4)C=4$，所以 $C=2$。相应的齐次方程有特征多项式

$$
\rho(\xi)=\xi^4-4\xi^3+5\xi^2-4\xi+4=(\xi^2+1)(\xi-2)^2.
$$

两个单根为 $\pm\mathrm i$，二重根为 $2$。

![四阶差分方程的特征根与单位圆](/images/ode/theory/15/roots.png)

因此非齐次方程的通解为

$$
u_n=C_1\cos\frac{n\pi}2+C_2\sin\frac{n\pi}2
+(C_3+nC_4)2^n+2.
$$

代入前四个初值，

$$
\begin{aligned}
 C_1+C_3&=3, & C_2+2C_3+2C_4&=-2,\\
-C_1+4C_3+8C_4&=-6, & -C_2+8C_3+24C_4&=-14.
\end{aligned}
$$

消去 $C_1,C_2$ 后，$5C_3+8C_4=-3,\ 10C_3+26C_4=-16$。解得 $C_3=1,\ C_4=-1$，回代得 $C_1=2,\ C_2=-2$，所以

$$
u_n=2\left(\cos\frac{n\pi}2-\sin\frac{n\pi}2\right)+(1-n)2^n+2.
$$

检验下一项，通解给出 $u_4=-44$，用原递推式也得到 $4+4(-12)-5(-4)+4(0)-4(5)=-44$。当 $n$ 增大时，增长最快的项来自圆外的二重根 $2$。

## 根条件

> **定义　根条件**
>
> 若特征多项式的所有根满足 $|\xi|\le1$，且所有满足 $|\xi|=1$ 的根都是单根，则称该差分方程满足根条件。

> **定理　根条件的等价表述**
>
> 对常系数齐次差分方程，下列三个命题等价。
>
> 1. 特征多项式满足根条件。
> 2. 对任意初值，解序列 $\{u_n\}$ 有界。
> 3. 对任意初值，有 $\displaystyle\lim_{n\to\infty}u_n/n=0$。

**证明**　先证第 1 条推出第 2 条。若 $0<|\xi|<1$，则对每个固定的 $m$，$n^m|\xi|^n\to0$。零根对应的解只有有限个非零项。若 $|\xi|=1$，按根条件它只能是单根，故所对应解的模为 $1$。有限个有界解的线性组合仍然有界。第 2 条显然推出第 3 条。

再证第 3 条推出第 1 条。若存在 $|\xi|>1$ 的根，取解 $u_n=\xi^n$，则 $|u_n|/n\to\infty$。若单位圆上有重根，取解 $u_n=n\xi^n$，则 $|u_n|/n=1$。两者都与第 3 条矛盾。对实系数方程，复值反例的实部或虚部中至少有一个给出实值反例。证毕。

例如 $(\xi-1)^2=0$ 的两个根都在单位圆上，但存在解 $u_n=n$。这说明检查根的模以后，还必须检查圆周上根的重数。

## 伴随矩阵的幂有界

取 $\alpha_k=1$，按从新到旧的次序令 $V_n=(u_{n+k-1},\ldots,u_n)^{\mathsf T}$。齐次方程可写成 $V_{n+1}=AV_n$，其中

$$
A=\begin{pmatrix}
-\alpha_{k-1}&-\alpha_{k-2}&\cdots&-\alpha_0\\
1&0&\cdots&0\\
&\ddots&\ddots&\vdots\\
0&&1&0
\end{pmatrix}.
$$

第一行计算新值，其余各行把已有数据顺次下移。由 $V_n=A^nV_0$，若矩阵幂一致有界，则所有解有界。反过来，让 $V_0$ 依次取每个单位坐标向量，便得到 $A^n$ 的各列。若所有解有界，有限列的界可以取同一个常数。因此根条件等价于

$$
\sup_{n\ge0}\|A^n\|_\infty<\infty.
$$

这个形式可直接用于下一节带有局部残差的误差方程。

## 配套数值实验

改变最初几个网格值的精度，观察这些扰动怎样影响后续递推。

- 起步误差与 Adams 方法的收敛阶　[MATLAB](/2026/12/21/ode-matlab-07/) · [Python](/2026/12/21/ode-python-07/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
