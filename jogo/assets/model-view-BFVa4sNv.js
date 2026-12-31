// Visualizador 3D reconstruído (o chunk original faltava no pacote).
// Renderiza os .glb do jogo (POSITION + COLOR_0) com WebGL puro, sem dependências.
const css = `
.sc3d{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(4,8,16,.82);backdrop-filter:blur(6px);padding:16px;box-sizing:border-box}
.sc3d-card{width:min(560px,96vw);background:linear-gradient(160deg,#16233a,#0b1420 60%);border:1px solid #c9a24d;border-radius:20px;box-shadow:0 24px 70px #000c;color:#f3e9d2;font-family:Georgia,serif;overflow:hidden}
.sc3d-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;padding:16px 18px 4px}
.sc3d-head h2{margin:0;font-size:24px;color:#ffd977}
.sc3d-head p{margin:4px 0 0;opacity:.85;font-size:14px}
.sc3d-x{background:#ffffff14;color:#fff;border:1px solid #ffffff33;border-radius:12px;width:42px;height:42px;font-size:20px;cursor:pointer;flex:none}
.sc3d-stage{position:relative;margin:10px 14px;border-radius:16px;background:radial-gradient(ellipse at 50% 78%,#3a5a86 0,#16233a 46%,#070d18 78%);border:1px solid #ffffff22;overflow:hidden;touch-action:none}
.sc3d-stage canvas{display:block;width:100%;height:min(52vh,460px);cursor:grab}
.sc3d-stage canvas:active{cursor:grabbing}
.sc3d-hint{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:12px;opacity:.75;pointer-events:none}
.sc3d-msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px}
.sc3d-bar{display:flex;gap:8px;flex-wrap:wrap;padding:4px 14px 16px}
.sc3d-bar button{flex:1;min-height:46px;border-radius:12px;border:1px solid #c9a24d;background:linear-gradient(#8a6420,#6d4c14);color:#fff7df;font-weight:700;cursor:pointer;font-size:15px}
.sc3d-bar button.sec{background:#ffffff12;border-color:#ffffff33;color:#f3e9d2}
`;
let styled = false;
function ensureStyle(){ if(styled) return; styled=true; const s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); }

function parseGLB(buf){
  const dv = new DataView(buf);
  if(dv.getUint32(0,true)!==0x46546C67) throw new Error('GLB inválido');
  const jsonLen = dv.getUint32(12,true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jsonLen)));
  let off = 20+jsonLen, bin=null;
  while(off+8<=buf.byteLength){
    const len=dv.getUint32(off,true), type=dv.getUint32(off+4,true);
    if(type===0x004E4942) bin=new Uint8Array(buf,off+8,len);
    off+=8+len;
  }
  const read=(accIdx)=>{
    const a=json.accessors[accIdx], bv=json.bufferViews[a.bufferView];
    const comp={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array,5120:Int8Array}[a.componentType];
    const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
    const start=(bv.byteOffset||0)+(a.byteOffset||0);
    if(bv.byteStride && bv.byteStride!==comp.BYTES_PER_ELEMENT*n){
      const out=new comp(a.count*n), src=new comp(bin.buffer,bin.byteOffset,Math.floor(bin.byteLength/comp.BYTES_PER_ELEMENT));
      const stride=bv.byteStride/comp.BYTES_PER_ELEMENT, base=start/comp.BYTES_PER_ELEMENT;
      for(let i=0;i<a.count;i++) for(let k=0;k<n;k++) out[i*n+k]=src[base+i*stride+k];
      return out;
    }
    return new comp(bin.buffer,bin.byteOffset+start,a.count*n);
  };
  const pos=[],col=[],idx=[]; let base=0;
  const nodes=json.nodes||[];
  const applyNode=(node,pts)=>{
    const t=node.translation||[0,0,0], s=node.scale||[1,1,1], r=node.rotation||[0,0,0,1];
    const [x,y,z,w]=r;
    const m=[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)];
    for(let i=0;i<pts.length;i+=3){
      const px=pts[i]*s[0],py=pts[i+1]*s[1],pz=pts[i+2]*s[2];
      pos.push(m[0]*px+m[1]*py+m[2]*pz+t[0], m[3]*px+m[4]*py+m[5]*pz+t[1], m[6]*px+m[7]*py+m[8]*pz+t[2]);
    }
  };
  for(const node of nodes){
    if(node.mesh==null) continue;
    for(const prim of json.meshes[node.mesh].primitives){
      const p=read(prim.attributes.POSITION);
      const c=prim.attributes.COLOR_0!=null?read(prim.attributes.COLOR_0):null;
      const count=p.length/3;
      applyNode(node,p);
      for(let i=0;i<count;i++){
        if(c){ const v=c instanceof Uint8Array?1/255:1; col.push(c[i*4]*v,c[i*4+1]*v,c[i*4+2]*v); }
        else col.push(.85,.72,.45);
      }
      if(prim.indices!=null){ const ii=read(prim.indices); for(const v of ii) idx.push(base+v); }
      else for(let i=0;i<count;i++) idx.push(base+i);
      base+=count;
    }
  }
  // centro + escala
  let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let i=0;i<pos.length;i+=3) for(let k=0;k<3;k++){ mn[k]=Math.min(mn[k],pos[i+k]); mx[k]=Math.max(mx[k],pos[i+k]); }
  const center=[(mn[0]+mx[0])/2,(mn[1]+mx[1])/2,(mn[2]+mx[2])/2];
  const size=Math.max(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])||1;
  // normais suaves acumuladas
  const nor=new Float32Array(pos.length);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
    const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2];
    const vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    for(const o of [a,b,c]){ nor[o]+=nx; nor[o+1]+=ny; nor[o+2]+=nz; }
  }
  for(let i=0;i<nor.length;i+=3){ const l=Math.hypot(nor[i],nor[i+1],nor[i+2])||1; nor[i]/=l; nor[i+1]/=l; nor[i+2]/=l; }
  return {pos:new Float32Array(pos),col:new Float32Array(col),nor,idx:new Uint32Array(idx),center,size};
}

function mat4persp(fov,asp,n,f){ const t=1/Math.tan(fov/2); return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]); }
function mul(a,b){ const o=new Float32Array(16); for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;} return o; }

export async function showModel(hero){
  ensureStyle();
  document.querySelector('.sc3d')?.remove();
  const wrap=document.createElement('div'); wrap.className='sc3d'; wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-modal','true');
  wrap.setAttribute('aria-label','Modelo 3D de '+(hero?.nome||'herói'));
  wrap.innerHTML=`<div class="sc3d-card">
    <div class="sc3d-head"><div><h2>${hero?.nome||'Herói'}</h2><p>${hero?.papel||''}</p></div>
    <button class="sc3d-x" aria-label="Fechar">✕</button></div>
    <div class="sc3d-stage"><canvas></canvas><div class="sc3d-msg">Carregando modelo 3D…</div>
    <div class="sc3d-hint">Arraste para girar · role ou pinçe para zoom</div></div>
    <div class="sc3d-bar"><button data-a="spin">⏸ Pausar giro</button>
    <button data-a="photo" class="sec">📸 Salvar foto</button>
    <button data-a="close" class="sec">Voltar</button></div></div>`;
  document.body.appendChild(wrap);
  const canvas=wrap.querySelector('canvas'), msg=wrap.querySelector('.sc3d-msg');
  let raf=0, closed=false;
  const close=()=>{ closed=true; cancelAnimationFrame(raf); wrap.remove(); document.removeEventListener('keydown',onKey); };
  const onKey=e=>{ if(e.key==='Escape') close(); };
  document.addEventListener('keydown',onKey);
  wrap.querySelector('.sc3d-x').onclick=close;
  wrap.addEventListener('pointerdown',e=>{ if(e.target===wrap) close(); });
  wrap.querySelector('[data-a=close]').onclick=close;
  wrap.querySelector('.sc3d-x').focus();

  let model;
  try{
    const url=new URL(`../models/${hero.id}.glb`, import.meta.url);
    const r=await fetch(url); if(!r.ok) throw new Error('HTTP '+r.status);
    model=parseGLB(await r.arrayBuffer());
  }catch(err){
    msg.innerHTML=`<div>Não consegui carregar o modelo 3D agora.<br><img alt="" src="portraits/${hero.id}.webp" style="width:140px;margin-top:12px;border-radius:14px"></div>`;
    return;
  }
  const gl=canvas.getContext('webgl',{preserveDrawingBuffer:true,antialias:true});
  if(!gl){ msg.textContent='Seu aparelho não ativou o WebGL para o modelo 3D.'; return; }
  msg.remove();
  const vs=`attribute vec3 p;attribute vec3 c;attribute vec3 n;uniform mat4 m;uniform mat4 nm;varying vec3 vc;varying vec3 vn;
    void main(){vc=c;vn=normalize((nm*vec4(n,0.)).xyz);gl_Position=m*vec4(p,1.);}`;
  const fs=`precision mediump float;varying vec3 vc;varying vec3 vn;
    void main(){vec3 L=normalize(vec3(.5,.8,.6));float d=max(dot(normalize(vn),L),0.);
    float rim=pow(1.-abs(normalize(vn).z),2.)*.35;
    gl_FragColor=vec4(vc*(.38+.72*d)+vec3(1.,.85,.55)*rim,1.);}`;
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return s;};
  const prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.getExtension('OES_element_index_uint');
  const buf=(data,target=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);return b;};
  const bind=(name,data,size)=>{const loc=gl.getAttribLocation(prog,name);gl.bindBuffer(gl.ARRAY_BUFFER,buf(data));gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);};
  bind('p',model.pos,3); bind('c',model.col,3); bind('n',model.nor,3);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buf(model.idx,gl.ELEMENT_ARRAY_BUFFER));
  const uM=gl.getUniformLocation(prog,'m'), uN=gl.getUniformLocation(prog,'nm');
  let yaw=.6,pitch=.18,dist=model.size*2.6,spin=true,drag=null,pinch=0;
  const spinBtn=wrap.querySelector('[data-a=spin]');
  spinBtn.onclick=()=>{ spin=!spin; spinBtn.textContent=spin?'⏸ Pausar giro':'▶ Girar'; };
  wrap.querySelector('[data-a=photo]').onclick=()=>{
    const a=document.createElement('a'); a.download=(hero.id||'heroi')+'-3d.png'; a.href=canvas.toDataURL('image/png'); a.click();
  };
  canvas.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY}; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove',e=>{ if(!drag) return;
    yaw+=(e.clientX-drag.x)*.012; pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-drag.y)*.01));
    drag={x:e.clientX,y:e.clientY}; });
  canvas.addEventListener('pointerup',()=>drag=null);
  canvas.addEventListener('wheel',e=>{ e.preventDefault(); dist=Math.max(model.size*1.4,Math.min(model.size*5,dist*(1+Math.sign(e.deltaY)*.09))); },{passive:false});
  canvas.addEventListener('touchmove',e=>{ if(e.touches.length===2){ e.preventDefault();
    const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    if(pinch) dist=Math.max(model.size*1.4,Math.min(model.size*5,dist*pinch/d)); pinch=d; } },{passive:false});
  canvas.addEventListener('touchend',()=>pinch=0);
  const draw=(t)=>{
    if(closed) return;
    const dpr=Math.min(devicePixelRatio||1,2), w=canvas.clientWidth, h=canvas.clientHeight;
    if(canvas.width!==w*dpr){ canvas.width=w*dpr; canvas.height=h*dpr; }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(spin&&!drag) yaw+=.008;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const rot=new Float32Array([cy,0,-sy,0, sp*sy,cp,sp*cy,0, cp*sy,-sp,cp*cy,0, 0,0,0,1]);
    const tr=new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, -model.center[0],-model.center[1],-model.center[2],1]);
    const view=new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,-dist,1]);
    const mvp=mul(mat4persp(.8,w/h,.05,50),mul(view,mul(rot,tr)));
    gl.uniformMatrix4fv(uM,false,mvp); gl.uniformMatrix4fv(uN,false,rot);
    gl.drawElements(gl.TRIANGLES,model.idx.length,gl.UNSIGNED_INT,0);
    raf=requestAnimationFrame(draw);
  };
  raf=requestAnimationFrame(draw);
}
export default showModel;
