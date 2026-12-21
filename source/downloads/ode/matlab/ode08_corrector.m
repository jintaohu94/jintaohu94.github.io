function ode08_corrector(outDir)
% Adams 预估校正法的误差
% 直接运行即可。可以传入目录来指定 PNG 和 CSV 的保存位置。
if nargin < 1
    outDir = fullfile(fileparts(mfilename('fullpath')),'output','08');
end
if ~isfolder(outDir)
    mkdir(outDir);
end

Ns = [8 16 32 64 128]';
E = zeros(numel(Ns),5);
D = zeros(numel(Ns),4);
for i = 1:numel(Ns)
    [t,U,ue] = solve(Ns(i));
    E(i,:) = max(abs(U-ue),[],1);
    D(i,:) = max(abs(U(:,1:4)-U(:,5)),[],1);
end
p = [NaN; log2(E(1:end-1,2)./E(2:end,2))];
data = [Ns E D p];
names = strsplit('N,AB4,Correct1,Correct2,Correct3,AM4,Gap0,Gap1,Gap2,Gap3,Order1',',');
T = array2table(data,'VariableNames',names);
disp(T)
writetable(T,fullfile(outDir,'ode08_corrector.csv'));

% 输出插图
fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'log_{10} N','log_{10} E_N', ...
    [0.9 1.2 1.5 1.8 2.1 2.4],[-11 -10 -9 -8 -7 -6 -5 -4],11,true);
plot(ax,log10(Ns),log10(E(:,1)),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,2)),'-s','Color','#0000FF','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,log10(Ns),log10(E(:,5)),'--+','Color','#00735F','LineWidth',1, ...
    'MarkerSize',4,'Clipping','off');
legend(ax,{'AB4','One correction','AM4'},'FontName','Times New Roman','Location','southwest', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'corrector');

fig = new_figure();
ax = panel(fig,[0.15 0.155 0.79 0.77],'Number of corrections','log_{10} Difference', ...
    [0 1 2 3],[-14 -12 -10 -8 -6 -4 -2],11,true);
plot(ax,0:3,log10(D(1,:)),'-o','Color','#FF0000','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,0:3,log10(D(2,:)),'--s','Color','#0000FF','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
plot(ax,0:3,log10(D(3,:)),'-.d','Color','#00735F','LineWidth',1.2, ...
    'MarkerFaceColor','w','MarkerSize',5.5,'Clipping','off');
legend(ax,{'N = 8','N = 16','N = 32'},'FontName','Times New Roman','Location','northeast', ...
    'FontSize',10,'EdgeColor','#454545','LineWidth',0.6,'AutoUpdate','off');
save_plot(fig,outDir,'gap');
end

function [t,U,ue] = solve(N)
t = linspace(0,1,N+1)';
h = 1/N;
g = @(t) t.^2+t;
f = @(x,y) g(x)-y;
% 前四列分别校正 0、1、2、3 次，最后一列直接解 AM4
U = zeros(N+1,5);
for n = 1:3
    U(n+1,:) = rk_step(f,t(n),U(n,1),h);
end
for n = 4:N
    a = f(t(n),U(n,:));
    b = f(t(n-1),U(n-1,:));
    c = f(t(n-2),U(n-2,:));
    d = f(t(n-3),U(n-3,:));
    pred = U(n,:) + h*(55*a-59*b+37*c-9*d)/24;
    base = U(n,:) + h*(19*a-5*b+c)/24;
    for m = 0:3
        j = m+1;
        x = pred(j);
        for k = 1:m
            x = base(j) + 9*h*f(t(n+1),x)/24;
        end
        U(n+1,j) = x;
    end
    U(n+1,5) = (base(5)+9*h*g(t(n+1))/24)/(1+9*h/24);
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
