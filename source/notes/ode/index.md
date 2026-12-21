---
title: 常微分方程数值解 · 编程与实验
layout: page
date: 2026-12-21 17:42:03
updated: 2026-12-22 07:41:48
description: 对照学习 MATLAB 和 Python 的 10 组常微分方程实验，下载完整程序和 CSV 数据，复现收敛阶与绝对稳定域。
---

[全部课程](/notes/) · [常微分方程总目录](/2026/12/21/ode-guide/) · [理论目录](/notes/ode/theory/) · [下载与运行](#如何运行) · [读图说明](#怎样读图和对照数据)

同一个初值问题，换一种编程语言，结果会有什么不同？这十个实验分别用 MATLAB 和 Python 实现。两版使用相同的方程、初值、网格和误差定义，可以按顺序读，也可以在每节开头或结尾切换语言。

<div class="lab-index">

## 基本数值方法与误差分析

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **Euler 方法与梯形公式**<br>从四种算法的第一步开始，比较数值解偏高还是偏低 | [MATLAB](/2026/12/21/ode-matlab-01/ "Euler 方法与梯形公式（MATLAB）") | [Python](/2026/12/21/ode-python-01/ "Euler 方法与梯形公式（Python）") |
| **网格加密与收敛阶估计**<br>加密网格，计算最大误差和实验收敛阶 | [MATLAB](/2026/12/21/ode-matlab-02/ "网格加密与收敛阶估计（MATLAB）") | [Python](/2026/12/21/ode-python-02/ "网格加密与收敛阶估计（Python）") |

## Runge-Kutta 方法与隐式方法

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **经典四阶 Runge-Kutta 方法**<br>手算四个斜率，检验四阶精度 | [MATLAB](/2026/12/21/ode-matlab-03/ "经典四阶 Runge-Kutta 方法（MATLAB）") | [Python](/2026/12/21/ode-python-03/ "经典四阶 Runge-Kutta 方法（Python）") |
| **用 Newton 迭代求解非线性初值问题**<br>用二次方程的根核对 Newton 迭代 | [MATLAB](/2026/12/21/ode-matlab-04/ "用 Newton 迭代求解非线性初值问题（MATLAB）") | [Python](/2026/12/21/ode-python-04/ "用 Newton 迭代求解非线性初值问题（Python）") |
| **两级 Gauss 隐式 Runge-Kutta 方法**<br>联立求解两个阶段值，与显式 RK4 比较 | [MATLAB](/2026/12/21/ode-matlab-05/ "两级 Gauss 隐式 Runge-Kutta 方法（MATLAB）") | [Python](/2026/12/21/ode-python-05/ "两级 Gauss 隐式 Runge-Kutta 方法（Python）") |

## 线性多步法

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **Adams 外插法与内插法**<br>实现三步外插与二步内插，核对历史下标 | [MATLAB](/2026/12/21/ode-matlab-06/ "Adams 外插法与内插法（MATLAB）") | [Python](/2026/12/21/ode-python-06/ "Adams 外插法与内插法（Python）") |
| **起步误差与 Adams 方法的收敛阶**<br>固定起步点数，解释三阶公式测出二阶的原因 | [MATLAB](/2026/12/21/ode-matlab-07/ "起步误差与 Adams 方法的收敛阶（MATLAB）") | [Python](/2026/12/21/ode-python-07/ "起步误差与 Adams 方法的收敛阶（Python）") |
| **Adams 预估校正法的误差**<br>比较校正次数、隐式解和真解之间的关系 | [MATLAB](/2026/12/21/ode-matlab-08/ "Adams 预估校正法的误差（MATLAB）") | [Python](/2026/12/21/ode-python-08/ "Adams 预估校正法的误差（Python）") |

## 数值稳定性实验

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **六种单步法的绝对稳定域**<br>用复平面等值线求稳定域，读出负实轴上的区间 | [MATLAB](/2026/12/21/ode-matlab-09/ "六种单步法的绝对稳定域（MATLAB）") | [Python](/2026/12/21/ode-python-09/ "六种单步法的绝对稳定域（Python）") |
| **步长的选择与数值稳定性**<br>用衰减方程检验稳定、振荡和发散的步长界限 | [MATLAB](/2026/12/21/ode-matlab-10/ "步长的选择与数值稳定性（MATLAB）") | [Python](/2026/12/21/ode-python-10/ "步长的选择与数值稳定性（Python）") |

</div>

## 如何运行

正文里的示例可以单独运行，输出数值表和关键图。每篇的**完整程序**会逐张保存实验图，并导出带列名的 CSV 文件。若要复现图中的字体，请先确认电脑已安装 Times New Roman。

### MATLAB

[下载 MATLAB 实验包（ZIP）](/downloads/ode/ode-matlab.zip) · [在线查看 MATLAB 程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/matlab)

解压后，在 MATLAB 中把含有 `run_ode_series.m` 的文件夹设为当前文件夹。运行第一行复现 Euler 方法与梯形公式，或运行第二行完成全部实验。

```matlab
ode01_basic
run_ode_series
```

### Python

[下载 Python 实验包（ZIP）](/downloads/ode/ode-python.zip) · [在线查看 Python 程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/python)

解压后，在含有 `run_ode_series.py` 的文件夹打开终端。已有 NumPy 和 Matplotlib 时可以跳过第一行。第二行运行 Euler 方法与梯形公式实验，第三行运行全部实验。

```bash
python -m pip install -r requirements.txt
python ode01_basic.py
python run_ode_series.py
```

### 输出位置

程序会在解压目录下新建 `output/01` 至 `output/10` 子目录。重复运行会更新对应目录中的同名文件。压缩包里的 `data/` 单独保存原始 CSV，方便修改参数后对照结果。

完整程序也可指定另一个输出目录。例如，MATLAB 使用 `ode03_rk4('test_rk4')`，Python 使用 `import ode03_rk4` 后调用 `ode03_rk4.main('test_rk4')`。

## 怎样读图和对照数据

- 基本方法、网格加密、经典 RK4 和 Adams 系列实验共用 $u'=t^2+t-u$，初值为零。Newton 迭代实验使用非线性方程，两级 Gauss 方法使用指数增长方程，稳定域和步长实验使用线性试验方程。
- 曲线图中的带符号误差取 $u_n-u(t_n)$。误差表取所有节点上的最大绝对误差，包含多步法的起步点。实验阶需要两个网格，第一行的 `NaN` 在正文中以“—”表示。
- 收敛图画的是误差和网格份数的常用对数。参考线只表示斜率。图中的 AB3、AM3、AB4、AM4 按精度阶命名，步数在正文中单列说明。
- 每张实验图只含一个坐标系，采用 4∶3 画幅、3500 × 2625 像素、600 dpi。刻度、标签和图例使用 Times New Roman。真解用蓝色实线表示，多种方法共用坐标系时用线型和标记区分。
- 本套结果分别以 MATLAB R2022b 和 Python 3.9.15（NumPy 1.23.5、Matplotlib 3.6.2）计算。高阶方法的误差接近浮点精度时，不同环境算出的末几位可能略有差异。

[返回课程笔记](/notes/) · [总目录](/2026/12/21/ode-guide/) · [方法与理论目录](/notes/ode/theory/)
