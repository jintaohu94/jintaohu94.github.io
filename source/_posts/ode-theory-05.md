---
title: 一般单步法及其误差估计
date: 2026-12-10 07:41:35
permalink: /2026/12/22/ode-theory-05/
updated: 2026-12-22 07:41:35
description: 对显式和隐式单步法分别推导整体误差界，讨论起始误差、局部残差和收敛阶之间的关系。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 5
cover: /images/ode/theory/05/cover.svg
---

把 Euler 法和改进 Euler 法的递推式放在一起看，区别在于用什么量代表一步内的平均斜率。把这个量记为增量函数，就可以对一类单步法同时估计误差。下面分别处理已经解出新值的格式和保留未知新值的隐式格式。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 05 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 单步法的一般公式

设 $u'=f(t,u)$。由 $t_n,u_n$ 和步长 $h$ 确定 $u_{n+1}$ 的单步法可以写为

$$
u_{n+1}=u_n+h\Phi(t_n,u_n,h).
$$

$\Phi$ 称为增量函数，实际增加的量为 $h\Phi$。例如

$$
\begin{aligned}
\Phi_{\mathrm E}(t,v,h)&=f(t,v),\\
\Phi_{\mathrm H}(t,v,h)
&=\tfrac12\big[f(t,v)+f(t+h,v+h f(t,v))\big].
\end{aligned}
$$

对后退 Euler 方法，若已求得方程 $X=v+h f(t+h,X)$ 的唯一解 $X$，也可令 $\Phi(t,v,h)=f(t+h,X)$。在估计隐式方法时，直接保留 $X$ 往往更方便。

## 局部误差与方法的阶

> **定义　局部截断误差与方法的阶**
>
> 记 $U_n=u(t_n)$，把真解代入显式递推式，
>
> $$
> \begin{aligned}
> d_{n+1}&=U_{n+1}-U_n-h\Phi(t_n,U_n,h),\\
> \tau_{n+1}&=\frac{U_{n+1}-U_n}{h}-\Phi(t_n,U_n,h).
> \end{aligned}
> $$
>
> 二者满足 $d_{n+1}=h\tau_{n+1}$。若对足够光滑的一般解有 $\max_n|d_{n+1}|=O(h^{p+1})$，就说方法至少具有 $p$ 阶精度。要断定恰为 $p$ 阶，还需说明更高一阶的条件不能对所有问题成立。

## 单步法的整体误差估计定理

> **定理　单步法的整体误差估计**
>
> 设存在与步长无关的 $L_\Phi>0$，使得
>
> $$
> |\Phi(t,v,h)-\Phi(t,w,h)|\leqslant L_\Phi|v-w|.
> $$
>
> 令 $e_n=U_n-u_n$，$\tau_*=\max_{0\leqslant j<N}|\tau_{j+1}|$。当 $t_n=t_0+nh$ 时，
>
> $$
> \boxed{
> |e_n|\leqslant e^{L_\Phi(t_n-t_0)}|e_0|
> +\frac{e^{L_\Phi(t_n-t_0)}-1}{L_\Phi}\tau_* }.
> $$

**证明**　并列写出精确值和数值解满足的递推关系，

$$
\begin{aligned}
U_{n+1}&=U_n+h\Phi(t_n,U_n,h)+h\tau_{n+1},\\
u_{n+1}&=u_n+h\Phi(t_n,u_n,h).
\end{aligned}
$$

相减并取绝对值，

$$
|e_{n+1}|\leqslant (1+hL_\Phi)|e_n|+h|\tau_{n+1}|.
$$

令 $q=1+hL_\Phi$，先保留每一步各自的残差，得到

$$
|e_n|\leqslant q^n|e_0|+
h\sum_{j=0}^{n-1}q^{n-1-j}|\tau_{j+1}|.
$$

第 $j+1$ 步的误差还要向后传递 $n-1-j$ 次，因此幂次从 $n-1$ 逐渐减到零。再用最大值代替各项并求和，

$$
|e_n|\leqslant q^n|e_0|+\frac{q^n-1}{L_\Phi}\tau_*.
$$

由 $q^n\leqslant e^{nhL_\Phi}$ 得证。当 $L_\Phi=0$ 时取极限，第二项为 $(t_n-t_0)\tau_*$。

> **推论　整体误差的阶**
>
> 若 $|e_0|=O(h^p)$ 且 $\tau_*=O(h^p)$，则在固定区间上 $\max_n|e_n|=O(h^p)$。要保持方法本身的阶，初值也必须算得足够准确。

## 例 1　求隐格式单步法的整体误差

题设为

$$
u_{n+1}=u_n+h\varphi(t_{n+1},u_{n+1}).
$$

设 $\varphi$ 关于第二个变量的 Lipschitz 常数为 $L$。定义 $\tau_{n+1}=(U_{n+1}-U_n)/h-\varphi(t_{n+1},U_{n+1})$。两式相减后，右端含有新时间层的误差，

$$
|e_{n+1}|\leqslant |e_n|+hL|e_{n+1}|+h|\tau_{n+1}|.
$$

若 $0<hL<1$，令 $q=(1-hL)^{-1}$，逐步递推，

$$
\begin{aligned}
|e_1|&\leqslant q|e_0|+qh\tau_*,\\
|e_2|&\leqslant q^2|e_0|+(q^2+q)h\tau_*,\\
|e_n|&\leqslant q^n|e_0|+h\tau_*\sum_{j=1}^n q^j\\
&=q^n|e_0|+\frac{q^n-1}{L}\tau_*.
\end{aligned}
$$

现在需要与 $h$ 无关的上界。由

$$
-\log(1-x)=\int_0^x\frac{\mathrm ds}{1-s}
\leqslant\frac{x}{1-x},\qquad 0\leqslant x<1,
$$

可知当 $hL\leqslant1/2$ 时，$q^n\leqslant e^{2L(t_n-t_0)}$。这一步不能直接把 $(1-hL)^{-n}$ 放在 $e^{nhL}$ 之下，因为相应不等式的方向恰好相反。

## 例 2　看清两种误差的来源

取 $u'=u,\ U_0=1$，用 $u_0=0.98$ 启动显式 Euler 方法。取 $h=0.1$，由递推式直接得到

$$
e_n=e^{t_n}-0.98(1+h)^n
=0.02(1+h)^n+\big[e^{t_n}-(1+h)^n\big].
$$

![初始扰动和逐步残差怎样共同决定终点误差](/images/ode/theory/05/propagation.png)

绿色曲线表示初始偏差经过 $n$ 次传播后的贡献，红色曲线表示从精确初值出发时的离散误差。两者相加就是蓝线。若一直用 $0.98$ 作为初值，无论怎样加密，终点误差都趋向 $0.02e$。这说明误差估计中的初值项不能随意删去。

## 配套数值实验

改变步长和隐式方程的迭代精度，观察迭代误差何时开始影响离散误差。

- 网格加密与收敛阶估计　[MATLAB](/2026/12/21/ode-matlab-02/) · [Python](/2026/12/21/ode-python-02/)
- 用 Newton 迭代求解非线性初值问题　[MATLAB](/2026/12/21/ode-matlab-04/) · [Python](/2026/12/21/ode-python-04/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
