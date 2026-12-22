---
title: Python 绘图
date: 2023-10-18 09:00:00
updated: 2026-12-22 13:44:35
description: 同一组平方数，画成折线、散点和渐变色会有什么不同？用 Matplotlib 设置坐标轴、配色与图片导出。
categories: Note
tags:
  - python
comments: false
series: 统计学习方法
subject: 机器学习
lesson: 3
cover: /assets/covers/plot.svg
---

下面是python的绘图的简单介绍：

<!-- more -->

> [统计学习方法第二版学习手册](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook) · [Jupyter Notebook](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/notebooks/appendix-matplotlib.ipynb) · [Python 脚本](https://github.com/jintaohu94/statistical-learning-methods-2e-handbook/blob/main/scripts/appendix-matplotlib.py)

## 用折线图表示平方数

```python
import matplotlib.pyplot as plt

#图形输入值
input_values = [1,2,3,4,5]
#图形输出值
squares = [1,4,9,16,25]

#plot根据列表绘制出有意义的图形，linewidth是图形线宽，可省略
plt.plot(input_values,squares,linewidth=2)
#设置图标标题
plt.title("Square Numbers",fontsize = 24)
#设置坐标轴标签
plt.xlabel("Value",fontsize = 14)
plt.ylabel("Square of Value",fontsize = 14)
#设置刻度标记的大小
plt.tick_params(axis='x',width=6,labelsize = 14)
# plt.tick_params(which='both',width=2,colors='gold')

# 参数axis的值为’x’、’y’、’both’，分别代表设置X轴、Y轴以及同时设置，默认值为’both’。
# ax1.tick_params(axis=’x’,width=2,colors=’gold’)
# ax2.tick_params(axis=’y’,width=2,colors=’gold’)
# ax3.tick_params(axis=’both’,width=2,colors=’gold’)
# 参数which的值为 ‘major’、’minor’、’both’，分别代表设置主刻度线、副刻度线以及同时设置，默认值为’major’ （主刻度线、副刻度线类似于厘米尺。CM与MM的区别）
# ax1.tick_params(which=’major’,width=2,colors=’gold’)
# ax2.tick_params(which=’minor’,width=2,colors=’gold’)
# ax3.tick_params(which=’both’,width=2,colors=’gold’)

#打开matplotlib查看器，并显示绘制图形
plt.show()
```

![平方数的折线图](/images/SLM_plot/image.png)

## 绘制散点图

```python
#绘制散点图(传如一对x和y坐标，在指定位置绘制一个点)
plt.scatter(input_values,squares,s=200)
#设置输出样式
plt.scatter(3,5,s=2)
plt.show()
```

![用散点标记平方数](/images/SLM_plot/image-1.png)

## 设置坐标范围

```python
x_values = list(range(1,1001))
y_values = [x**2 for x in x_values]

plt.scatter(x_values,y_values,s=100)

#设置每个坐标轴的取值范围（x轴取值，y轴取值）
plt.axis([0,1000,0,1100000])
plt.show()
```

![从 1 到 1000 的平方数散点图](/images/SLM_plot/image-2.png)

## 渐变色与图片导出

```python
x_values = list(range(1,1001))
y_values = [x**2 for x in x_values]

#matplotlib允许你给散点图中的各个点指定颜色。默认为蓝色点和黑色轮廓，在散点图包含的 数据点不多时效果很好。但绘制很多点时，黑色轮廓可能会粘连在一起。
# plt.scatter(x_values,y_values,s=40)
# plt.scatter(x_values,y_values,edgecolor='none', s=40)  #edgecolor='none' 删除数据点的轮廓
# plt.scatter(x_values, y_values,c='red', edgecolor='none', s=40)
plt.scatter(x_values, y_values,c=y_values,cmap=plt.cm.Blues, edgecolor='none', s=40)

#设置每个坐标轴的取值范围
plt.axis([0,1100,0,1100000])
# plt.show()
#参数1指定要以什么样的文件名保存图表，保存和代码的同目录下，第二个参数表示要将多余的空白区域剪掉，要保留空白区域，可省略第二个参数
plt.savefig('squares_plot.png')
```

![用蓝色渐变表示平方数的大小](/images/SLM_plot/image-3.png)
