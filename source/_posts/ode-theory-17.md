---
title: 线性多步法的阶与误差常数
date: 2026-12-22 07:41:47
updated: 2026-12-22 07:41:47
description: 从指数试探函数证明特征多项式判阶定理，以二步 Adams 公式计算误差常数并验证其极限。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 17
cover: /images/ode/theory/17/cover.svg
---

第 09 节用 Taylor 展开逐项比较系数。对于步数较多的公式，还有一种简便的做法。把一条指数函数代入差分算子，所有阶条件就会依次出现在同一个幂级数里。下面用这个方法求二步 Adams 公式的阶和误差常数。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 17 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 阶条件和第一项非零的系数

把线性多步公式写成

$$
\sum_{j=0}^k\alpha_j u_{n+j}=h\sum_{j=0}^k\beta_jf_{n+j},
\qquad \alpha_k=1.
$$

引入第一、第二特征多项式

$$
\rho(\xi)=\sum_{j=0}^k\alpha_j\xi^j,\qquad
\sigma(\xi)=\sum_{j=0}^k\beta_j\xi^j.
$$

相应的差分算子为

$$
(L_h u)(t)=\sum_{j=0}^k\alpha_j u(t+jh)
-h\sum_{j=0}^k\beta_j u'(t+jh).
$$

当 $u$ 足够光滑时，展开为

$$
(L_h u)(t)=C_0u(t)+C_1hu'(t)+\cdots+
C_{q+1}h^{q+1}u^{(q+1)}(t)+O(h^{q+2}).
$$

其中

$$
\begin{aligned}
C_0&=\rho(1),\qquad C_1=\rho'(1)-\sigma(1),\\
C_m&=\frac1{m!}\left(\sum_{j=0}^k j^m\alpha_j
-m\sum_{j=0}^k j^{m-1}\beta_j\right),\qquad m\ge1.
\end{aligned}
$$

> **定义　阶与误差常数**
>
> 若 $C_0,\ldots,C_q$ 全为零且 $C_{q+1}\ne0$，则公式恰为 $q$ 阶。本节沿用首项系数 $\alpha_k=1$ 和“左端减右端”的残差写法，称 $C_{q+1}$ 为**误差常数**。若把整个等式再除以 $\sigma(1)\ne0$，相应的系数变为 $C_{q+1}/\sigma(1)$。比较不同写法的数值时要先确认归一化方式。

## 用指数函数判阶

> **定理 1　指数函数判阶准则**
>
> 线性多步公式恰为 $q$ 阶的充要条件是
>
> $$
> \rho(e^x)-x\sigma(e^x)=C_{q+1}x^{q+1}+O(x^{q+2}),
> \qquad C_{q+1}\ne0.
> $$

**证明**　取 $u(t)=e^t$，它的各阶导数均为 $e^t$。一方面，将它代入差分算子，得

$$
\begin{aligned}
(L_h\exp)(t)
&=\sum_{j=0}^k\alpha_j e^{t+jh}-h\sum_{j=0}^k\beta_j e^{t+jh}\\
&=e^t\big[\rho(e^h)-h\sigma(e^h)\big].
\end{aligned}
$$

另一方面，若方法有 $q$ 阶精度，按定义

$$
(L_h\exp)(t)=e^t\big[C_{q+1}h^{q+1}+O(h^{q+2})\big].
$$

两式相比较，约去 $e^t$ 即得必要性。

反过来，直接展开每个 $e^{jx}$，

$$
\begin{aligned}
\rho(e^x)-x\sigma(e^x)
&=\sum_{j=0}^k\alpha_j\sum_{m=0}^\infty\frac{j^mx^m}{m!}\\
&\quad-\sum_{j=0}^k\beta_j\sum_{m=1}^\infty\frac{j^{m-1}x^m}{(m-1)!}\\
&=C_0+C_1x+C_2x^2+\cdots.
\end{aligned}
$$

各次幂的系数恰好是一般光滑函数的 Taylor 展开中的 $C_m$。所以若幂级数从 $x^{q+1}$ 开始，前 $q+1$ 个阶条件必然全部成立，且 $C_{q+1}\ne0$。充分性得证。

这里能用一个函数判断所有阶条件，关键在于线性多步法的系数固定，每一阶只出现一个 $u^{(m)}(t)$。对一般 Runge-Kutta 法，同一阶可能含有几个独立的偏导数组合，第 07 节已经见过这种情形。

## 用零点重数判阶

> **定理 2　用零点的重数判阶**
>
> 设 $\rho(1)=0$，在 $\xi=1$ 的邻域内定义
>
> $$
> \psi(\xi)=\frac{\rho(\xi)}{\ln\xi}-\sigma(\xi).
> $$
>
> 将可去奇点补上后，方法恰为 $q$ 阶（$q\ge1$）当且仅当 $\xi=1$ 是 $\psi$ 的 $q$ 重零点。

**证明**　因为 $\ln\xi=(\xi-1)+O((\xi-1)^2)$ 且 $\rho(1)=0$，故商在 $\xi=1$ 有有限极限，定义 $\psi(1)=\rho'(1)-\sigma(1)$。令 $\xi=e^x$，由定理 1，

$$
\psi(e^x)=\frac{\rho(e^x)-x\sigma(e^x)}x
=C_{q+1}x^q+O(x^{q+1}).
$$

变换 $e^x-1=x+O(x^2)$ 在原点的一次项系数为 $1$，其逆变换 $\ln(1+z)=z+O(z^2)$ 也有这个性质。由此可见，$\psi(e^x)$ 在 $x=0$ 处和 $\psi(\xi)$ 在 $\xi=1$ 处具有相同的零点重数。

反过来，若后者有 $q$ 重零点，代入 $\xi=e^x$ 后乘以 $x$，所得级数从 $x^{q+1}$ 开始。再用定理 1 即得原方法为 $q$ 阶。证毕。

计算时常令 $z=\xi-1$，直接展开

$$
\rho(1+z)-\ln(1+z)\sigma(1+z)
=C_{q+1}z^{q+1}+O(z^{q+2}).
$$

此处的 $z$ 是 $\xi-1$，与稳定性分析中的 $h\lambda$ 含义不同。由于变量代换的一次项系数为 $1$，第一项非零的系数也保持不变。

## 例题　求显式二步 Adams 方法的阶及误差常数

已知

$$
u_{n+2}-u_{n+1}=h\left(\tfrac32 f_{n+1}-\tfrac12 f_n\right).
$$

### 解法一　特征多项式与对数展开

$$
\rho(\xi)=\xi^2-\xi,\qquad \sigma(\xi)=\tfrac32\xi-\tfrac12.
$$

从而 $\rho(1+z)=z+z^2$，$\sigma(1+z)=1+3z/2$。代入展开式，

$$
\begin{aligned}
&\rho(1+z)-\ln(1+z)\sigma(1+z)\\
&=z+z^2-\left(z-\tfrac{z^2}2+\tfrac{z^3}3-\tfrac{z^4}4+O(z^5)\right)
\left(1+\tfrac32z\right)\\
&=z+z^2-\left(z+z^2-\tfrac5{12}z^3+\tfrac14z^4+O(z^5)\right)\\
&=\tfrac5{12}z^3-\tfrac14z^4+O(z^5).
\end{aligned}
$$

首个非零项为三次项，所以 $q+1=3$，即 $q=2$，误差常数 $C_3=5/12$。

### 解法二　直接比较 Taylor 系数

按 $j=0,1,2$ 排列，

$$
(\alpha_0,\alpha_1,\alpha_2)=(0,-1,1),\qquad
(\beta_0,\beta_1,\beta_2)=(-1/2,3/2,0).
$$

于是

$$
\begin{aligned}
C_0&=0-1+1=0,\\
C_1&=(-1+2)-(-1/2+3/2)=0,\\
C_2&=\tfrac12(-1+4)-\tfrac32=0,\\
C_3&=\tfrac16(-1+8)-\tfrac12\cdot\tfrac32=\tfrac5{12}.
\end{aligned}
$$

因此

$$
d_{n+2}=\tfrac5{12}h^3u'''(t_n)+O(h^4).
$$

再算一项有 $C_4=15/24-3/12=3/8$。这个数与解法一的 $-1/4$ 不同，是因为那里展开的是 $z=e^h-1$。事实上

$$
\tfrac5{12}(e^h-1)^3-\tfrac14(e^h-1)^4
=\tfrac5{12}h^3+\tfrac38h^4+O(h^5).
$$

变量代换保留首个非零系数，后续系数要重新展开。

### 数值验证

取 $u(t)=e^t,\ t_n=0$。用精确值代入二步公式，

$$
d(h)=e^{2h}-e^h-h\left(\tfrac32e^h-\tfrac12\right).
$$

由于 $u'''(0)=1$，应有 $d(h)/h^3=5/12+3h/8+O(h^2)$。

| $h$ | $d(h)$ | $d(h)/h^3$ |
|---:|---:|---:|
| $1/4$ | $8.186323\times10^{-3}$ | 0.52392466 |
| $1/8$ | $9.116287\times10^{-4}$ | 0.46675388 |
| $1/16$ | $1.076386\times10^{-4}$ | 0.44088781 |
| $1/32$ | $1.307919\times10^{-5}$ | 0.42857897 |
| $1/64$ | $1.611992\times10^{-6}$ | 0.42257414 |
| $1/128$ | $2.000849\times10^{-7}$ | 0.41960834 |
| $1/256$ | $2.492276\times10^{-8}$ | 0.41813450 |

![二步 Adams 外插公式的残差除以步长三次方后的极限](/images/ode/theory/17/constant.png)

图中从右向左读，红色数据点逐渐靠近水平线 $5/12=0.416666\ldots$。这是将真解代入公式所得到的残差极限。若把递推产生的整体误差除以 $h^3$，一般不会得到这个常数。

## 从判阶回到收敛性

最后再看一次 $\rho(\xi)=\xi(\xi-1)$。它的根为 $0$ 和 $1$，满足根条件。又由 $C_0=C_1=0$ 知方法相容，故 AB2 收敛。若以 $O(h^2)$ 或更精确的起步值开始计算，利用第 16 节的估计就能得到 $O(h^2)$ 的整体误差界。

这样，对一条新的线性多步公式，可以先列出 $\rho,\sigma$，用 $\rho(1)$ 和 $\rho'(1)-\sigma(1)$ 检查相容性，再用 $\rho$ 的根检查零稳定性，最后展开 $\rho(e^x)-x\sigma(e^x)$ 求阶和误差常数。三个计算分别回答能否逼近原方程、能否控制历史扰动和局部残差有多大。

## 配套数值实验

先比较不同公式的残差主项，再用预估值和校正值之差估计一步误差。

- Adams 外插法与内插法　[MATLAB](/2026/12/21/ode-matlab-06/) · [Python](/2026/12/21/ode-python-06/)
- Adams 预估校正法的误差　[MATLAB](/2026/12/21/ode-matlab-08/) · [Python](/2026/12/21/ode-python-08/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
