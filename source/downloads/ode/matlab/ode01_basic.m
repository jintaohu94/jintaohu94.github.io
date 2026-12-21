function ode01_basic(outDir)
% Euler 方法与梯形公式
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','01');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

[t,U,ue] = solve(10);
data = [t ue U];
names = strsplit('t,Exact,Euler,Backward,Trapezoidal,Heun',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode01_basic.csv'));

% 输出插图
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[0 0.1 0.2 0.3 0.4 0.5 0.6 0.7],12,false);
plot(ax,x,1-exp(-x)+x.^2-x,'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,U(:,1),'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'Euler1');
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[0 0.1 0.2 0.3 0.4 0.5 0.6 0.7],12,false);
plot(ax,x,1-exp(-x)+x.^2-x,'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,U(:,2),'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'Euler2');
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[0 0.1 0.2 0.3 0.4 0.5 0.6 0.7],12,false);
plot(ax,x,1-exp(-x)+x.^2-x,'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,U(:,3),'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'Trapezoidal');
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[0 0.1 0.2 0.3 0.4 0.5 0.6 0.7],12,false);
plot(ax,x,1-exp(-x)+x.^2-x,'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,U(:,4),'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'EulerPro');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'t','u_n - u(t_n)', ...
    [0 0.2 0.4 0.6 0.8 1],[-0.05 -0.04 -0.03 -0.02 -0.01 0 0.01 0.02 0.03 0.04 0.05],11,true);
plot(ax,t,U(:,1)-ue,'-o','Color','#0000FF','LineWidth',1.15, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,t,U(:,2)-ue,'--s','Color','#FF0000','LineWidth',1.15, ...
    'MarkerFaceColor','w','MarkerSize',4,'Clipping','off');
plot(ax,t,U(:,3)-ue,'-.d','Color','#00735F','LineWidth',1.15, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,t,U(:,4)-ue,':^','Color','#783C9C','LineWidth',1.15, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'Euler','Backward Euler','Trapezoidal','Improved Euler'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'errors');
end

function [t,U,ue] = solve(N)
h = 1/N;
t = linspace(0,1,N+1)';
g = @(t) t.^2 + t;
f = @(t,u) g(t) - u;
U = zeros(N+1,4);
for n = 1:N
    a = t(n);
    b = t(n+1);
    y = U(n,:);
    % 依次为显式 Euler、后退 Euler、梯形、改进 Euler
    U(n+1,1) = y(1) + h*f(a,y(1));
    U(n+1,2) = (y(2) + h*g(b))/(1+h);
    U(n+1,3) = ((2-h)*y(3) + h*(g(a)+g(b)))/(2+h);
    k1 = f(a,y(4));
    k2 = f(b,y(4)+h*k1);
    U(n+1,4) = y(4) + h*(k1+k2)/2;
end
ue = 1 - exp(-t) + t.^2 - t;
end

function fig = new_figure()
% 4:3 画布，印刷尺寸与 600 dpi 输出配套
fig = figure('Color','w','Tag','ODElesson', ...
    'DefaultAxesFontName','Times New Roman','DefaultTextFontName','Times New Roman', ...
    'Units','pixels','Position',[80 80 560 420], ...
    'PaperUnits','inches','PaperPosition',[0 0 35/6 35/8]);
end

function ax = panel(fig,pos,xname,yname,xs,ys,fs,showGrid)
ax = axes('Parent',fig,'Position',pos,'FontName','Times New Roman','FontSize',fs, ...
    'TickDir','in','Box','on','LineWidth',0.65,'XColor',[0.12 0.12 0.12], ...
    'YColor',[0.12 0.12 0.12],'GridAlpha',0.15,'Layer','top');
hold(ax,'on');
xlim(ax,xs([1 end])); ylim(ax,ys([1 end]));
xticks(ax,xs); yticks(ax,ys);
xlabel(ax,xname,'FontSize',fs+2);
if strcmp(yname,'u')
    lab = ylabel(ax,yname,'FontSize',fs+2,'Rotation',0, ...
        'VerticalAlignment','middle','HorizontalAlignment','center');
    set(lab,'Units','normalized','Position',[-0.09/pos(3) 0.5 0]);
else
    ylabel(ax,yname,'FontSize',fs+2);
end
if showGrid
    grid(ax,'on');
end
end

function save_plot(fig,outDir,name)
print(fig,fullfile(outDir,[name '.png']),'-dpng','-r600','-painters');
if ~usejava('desktop')
    close(fig)
end
end
