function ode07_startup(outDir)
% 07  多步法的起步方法与精度分析
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','07');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

Ns = [10 20 40 80 160 320]';
E = zeros(numel(Ns),4);
S = zeros(numel(Ns),2);
for i = 1:numel(Ns)
    [t,V,ue] = solve(Ns(i),false);
    [~,W,~] = solve(Ns(i),true);
    E(i,:) = max(abs([V W]-ue),[],1);
    S(i,:) = abs([V(3,1) W(3,1)]-ue(3));
end
p = [nan(1,size(E,2)); log(E(1:end-1,:)./E(2:end,:))./log(Ns(2:end)./Ns(1:end-1))];
data = [Ns E p S];
names = strsplit('N,AB_Euler,AM_Euler,AB_RK4,AM_RK4,pAB_Euler,pAM_Euler,pAB_RK4,pAM_RK4,StartEuler,StartRK4',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode07_startup.csv'));

% 输出插图
fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'log_{10} N','log_{10} Error', ...
    [1 1.3 1.6 1.9 2.2 2.5 2.8],[-10 -9 -8 -7 -6 -5 -4 -3 -2 -1],10.5,true);
plot(ax,log10(Ns),log10(E(:,1)),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,2)),'--+','Color','#0000FF','LineWidth',1, ...
    'MarkerSize',3.8,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,3)),'-.s','Color','#00735F','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,4)),':d','Color','#783C9C','LineWidth',1.35, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'AB3, Euler start','AM3, Euler start','AB3, RK4 start','AM3, RK4 start'},'Location','southwest', ...
    'FontSize',9.5,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'startup');
[t,V,ue] = solve(20,false);
[~,W,~] = solve(20,true);
fig = new_figure();
ax = panel(fig,[0.15 0.59 0.79 0.3],'','10^3 e_n', ...
    [0 0.2 0.4 0.6 0.8 1],[-3 -2 -1 0 1],9.5,true);
title(ax,'Euler start','FontWeight','normal','FontSize',11);
plot(ax,t,1e3*(V(:,1)-ue),'-o','Color','#FF0000','LineWidth',1, ...
    'MarkerFaceColor','w','MarkerSize',4.7,'Clipping','off');
plot(ax,t,1e3*(V(:,2)-ue),'--+','Color','#0000FF','LineWidth',1, ...
    'MarkerSize',3.8,'Clipping','off');
plot(ax,[0.1 0.1],[-3,1],':','Color','#202635','LineWidth',1.1);
legend(ax,{'AB3','AM3'},'Location','northeast', ...
    'FontSize',8.5,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
ax = panel(fig,[0.15 0.125 0.79 0.3],'t','10^6 e_n', ...
    [0 0.2 0.4 0.6 0.8 1],[-4 0 4 8 12 16 20],9.5,true);
title(ax,'RK4 start','FontWeight','normal','FontSize',11);
plot(ax,t,1e6*(W(:,1)-ue),'-o','Color','#FF0000','LineWidth',1, ...
    'MarkerFaceColor','w','MarkerSize',4.7,'Clipping','off');
plot(ax,t,1e6*(W(:,2)-ue),'--+','Color','#0000FF','LineWidth',1, ...
    'MarkerSize',3.8,'Clipping','off');
plot(ax,[0.1 0.1],[-4,20],':','Color','#202635','LineWidth',1.1);
legend(ax,{'AB3','AM3'},'Location','east', ...
    'FontSize',8.5,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'history');
end

function [t,U,ue] = solve(N,useRK4)
h = 1/N;
t = linspace(0,1,N+1)';
U = zeros(N+1,2);
g = @(t) t.^2+t;
f = @(x,y) g(x)-y;
% 固定起步区间，切换求前两个值的方法
for n = 1:2
    if useRK4
        U(n+1,:) = rk_step(f,t(n),U(n,1),h);
    else
        U(n+1,:) = U(n,1)+h*f(t(n),U(n,1));
    end
end
for n = 3:N
    fn = f(t(n),U(n,:));
    fm = f(t(n-1),U(n-1,:));
    fmm = f(t(n-2),U(n-2,1));
    U(n+1,1) = U(n,1)+h*(23*fn(1)-16*fm(1)+5*fmm)/12;
    U(n+1,2) = (12*U(n,2)+h*(5*g(t(n+1))+8*fn(2)-fm(2)))/(12+5*h);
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
