---
title: 线性多步法的相容性、零稳定性与收敛性
date: 2026-12-22 07:41:46
updated: 2026-12-22 07:41:46
description: 用伴随矩阵估计多步法误差，证明根条件与零稳定性的等价性以及收敛的充要条件。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 16
cover: /images/ode/theory/16/cover.svg
---

线性多步法需要一组起步值。即使每个起步值都随 $h\to0$ 趋于真值，递推仍可能把误差放大。下面从常系数差分方程的根条件出发，证明多步法何时能控制这些扰动，再把局部截断误差一起估计。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 16 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 一般多步格式与三个定义

在固定区间 $[t_0,T]$ 上取等距网格，记 $U_n=u(t_n)$，$e_n=U_n-u_n$。先考虑

$$
\sum_{j=0}^k\alpha_j u_{n+j}
=h\varphi(t_n,u_{n+k},\ldots,u_n,h;f),\qquad \alpha_k=1.
$$

当 $\varphi=\sum_{j=0}^k\beta_j f(t_{n+j},u_{n+j})$ 时，就是线性 $k$ 步法。设系数与 $h$ 无关，并作以下假设。

- 对零方程，$\varphi(t,v_k,\ldots,v_0,h;0)=0$。
- 对同一 $t,h,f$ 及任意两组状态，存在与 $h$ 无关的常数 $M$，使得

$$
|\varphi(t,v_k,\ldots,v_0,h;f)-\varphi(t,w_k,\ldots,w_0,h;f)|
\le M\sum_{j=0}^k|v_j-w_j|.
$$

线性多步法中，若 $f$ 关于 $u$ 的 Lipschitz 常数为 $L$，可取 $M=L\max_j|\beta_j|$。当 $hM<1$ 时，固定历史数据后关于新值的映射为压缩映射，因而在上述全局 Lipschitz 条件下新值唯一。

**相容性**　把真解代入公式，定义局部残差

$$
d_{n+k}=\sum_{j=0}^k\alpha_j U_{n+j}
-h\varphi(t_n,U_{n+k},\ldots,U_n,h;f).
$$

若对每个允许的初值问题，都有 $|d_{n+k}|\le h\tau(h)$，其中 $\tau(h)\to0$，估计对区间内所有完整步一致成立，则称方法相容。

**零稳定性**　对同一方程、同一步长的两组数值解，若存在与步长和起步值无关的 $C,h_0>0$，使 $0<h\le h_0$ 时

$$
\max_{t_n\le T}|u_n-v_n|\le C\max_{0\le j<k}|u_j-v_j|,
$$

则称方法零稳定。这里区间长度保持不变，步数随 $h$ 减小而增多。

**收敛性**　设起步误差满足

$$
\max_{0\le j<k}|e_j|\le\eta(h),\qquad \eta(h)\longrightarrow0.
$$

若对每个允许的方程和每一组这样的起步值，都有 $\max_{t_n\le T}|e_n|\to0$，则称方法收敛。由此当然可得固定 $t>t_0$、取 $h=(t-t_0)/n$ 时 $u_n\to u(t)$。

## 收敛为什么要求根条件

**定理 1**　若上述多步法收敛，则第一特征多项式 $\rho(\xi)=\sum_{j=0}^k\alpha_j\xi^j$ 满足根条件。

**证明**　取 $u'=0,\ u(t_0)=0$。真解恒为零。设 $v_0,\ldots,v_{k-1}$ 为任意常数，用它们生成齐次递推

$$
\sum_{j=0}^k\alpha_j v_{n+j}=0.
$$

对原方法选取起步值 $u_i=hv_i$，$0\le i<k$。这些值都趋于零。由零方程假设和递推的线性性，以后各步都满足 $u_n=hv_n$。固定 $t>t_0$，令 $h=(t-t_0)/n$，由收敛性，

$$
0=\lim_{n\to\infty}u_n=(t-t_0)\lim_{n\to\infty}\frac{v_n}{n}.
$$

即任意齐次解都满足 $v_n/n\to0$。由第 15 节的等价定理，根条件成立。证毕。

## 根条件怎样控制误差

**定理 2**　若满足根条件，则对充分小的 $h$，有与步长无关的常数 $C_1,C_2$，使

$$
\max_{t_n\le T}|e_n|\le C_1\eta(h)+C_2\tau(h).
$$

### 第一步　把误差写成一阶向量递推

真解方程减去数值方程得

$$
e_{n+k}=-\sum_{j=0}^{k-1}\alpha_j e_{n+j}+r_{n+k},\qquad
r_{n+k}=h\Delta\varphi_n+d_{n+k},
$$

其中 $\Delta\varphi_n$ 表示在真解和数值解上取增量函数之差。因此

$$
|r_{n+k}|\le hM\sum_{j=0}^k|e_{n+j}|+h\tau(h).
$$

记 $E_n=(e_{n+k-1},\ldots,e_n)^{\mathsf T}$，$B=(1,0,\ldots,0)^{\mathsf T}$，令 $A$ 为上一节的伴随矩阵，则

$$
E_{n+1}=AE_n+B r_{n+k}.
$$

### 第二步　选取适合递推的范数

根条件保证 $K=\sup_{m\ge0}\|A^m\|_\infty<\infty$。引进

$$
\|V\|_*=\sup_{m\ge0}\|A^mV\|_\infty.
$$

上确界中包括 $m=0$，所以 $\|V\|_\infty\le\|V\|_*\le K\|V\|_\infty$。另外，

$$
\|AV\|_*=\sup_{m\ge1}\|A^mV\|_\infty\le\|V\|_*,
\qquad \|B\|_*\le K.
$$

这样就能逐步估计误差，即使原来 $\|A\|_\infty$ 大于 $1$ 也不妨碍使用根条件。

### 第三步　把含新误差的项移到左边

记 $x_n=\|E_n\|_*$。求和式中有 $k$ 个旧误差和 $1$ 个新误差，故

$$
\begin{aligned}
x_{n+1}
&\le x_n+K|r_{n+k}|\\
&\le x_n+hKM(kx_n+x_{n+1})+Kh\tau(h).
\end{aligned}
$$

取 $hKM\le1/2$，移项并除以 $1-hKM$，

$$
x_{n+1}\le(1+Dh)x_n+2Kh\tau(h),\qquad D=2KM(k+1).
$$

### 第四步　迭代到固定终点

因为 $x_0\le K\eta(h)$，$nh\le T-t_0$，所以

$$
\begin{aligned}
x_n
&\le (1+Dh)^n x_0+2Kh\tau(h)\sum_{j=0}^{n-1}(1+Dh)^j\\
&\le Ke^{D(T-t_0)}\big[\eta(h)+2(T-t_0)\tau(h)\big].
\end{aligned}
$$

每个节点误差都被某个 $x_n$ 控制，故结论成立。证毕。

## 零稳定性的充要条件

在上述证明中，若把真解换成同一方法的另一组数值解，则残差项消失。定理 2 便给出零稳定性估计。

反过来，若方法零稳定，取 $u'=0$，将任意一组齐次解与零解比较。对任意充分大的 $n$ 取 $h=(T-t_0)/n$，便得

$$
|u_n|\le C\max_{0\le j<k}|u_j|.
$$

零方程的递推与 $h$ 无关，所以任一组固定初值产生的整条序列都有界。由第 15 节知根条件成立。由此证明了**零稳定等价于根条件**。

## 线性多步法的收敛定理

对于线性多步法，再记 $\sigma(\xi)=\sum_{j=0}^k\beta_j\xi^j$。由第 09 节的 Taylor 展开，

$$
d_{n+k}=\rho(1)U_n+h\big[\rho'(1)-\sigma(1)\big]u'(t_n)+O(h^2).
$$

因此相容性条件是

$$
\rho(1)=0,\qquad \rho'(1)=\sigma(1).
$$

对光滑解，充分性由展开式直接得到。必要性可分别代入常数解和一次函数检验。

**定理 3**　在线性多步法中，收敛的充要条件是相容且零稳定。

**充分性**　由零稳定得到根条件。再由相容性和起步条件，定理 2 右端两项都趋于零。

**必要性**　定理 1 已经给出根条件，剩下证明收敛必定相容。

先令 $u'=0,\ u(0)=1$，取所有起步值为 $1$。递推与步长无关，由固定终点的收敛性知 $u_n\to1$。在 $\sum_{j=0}^k\alpha_j u_{n+j}=0$ 中令 $n\to\infty$，得 $\rho(1)=0$。

根条件保证 $1$ 是单根，故 $\rho'(1)\ne0$。再令 $u'=1,\ u(0)=0$，真解为 $u(t)=t$。取

$$
p=\frac{\sigma(1)}{\rho'(1)},\qquad u_j=pjh,\quad 0\le j<k.
$$

起步误差至多为 $|1-p|(k-1)h$，满足要求。把 $u_n=pnh$ 代入左端，

$$
\sum_{j=0}^k\alpha_j p(n+j)h
=ph[n\rho(1)+\rho'(1)]=h\sigma(1),
$$

恰好等于右端，故整个数值解都是 $pnh$。固定 $t=nh>0$，收敛性要求 $pt=t$，只能有 $p=1$。于是 $\rho'(1)=\sigma(1)$，相容性得证。证毕。

**推论**　若零稳定方法具有 $q$ 阶精度，且起步误差为 $O(h^q)$，则由 $\tau(h)=O(h^q)$ 和定理 2 知整体误差为 $O(h^q)$。

## 例题　相容的二步法为什么还会发散

比较两个格式

$$
\begin{aligned}
u_{n+2}-u_{n+1}&=\tfrac h2(3f_{n+1}-f_n),\\
u_{n+2}-3u_{n+1}+2u_n&=-hf_n.
\end{aligned}
$$

第一式是 AB2，$\rho_1(\xi)=\xi(\xi-1)$。第二式有 $\rho_2(\xi)=(\xi-1)(\xi-2)$，满足 $\rho_2(1)=0,\ \rho_2'(1)=-1=\sigma_2(1)$，也相容，但多了一个圆外根 $2$。

对 $u'=0,\ u(0)=0$，两式都取 $u_0=0,\ u_1=h$。第一式在 $n\ge1$ 时恒有 $u_n=h$。第二式的解为 $u_n=h(2^n-1)$。

![两种相容二步法对同一起始扰动的响应](/images/ode/theory/16/zero.png)

图中 $h=1/16$，取误差绝对值的常用对数。到 $t=1$ 时，两种方法的误差分别为 $1/16$ 和 $65535/16$。若继续加密网格，第二式的终点误差为 $(2^N-1)/N$，反而趋于无穷。这正是根条件排除圆外根的原因。

## 配套数值实验

保持多步公式不变，只替换生成起步值的算法，核对整体误差界中的两项。

- Adams 外插法与内插法　[MATLAB](/2026/12/21/ode-matlab-06/) · [Python](/2026/12/21/ode-python-06/)
- 起步误差与 Adams 方法的收敛阶　[MATLAB](/2026/12/21/ode-matlab-07/) · [Python](/2026/12/21/ode-python-07/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
