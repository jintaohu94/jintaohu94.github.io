---
title: Lesson 1 概论
date: 2023-10-18 08:00:00
updated: 2026-12-22 13:44:35
description: 给正弦曲线加一点噪声，再用不同次数的多项式拟合，观察最小二乘法、过拟合与正则化之间的关系。
categories: Note
tags:
  - statistical
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 1
cover: /assets/covers/fitting.svg
---

1. 统计学习是关于计算机基于数据构建概率统计模型并运用模型对数据进行分析与预测的一门学科。统计学习包括监督学习、非监督学习、半监督学习和强化学习。
2. 统计学习方法三要素——模型、策略、算法，对理解统计学习方法起到提纲挈领的作用。
3. 本书主要讨论监督学习，监督学习可以概括如下：从给定有限的训练数据出发， 假设数据是独立同分布的，而且假设模型属于某个假设空间，应用某一评价准则，从假设空间中选取一个最优的模型，使它对已给训练数据及未知测试数据在给定评价标准意义下有最准确的预测。
4. 统计学习中，进行模型选择或者说提高学习的泛化能力是一个重要问题。如果只考虑减少训练误差，就可能产生过拟合现象。模型选择的方法有正则化与交叉验证。学习方法泛化能力的分析是统计学习理论研究的重要课题。
5. 分类问题、标注问题和回归问题都是监督学习的重要问题。本书中介绍的统计学习方法包括感知机、$k$近邻法、朴素贝叶斯法、决策树、逻辑斯谛回归与最大熵模型、支持向量机、提升方法、EM算法、隐马尔可夫模型和条件随机场。这些方法是主要的分类、标注以及回归方法。它们又可以归类为生成方法与判别方法。

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/ch01-polynomial-fitting.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/ch01-polynomial-fitting.py)

## <span id="使用最小二乘法拟和曲线"></span>使用最小二乘法拟合曲线

高斯于1823年在误差 $e_1,…,e_n$ 独立同分布的假定下,证明了最小二乘方法的一个最优性质: 在所有无偏的线性估计类中,最小二乘方法是其中方差最小的！

对于数据$(x_i, y_i)  (i=1, 2, 3…,m)$,拟合出函数$h(x)$有误差，即残差：

$$
r_i=h(x_i)-y_i
$$

此时 L2 范数(残差平方和)最小时，$h(x)$ 和 $y$ 相似度最高，更拟合

一般的$H(x)$为$n$次的多项式，$H(x)=w_0+w_1x+w_2x^2+…w_nx^n$,$w(w_0,w_1,w_2,…,w_n)$为参数，最小二乘法就是要找到一组 $w(w_0,w_1,w_2,…,w_n)$ ，使得$\sum_{i=1}^n(h(x_i)-y_i)^2$ (残差平方和) 最小，即，求

$$
\min\sum_{i=1}^n(h(x_i)-y_i)^2
$$

---

举例：我们用目标函数$y=\sin 2{\pi}x$, 加上一个正态分布的噪音干扰，用多项式去拟合

```python
import numpy as np
import scipy as sp
from scipy.optimize import leastsq  # 最小二乘
import matplotlib.pyplot as plt     # 绘图
# matplotlib inline
```

- ps: numpy.poly1d([1,2,3])  生成  $1x^2+2x^1+3x^0$

```python
# 目标函数
def real_func(x):
    return np.sin(2*np.pi*x)

# 多项式
def fit_func(p, x):
    f = np.poly1d(p)
    return f(x)

# 残差
def residuals_func(p, x, y):
    ret = fit_func(p, x) - y
    return ret

x = np.linspace(0, 1, 10)
y_ = np.sin(2*np.pi*x)
y1 = [np.random.normal(0, 0.1) + y1 for y1 in y_]
y2 = [ y1 for y1 in y_]
plt.plot(x,y1)
plt.plot(x,y2)
plt.show()
```

![带噪声的样本与正弦曲线](/images/SlM_1/image.png)

```python
# 十个点
x = np.linspace(0, 1, 10)
x_points = np.linspace(0, 1, 1000)
# 加上正态分布噪音的目标函数的值
y_ = real_func(x)
y = [np.random.normal(0, 0.1) + y1 for y1 in y_]

def fitting(M=0):
    """
    M 为多项式的次数
    """
    # 随机初始化多项式参数
    p_init = np.random.rand(M + 1)
    # 最小二乘法
    p_lsq = leastsq(residuals_func, p_init, args=(x, y))
    print('Fitting Parameters:', p_lsq[0])

    # 可视化
    plt.plot(x_points, real_func(x_points), label='real')
    plt.plot(x_points, fit_func(p_lsq[0], x_points), label='fitted curve')
    plt.plot(x, y, 'bo', label='noise')
    plt.legend()
    return p_lsq
```

## M=0

```python
# M=0
p_lsq_0 = fitting(M=0)
```

![常数拟合](/images/SlM_1/image-1.png)

## M=1

```python
# M=1
p_lsq_1 = fitting(M=1)
```

![一次多项式拟合](/images/SlM_1/image-2.png)

## M=3

```python
# M=3
p_lsq_3 = fitting(M=3)
```

![三次多项式拟合](/images/SlM_1/image-3.png)

## M=9

```python
# M=9
p_lsq_9 = fitting(M=9)
```

![九次多项式拟合](/images/SlM_1/image-4.png)

当M=9时，多项式曲线通过了每个数据点，但是造成了过拟合

## 正则化

结果显示过拟合， 引入正则化项(regularizer)，降低过拟合

$$
Q(x)=\sum_{i=1}^n(h(x_i)-y_i)^2+\lambda||w||^2
$$

回归问题中，损失函数是平方损失，正则化可以是参数向量的L2范数,也可以是L1范数。

- L1: regularization*abs(p)
- L2: 0.5 * regularization * np.square(p)

```python
regularization = 0.0001
def residuals_func_regularization(p, x, y):
    ret = fit_func(p, x) - y
    ret = np.append(ret,np.sqrt(0.5 * regularization * np.square(p)))  # L2范数作为正则化项
    return ret
```

```python
regularization = 0.0001
def residuals_func_regularization(p, x, y):
    ret = fit_func(p, x) - y
    ret = np.append(ret,regularization*np.abs(p)) # L1范数作为正则化项
    return ret
```

```python
# 最小二乘法,加正则化项
p_init = np.random.rand(9 + 1)
p_lsq_regularization = leastsq(residuals_func_regularization, p_init, args=(x, y))
plt.plot(x_points, real_func(x_points), label='real')
plt.plot(x_points, fit_func(p_lsq_9[0], x_points), label='fitted curve')
plt.plot(x_points,fit_func(p_lsq_regularization[0], x_points),label='regularization')
plt.plot(x, y, 'bo', label='noise')
plt.legend()
```

![加入正则化前后的拟合曲线](/images/SlM_1/image-5.png)

## 问：过拟合这一现象是否在任意的模型中都存在？
