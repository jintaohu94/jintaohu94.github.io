function ode03_rk4(outDir)
% 经典四阶 Runge-Kutta 方法
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','03');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

Ns = [5 10 20 40 80 160]';
E = zeros(numel(Ns),1);
for i = 1:numel(Ns)
    [t,u,ue] = solve(Ns(i));
    E(i,:) = max(abs(u-ue),[],1);
end
p = [NaN; log(E(1:end-1)./E(2:end))./log(Ns(2:end)./Ns(1:end-1))];
data = [Ns E p];
names = strsplit('N,MaxError,Order',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode03_rk4.csv'));

% 输出插图
[t,u,ue] = solve(10);
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[0 0.1 0.2 0.3 0.4 0.5 0.6 0.7],12,false);
plot(ax,x,1-exp(-x)+x.^2-x,'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,u,'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'rk4');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'log_{10} N','log_{10} E_N', ...
    [0.6 0.9 1.2 1.5 1.8 2.1 2.4],[-12 -11 -10 -9 -8 -7 -6 -5 -4 -3],11,true);
plot(ax,log10(Ns),log10(E),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),-1-4*log10(Ns),'--','Color','#266AC6','LineWidth',1);
annotation(fig,'textarrow',[0.64 0.545],[0.71 0.58], ...
    'String','slope = -4','FontName','Times New Roman','FontSize',11,'HeadLength',6,'HeadWidth',6);
save_plot(fig,outDir,'convergence');
end

function [t,u,ue] = solve(N)
h = 1/N;
t = linspace(0,1,N+1)';
f = @(x,y) x.^2+x-y;
u = zeros(N+1,1);
for n = 1:N
    u(n+1) = rk_step(f,t(n),u(n),h);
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
