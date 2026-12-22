---
title: 用 Newton 迭代求解非线性初值问题（MATLAB）
date: 2026-11-22 17:42:08
permalink: /2026/12/21/ode-matlab-04/
updated: 2026-12-22 07:41:48
description: 用 MATLAB 在后退 Euler 的每一个时间步内求解非线性方程，检验 Newton 迭代的精度和代价。
categories: Note
tags:
  - ODE
  - MATLAB
series: 常微分方程数值解 · MATLAB 编程与实验
subject: 计算数学
lesson: 4
cover: /images/ode/covers/04.svg
---

在线性算例里，后退 Euler 公式移项以后就能算出下一步。本节换一个含有 $1/u$ 的方程，用 MATLAB 在每个时间步里做 Newton 迭代，并检验迭代误差与时间离散误差各有多大。

<!-- more -->

<nav class="ode-links" aria-label="阅读导航">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [配套理论笔记](#配套理论笔记) [切换到 Python 版](/2026/12/21/ode-python-04/)

</nav>

## 非线性初值问题

$$
\begin{cases}
u'=u-\dfrac{2t}{u}, & 0\leqslant t\leqslant 1,\\
u(0)=1.
\end{cases}
$$

真解为 $u(t)=\sqrt{1+2t}$。代入可得 $u-2t/u=(u^2-2t)/u=1/u=u'$，并且整个区间上 $u(t)>0$。

### 后退 Euler 方法

$$
u_{n+1}=u_n+h\left(u_{n+1}-\frac{2t_{n+1}}{u_{n+1}}\right).
$$

已知 $u_n$ 后，记 $X=u_{n+1}$。这一时间步要解的非线性方程为

$$
F(X)=(1-h)X-u_n+\frac{2ht_{n+1}}{X}=0.
$$

### Newton 迭代

对 $X$ 求导时，$t_{n+1}$ 和 $u_n$ 都是常数。特别注意，$1/X$ 的导数为 $-1/X^2$。于是

$$
F'(X)=1-h-\frac{2ht_{n+1}}{X^2},\qquad
X^{(k+1)}=X^{(k)}-\frac{F(X^{(k)})}{F'(X^{(k)})}.
$$

用上一步的数值解 $X^{(0)}=u_n$ 起步。令 $\Delta X=-F/F'$，更新后若满足

$$
|\Delta X|\leqslant10^{-13}(1+|X^{(k+1)}|),
$$

就结束迭代。程序还限制最多迭代 30 次，并在导数过小时停止。外层下标 $n$ 控制时间，内层下标 $k$ 只在求同一个节点的值。

### 用求根公式检查迭代

对本题，还可以把 $F(X)=0$ 两边乘以 $X$，得到

$$
(1-h)X^2-u_nX+2ht_{n+1}=0.
$$

在本节所取的步长下，选取随 $h\to 0$ 趋近于正值 $u_n$ 的大根

$$
X_+=\frac{u_n+\sqrt{u_n^2-8h(1-h)t_{n+1}}}{2(1-h)}.
$$

用同一个 $u_n$ 算出 $X_+$，再与 Newton 迭代的结果相减。这样可以单独检查非线性方程是否解准。实际推进仍采用 Newton 迭代得到的值。

## MATLAB 程序

`it(n)` 记录第 $n$ 个时间步所需的迭代次数。退出内层循环后才更新 `u(n+1)`，以免把还在迭代的值当成已经接受的时间层。

将下列代码保存为 `ex04.m` 并运行。程序输出数值表 `data`，并画出非线性方程的解曲线。前三列是 $N$、最大误差和实验阶，后三列是平均迭代次数、最多迭代次数和与二次方程大根的最大偏差。

[下载完整程序（ode04_newton.m）](/downloads/ode/matlab/ode04_newton.m) · [下载本节数据（CSV）](/downloads/ode/matlab/ode04_newton.csv)

```matlab
% ex04.m
Ns = [10 20 40 80 160 320]';
E = zeros(numel(Ns),1);
iterations = zeros(numel(Ns),3);
for i = 1:numel(Ns)
    [t,u,ue,it,gap] = solve(Ns(i));
    E(i,:) = max(abs(u-ue),[],1);
    iterations(i,:) = [mean(it) max(it) gap];
end
p = [NaN; log(E(1:end-1)./E(2:end))./log(Ns(2:end)./Ns(1:end-1))];
data = [Ns E p iterations];
disp(data)

[t,u,ue] = solve(20);
x = linspace(0,1,501);
figure('Color','w','DefaultTextFontName','Times New Roman');
ax = axes('Position',[0.135 0.14 0.8 0.785],'Box','on','TickDir','in', ...
    'FontName','Times New Roman','FontSize',12);
hold on
xticks([0 0.2 0.4 0.6 0.8 1]); yticks([1 1.1 1.2 1.3 1.4 1.5 1.6 1.7 1.8]);
axis([0 1 1 1.8])
xlabel('t','FontSize',14);
ylabel('u','Rotation',0,'FontSize',14,'VerticalAlignment','middle');
plot(ax,x,sqrt(1+2*x),'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,u,'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');

function [t,u,ue,it,gap] = solve(N)
h = 1/N;
t = linspace(0,1,N+1)';
u = zeros(N+1,1);
u(1) = 1;
it = zeros(N,1);
gap = 0;
for n = 1:N
    b = t(n+1);
    x = u(n);
    for k = 1:30
        F = (1-h)*x - u(n) + 2*h*b/x;
        dF = 1-h - 2*h*b/x^2;
        if abs(dF) < 1e-14
            error('Newton derivative is too small.');
        end
        dx = -F/dF;
        x = x + dx;
        if abs(dx) <= 1e-13*(1+abs(x))
            it(n) = k;
            break
        end
    end
    if it(n)==0 || x<=0
        error('Newton iteration failed at step %d.',n);
    end
    % 同一时间步的二次方程大根，仅用于核对
    D = u(n)^2 - 8*h*(1-h)*b;
    if D < 0
        error('No real root. Reduce the step size.');
    end
    root = (u(n)+sqrt(D))/(2*(1-h));
    gap = max(gap,abs(x-root));
    u(n+1) = x;
end
ue = sqrt(1+2*t);
end
```

## 输出结果

![后退 Euler 和 Newton 迭代求得的数值解](/images/ode/matlab/04/newton.png)

图中步长 $h=0.05$。终点真解为 $\sqrt3\approx 1.732051$，数值解约为 $1.699818$。把 Newton 迭代容许误差设得很小，数值解和真解之间仍有一段肉眼可见的距离。

### 迭代次数与整体误差

下面的 $E_N$ 是与微分方程真解相比的最大节点误差，$D_N$ 是所有时间步中 Newton 结果与对应大根之差的最大绝对值。

| $N$ | $E_N$ | 实验阶 $p$ | 平均迭代次数 | 最多迭代次数 | $D_N$ |
|---:|---:|---:|---:|---:|---:|
| 10 | 7.02438e-02 | — | 4.0 | 4 | 4.44089e-16 |
| 20 | 3.22331e-02 | 1.1238 | 4.0 | 4 | 2.22045e-16 |
| 40 | 1.55063e-02 | 1.0557 | 3.0 | 3 | 2.22045e-16 |
| 80 | 7.61187e-03 | 1.0265 | 3.0 | 3 | 2.22045e-16 |
| 160 | 3.77190e-03 | 1.0130 | 3.0 | 3 | 2.22045e-16 |
| 320 | 1.87759e-03 | 1.0064 | 3.0 | 3 | 2.22045e-16 |

![非线性问题的最大误差与一阶参考线](/images/ode/matlab/04/convergence.png)

在 $N=20$ 时，每步迭代 4 次，$D_N$ 已在 $10^{-16}$ 量级，而 $E_N$ 仍约为 $3.22\times10^{-2}$。进一步减小 Newton 容许误差对这一差距帮助很小。将步长减半后，整体误差却由 $0.0322$ 降至 $0.0155$，继续加密可以观察到一阶收敛。

若换一个没有解析根的非线性方程，可以同时检查更新量与残差 $|F(X)|$，并保留最大迭代次数和失败提示。

## 配套理论笔记

- [02 · Euler 方法及其推导](/2026/12/22/ode-theory-02/)　查看后退 Euler 的隐式方程，并区分方程可解与不动点迭代收敛的条件。
- [05 · 一般单步法及其误差估计](/2026/12/22/ode-theory-05/)　从隐式单步法的误差界理解，为什么 Newton 迭代收敛后仍有时间离散误差。

## 参考书目

- 李庆扬等，《数值分析》（第 5 版）
- 李荣华等，《微分方程数值解法》（第 4 版）
- 《MATLAB 微分方程高效解法》

---

<nav class="ode-links" aria-label="相关目录">

[总目录](/2026/12/21/ode-guide/) [实验目录](/notes/ode/) [理论目录](/notes/ode/theory/) [切换到 Python 版](/2026/12/21/ode-python-04/)

</nav>
