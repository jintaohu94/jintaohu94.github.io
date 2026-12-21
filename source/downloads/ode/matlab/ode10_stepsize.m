function ode10_stepsize(outDir)
% 10  步长的选取与数值解的稳定性
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','10');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

Ns = [60 20 15 12 10]';
data = zeros(numel(Ns),11);
for i = 1:numel(Ns)
    N = Ns(i);
    [t,U,R] = solve(N);
    h = 3/N;
    data(i,:) = [N h -10*h R U(end,:)];
end
names = strsplit('N,h,z,REuler,RBackward,RTrapezoidal,RRK4,EndEuler,EndBackward,EndTrapezoidal,EndRK4',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode10_stepsize.csv'));

% 输出插图
x = linspace(0,3,601);
fig = new_figure();
ax = panel(fig,[0.119 0.595 0.345 0.31],'t','u', ...
    [0 0.5 1 1.5],[0 0.5 1],9,false);
title(ax,'h = 0.05','FontWeight','normal','FontSize',10.5);
[t,U,~] = solve(60);
keep = t<=1.5;
plot(ax,x,exp(-10*x),'-','Color','#0000FF','LineWidth',1.1);
plot(ax,t(keep),U(keep,1),'--+','Color','#FF0000','LineWidth',1.05, ...
    'MarkerSize',4.5,'Clipping','off');
ax = panel(fig,[0.595 0.595 0.345 0.31],'t','u', ...
    [0 0.5 1 1.5],[-0.5 0 0.5 1],9,false);
title(ax,'h = 0.15','FontWeight','normal','FontSize',10.5);
[t,U,~] = solve(20);
keep = t<=1.5;
plot(ax,x,exp(-10*x),'-','Color','#0000FF','LineWidth',1.1);
plot(ax,t(keep),U(keep,1),'--+','Color','#FF0000','LineWidth',1.05, ...
    'MarkerSize',4.5,'Clipping','off');
ax = panel(fig,[0.119 0.123 0.345 0.31],'t','u', ...
    [0 1 2 3],[-1 0 1],9,false);
title(ax,'h = 0.20','FontWeight','normal','FontSize',10.5);
[t,U,~] = solve(15);
keep = t<=3;
plot(ax,x,exp(-10*x),'-','Color','#0000FF','LineWidth',1.1);
plot(ax,t(keep),U(keep,1),'--+','Color','#FF0000','LineWidth',1.05, ...
    'MarkerSize',4.5,'Clipping','off');
ax = panel(fig,[0.595 0.123 0.345 0.31],'t','u', ...
    [0 1 2 3],[-100 -50 0 50 100 150],9,false);
title(ax,'h = 0.25','FontWeight','normal','FontSize',10.5);
[t,U,~] = solve(12);
keep = t<=3;
plot(ax,x,exp(-10*x),'-','Color','#0000FF','LineWidth',1.1);
plot(ax,t(keep),U(keep,1),'--+','Color','#FF0000','LineWidth',1.05, ...
    'MarkerSize',4.5,'Clipping','off');
save_plot(fig,outDir,'steps');
[t,U,~] = solve(12);
fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'t','u', ...
    [0 0.5 1 1.5 2 2.5 3],[-0.2 0 0.2 0.4 0.6 0.8 1],11,false);
plot(ax,x,exp(-10*x),'-','Color','#0000FF','LineWidth',1.2);
plot(ax,t,U(:,2),'--+','Color','#FF0000','LineWidth',1.25, ...
    'MarkerSize',7,'Clipping','off');
plot(ax,t,U(:,3),'-.s','Color','#00735F','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,t,U(:,4),':d','Color','#783C9C','LineWidth',1.25, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'Exact','Backward Euler','Trapezoidal','RK4'},'Location','northeast', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'comparison');
end

function [t,U,R] = solve(N)
T = 3;
h = T/N;
t = linspace(0,T,N+1)';
lambda = -10;
z = lambda*h;
% 显式 Euler、后退 Euler、梯形公式和经典 RK4
R = [1+z, 1/(1-z), (1+z/2)/(1-z/2), 1+z+z^2/2+z^3/6+z^4/24];
U = zeros(N+1,4);
U(1,:) = 1;
for n = 1:N
    U(n+1,:) = R.*U(n,:);
end
end

function fig = new_figure()
% 4:3 画布，印刷尺寸与 600 dpi 输出配套
fig = figure('Color','w','Tag','ODElesson','Units','pixels','Position',[80 80 560 420], ...
    'PaperUnits','inches','PaperPosition',[0 0 35/6 35/8]);
end

function ax = panel(fig,pos,xname,yname,xs,ys,fs,showGrid)
ax = axes('Parent',fig,'Position',pos,'FontName','Arial','FontSize',fs, ...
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
