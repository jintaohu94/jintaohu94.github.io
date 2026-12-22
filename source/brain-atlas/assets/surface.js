/* Indexed Surface Nets for binary regions on the source 1 mm atlas grid. */
window.AtlasSurface=(function(){
  const axes=[[1,0,0],[0,1,0],[0,0,1]], edges=[];
  for(let a=0;a<8;a++)for(let d=0;d<3;d++)if(!(a&(1<<d)))edges.push([a,a|(1<<d)]);
  const corners=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,i>>2]);
  function build(volume,grid,bounds,ids){
    const [nx,ny,nz]=grid,[x0,y0,z0,x1,y1,z1]=bounds;
    const X=x1-x0+1,Y=y1-y0+1,Z=z1-z0+1,S=X*Y;
    const inside=new Uint8Array(256);for(const i of ids)inside[i]=1;
    const mask=new Uint8Array(S*Z);
    for(let z=0;z<Z;z++)for(let y=0;y<Y;y++){
      let at=(z*Y+y)*X,vo=((z+z0)*ny+y+y0)*nx+x0;
      for(let x=0;x<X;x++)mask[at+x]=inside[volume[vo+x]];
    }
    const strides=[1,X,S], vIndex=new Uint32Array(S*Z),verts=[],faces=[];
    for(let z=0;z<Z-1;z++)for(let y=0;y<Y-1;y++)for(let x=0;x<X-1;x++){
      const j=(z*Y+y)*X+x;
      const flags=mask[j]|mask[j+1]<<1|mask[j+X]<<2|mask[j+X+1]<<3|mask[j+S]<<4|mask[j+S+1]<<5|mask[j+S+X]<<6|mask[j+S+X+1]<<7;
      if(!flags||flags===255)continue;
      let px=0,py=0,pz=0,ct=0;
      for(const [u,v] of edges){
        if(((flags>>u)^(flags>>v))&1){px+=corners[u][0]+corners[v][0];py+=corners[u][1]+corners[v][1];pz+=corners[u][2]+corners[v][2];ct++;}
      }
      vIndex[j]=verts.length/3+1;
      verts.push(90-x0-x-px/(2*ct),z0+z+pz/(2*ct)-72,126-y0-y-py/(2*ct));
      if(!x||!y||!z)continue;
      for(let d=0;d<3;d++){
        if(!((flags^(flags>>(1<<d)))&1))continue;
        const u=strides[(d+1)%3],v=strides[(d+2)%3];
        const a=vIndex[j],b=vIndex[j-u],c=vIndex[j-u-v],e=vIndex[j-v];
        if(!a||!b||!c||!e)continue;
        if(flags&1)faces.push(a-1,e-1,c-1,a-1,c-1,b-1);
        else faces.push(a-1,b-1,c-1,a-1,c-1,e-1);
      }
    }
    // Gentle two-pass Taubin smoothing to soften voxel stair-steps without simple shrinkage.
    const N=verts.length/3, neighbors=Array.from({length:N},()=>new Set());
    for(let j=0;j<faces.length;j+=3)for(let p=0;p<3;p++){
      const a=faces[j+p],b=faces[j+(p+1)%3];neighbors[a].add(b);neighbors[b].add(a);
    }
    let pos=new Float32Array(verts);
    for(const scale of [.36,-.38,.36,-.38]){
      const out=pos.slice();
      for(let g=0;g<N;g++){
        const ns=neighbors[g];if(!ns.size)continue;
        for(let d=0;d<3;d++){
          const ix=g*3+d;let s=0;for(const neighbor of ns)s+=pos[neighbor*3+d];
          out[ix]=pos[ix]+scale*(s/ns.size-pos[ix]);
        }
      }
      pos=out;
    }
    return {pos,index:N<65536?new Uint16Array(faces):new Uint32Array(faces)};
  }
  return {build};
})();
