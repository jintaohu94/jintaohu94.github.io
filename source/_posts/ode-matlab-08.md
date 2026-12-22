---
title: Adams 预估校正法的误差（MATLAB）
date: 2026-11-30 17:42:16
permalink: /2026/12/21/ode-matlab-08/
updated: 2026-12-22 07:41:48
description: 用 MATLAB 实现四阶 Adams 预估校正法，比较校正次数对离散方程求解精度和整体误差的影响。
categories: Note
tags:
  - ODE
  - MATLAB
series: 常微分方程数值解 · MATLAB 编程与实验
subject: 计算数学
lesson: 8
cover: /images/ode/covers/08.svg
---

用 Adams 外插公式先算一个预估值，再代入内插公式做校正。校正一次、两次、三次，哪一个更接近微分方程的真解？本节用 MATLAB 做两次比较，一次以直接解出的 AM4 数值解为准，另一次以微分方程的真解为准。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 Python 版](/2026/12/21/ode-python-08/)

</nav>

## 四阶 Adams 预估校正公式

考虑初值问题

$$
\begin{cases}
u'(t)=t^2+t-u, & 0\leqslant t\leqslant 1,\\
u(0)=0.
\end{cases}
$$

方程的真解为

$$
u(t)=1-e^{-t}+t^2-t.
$$

本节使用四阶公式。先用经典 RK4 求出 $u_1,u_2,u_3$，从 $t_3$ 开始做预估校正。记 $g(t)=t^2+t$，$f_n=g(t_n)-u_n$。

### 预估

四步四阶 Adams-Bashforth 公式使用四个已有的斜率，

$$
X^{(0)}=u_n+\frac h{24}
(55f_n-59f_{n-1}+37f_{n-2}-9f_{n-3}).
$$

### 校正

把三步四阶 Adams-Moulton 公式中已经知道的部分记为

$$
B_n=u_n+\frac h{24}(19f_n-5f_{n-1}+f_{n-2}).
$$

从预估值出发，反复计算

$$
X^{(k+1)}=B_n+\frac{9h}{24}f(t_{n+1},X^{(k)}).
$$

校正 $m$ 次后接受 $u_{n+1}=X^{(m)}$。当 $m=0$ 时直接接受 AB4 的预估值。进入下一个时间步时，要根据各自接受的解更新历史斜率。

### 直接解隐式公式

本例可以把含 $u_{n+1}$ 的项移到左端，得到

$$
u_{n+1}^{\mathrm{AM4}}=
\frac{B_n+(9h/24)g(t_{n+1})}{1+9h/24}.
$$

程序把直接解单独存为一列，用它衡量有限次校正的效果。

## MATLAB 程序

矩阵的前四列按校正次数 $m=0,1,2,3$ 排列，因此列号是 `j=m+1`。当 `m=0` 时，`1:m` 为空，直接接受预估值。第 5 列保存直接解。

将下列代码保存为 `ex08.m` 并运行。程序输出数值表 `data`，并画出不同校正次数下与 AM4 解的差距。第 1 列为 $N$，随后是五组与真解的误差、四组与直接解的差，最后一列是校正一次的实验阶。

[下载完整程序（ode08_corrector.m）](/downloads/ode/matlab/ode08_corrector.m) · [下载本节数据（CSV）](/downloads/ode/matlab/ode08_corrector.csv)

```matlab
% ex08.m
Ns = [8 16 32 64 128]';
E = zeros(numel(Ns),5);
D = zeros(numel(Ns),4);
for i = 1:numel(Ns)
    [t,U,ue] = solve(Ns(i));
    E(i,:) = max(abs(U-ue),[],1);
    D(i,:) = max(abs(U(:,1:4)-U(:,5)),[],1);
end
p = [NaN; log2(E(1:end-1,2)./E(2:end,2))];
data = [Ns E D p];
disp(data)

figure('Color','w','DefaultTextFontName','Times New Roman');
ax = axes('Position',[0.15 0.155 0.79 0.77],'Box','on','TickDir','in', ...
    'FontName','Times New Roman','FontSize',11);
hold on
xticks([0 1 2 3]); yticks([-14 -12 -10 -8 -6 -4 -2]);
axis([0 3 -14 -2])
xlabel('Number of corrections','FontSize',13);
ylabel('log_{10} Difference','FontSize',13);
grid on
plot(ax,0:3,log10(D(1,:)),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,0:3,log10(D(2,:)),'--s','Color','#0000FF','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,0:3,log10(D(3,:)),'-.d','Color','#00735F','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'N = 8','N = 16','N = 32'},'FontName','Times New Roman','Location','northeast', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');

function [t,U,ue] = solve(N)
t = linspace(0,1,N+1)';
h = 1/N;
g = @(t) t.^2+t;
f = @(x,y) g(x)-y;
% 前四列分别校正 0、1、2、3 次，最后一列直接解 AM4
U = zeros(N+1,5);
for n = 1:3
    U(n+1,:) = rk_step(f,t(n),U(n,1),h);
end
for n = 4:N
    a = f(t(n),U(n,:));
    b = f(t(n-1),U(n-1,:));
    c = f(t(n-2),U(n-2,:));
    d = f(t(n-3),U(n-3,:));
    pred = U(n,:) + h*(55*a-59*b+37*c-9*d)/24;
    base = U(n,:) + h*(19*a-5*b+c)/24;
    for m = 0:3
        j = m+1;
        x = pred(j);
        for k = 1:m
            x = base(j) + 9*h*f(t(n+1),x)/24;
        end
        U(n+1,j) = x;
    end
    U(n+1,5) = (base(5)+9*h*g(t(n+1))/24)/(1+9*h/24);
end
ue = 1-exp(-t)+t.^2-t;
end

function z = rk_step(f,t,y,h)
k1 = f(t,y);
k2 = f(t+h/2,y+h*k1/2);
k3 = f(t+h/2,y+h*k2/2);
k4 = f(t+h,y+h*k3);
z = y + h*(k1+2*k2+2*k3+k4)/6;
end
```

## 输出结果

### 与真解的最大误差

记 $E_m=\max_n|u_n^{(m)}-u(t_n)|$。最后一列 $p_1$ 由校正一次的误差计算。

| $N$ | $E_0$ | $E_1$ | $E_2$ | $E_3$ | AM4 误差 | $p_1$ |
|---:|---:|---:|---:|---:|---:|---:|
| 8 | 2.33697e-05 | 3.48491e-06 | 2.17262e-06 | 2.23400e-06 | 2.23125e-06 | — |
| 16 | 1.73801e-06 | 1.87254e-07 | 1.41074e-07 | 1.42156e-07 | 1.42131e-07 | 4.2181 |
| 32 | 1.15929e-07 | 1.05309e-08 | 9.03163e-09 | 9.04920e-09 | 9.04899e-09 | 4.1523 |
| 64 | 7.45179e-09 | 6.19081e-10 | 5.71513e-10 | 5.71792e-10 | 5.71791e-10 | 4.0884 |
| 128 | 4.71853e-10 | 3.74381e-11 | 3.59421e-11 | 3.59465e-11 | 3.59465e-11 | 4.0476 |

![AB4、校正一次和直接解 AM4 的最大节点误差](/images/ode/matlab/08/corrector.png)

取 $N=8$，由预估值改为校正一次，最大误差由 $2.34\times10^{-5}$ 降到 $3.48\times10^{-6}$。校正两次约为 $2.17\times10^{-6}$，校正三次反而略增至 $2.23\times10^{-6}$。要解释这个现象，得把第二种误差也算出来。

### 与直接解 AM4 的差

记 $D_m=\max_n|u_n^{(m)}-u_n^{\mathrm{AM4}}|$。这里每一列都独立推进到终点，比较的是完整的数值解序列。选取前三组网格，避免最细网格上接近浮点舍入精度的差值影响读图。

| $N$ | $D_0$ | $D_1$ | $D_2$ | $D_3$ |
|---:|---:|---:|---:|---:|
| 8 | 2.56009e-05 | 1.25366e-06 | 5.86323e-08 | 2.74868e-09 |
| 16 | 1.88015e-06 | 4.51223e-08 | 1.05696e-09 | 2.47727e-11 |
| 32 | 1.24978e-07 | 1.48196e-09 | 1.73644e-11 | 2.03504e-13 |

![校正次数对数值解与直接解 AM4 之间差距的影响](/images/ode/matlab/08/gap.png)

固定同一个时间步和同一组历史值，设 $X^*$ 为这一组数据对应的隐式解。由 $f(t,X)=g(t)-X$ 直接相减可得

$$
X^{(k+1)}-X^*=-\frac{3h}{8}\left(X^{(k)}-X^*\right).
$$

本节选取的步长都满足 $3h/8<1$。每校正一次，当前迭代误差会换号并缩小，逐步靠近隐式解。由于不同列使用各自的历史值，整组数值解的 $D_m$ 不必严格按同一个比例缩小。

AM4 本身也有离散误差。有限次校正留下的偏差有时恰好抵消一部分离散误差，所以与 AM4 的距离更小，并不保证与真解的距离也更小。若需要提高整体精度，可以先比较减小步长和增加校正次数各自带来的收益。

## 配套理论笔记

- [11 · 预估校正方法](/2026/12/22/ode-theory-11/)　对照校正迭代的收敛条件和八步算例，区分与 AM4 解的差和与真解的差。
- [17 · 线性多步法的阶与误差常数](/2026/12/22/ode-theory-17/)　用特征多项式求误差常数，理解从预估值与校正值之差估计局部误差的依据。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）
- 《MATLAB 微分方程高效解法》

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 Python 版](/2026/12/21/ode-python-08/)

</nav>
