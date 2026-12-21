---
title: 常微分方程数值解 · 编程与实验
layout: page
date: 2026-12-21 17:42:03
updated: 2026-12-21 18:15:51
description: 对照学习 MATLAB 和 Python 的 10 组常微分方程实验，下载完整程序和 CSV 数据，复现收敛阶与绝对稳定域。
---

[全部课程](/notes/) · [下载与运行](#如何运行) · [读图说明](#怎样读图和对照数据)

同一个初值问题，换一种编程语言，结果会有什么不同？这十个实验分别用 MATLAB 和 Python 实现。两版使用相同的方程、初值、网格和误差定义，可以按顺序读，也可以在每节开头或结尾切换语言。

<div class="lab-index">

## <small>第一部分</small> 基本数值方法与误差分析

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **01　简单的数值方法**<br>从四种算法的第一步开始，比较数值解偏高还是偏低 | [MATLAB](/2026/12/21/ode-matlab-01/ "第 1 节 简单的数值方法 · MATLAB") | [Python](/2026/12/21/ode-python-01/ "第 1 节 简单的数值方法 · Python") |
| **02　数值解的误差与收敛阶**<br>加密网格，计算最大误差和实验收敛阶 | [MATLAB](/2026/12/21/ode-matlab-02/ "第 2 节 数值解的误差与收敛阶 · MATLAB") | [Python](/2026/12/21/ode-python-02/ "第 2 节 数值解的误差与收敛阶 · Python") |

## <small>第二部分</small> Runge-Kutta 方法与隐式方法

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **03　经典四阶 Runge-Kutta 方法**<br>手算四个斜率，检验四阶精度 | [MATLAB](/2026/12/21/ode-matlab-03/ "第 3 节 经典四阶 Runge-Kutta 方法 · MATLAB") | [Python](/2026/12/21/ode-python-03/ "第 3 节 经典四阶 Runge-Kutta 方法 · Python") |
| **04　非线性常微分方程的数值求解**<br>用二次方程的根核对 Newton 迭代 | [MATLAB](/2026/12/21/ode-matlab-04/ "第 4 节 非线性常微分方程的数值求解 · MATLAB") | [Python](/2026/12/21/ode-python-04/ "第 4 节 非线性常微分方程的数值求解 · Python") |
| **05　隐式 Runge-Kutta 方法**<br>联立求解两个阶段值，与显式 RK4 比较 | [MATLAB](/2026/12/21/ode-matlab-05/ "第 5 节 隐式 Runge-Kutta 方法 · MATLAB") | [Python](/2026/12/21/ode-python-05/ "第 5 节 隐式 Runge-Kutta 方法 · Python") |

## <small>第三部分</small> 线性多步法

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **06　Adams 外插法与内插法**<br>实现三步外插与二步内插，核对历史下标 | [MATLAB](/2026/12/21/ode-matlab-06/ "第 6 节 Adams 外插法与内插法 · MATLAB") | [Python](/2026/12/21/ode-python-06/ "第 6 节 Adams 外插法与内插法 · Python") |
| **07　多步法的起步方法与精度分析**<br>固定起步点数，解释三阶公式测出二阶的原因 | [MATLAB](/2026/12/21/ode-matlab-07/ "第 7 节 多步法的起步方法与精度分析 · MATLAB") | [Python](/2026/12/21/ode-python-07/ "第 7 节 多步法的起步方法与精度分析 · Python") |
| **08　Adams 预估校正方法**<br>比较校正次数、隐式解和真解之间的关系 | [MATLAB](/2026/12/21/ode-matlab-08/ "第 8 节 Adams 预估校正方法 · MATLAB") | [Python](/2026/12/21/ode-python-08/ "第 8 节 Adams 预估校正方法 · Python") |

## <small>第四部分</small> 数值稳定性实验

| 实验 | MATLAB | Python |
| --- | :---: | :---: |
| **09　常用数值方法绝对稳定域的绘制**<br>用复平面等值线求稳定域，读出负实轴上的区间 | [MATLAB](/2026/12/21/ode-matlab-09/ "第 9 节 常用数值方法绝对稳定域的绘制 · MATLAB") | [Python](/2026/12/21/ode-python-09/ "第 9 节 常用数值方法绝对稳定域的绘制 · Python") |
| **10　步长的选取与数值解的稳定性**<br>用衰减方程检验稳定、振荡和发散的步长界限 | [MATLAB](/2026/12/21/ode-matlab-10/ "第 10 节 步长的选取与数值解的稳定性 · MATLAB") | [Python](/2026/12/21/ode-python-10/ "第 10 节 步长的选取与数值解的稳定性 · Python") |

</div>

## 如何运行

正文里的示例可以单独运行，输出数值表并画一张图。每节的**完整程序**包含所需的辅助函数，运行后会导出这一节的全部配图和带列名的 CSV 文件。

### MATLAB

[下载 MATLAB 实验包（ZIP）](/downloads/ode/ode-matlab.zip) · [在线查看 MATLAB 程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/matlab)

解压后，在 MATLAB 中把含有 `run_ode_series.m` 的文件夹设为当前文件夹。运行第一行复现第 1 节，或运行第二行完成全部实验。

```matlab
ode01_basic
run_ode_series
```

### Python

[下载 Python 实验包（ZIP）](/downloads/ode/ode-python.zip) · [在线查看 Python 程序和数据](https://github.com/jintaohu94/jintaohu94.github.io/tree/main/source/downloads/ode/python)

解压后，在含有 `run_ode_series.py` 的文件夹打开终端。已有 NumPy 和 Matplotlib 时可以跳过第一行。第二行运行第 1 节，第三行运行全部实验。

```bash
python -m pip install -r requirements.txt
python ode01_basic.py
python run_ode_series.py
```

### 输出位置

程序会在解压目录下新建 `output/01` 至 `output/10` 子目录。重复运行会更新对应目录中的同名文件。压缩包里的 `data/` 单独保存原始 CSV，方便修改参数后对照结果。

完整程序也可指定另一个输出目录。例如，MATLAB 使用 `ode03_rk4('test_rk4')`，Python 使用 `import ode03_rk4` 后调用 `ode03_rk4.main('test_rk4')`。

## 怎样读图和对照数据

- 第 1 至 3 节和第 6 至 8 节共用 $u'=t^2+t-u$，初值为零。第 4 节使用非线性方程，第 5 节使用指数增长方程，第 9、10 节使用线性试验方程。
- 曲线图中的带符号误差取 $u_n-u(t_n)$。误差表取所有节点上的最大绝对误差，包含多步法的起步点。实验阶需要两个网格，第一行的 `NaN` 在正文中以“—”表示。
- 收敛图画的是误差和网格份数的常用对数。参考线只表示斜率。图中的 AB3、AM3、AB4、AM4 按精度阶命名，步数在正文中单列说明。
- 两种语言的结果图均采用 4∶3 画幅、3500 × 2625 像素、600 dpi。真解使用蓝色实线，单一数值解使用红色加号。多方法比较同时区分线型和标记。
- 本套结果分别以 MATLAB R2022b 和 Python 3.9.15（NumPy 1.23.5、Matplotlib 3.6.2）计算。高阶方法的误差接近浮点精度时，不同环境算出的末几位可能略有差异。

[返回课程笔记](/notes/)
