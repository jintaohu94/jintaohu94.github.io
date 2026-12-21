function ode09_stability(outDir)
% 09  常用数值方法绝对稳定域的绘制
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','09');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

z = [-4 -3 -2.8 -2.75 -2.5 -2 -1 0]';
data = zeros(numel(z),7);
data(:,1) = z;
for j = 1:6
    [P,Q] = factors(z,j);
    data(:,j+1) = abs(P./Q);
end
names = strsplit('z,Euler,Backward,Heun,Trapezoidal,RK4,Gauss',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode09_stability.csv'));

% 输出插图
fig = new_figure();
x = linspace(-4,4,501);
[X,Y] = meshgrid(x,x);
Z = X + 1i*Y;
methods = {'Euler','Backward Euler','Improved Euler','Trapezoidal','RK4','Gauss'};
colormap(fig,[1 1 1; 0.80 0.88 1]);
for j = 1:6
    [P,Q] = factors(Z,j);
    F = abs(P)-abs(Q);
    left = 0.083 + 0.319*mod(j-1,3);
    bot = 0.59 - 0.46*floor((j-1)/3);
    ax = panel(fig,[left bot 0.24 0.32],'Re(z)','Im(z)',-4:2:4,-4:2:4,8,false);
    imagesc(ax,x,x,double(F<=0 & Q~=0),[0 1]);
    set(ax,'YDir','normal');
    axis(ax,'square');
    xline(ax,0,':','Color','#777777','LineWidth',0.8);
    yline(ax,0,':','Color','#777777','LineWidth',0.8);
    contour(ax,X,Y,F,[0 0],'LineColor','#0000FF','LineWidth',1.15);
    title(ax,methods{j},'FontSize',10,'FontWeight','normal');
end
save_plot(fig,outDir,'regions');

fig = new_figure();
x = linspace(-4,0,801);
styles = {'-','--','-.'};
colors = {'#0000FF','#FF0000','#00735F'};
for j = 1:2
    if j==1
        ys = 0:1:5; bot = 0.59;
    else
        ys = 0:0.3:1.2; bot = 0.13;
    end
    idx = j:2:6;
    ax = panel(fig,[0.14 bot 0.80 0.34],'z','|R(z)|',-4:0.5:0,ys,9.5,true);
    for k = 1:3
        [P,Q] = factors(x,idx(k));
        plot(ax,x,abs(P./Q),styles{k},'Color',colors{k},'LineWidth',1.3);
    end
    location = {'northeast','west'};
    legend(ax,methods(idx),'Location',location{j},'FontSize',8,'AutoUpdate','off');
    yline(ax,1,'k:','LineWidth',0.9);
end
save_plot(fig,outDir,'axis');
end

function [P,Q] = factors(z,j)
% 返回 R(z) 的分子、分母，z 可以是矩阵
Q = ones(size(z));
switch j
    case 1
        P = 1+z;
    case 2
        P = ones(size(z)); Q = 1-z;
    case 3
        P = 1+z+z.^2/2;
    case 4
        P = 1+z/2; Q = 1-z/2;
    case 5
        P = 1+z+z.^2/2+z.^3/6+z.^4/24;
    case 6
        P = 1+z/2+z.^2/12; Q = 1-z/2+z.^2/12;
    otherwise
        error('Unknown method.');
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
