function ode04_newton(outDir)
% 用 Newton 迭代求解非线性初值问题
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','04');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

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
names = strsplit('N,MaxError,Order,MeanIterations,MaxIterations,RootGap',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode04_newton.csv'));

% 输出插图
[t,u,ue] = solve(20);
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[1 1.1 1.2 1.3 1.4 1.5 1.6 1.7 1.8],12,false);
plot(ax,x,sqrt(1+2*x),'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,u,'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'newton');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'log_{10} N','log_{10} E_N', ...
    [1 1.3 1.6 1.9 2.2 2.5 2.8],[-3 -2.5 -2 -1.5 -1 -0.5],11,true);
plot(ax,log10(Ns),log10(E),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),0.15-1*log10(Ns),'--','Color','#266AC6','LineWidth',1);
annotation(fig,'textarrow',[0.63 0.536],[0.72 0.557], ...
    'String','slope = -1','FontName','Times New Roman','FontSize',11,'HeadLength',6,'HeadWidth',6);
save_plot(fig,outDir,'convergence');
end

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
