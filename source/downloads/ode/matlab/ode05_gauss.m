function ode05_gauss(outDir)
% 两级 Gauss 隐式 Runge-Kutta 方法
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','05');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

Ns = [5 10 20 40 80 160]';
E = zeros(numel(Ns),2);
for i = 1:numel(Ns)
    [t,U,ue] = solve(Ns(i));
    E(i,:) = max(abs(U-ue),[],1);
end
p = [nan(1,size(E,2)); log(E(1:end-1,:)./E(2:end,:))./log(Ns(2:end)./Ns(1:end-1))];
data = [Ns E p];
names = strsplit('N,Gauss,RK4,pGauss,pRK4',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode05_gauss.csv'));

% 输出插图
[t,U,ue] = solve(10);
x = linspace(0,1,501);
fig = new_figure();
ax = panel(fig,[0.135 0.14 0.8 0.785],'t','u', ...
    [0 0.2 0.4 0.6 0.8 1],[1 1.3 1.6 1.9 2.2 2.5 2.8],12,false);
plot(ax,x,exp(x),'-','Color','#0000FF','LineWidth',1.18);
plot(ax,t,U(:,1),'+','Color','#FF0000','LineWidth',1.33, ...
    'MarkerSize',7,'Clipping','off');
legend(ax,{'Exact','Numerical'},'FontName','Times New Roman','Location','northwest', ...
    'FontSize',11,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'gauss');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'t','10^6 (u_n - u(t_n))', ...
    [0 0.2 0.4 0.6 0.8 1],[-2.5 -2 -1.5 -1 -0.5 0 0.5],11,true);
plot(ax,t,1e6*(U(:,1)-ue),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,t,1e6*(U(:,2)-ue),'--s','Color','#0000FF','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'Gauss','RK4'},'FontName','Times New Roman','Location','southwest', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'differences');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'log_{10} N','log_{10} E_N', ...
    [0.6 0.9 1.2 1.5 1.8 2.1 2.4],[-12 -11 -10 -9 -8 -7 -6 -5 -4 -3],11,true);
plot(ax,log10(Ns),log10(E(:,1)),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,2)),'-.s','Color','#00735F','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),-1-4*log10(Ns),'--','Color','#266AC6','LineWidth',1);
legend(ax,{'Gauss','RK4'},'FontName','Times New Roman','Location','southwest', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
annotation(fig,'textarrow',[0.64 0.545],[0.71 0.58], ...
    'String','slope = -4','FontName','Times New Roman','FontSize',11,'HeadLength',6,'HeadWidth',6);
save_plot(fig,outDir,'convergence');
end

function [t,U,ue] = solve(N)
h = 1/N;
t = linspace(0,1,N+1)';
r = sqrt(3)/6;
A = [1/4 1/4-r; 1/4+r 1/4];
B = eye(2)-h*A;
U = ones(N+1,2);
f = @(t,u) u;
for n = 1:N
    % 第一列为两级 Gauss 法，第二列为经典 RK4
    Y = B \ [U(n,1); U(n,1)];
    U(n+1,1) = U(n,1) + h*(Y(1)+Y(2))/2;
    U(n+1,2) = rk_step(f,t(n),U(n,2),h);
end
ue = exp(t);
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
