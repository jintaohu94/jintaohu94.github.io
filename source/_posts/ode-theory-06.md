---
title: Runge-Kutta 方法的基本思想与二阶公式
date: 2026-12-11 07:41:36
permalink: /2026/12/22/ode-theory-06/
updated: 2026-12-22 07:41:36
description: 用二元 Taylor 展开构造二阶 Runge-Kutta 公式族，证明带参数的三阶段公式至少二阶。
categories: Note
tags:
  - ODE
series: 常微分方程数值解 · 方法与理论
subject: 计算数学
lesson: 6
cover: /images/ode/theory/06/cover.svg
---

Euler 法只取一步起点的斜率。若再估计区间内另一点的斜率，怎样选取节点和权重才能达到二阶？本节用 Taylor 展开确定系数，并讨论一组带任意参数的 Runge-Kutta 公式。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [课程目录](/notes/ode/theory/) <span>第 06 节</span> [实验目录](/notes/ode/) [配套数值实验](#配套数值实验)

</nav>

## 用若干斜率近似平均斜率

> **定义　Runge-Kutta 方法的阶段数**
>
> 把单步法写成 $u_{n+1}=u_n+h\Phi(t_n,u_n,h)$。Runge-Kutta 方法用若干次函数计算的加权和构造增量函数，
>
> $$
> \Phi=\sum_{i=1}^s C_iK_i.
> $$
>
> $K_i$ 表示斜率，$s$ 称为方法的级数，即阶段数。

下面先考虑显式两级格式，

$$
\begin{aligned}
K_1&=f(t_n,u_n),\\
K_2&=f(t_n+a_2h,u_n+h b_{21}K_1),\\
u_{n+1}&=u_n+h(C_1K_1+C_2K_2).
\end{aligned}
$$

$a_2$ 决定取斜率的时刻，$b_{21}$ 决定如何预估该时刻的解。先把两者看成独立的待定系数。

## 准备公式

为考察一步精度，令 $u_n=u(t_n)$。以下 $f$ 及各偏导数均在 $(t_n,u_n)$ 处取值。

### 一元与二元 Taylor 展开

$$
u(t_n+h)=u_n+h u'+\tfrac{h^2}{2}u''
+\tfrac{h^3}{6}u'''+O(h^4).
$$

若 $\delta t,\delta u=O(h)$，则

$$
\begin{aligned}
f(t_n+\delta t,u_n+\delta u)
={}&f+f_t\delta t+f_u\delta u\\
&+\tfrac12\big[f_{tt}(\delta t)^2
+2f_{tu}\delta t\,\delta u+f_{uu}(\delta u)^2\big]+O(h^3).
\end{aligned}
$$

### 沿解曲线的复合求导

因为 $u'=f(t,u(t))$，所以沿解曲线求导相当于作用算子 $D=\partial_t+f\partial_u$。对标量方程，

$$
\begin{aligned}
u'&=f,\\
u''&=f_t+f_u f,\\
u'''&=f_{tt}+2f f_{tu}+f^2 f_{uu}
+f_u(f_t+f_u f).
\end{aligned}
$$

最后一项来自求导时 $f$ 本身也随 $t$ 变化。构造三阶方法时还会用到它。

## 二阶条件的推导

由于 $K_1=f$，将第二个阶段展开到一次项，

$$
K_2=f+h(a_2 f_t+b_{21}f_u f)+O(h^2).
$$

代回数值公式，得

$$
u_{n+1}=u_n+h(C_1+C_2)f+
h^2(C_2 a_2 f_t+C_2 b_{21}f_u f)+O(h^3).
$$

真解的相应展开为

$$
U_{n+1}=u_n+hf+\tfrac12h^2(f_t+f_u f)+O(h^3).
$$

要求对一般的 $f$ 有 $U_{n+1}-u_{n+1}=O(h^3)$，比较 $f,f_t,f_u f$ 三项的系数，

$$
C_1+C_2=1,\qquad C_2a_2=\tfrac12,\qquad C_2b_{21}=\tfrac12.
$$

于是必有 $a_2=b_{21}$。令二者等于 $c\ne0$，得到一族二阶公式，

$$
\begin{aligned}
K_2&=f(t_n+ch,u_n+ch K_1),\\
u_{n+1}
&=u_n+h\left[\left(1-\frac1{2c}\right)K_1+\frac1{2c}K_2\right].
\end{aligned}
$$

| $c$ | $C_1$ | $C_2$ | 公式 |
|---:|---:|---:|---|
| $1$ | $1/2$ | $1/2$ | 改进 Euler 法 |
| $1/2$ | $0$ | $1$ | 显式中点法 |
| $2/3$ | $1/4$ | $3/4$ | 在三分之二步处取第二个斜率 |

当 $C_2=1/2$ 时，第二个斜率取在预估的右端点。当 $C_2=1$ 时，最后只用中点斜率更新，但仍要用 $K_1$ 预估中点的解。

## 例 1　两种二阶公式为何给出不同的数

取 $u'=t^2,\ u(0)=0$，一步从 $0$ 走到 $1$。真解的增量为 $\int_0^1 t^2\,\mathrm dt=1/3$。

![显式中点法与改进 Euler 法对同一积分的两种近似](/images/ode/theory/06/rk2.png)

蓝色曲线下的面积是真实增量。改进 Euler 取红色弦线下的梯形面积，得 $1/2$。显式中点法取绿色水平线下的矩形面积，得 $1/4$。若一般步长为 $h$，三个结果都乘 $h^3$，故误差大小不同，却都有三次局部误差。

### 当斜率还依赖于纵坐标时

再看 $u'=t+u,\ u(0)=1$，显式中点法取 $h=1$。先用 $K_1=1$ 得到预估中点 $(1/2,3/2)$，再算出 $K_2=1/2+3/2=2$，故 $u_1=1+K_2=3$。

![显式中点法从起点预估中点，再沿中点斜率前进整步](/images/ode/theory/06/midpoint.png)

图中绿色虚线用来预估中点。通过该点的红色短虚线给出斜率 $K_2$。将它平移到起点，沿红色实线走完整步，就得到 $u_1$。蓝线是精确解 $u(t)=2e^t-t-1$。

## 例 2　证明含参数的公式至少为二阶

设 $\theta$ 为固定实数，各阶段点均在 $f$ 的光滑定义域内。考虑

$$
\begin{aligned}
K_1&=f(t_n,u_n),\\
K_2&=f(t_n+\theta h,u_n+\theta hK_1),\\
K_3&=f(t_n+(1-\theta)h,u_n+(1-\theta)hK_1),\\
u_{n+1}&=u_n+\tfrac h2(K_2+K_3).
\end{aligned}
$$

**证明**　从精确点出发，沿 $K_1$ 方向展开，

$$
\begin{aligned}
K_2&=f+\theta h(f_t+f_u f)+O(h^2),\\
K_3&=f+(1-\theta)h(f_t+f_u f)+O(h^2).
\end{aligned}
$$

取平均后参数消去，

$$
\tfrac12(K_2+K_3)=f+\tfrac h2 u''(t_n)+O(h^2).
$$

与真解差商 $(U_{n+1}-U_n)/h$ 相减得 $O(h^2)$，乘回 $h$ 即得局部残差 $O(h^3)$。证毕。

取 $\theta=0$ 得到改进 Euler 法，取 $\theta=1/2$ 时两个斜率重合，得到显式中点法。再用 $u'=u$ 检验，任意 $\theta$ 都给出 $u_{n+1}=(1+h+h^2/2)u_n$，缺少 $h^3/6$ 项。因此这族方法对一般问题不能达到三阶。

## 配套数值实验

从改进 Euler 法的两个阶段开始，比较四级方法怎样重复利用中点的斜率。

- Euler 方法与梯形公式　[MATLAB](/2026/12/21/ode-matlab-01/) · [Python](/2026/12/21/ode-python-01/)
- 经典四阶 Runge-Kutta 方法　[MATLAB](/2026/12/21/ode-matlab-03/) · [Python](/2026/12/21/ode-python-03/)

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [理论目录](/notes/ode/theory/) [实验目录](/notes/ode/)

</nav>
