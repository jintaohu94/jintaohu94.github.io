---
title: MATLAB 09 · 常用数值方法绝对稳定域的绘制
date: 2026-12-21 17:42:18
updated: 2026-12-21 18:15:51
description: 在 MATLAB 中构造复平面网格，画出六种方法的绝对稳定域，沿负实轴读出步长限制。
categories: Note
tags:
  - ODE
  - MATLAB
series: 常微分方程数值解 · MATLAB 编程与实验
subject: 计算数学
lesson: 9
cover: /images/ode/covers/09.svg
---

把常微分方程的数值方法用到试验方程 $u'=\lambda u$ 上，每走一步，数值解都乘以一个因子。用 MATLAB 把这个因子的模不超过 1 的点涂上颜色，就可以在复平面上看出步长受哪些限制。

<!-- more -->

[实验目录](/notes/ode/) · [切换到 Python 版](/2026/12/21/ode-python-09/)

## 试验方程与稳定函数

考虑

$$
u'=\lambda u,\qquad u(0)=1,\qquad \lambda\in\mathbb C.
$$

当 $\operatorname{Re}\lambda<0$ 时，真解 $e^{\lambda t}$ 的模随时间衰减。记 $z=h\lambda$，若一种方法给出 $u_{n+1}=R(z)u_n$，从 $u_0$ 出发计算 $n$ 步就得到 $u_n=R(z)^n u_0$。

以显式 Euler 方法为例，

$$
u_{n+1}=(1+h\lambda)u_n,\qquad R(z)=1+z.
$$

因此 $|R(z)|\leqslant 1$ 等价于 $|z+1|\leqslant1$。稳定域是以 $(-1,0)$ 为圆心、半径为 1 的闭圆盘。这个已知的圆还可以用来检查绘图时横纵比例是否一致。

### 六种方法的稳定函数

| 方法 | $R(z)$ |
|---|---|
| 显式 Euler | $1+z$ |
| 后退 Euler | $1/(1-z)$ |
| 改进 Euler | $1+z+z^2/2$ |
| 梯形公式 | $(1+z/2)/(1-z/2)$ |
| 经典 RK4 | $1+z+z^2/2+z^3/6+z^4/24$ |
| 两级 Gauss | $(1+z/2+z^2/12)/(1-z/2+z^2/12)$ |

本节把边界计入稳定域。$|R(z)|<1$ 时扰动逐步衰减，$|R(z)|=1$ 时扰动的模保持不变。对于本来应当衰减的解，选步长时还要注意这个区别。

## 如何画出稳定域

令 $R(z)=P(z)/Q(z)$。若在整个网格上直接做除法，可能正好碰到分母为零的点。改为计算

$$
F(x,y)=|P(x+\mathrm i y)|-|Q(x+\mathrm i y)|.
$$

在 $Q\ne0$ 的点上，$F\leqslant0$ 是要填色的区域，$F=0$ 给出边界。取 $[-4,4]\times[-4,4]$ 上的 $501\times501$ 个点，网格间距为 $0.016$。

## MATLAB 程序

用 `meshgrid` 生成横纵坐标矩阵，`1i` 表示虚数单位。对矩阵中的每个点求幂要用 `.^`。`imagesc` 显示逻辑矩阵后要让纵坐标向上增加，再叠加零等值线。

将下列代码保存为 `ex09.m` 并运行。程序输出数值表 `data`，并画出六种方法的绝对稳定域。首列为负实轴上的采样点和原点，随后六列按上表的顺序记录 $|R(z)|$。

[下载完整程序（ode09_stability.m）](/downloads/ode/matlab/ode09_stability.m) · [下载本节数据（CSV）](/downloads/ode/matlab/ode09_stability.csv)

```matlab
% ex09.m
z = [-4 -3 -2.8 -2.75 -2.5 -2 -1 0]';
data = zeros(numel(z),7);
data(:,1) = z;
for j = 1:6
    [P,Q] = factors(z,j);
    data(:,j+1) = abs(P./Q);
end
disp(data)

fig = figure('Color','w');
x = linspace(-4,4,501);
[X,Y] = meshgrid(x,x);
Z = X + 1i*Y;
methods = {'Euler','Backward Euler','Improved Euler','Trapezoidal','RK4','Gauss'};
colormap(fig,[1 1 1; 0.80 0.88 1]);
for j = 1:6
    [P,Q] = factors(Z,j);
    F = abs(P)-abs(Q);
    ax = subplot(2,3,j);
    hold(ax,'on'); box(ax,'on');
    set(ax,'FontName','Arial','FontSize',8,'TickDir','in')
    xlabel('Re(z)'); ylabel('Im(z)');
    imagesc(ax,x,x,double(F<=0 & Q~=0),[0 1]);
    set(ax,'YDir','normal');
    axis(ax,[-4 4 -4 4]); axis(ax,'square');
    xline(ax,0,':','Color','#777777','LineWidth',0.8);
    yline(ax,0,':','Color','#777777','LineWidth',0.8);
    contour(ax,X,Y,F,[0 0],'LineColor','#0000FF','LineWidth',1.15);
    title(ax,methods{j},'FontSize',10,'FontWeight','normal');
end

function [P,Q] = factors(z,j)
% 返回 R(z) 的分子、分母，z 可以是矩阵
Q = ones(size(z));
switch j
    case 1
        P = 1+z;
    case 2
        P = ones(size(z)); Q = 1-z;
    case 3
        P = 1+z+z.^2/2;
    case 4
        P = 1+z/2; Q = 1-z/2;
    case 5
        P = 1+z+z.^2/2+z.^3/6+z.^4/24;
    case 6
        P = 1+z/2+z.^2/12; Q = 1-z/2+z.^2/12;
    otherwise
        error('Unknown method.');
end
end
```

## 输出结果

### 复平面上的绝对稳定域

![六种单步法在复平面上的绝对稳定域](/images/ode/matlab/09/regions.png)

浅蓝色是稳定区域。读图时可以先找三个容易核对的位置。

- 显式 Euler 的圆盘在实轴上经过 $-2$ 和 $0$。
- 后退 Euler 满足 $|1-z|\geqslant1$。图中以 $1$ 为圆心的白色开圆盘是被排除的区域。
- 梯形公式满足 $|1+z/2|\leqslant|1-z/2|$。两边平方并相减，即得 $\operatorname{Re}z\leqslant0$。

若稳定域包含整个左半平面，就称该方法为 A-稳定的。后退 Euler、梯形公式和两级 Gauss 方法都具有这一性质。图只截取了有限的窗口，超出边框的稳定区域仍会继续延伸。

以两级 Gauss 方法为例，记 $P=1+z/2+z^2/12$，$Q=1-z/2+z^2/12$。展开模的平方可得

$$
|Q|^2-|P|^2=-2\operatorname{Re}(z)\left(1+\frac{|z|^2}{12}\right).
$$

因而当 $\operatorname{Re}(z)<0$ 时，$|Q|>|P|$，分母不会为零，且 $|R(z)|<1$。这也解释了为什么最后一幅图的着色区域恰好是左半平面。

### 负实轴上的稳定区间

当 $\lambda$ 是负实数时，只需沿实轴观察 $|R(z)|$。下面列出几个采样点上的值。

| $z$ | Euler | 后退 Euler | 改进 Euler | 梯形公式 | RK4 | Gauss |
|---:|---:|---:|---:|---:|---:|---:|
| -4 | 3.00000 | 0.20000 | 5.00000 | 0.33333 | 5.00000 | 0.07692 |
| -3 | 2.00000 | 0.25000 | 2.50000 | 0.20000 | 1.37500 | 0.07692 |
| -2.8 | 1.80000 | 0.26316 | 2.12000 | 0.16667 | 1.02240 | 0.08297 |
| -2.75 | 1.75000 | 0.26667 | 2.03125 | 0.15789 | 0.94808 | 0.08492 |
| -2.5 | 1.50000 | 0.28571 | 1.62500 | 0.11111 | 0.64844 | 0.09774 |
| -2 | 1.00000 | 0.33333 | 1.00000 | 0.00000 | 0.33333 | 0.14286 |
| -1 | 0.00000 | 0.50000 | 0.50000 | 0.33333 | 0.37500 | 0.36842 |
| 0 | 1.00000 | 1.00000 | 1.00000 | 1.00000 | 1.00000 | 1.00000 |

![显式和隐式方法沿负实轴的放大因子模](/images/ode/matlab/09/axis.png)

上图是三个显式方法，下图是三个隐式方法。水平虚线表示 $|R(z)|=1$。显式 Euler 和改进 Euler 在负实轴上的稳定区间都是 $[-2,0]$，在复平面上的稳定域形状却不同。

对于经典 RK4，$z=-2.8$ 时 $|R(z)|=1.0224$，$z=-2.75$ 时约为 $0.9481$。在这两点之间，边界点满足

$$
1+\frac z2+\frac{z^2}{6}+\frac{z^3}{24}=0,
$$

这是由 $R(z)=1$ 消去根 $z=0$ 得到的。求得左端点约为 $-2.785294$。因此对 $\lambda=-10$，若要求数值解衰减，经典 RK4 的步长上界约为 $0.278529$（取严格小于上界的步长），显式 Euler 应取 $0<h<0.2$。下一节直接计算数值解来检验这两个界限。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）
- 《MATLAB 微分方程高效解法》

---

[实验目录](/notes/ode/) · [切换到 Python 版](/2026/12/21/ode-python-09/)
