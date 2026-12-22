(async()=>{
'use strict';
const $=x=>document.getElementById(x);
let data,volume,anatomy;try{[data,volume,anatomy]=await Promise.all([window.BRAIN_ATLAS_LOADING,window.BRAIN_ATLAS_VOLUME,window.BRAIN_DETAIL_LOADING])}catch(e){$('stageMessage').textContent='图谱解压失败。请尝试新版 Chrome、Edge 或 Safari。';console.error(e);return;}
if(!data||!volume||!anatomy||!window.AtlasSurface){$('stageMessage').textContent='没有找到图谱文件。请保留完整文件夹结构。';return;}
const groups=data.groups, byId=new Map(groups.map(g=>[g.id,g]));
const names=['大区','脑回组','左右细分','图谱亚区'];
const counts=names.map((_,i)=>groups.filter(g=>g.level===i).length);
const owner=Array.from({length:4},()=>new Map());
for(const g of groups)for(const n of g.leaf)owner[g.level].set(n,g);
const hasCortex=g=>g.leaf.some(i=>i<=210), hasDepth=g=>g.leaf.some(i=>i>210);
const hues=[12,41,295,209,174,236,333,120,58,260], broad=groups.filter(g=>!g.level);
function root(g){while(g.parent)g=byId.get(g.parent);return g}
function lineage(g){let ret=[];while(g.parent){g=byId.get(g.parent);ret.unshift(g)}return ret}
function color(g){
 const rid=broad.indexOf(root(g));
 if(!g.level)return 'hsl('+hues[rid]+',48%,56%)';
 const same=groups.filter(a=>a.level===g.level&&root(a).id===broad[rid].id);
 const k=same.indexOf(g), hue=(hues[rid]+(k*19%95)-47+360)%360;
 return 'hsl('+((hue+(groups.indexOf(g)+1)/1000)%360).toFixed(3)+','+(g.level===3?49+(k%3)*7:50)+'%,'+(47+(k*13%31))+'%)';
}
let level=0, selected=null, filter=null, side='B', deep=false, solo=false, quiz=false, quizRevealed=false, hover=null;
let three=window.THREE, scene,focusScene,camera,renderer, atlasGroup,focusGroup, light, moved=false, pressed=null, nodes=[], activeView='oblique';
let highlight=true,xray=true,labels=true,solid=true,pull=false,whiteOn=false,opacity=.41, focusMesh=null,surfaceNodes=[],temporary=[];
let lastHover=0;let theta=-2.18,phi=.25,radius=298, dirty=true;
const meshCache=new Map(), surfaceCache=new Map(), whiteCache=new Map(), vec=p=>new three.Vector3(p[0],p[2],-p[1]);
const ls=$('list'), search=$('search'), details=$('detail'), stage=$('stage'), status=$('status');
const b=(label,fn,extra='')=>{let btn=document.createElement('button');btn.type='button';btn.textContent=label;if(extra)btn.className=extra;btn.onclick=fn;return btn}
const node=(tag,s,cls)=>{const n=document.createElement(tag);if(s!=null)n.textContent=s;if(cls)n.className=cls;return n};
function meshKey(g){return g.side==='B'&&side!=='B'?g.id+':'+side:g.id}
function highlightActive(){return !!selected&&highlight&&!quiz}
function isVisible(g){return (g.side==='B'||side==='B'||g.side===side)&&(!deep||root(g).id==='0-MTL'||root(g).id==='0-SCT')&&(!filter||lineage(g).some(x=>x.id===filter.id))}
function btnStates(){
 document.querySelectorAll('[data-side]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.side===side));
 document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.view===activeView));
 $('deep').setAttribute('aria-pressed',deep);$('solo').setAttribute('aria-pressed',solo);$('learn').setAttribute('aria-pressed',quiz);
 $('solo').disabled=!selected;
 $('whiteLayer').setAttribute('aria-pressed',whiteOn);$('whiteLayer').disabled=solo;
 if(whiteOn&&!solo)$('opacity').disabled=false;
 $('high').setAttribute('aria-pressed',highlight);$('xray').setAttribute('aria-pressed',xray);$('labels').setAttribute('aria-pressed',labels);
 $('opacity').disabled=solo||(!whiteOn&&(!highlight||!xray)); $('opacityValue').textContent=Math.round(opacity*100)+'%';
 $('solid').setAttribute('aria-pressed',solid);$('pull').setAttribute('aria-pressed',pull);
 $('pull').disabled=!selected||!hasCortex(selected)||!solid||quiz||solo;
 $('anatomyBadge').textContent=deep?'Colin27 · 深部体积分区':'Colin27 · 精细脑沟与皮层分色';
 $('modelHint').textContent=deep?'同一标准脑内查看深部结构':pull?'拉出仅用于观察，不改变解剖坐标':'点击脑区查看皮层带与侧壁';

 $('focusName').textContent=selected&&!quiz?selected.zh+' · '+selected.code:'点选脑区后，在全脑中高亮';
 status.textContent=quiz?'盲认模式':(deep?'深部结构':names[level]);
}
function reRender(){renderLevels();renderList();renderDetail();btnStates();rebuild()}
function setLevel(next){level=next;selected=null;hover=null;filter=null;solo=false;search.value='';quizRevealed=false;reRender()}
function renderLevels(){
 $('levels').replaceChildren(...names.map((name,i)=>{
   let x=b('',()=>setLevel(i));x.append(node('b',counts[i]),node('small',name));x.setAttribute('aria-label',counts[i]+' '+name);x.setAttribute('aria-pressed',i===level);return x;
 }));
}
function searchToken(x){return x.toLowerCase().replace(/[\s\-_/（）()]/g,'');}
const aliases={dlpfc:['1-MFG','2-MFG-L','2-MFG-R','3-19','3-20'],ofc:['1-OrG','2-OrG-L','2-OrG-R'],sgacc:['3-187','3-188'],v5:['3-201','3-202'],s1:['1-PoG','1-PCLS'],m1:['1-PrG','1-PCLM'],ba46:['3-19','3-20'],thalamus:['1-Tha'],insula:['0-INS'],海马:['1-Hipp'],背外侧前额叶:['1-MFG','2-MFG-L','2-MFG-R','3-19','3-20']};
function current(){return groups.filter(g=>g.level===level&&isVisible(g))}
function renderList(){
 let q=searchToken(search.value.trim()), rows=q?groups.filter(g=>searchToken([g.zh,g.code,g.en,g.region,g.native].join(' ')).includes(q)|| String(g.index??'')===q||(aliases[q]||[]).includes(g.id)):current();
 if(q)rows.sort((a,bb)=>Number(bb.level===level)-Number(a.level===level));
 $('count').textContent=rows.length+' 项';$('listTip').textContent=q?'跨四级搜索':filter?'当前上级：'+filter.zh:'当前级别 · 输入可跨级搜索';
 $('clearFilter').hidden=!filter;
 ls.replaceChildren();
 if(quiz){ls.append(node('p','图上选一个区域，先在心里说出名字，再点右侧揭晓。','empty'));return;}
 if(!rows.length){ls.append(node('p','没有匹配项。试试 ACC、A46 或「丘脑」。','empty'));return}
 for(const g of rows){
   const x=b('',()=>{choose(g);});x.dataset.id=g.id;x.style.setProperty('--color',color(g));
   if(selected?.id===g.id)x.classList.add('active');
   const tag=node('i',null,'swatch'), caption=node('div');caption.append(node('b',g.zh),node('small',g.code+(q?' · '+names[g.level]:'')));
   x.append(tag,caption,node('em','›'));ls.append(x)
 }
}
function choose(g,fromMesh=false){
 if(g.level!==level){level=g.level;filter=null;solo=false;search.value=''}
 if(!isVisible(g)){filter=null;if(g.side!=='B'&&side!=='B'&&side!==g.side)side='B';if(deep&&!['0-SCT','0-MTL'].includes(root(g).id))deep=false}
 if(!fromMesh&&hasDepth(g)&&!hasCortex(g)&&!solo){deep=true}
 if(!fromMesh&&g.side!=='B'&&hasCortex(g)&&Math.sign(Math.sin(theta))!==(g.side==='L'?-1:1)){
    theta=g.side==='L'?-Math.PI/2:Math.PI/2;phi=.12;activeView=g.side==='L'?'left':'right';
    $('orientation').textContent=(g.side==='L'?'左外侧':'右外侧')+' • MNI RAS';
 }
 selected=g;quizRevealed=false;hover=null;reRender();
 const chosen=ls.querySelector('[data-id="'+g.id+'"]');if(chosen&&!fromMesh){const top=chosen.offsetTop-ls.offsetTop;if(top<ls.scrollTop||top+chosen.offsetHeight>ls.scrollTop+ls.clientHeight)ls.scrollTop=Math.max(0,top-55);}
}
function exploreChildren(g){if(g.level===3)return;level=g.level+1;filter=g;selected=null;hover=null;solo=false;search.value='';quizRevealed=false;reRender()}
function quizToggle(){
 quiz=!quiz;quizRevealed=false;hover=null;search.disabled=quiz;search.value='';
 $('learn').textContent=quiz?'退出盲认':'◇ 盲认练习';reRender();
}
function renderDetail(){
 details.replaceChildren();$('regionCode').textContent=selected&&(!quiz||quizRevealed)?selected.code:'—';
 if(!selected){details.append(node('div',quiz?'在 3D 图里挑一个颜色区域。先回忆它的中文名和缩写。':'点击图上的颜色区域，或从左边选择一个脑区。','introCard'));
 details.append(node('h4','记忆顺序'),node('p','位置 → 中文全名 → 英文缩写 → 功能线索。'));
 details.append(node('p','建议先把 10 个大区认熟，再进入脑回组。选中深部脑区时会自动剥离外层显示。','micro'));return;}
 const g=selected;
 if(quiz&&!quizRevealed){details.append(node('h3','它叫什么？'),node('p','先说中文名，再回想缩写。'));details.append(b('揭晓答案',()=>{quizRevealed=true;renderDetail();dirty=true}));return;}
 const title=node('h3');const dot=node('span',null,'titleDot');dot.style.setProperty('--color',color(g));title.append(dot,document.createTextNode(g.zh));details.append(title,node('p',g.en,'en'));
 const anc=lineage(g);if(anc.length){const trail=node('div',null,'trail');for(const x of anc){trail.append(b(x.zh,()=>choose(x)),node('span','›'));}trail.append(node('span',g.code));details.append(trail)}
 details.append(node('hr'),node('h4','功能线索'),node('p',g.fn));
 const geometry=data.mesh[meshKey(g)]||data.mesh[g.id];
 if(g.level>=2||side!=='B')details.append(node('h4','位置 · MNI RAS'),node('p',geometry.c.map(x=>x.toFixed(1)).join('  /  ')+' mm（图谱质心）','coord'));
 else details.append(node('p','合并左右两侧；包含 '+g.leaf.length+' 个原图谱亚区。','micro'));
 if(g.index&&g.index<=210){
   const valid=anatomy[g.side].stat.hist[String(g.index)]||0;
   details.append(node('p',valid?'皮层带由解剖内外表面闭合，区域边界为标准空间投影。':'此亚区未找到可靠的皮层表面匹配，不强制着色。','micro'));
 }
 if(g.index)details.append(node('p','原图谱编号 '+g.index+' · '+g.region+' · '+g.native,'micro'));
 const actions=node('div',null,'action');
 if(g.level<3)actions.append(b('下钻到'+names[g.level+1]+' ›',()=>exploreChildren(g)));
 if(g.side!=='B'){
  const other=g.level===3?byId.get('3-'+(g.index%2?g.index+1:g.index-1)):byId.get(g.id.replace(/-[LR]$/,'-'+(g.side==='L'?'R':'L')));
  if(other)actions.append(b('看对侧',()=>{if(side!=='B')side=other.side;choose(other)}));
 }
 if(quiz)actions.append(b('再来一个',()=>{const pool=current().filter(a=>a!==selected);if(pool.length)choose(pool[Math.floor(Math.random()*pool.length)],true)}));
 details.append(actions,node('p','功能线索不等于专一功能，也不是临床刺激建议。','micro'));
}
function getGeometry(key){
 if(meshCache.has(key))return meshCache.get(key);
 const d=data.mesh[key];if(!d)return null;
 const [id,hemi]=key.split(':');const g=byId.get(id);const ids=!hemi?g.leaf:g.leaf.filter(x=>x%2===(hemi==='L'?1:0));
 const {pos,index}=AtlasSurface.build(volume,data.grid,d.bounds,ids);
 if(!pos.length||!index.length)throw new Error('Empty mesh: '+key);
 const geo=new three.BufferGeometry();geo.setAttribute('position',new three.BufferAttribute(pos,3));geo.setIndex(new three.BufferAttribute(index,1));geo.computeVertexNormals();geo.computeBoundingSphere();meshCache.set(key,geo);return geo;
}
function material(g,active=false,context=false){
 const mat=new three.MeshStandardMaterial({
   color:color(g),roughness:.74,metalness:0,
   side:context?three.FrontSide:three.DoubleSide,
   transparent:context&&xray||active&&xray,opacity:context&&xray?opacity:1,
   depthWrite:!(context&&xray),depthTest:!(active&&xray)
 });
 if(context){mat.color.lerp(new three.Color('#9aa9ae'),xray?.45:.62);}
 if(active){mat.emissive.set(color(g));mat.emissiveIntensity=.22;}
 return mat;
}
function decode(s,Type){
 const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);
 return new Type(u.buffer);
}
function surf(side){
 if(surfaceCache.has(side))return surfaceCache.get(side);
 const d=anatomy[side],raw=decode(d.p,Int16Array),wr=decode(d.w,Int16Array),I=decode(d.t,d.fmt==='H'?Uint16Array:Uint32Array),parcel=decode(d.l,Uint8Array);
 const p0=new Float32Array(raw.length),w0=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3){
   p0[i]=raw[i]/128;p0[i+1]=raw[i+2]/128;p0[i+2]=-raw[i+1]/128;
   w0[i]=wr[i]/128;w0[i+1]=wr[i+2]/128;w0[i+2]=-wr[i+1]/128;
 }
 const original=new three.BufferGeometry();
 original.setAttribute('position',new three.BufferAttribute(p0,3));
 original.setIndex(new three.BufferAttribute(I,1));original.computeVertexNormals();
 const n0=original.attributes.normal.array;
 let nt=0;for(let j=0;j<I.length;j+=3){const a=parcel[I[j]],b=parcel[I[j+1]],c=parcel[I[j+2]];nt+=a===b&&b===c?1:6;}
 const pos=new Float32Array(nt*9),inner=new Float32Array(nt*9),nor=new Float32Array(nt*9),leaf=new Uint8Array(nt),cutEdges=new Uint8Array(nt);
 let t=0,o=0;
 const ref=(i)=>[[p0[3*i],p0[3*i+1],p0[3*i+2]],[w0[3*i],w0[3*i+1],w0[3*i+2]],[n0[3*i],n0[3*i+1],n0[3*i+2]]];
 const mid=(a,b)=>a.map((v,i)=>v.map((x,j)=>(x+b[i][j])/2));
 const mean=(a,b,c)=>a.map((v,i)=>v.map((x,j)=>(x+b[i][j]+c[i][j])/3));
 const vert=(q)=>{const [p,w,n]=q;const l=Math.hypot(...n)||1;pos.set(p,o);inner.set(w,o);nor[o]=n[0]/l;nor[o+1]=n[1]/l;nor[o+2]=n[2]/l;o+=3;};
 const tri=(a,b,c,label,unsplit=false)=>{vert(a);vert(b);vert(c);cutEdges[t]=unsplit?7:0;leaf[t++]=label};
 for(let i=0;i<I.length;i+=3){
   const ia=I[i],ib=I[i+1],ic=I[i+2],a=ref(ia),b=ref(ib),c=ref(ic);
   const A=parcel[ia],B=parcel[ib],C=parcel[ic];
   if(A===B&&B===C){tri(a,b,c,A,true);continue;}
   const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a),m=mean(a,b,c);
   tri(a,ab,m,A);tri(a,m,ca,A);tri(b,bc,m,B);tri(b,m,ab,B);tri(c,ca,m,C);tri(c,m,bc,C);
 }
 original.dispose();
 const geo=new three.BufferGeometry();
 geo.setAttribute('position',new three.BufferAttribute(pos,3));geo.setAttribute('normal',new three.BufferAttribute(nor,3));geo.setAttribute('color',new three.BufferAttribute(new Float32Array(pos.length),3));
 geo.userData.leaf=leaf;geo.userData.cutEdges=cutEdges;geo.userData.inner=inner;geo.computeBoundingSphere();surfaceCache.set(side,geo);return geo;
}
function whiteGeometry(side){
 if(whiteCache.has(side))return whiteCache.get(side);
 const d=anatomy[side],raw=decode(d.w,Int16Array),index=decode(d.t,d.fmt==='H'?Uint16Array:Uint32Array);
 const pos=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3){pos[i]=raw[i]/128;pos[i+1]=raw[i+2]/128;pos[i+2]=-raw[i+1]/128;}
 const g=new three.BufferGeometry();
 g.setAttribute('position',new three.BufferAttribute(pos,3));g.setIndex(new three.BufferAttribute(index,1));g.computeVertexNormals();g.computeBoundingSphere();
 whiteCache.set(side,g);return g;
}
function paletteForSurface(focus,soloOnly=false){
 const c=[new three.Color('#a8a19a')],grey=new three.Color('#9b9795');
 for(let i=1;i<=210;i++){
   const g=owner[level].get(i);
   if(!g||!isVisible(g)){c[i]=grey;continue}
   const base=new three.Color(color(g));
   const selectedNow=selected?.id===g.id;
   if(focus){if(!selectedNow)base.lerp(grey,.70);else base.lerp(new three.Color('#e7fff5'),.12);}
   else base.lerp(grey,.15);
   c[i]=base;
 }
 return c;
}
function paint(g,p){
 const arr=g.attributes.color.array,leaf=g.userData.leaf;
 for(let i=0;i<leaf.length;i++){
   const c=p[leaf[i]]||p[0],j=i*9;
   arr[j]=arr[j+3]=arr[j+6]=c.r;arr[j+1]=arr[j+4]=arr[j+7]=c.g;arr[j+2]=arr[j+5]=arr[j+8]=c.b;
 }
 g.attributes.color.needsUpdate=true;
}
function patch(g,targets,closed){
 const p=g.attributes.position.array,n=g.attributes.normal.array,inner=g.userData.inner,leaf=g.userData.leaf,cutEdges=g.userData.cutEdges,ps=[],ns=[],li=[],colors=[],border=new Map();
 const white=new three.Color(color(selected)).lerp(new three.Color('#ddf1e9'),.16);
 const inside=white.clone().multiplyScalar(.57),wall=white.clone().multiplyScalar(.79);
 const pos=(a,i)=>[a[i],a[i+1],a[i+2]];
 const vkey=(a)=>a.map(x=>Math.round(x*768)).join(',');
 function edge(a,b,ai,bi){
   const A=vkey(a),B=vkey(b);if(A===B)return;
   const k=A<B?A+'|'+B:B+'|'+A;
   const prev=border.get(k);if(prev){prev.count++;return}border.set(k,{a,b,ai,bi,count:1});
 }
 function seam(a,b,ai,bi,divide){
   if(!divide){edge(a,b,ai,bi);return;}
   const m=a.map((x,i)=>(x+b[i])*.5),mi=ai.map((x,i)=>(x+bi[i])*.5);
   edge(a,m,ai,mi);edge(m,b,mi,bi);
 }
 const v=(q,d,c)=>{ps.push(...q);ns.push(...d);colors.push(c.r,c.g,c.b);};
 const neg=q=>q.map(x=>-x);
 function tri(a,b,c,na,nb,nc,cl,label){v(a,na,cl);v(b,nb,cl);v(c,nc,cl);li.push(label)}
 for(let i=0;i<leaf.length;i++)if(targets.has(leaf[i])){
   const j=i*9, a=pos(p,j),b=pos(p,j+3),c=pos(p,j+6),na=pos(n,j),nb=pos(n,j+3),nc=pos(n,j+6);
   tri(a,b,c,na,nb,nc,white,leaf[i]);
   if(closed){
     const ai=pos(inner,j),bi=pos(inner,j+3),ci=pos(inner,j+6);
     tri(ai,ci,bi,neg(na),neg(nc),neg(nb),inside,leaf[i]);
     const cuts=cutEdges[i];seam(a,b,ai,bi,cuts&1);seam(b,c,bi,ci,cuts&2);seam(c,a,ci,ai,cuts&4);
   }
 }
 if(!ps.length)return null;
 let walls=0;
 function join(a,b,c){
   const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);
   const d=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...d)||1;
   const m=d.map(x=>x/len);tri(a,b,c,m,m,m,wall,selected.leaf[0]);walls++;
 }
 for(const e of border.values())if(e.count===1){join(e.b,e.a,e.ai);join(e.b,e.ai,e.bi);}
 const h=new three.BufferGeometry();
 h.setAttribute('position',new three.BufferAttribute(new Float32Array(ps),3));
 h.setAttribute('normal',new three.BufferAttribute(new Float32Array(ns),3));
 h.setAttribute('color',new three.BufferAttribute(new Float32Array(colors),3));
 h.userData.leaf=Uint8Array.from(li);h.userData.wallFaces=walls;h.computeBoundingSphere();temporary.push(h);return h;
}
function rebuild(){
 if(!renderer)return;
 const start=performance.now(),focus=highlightActive(),view=current();
 for(const group of [atlasGroup,focusGroup])for(const old of [...group.children]){group.remove(old);old.material.dispose();}
 for(const geo of temporary)geo.dispose();
 temporary=[];nodes=[];focusMesh=null;surfaceNodes=[];
 const hemis=side==='B'?['L','R']:[side],targetIds=new Set(selected?.leaf||[]),pal=paletteForSurface(focus);
 const fadeBase=!solo&&((focus&&xray)||deep||whiteOn);
 const selectedPatches=[];
 if(whiteOn&&!solo){
  for(const hemi of hemis){
   const m=new three.Mesh(whiteGeometry(hemi),new three.MeshStandardMaterial({color:0xe9e2cf,roughness:.94,metalness:0,side:three.FrontSide}));
   m.userData.white=true;atlasGroup.add(m);
  }
 }
 for(const hemi of hemis){
   const geometry=surf(hemi);
   if(selected&&hasCortex(selected)){
      const candidate=patch(geometry,targetIds,solid);
      if(candidate)selectedPatches.push(candidate);
   }
   if(solo)continue;
   paint(geometry,pal);
   const mat=new three.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,side:three.FrontSide,transparent:fadeBase,opacity:fadeBase?opacity:1,depthWrite:!fadeBase});
   const m=new three.Mesh(geometry,mat);
   m.userData.context=true;m.renderOrder=1;atlasGroup.add(m);surfaceNodes.push(m);
 }
 if(selectedPatches.length){
   const patches=selectedPatches.map(geom=>{
     const mat=new three.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:0,side:three.DoubleSide});
     const m=new three.Mesh(geom,mat);m.renderOrder=6;
     if(pull&&!solo){const c=geom.boundingSphere.center;const dir=new three.Vector3(c.x,c.y*.65,c.z*.86).normalize().multiplyScalar(9.0);m.position.copy(dir);}
     if(solo||focus&&(xray||pull)){
       m.material.depthTest=true;m.material.depthWrite=true;m.material.transparent=false;m.material.opacity=1;
       (focus&&xray&&!solo?focusGroup:atlasGroup).add(m);
     }
     if(solo)surfaceNodes.push(m);
     return m;
   });
   const a=new three.Group();for(const m of patches)if(!m.parent)a.add(m);
   // Keep a list so the label is attached to the displayed cortical patch, not to a separate voxel block.
   focusMesh=patches[0];focusMesh.userData.labelMeshes=patches;
   for(const m of patches)if(!m.parent||m.parent===a){m.material.dispose();}
 }
 // Only genuine deep parcels use the volume mesh. Cortical color never uses built-up voxel blocks.
 for(const g of view){
   if(!hasDepth(g)||(!deep&&g.id!==selected?.id)||solo&&g.id!==selected?.id)continue;
   const geom=getGeometry(meshKey(g));if(!geom)continue;
   const active=selected?.id===g.id,m=new three.Mesh(geom,material(g,active,false));m.userData.g=g;
   if(active){m.renderOrder=6;focusMesh=m;}
   else if(deep){m.material.transparent=true;m.material.opacity=.76;m.material.depthWrite=false;m.renderOrder=3;}
   if(active){m.material.depthTest=true;m.material.depthWrite=true;m.material.transparent=false;}
   nodes.push(m);(active&&focus&&xray&&!solo?focusGroup:atlasGroup).add(m);
 }
 renderer.domElement.dataset.meshCount=view.length;
 renderer.domElement.dataset.contextCount=atlasGroup.children.filter(x=>x.userData.context).length;
 renderer.domElement.dataset.anatomy='colin27-detail';
 renderer.domElement.dataset.wallFaces=String(focusMesh?.geometry?.userData?.wallFaces||0);
 renderer.domElement.dataset.whiteCount=String(atlasGroup.children.filter(m=>m.userData.white).length);
 renderer.domElement.dataset.focusDepthPass=String(focusGroup.children.length);
 renderer.domElement.dataset.detailVertices=String(anatomy.L.stat.vertices+anatomy.R.stat.vertices);
 renderer.domElement.dataset.focus=focusMesh&&selected?selected.code:'';
 renderer.domElement.dataset.surfaceFocus=focusMesh?.geometry?.userData?.leaf?'pial':focusMesh?'deep':'';
 renderer.domElement.dataset.deepCount=nodes.length;
 renderer.domElement.dataset.info='1mm-derived';
 renderer.domElement.dataset.rebuildMs=Math.round(performance.now()-start);
 updateCamera();dirty=true;
}
function updateCamera(){
 if(!renderer)return;
 const center=new three.Vector3(0,8,0);let distance=radius;
 if(solo&&focusMesh){
   const bounds=new three.Box3();
   for(const m of focusMesh.userData.labelMeshes||[focusMesh]){
     if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
     m.updateMatrixWorld(true);
     bounds.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));
   }
   if(!bounds.isEmpty()){
     bounds.getCenter(center);
     const r=bounds.getBoundingSphere(new three.Sphere()).radius;
     distance=(radius/298)*Math.max(29,r*3.7);
   }
 }
 camera.position.set(distance*Math.sin(theta)*Math.cos(phi),distance*Math.sin(phi),distance*Math.cos(theta)*Math.cos(phi)).add(center);
 camera.lookAt(center);camera.updateMatrixWorld();
 dirty=true;
}
function setView(v){
 const views={oblique:[-2.18,.24,'左前上视角'],left:[-1.571,0,'左外侧'],right:[1.571,0,'右外侧'],top:[0,1.548,'背侧 / 顶部'],base:[0,-1.548,'腹侧 / 底面'],medial:[1.571,.03,'内侧（左半球）']};
 const p=views[v];activeView=v;theta=p[0];phi=p[1];radius=298;
 $('orientation').textContent=p[2]+' • MNI RAS';
 if(v==='medial'){side='L';if(selected?.side==='R'){selected=null;solo=false}}
 else if(v==='left'||v==='right'||v==='oblique'){side='B'}
 hover=null;reRender();
}
function zoom(f){radius=Math.max(168,Math.min(720,radius*f));updateCamera()}
function hit(e){
 const bounds=renderer.domElement.getBoundingClientRect(),pointer=new three.Vector2((e.clientX-bounds.left)/bounds.width*2-1,-(e.clientY-bounds.top)/bounds.height*2+1);
 const ray=new three.Raycaster();ray.setFromCamera(pointer,camera);
 const deepHit=deep||solo?ray.intersectObjects(nodes,false)[0]:null;
 if(deepHit)return deepHit.object.userData.g;
 const pick=ray.intersectObjects(surfaceNodes,false)[0];
 if(!pick)return null;
 const label=pick.object.geometry.userData.leaf[pick.faceIndex],g=owner[level].get(label);
 return g&&isVisible(g)?g:null;
}
function drawLabel(){
 const el=$('pointerlabel'),leader=$('leader');let g=selected||hover;
 if(!g||!labels||quiz&&!quizRevealed||!isVisible(g)){el.hidden=true;leader.setAttribute('hidden','');return;}
 const d=data.mesh[meshKey(g)];if(!d){el.hidden=true;leader.setAttribute('hidden','');return;}
 const center=vec(d.c), ray=new three.Raycaster(camera.position,new three.Vector3().subVectors(center,camera.position).normalize());
 if(selected?.id===g.id&&focusMesh){
   const focusParts=focusMesh.userData.labelMeshes||[focusMesh];for(const m of focusParts)m.updateMatrixWorld();
   const surface=ray.intersectObjects(focusParts,false)[0];
   if(surface)center.copy(surface.point);
   else {
    const attr=focusMesh.geometry.getAttribute('position');
    const clos=new three.Vector3();let best=Infinity;
    for(let i=0;i<attr.count;i++){
      const dx=attr.getX(i)+focusMesh.position.x-center.x,dy=attr.getY(i)+focusMesh.position.y-center.y,dz=attr.getZ(i)+focusMesh.position.z-center.z,d=dx*dx+dy*dy+dz*dz;
      if(d<best){best=d;clos.set(attr.getX(i)+focusMesh.position.x,attr.getY(i)+focusMesh.position.y,attr.getZ(i)+focusMesh.position.z);}
    }
    center.copy(clos);
   }
 }
 const v=center.project(camera),w=stage.clientWidth,h=stage.clientHeight;
 if(v.z>1||v.z< -1||Math.abs(v.x)>1.07||Math.abs(v.y)>1.07){el.hidden=true;leader.setAttribute('hidden','');return;}
 const cap=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),cx=cap((v.x+1)*w*.5,5,w-5),cy=cap((1-v.y)*h*.5,5,h-5);
 el.replaceChildren(node('b',g.zh),node('small',g.code));el.hidden=false;el.style.setProperty('--spot',color(g));
 const right=cx<w*.63, boxW=el.offsetWidth,boxH=el.offsetHeight;
 const bx=w<460?cap(cx+25,12,w-boxW-13):right?w-boxW-17:17;
 const by=cap(cy-70,38,h-boxH-34);
 el.style.left=bx+'px';el.style.top=by+'px';
 const tipX=cx<bx+boxW/2?bx:bx+boxW, tipY=by+boxH/2, kneeX=tipX+(cx<tipX?-23:23);
 leader.removeAttribute('hidden');leader.setAttribute('viewBox','0 0 '+w+' '+h);
 leader.style.setProperty('--spot',color(g));
 $('leaderPath').setAttribute('d','M'+cx+' '+cy+' L'+kneeX+' '+tipY+' H'+tipX);
 for(const id of ['leaderHalo','leaderDot']){$(id).setAttribute('cx',cx);$(id).setAttribute('cy',cy);}
}
function init3d(){
 try{
  if(!three)throw Error('缺少渲染库');
  scene=new three.Scene();focusScene=new three.Scene();camera=new three.PerspectiveCamera(40,1,.1,1500);
  renderer=new three.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:false});
  renderer.setPixelRatio(Math.min(Math.max(1.35,devicePixelRatio),2.5));renderer.setClearColor(0x000000,0);renderer.toneMapping=three.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.autoClear=false;
  renderer.domElement.tabIndex=0;
  renderer.domElement.setAttribute('aria-label','3D 脑图。方向键旋转，正负号缩放，目录可直接选区。');
  stage.prepend(renderer.domElement);
  atlasGroup=new three.Group();focusGroup=new three.Group();scene.add(atlasGroup);focusScene.add(focusGroup);
  scene.add(new three.HemisphereLight(0xf7eeeb,0x667487,1.37));
  light=new three.DirectionalLight(0xfff5ee,1.23);light.position.set(-1.5,1.25,.8);scene.add(light);
  const rim=new three.DirectionalLight(0xcce7ff,.48);rim.position.set(1,.4,-1);scene.add(rim);
  for(const lamp of scene.children.filter(x=>x.isLight))focusScene.add(lamp.clone());
  new ResizeObserver(()=>{
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   renderer.setSize(w,h,false);
   camera.aspect=w/h;
   // Keep the full brain in frame when the viewport is taller than it is wide.
   camera.zoom=Math.min(1,camera.aspect);
   camera.updateProjectionMatrix();dirty=true;
  }).observe(stage);
  const c=renderer.domElement;
  c.addEventListener('pointerdown',e=>{pressed={x:e.clientX,y:e.clientY};moved=false;c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{
   if(pressed){const dx=e.clientX-pressed.x,dy=e.clientY-pressed.y;if(dx||dy){moved=true;theta-=dx*.009;phi=Math.max(-1.545,Math.min(1.545,phi+dy*.008));pressed={x:e.clientX,y:e.clientY};$('orientation').textContent='自由视角 • MNI RAS';hover=null;updateCamera()}}
   else if(e.pointerType==='mouse'&&!quiz&&performance.now()-lastHover>100){lastHover=performance.now();const h=hit(e);if(h!==hover){hover=h;dirty=true}}
  });
  c.addEventListener('pointerup',e=>{pressed=null;if(!moved){const g=hit(e);if(g)choose(g,true)}});
  c.addEventListener('pointercancel',()=>{pressed=null});c.addEventListener('pointerleave',()=>{hover=null;dirty=true});
  c.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
  c.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')zoom(.89);else if(e.key==='-')zoom(1.13);else if(e.key==='ArrowLeft')theta-=.12;else if(e.key==='ArrowRight')theta+=.12;else if(e.key==='ArrowUp')phi=Math.min(1.545,phi+.1);else if(e.key==='ArrowDown')phi=Math.max(-1.545,phi-.1);else return;e.preventDefault();updateCamera()});
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();$('stageMessage').hidden=false;$('stageMessage').textContent='3D 渲染中断。刷新重试；目录仍可使用。'});
  $('stageMessage').hidden=true;
  function tick(){if(dirty){renderer.clear();renderer.render(scene,camera);if(focusGroup.children.length){renderer.clearDepth();renderer.render(focusScene,camera);}drawLabel();dirty=false;}requestAnimationFrame(tick)}tick();
 }catch(e){renderer=null;$('stageMessage').hidden=false;$('stageMessage').textContent='这个浏览器未启用 WebGL。可换 Chrome 或 Safari；目录仍可使用。';console.error(e)}
}
$('acc').onclick=()=>{if(quiz)quizToggle();side='B';highlight=true;solo=false;labels=true;choose(byId.get('1-ACC'));};
$('solid').onclick=()=>{solid=!solid;if(!solid)pull=false;btnStates();rebuild()};
$('pull').onclick=()=>{pull=!pull;if(pull){solid=true;highlight=true;}btnStates();rebuild()};
$('whiteLayer').onclick=()=>{whiteOn=!whiteOn;btnStates();rebuild()};
$('high').onclick=()=>{highlight=!highlight;if(highlight)solo=false;reRender()};
$('xray').onclick=()=>{xray=!xray;btnStates();rebuild()};
$('labels').onclick=()=>{labels=!labels;btnStates();dirty=true};
$('opacity').oninput=(e)=>{opacity=Number(e.target.value)/100;btnStates();for(const m of atlasGroup?.children||[])if(m.userData.context)m.material.opacity=opacity;dirty=true};
search.oninput=renderList;$('clearFilter').onclick=()=>{filter=null;solo=false;reRender()};
$('learn').onclick=quizToggle;$('about').onclick=()=>$('info').showModal();
$('deep').onclick=()=>{deep=!deep;filter=null;solo=false;selected=null;hover=null;reRender()};
$('solo').onclick=()=>{solo=!solo;hover=null;reRender()};
$('zoomIn').onclick=()=>zoom(.87);$('zoomOut').onclick=()=>zoom(1.15);
document.querySelectorAll('[data-view]').forEach(x=>x.onclick=()=>setView(x.dataset.view));
document.querySelectorAll('[data-side]').forEach(x=>x.onclick=()=>{side=x.dataset.side;hover=null;if(selected?.side!=='B'&&selected?.side!==side&&side!=='B'){selected=null;solo=false;}reRender()});
init3d();reRender();
if(location.hash.toLowerCase()==='#acc')$('acc').click();
if(location.hash.toLowerCase()==='#spl-r')choose(byId.get('2-SPL-R'));
if(location.hash.toLowerCase()==='#fro')choose(byId.get('0-FRO'));
})();
