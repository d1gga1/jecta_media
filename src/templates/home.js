{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=window.gsap, ST=window.ScrollTrigger;
if(G&&ST){G.registerPlugin(ST);if(!reduce)document.documentElement.classList.add('anim')}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=x=>1-(1-x)**4;
const ico=p=>`<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;

/* ---------- content ---------- */
const I=window.I18N||{};
/* isometric stand types */
const S=60,ix=(x,y)=>((x-y)*S*.866).toFixed(1),iy=(x,y,z)=>((x+y)*S*.5-z*S).toFixed(1);
const poly=(pts,f,st,op=1)=>`<polygon points="${pts.map(p=>ix(p[0],p[1])+','+iy(p[0],p[1],p[2])).join(' ')}" fill="${f}" stroke="${st}" stroke-width="1" fill-opacity="${op}" stroke-linejoin="round"/>`;
const H=.62;
const walls={y0:[[0,0,0],[1,0,0],[1,0,H],[0,0,H]],x0:[[0,0,0],[0,1,0],[0,1,H],[0,0,H]],x1:[[1,0,0],[1,1,0],[1,1,H],[1,0,H]],y1:[[0,1,0],[1,1,0],[1,1,H],[0,1,H]]};
const edges={y0:[[0,0],[1,0]],x0:[[0,0],[0,1]],x1:[[1,0],[1,1]],y1:[[0,1],[1,1]]};
const typeSvg=t=>{
  const closed=t[2], open=Object.keys(edges).filter(k=>!closed.includes(k));
  let g=poly([[0,0,-.06],[1,0,-.06],[1,1,-.06],[0,1,-.06]],'#0f1117','#2a2e3a');
  g+=poly([[1,0,-.06],[1,1,-.06],[1,1,0],[1,0,0]],'#1c2030','#2a2e3a')+poly([[0,1,-.06],[1,1,-.06],[1,1,0],[0,1,0]],'#161a26','#2a2e3a');
  g+=poly([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],'#1d2a6b','#4361ff');
  ['y0','x0'].forEach(k=>{if(closed.includes(k))g+=poly(walls[k],k==='y0'?'#e9e7e1':'#cfcdc7','#ffffff')});
  if(closed.includes('y0'))g+=poly([[.18,0,.2],[.62,0,.2],[.62,0,.5],[.18,0,.5]],'#4361ff','#4361ff');
  g+=poly([[.5,.55,0],[.8,.55,0],[.8,.75,0],[.5,.75,0]],'#ffffff','#fff')+poly([[.5,.75,0],[.8,.75,0],[.8,.75,.18],[.5,.75,.18]],'#dcdad4','#fff')+poly([[.8,.55,0],[.8,.75,0],[.8,.75,.18],[.8,.55,.18]],'#bfbdb7','#fff')+poly([[.5,.55,.18],[.8,.55,.18],[.8,.75,.18],[.5,.75,.18]],'#f6f5f1','#fff');
  if(closed.includes('x1'))g+=poly(walls.x1,'#93a3ff','#93a3ff',.16);
  open.forEach(k=>{const[a,b]=edges[k];g+=`<line x1="${ix(...a)}" y1="${iy(...a,0)}" x2="${ix(...b)}" y2="${iy(...b,0)}" stroke="#93a3ff" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 7"/>`});
  return `<svg viewBox="-62 -50 124 118" aria-hidden="true"><ellipse cx="0" cy="62" rx="50" ry="5" fill="#000" opacity=".35"/><g class="iso">${g}</g></svg>`;
};
$$('.type').forEach(el=>{const c=el.dataset.closed?el.dataset.closed.split(','):[];const box=el.querySelector('.tsv');if(box)box.innerHTML=typeSvg([0,0,c])});
const mrow=a=>{const h=a.map(w=>`<span>${w}<em> /</em></span>`).join('');return h+h};
if(I.marquee&&$('#m1')){$('#m1').innerHTML=mrow(I.marquee);$('#m2').innerHTML=mrow([...I.marquee].reverse())}
/* hero title split */
const ht=$('#htitle');
if(ht&&/\s/.test(ht.textContent.trim()))ht.innerHTML=ht.textContent.trim().split(/\s+/).map(w=>`<span class="w"><span>${w}</span></span>`).join(' ');

/* ---------- 3D stand ---------- */
let T=reduce?30:0, heroVis=true;
const phaseNames=I.three.phases;
const phaseEnds=[1.6,3.4,4.3,5.9,6.7,7.7,9.3];
const sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
const ioe=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
let three=null,three_lb=null;
if(window.THREE){try{three=initStage()}catch(e){console.log('3D off',e)}}
function initStage(){
  const cv=$('#stage'),wrap=$('#stagewrap');
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio,innerWidth>900?1.25:1.5));
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;
  const scene=new THREE.Scene(),BG=0x0a0b0e;
  scene.background=new THREE.Color(BG);scene.fog=new THREE.FogExp2(BG,.02);
  const cam=new THREE.PerspectiveCamera(34,1,1,110);
  let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  const aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
  const tx=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=aniso;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
  const std=(color,r=.6,m=0,x={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:r,metalness:m},x));
  const wide=c=>{try{c.fontStretch='expanded'}catch(e){}};
  const RBX=(w,h,d,r,sg=2)=>{const m=Math.min(w,h,d);r=r??Math.min(.025,m*.3);return THREE.RoundedBoxGeometry&&r>.003?new THREE.RoundedBoxGeometry(w,h,d,sg,r):new THREE.BoxGeometry(w,h,d)};
  const HQ=innerWidth>900;
  const noise=(n,a,b)=>{const[c,x]=mk(n,n);const im=x.createImageData(n,n);for(let i=0;i<n*n;i++){const v=a+rnd()*(b-a);im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}x.putImageData(im,0,0);return c};
  const fabC=noise(256,110,160),fabT=new THREE.CanvasTexture(fabC);fabT.wrapS=fabT.wrapT=THREE.RepeatWrapping;fabT.repeat.set(6,6);
  const panelT=(()=>{const[c,x]=mk(256,512);x.fillStyle='#f1efe9';x.fillRect(0,0,256,512);for(let i=0;i<5000;i++){x.fillStyle=`rgba(0,0,0,${rnd()*.025})`;x.fillRect(rnd()*256,rnd()*512,2,2)}x.fillStyle='rgba(60,55,50,.28)';x.fillRect(0,0,2,512);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(2,0,1,512);return tx(c)})();

  /* riflessi: ambiente di padiglione con file di plafoniere */
  {const env=new THREE.Scene();
   env.add(new THREE.Mesh(new THREE.BoxGeometry(80,30,80),new THREE.MeshBasicMaterial({color:0x17191e,side:THREE.BackSide})));
   const lm=new THREE.MeshBasicMaterial({color:0xffffff});
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const l=new THREE.Mesh(new THREE.PlaneGeometry(5,.7),lm);l.position.set(i*11,14.5,j*11);l.rotation.x=Math.PI/2;env.add(l)}
   const b=new THREE.Mesh(new THREE.PlaneGeometry(40,6),new THREE.MeshBasicMaterial({color:0x2f47c9}));b.position.set(0,5,-39);env.add(b);
   const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(env,.03).texture;pm.dispose()}

  if(THREE.RectAreaLightUniformsLib)THREE.RectAreaLightUniformsLib.init();
  const areas=[];
  scene.add(new THREE.HemisphereLight(0xbfc8ff,0x101114,.26));
  const key=new THREE.DirectionalLight(0xfff4e6,.55);key.position.set(9,16,10);key.castShadow=true;key.shadow.mapSize.set(innerWidth>900?4096:2048,innerWidth>900?4096:2048);
  Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:50});key.shadow.bias=-.0004;key.shadow.normalBias=.02;scene.add(key);
  const rim=new THREE.DirectionalLight(0x5a74ff,.45);rim.position.set(-12,8,-10);scene.add(rim);

  /* padiglione: cemento lucido, moquette dei corridoi, pilastri, stand vicini */
  {const[c,x]=mk(512,512);x.fillStyle='#34363b';x.fillRect(0,0,512,512);
   for(let i=0;i<14000;i++){const w=rnd()>.5,s=1+rnd()*4;x.fillStyle=w?`rgba(255,255,255,${rnd()*.035})`:`rgba(0,0,0,${rnd()*.06})`;x.fillRect(rnd()*512,rnd()*512,s,s)}
   x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,0,512,2);x.fillRect(0,0,2,512);
   const f=new THREE.Mesh(new THREE.PlaneGeometry(260,260),std(0xffffff,.4,0,{map:tx(c,[43,43]),envMapIntensity:.8}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;scene.add(f);
   const cpT=new THREE.CanvasTexture(noise(256,150,255));cpT.wrapS=cpT.wrapT=THREE.RepeatWrapping;cpT.repeat.set(40,40);const cp=new THREE.Mesh(new THREE.PlaneGeometry(34,30),std(0x272a31,1,0,{map:cpT,bumpMap:cpT,bumpScale:.004}));cp.rotation.x=-Math.PI/2;cp.position.y=.004;cp.receiveShadow=true;scene.add(cp);
   const cm=std(0x3a3c42,.8);[[-24,0],[24,0],[-24,-20],[24,-20],[0,-22],[-24,20],[24,20]].forEach(p=>{const k=new THREE.Mesh(RBX(.9,16,.9),cm);k.position.set(p[0],8,p[1]);scene.add(k)});}
  const nbCols=[0x3a52d6,0xb8453c,0x2c8a74,0xc99a35,0x8a8d94,0x3a52d6,0xb8453c,0xc99a35];
  [[-13,-11,10,6,0],[-1,-11,9,6,0],[11,-11,10,6,0],[-13,11,10,6,Math.PI],[-1,11,9,6,Math.PI],[11,11,10,6,Math.PI],[-12.5,0,9,6,Math.PI/2],[12.5,0,9,6,-Math.PI/2]].forEach((n,i)=>{
    const[x,z,w,d,ry]=n,col=nbCols[i],g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
    const wm=std(0xd8d6d0,.75),add=(geo,m,px,py,pz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
    add(RBX(w,.1,d),std(0x2b2d33,.8),0,.05,0);
    add(RBX(w,3,.12),wm,0,1.6,-d/2+.06);
    add(RBX(.12,3,d*.6),wm,-w/2+.06,1.6,-d/2+d*.3);
    add(new THREE.PlaneGeometry(w*.45,1.6),std(col,.5,0,{emissive:col,emissiveIntensity:.55}),w*.12,1.8,-d/2+.13);
    add(RBX(w*.7,.5,.12),std(col,.5),0,3.4,-d/2+.06);
    add(RBX(1.6,1,.6),wm,w*.25,.6,d*.2);
    add(new THREE.CylinderGeometry(.4,.4,.75,20),wm,-w*.2,.47,d*.1);
  });

  /* utilità geometriche */
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),UP=V(0,1,0);
  function merge(geos){let n=0;const parts=geos.map(g=>{const k=g.index?g.toNonIndexed():g;n+=k.attributes.position.count;return k});
    const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;
    parts.forEach(g=>{pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count});
    const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(pos,3));m.setAttribute('normal',new THREE.BufferAttribute(nor,3));return m}
  function rod(a,b,r){const d=b.clone().sub(a),L=d.length(),g=new THREE.CylinderGeometry(r,r,L,6,1,true);_q.setFromUnitVectors(UP,d.normalize());_m.compose(a.clone().add(b).multiplyScalar(.5),_q,V(1,1,1));g.applyMatrix4(_m);return g}
  function trussGeo(L){const h=.145,gs=[];
    [[-h,-h],[-h,h],[h,-h],[h,h]].forEach(c=>gs.push(rod(V(-L/2,c[0],c[1]),V(L/2,c[0],c[1]),.024)));
    const n=Math.max(2,Math.round(L/.5)),st=L/n,F=[[[-h,-h],[-h,h]],[[h,-h],[h,h]],[[-h,-h],[h,-h]],[[-h,h],[h,h]]];
    for(let i=0;i<n;i++){const x0=-L/2+i*st,x1=x0+st,fl=i%2;F.forEach(f=>{const a=fl?f[0]:f[1],b=fl?f[1]:f[0];gs.push(rod(V(x0,a[0],a[1]),V(x1,b[0],b[1]),.011))})}
    return merge(gs)}
  function arcBand(r0,r1,a0,a1,dep){const s=new THREE.Shape();s.absarc(0,0,r1,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:40});g.rotateX(-Math.PI/2);return g}
  const M=(geo,mat,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);return o};
  const G3=(...k)=>{const g=new THREE.Group();k.forEach(o=>g.add(o));return g};

  /* texture */
  const wood=(()=>{const[c,x]=mk(1024,1024),ph=64;for(let r=0;r<16;r++){let xx=-rnd()*400;while(xx<1024){const L=300+rnd()*500;x.fillStyle=`hsl(${29+rnd()*7},${30+rnd()*10}%,${44+rnd()*14}%)`;x.fillRect(xx,r*ph,L,ph);
      for(let k=0;k<12;k++){x.strokeStyle=`rgba(70,40,15,${.05+rnd()*.1})`;x.lineWidth=.6+rnd()*1.4;x.beginPath();const y0=r*ph+rnd()*ph,amp=rnd()*3;x.moveTo(xx,y0);for(let s=0;s<=L;s+=40)x.lineTo(xx+s,y0+Math.sin(s*.012+k)*amp);x.stroke()}
      x.fillStyle='rgba(30,18,8,.3)';x.fillRect(xx,r*ph,2,ph);xx+=L}x.fillStyle='rgba(30,18,8,.22)';x.fillRect(0,r*ph,1024,2)}return tx(c,[2.5,2])})();
  const logoTex=(w,h,fg,bg,size,sub)=>{const[c,x]=mk(w,h);if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}wide(x);x.fillStyle=fg;x.font=`800 ${size}px Archivo, Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText('JECTA MEDIA',w/2,h/2+(sub?-size*.28:0));if(sub){x.font=`500 ${size*.3}px Inter, Arial`;x.fillText(sub,w/2,h/2+size*.48)}return[c,x]};
  const[lbC,lbX]=mk(2048,1024);
  const drawLB=()=>{const g=lbX.createLinearGradient(0,0,2048,0);g.addColorStop(0,'#f5f6ff');g.addColorStop(.55,'#c9d2ff');g.addColorStop(1,'#4361ff');lbX.fillStyle=g;lbX.fillRect(0,0,2048,1024);
    lbX.strokeStyle='rgba(67,97,255,.55)';lbX.lineWidth=3;for(let i=0;i<26;i++){lbX.beginPath();for(let x=0;x<=2048;x+=16){const y=620+i*14+Math.sin(x*.004+i*.25)*80*Math.sin(i*.2+1);x?lbX.lineTo(x,y):lbX.moveTo(x,y)}lbX.stroke()}
    wide(lbX);lbX.fillStyle='#0d1235';lbX.font='800 150px Archivo, Arial';lbX.fillText('JECTA',140,360);lbX.font='500 54px Inter, Arial';lbX.fillText(I.three.lightbox,146,450);lbT.needsUpdate=true};
  const lbT=tx(lbC);lbT.wrapS=THREE.RepeatWrapping;lbT.repeat.x=-1;
  const[bnC,bnX]=mk(2048,256);
  const drawBN=()=>{bnX.fillStyle='#f6f5f1';bnX.fillRect(0,0,2048,256);wide(bnX);for(let i=0;i<4;i++){bnX.fillStyle='#4361ff';bnX.fillRect(i*512,214,512,42);bnX.fillStyle='#111317';bnX.font='800 74px Archivo, Arial';bnX.textAlign='center';bnX.textBaseline='middle';bnX.fillText('JECTA MEDIA',i*512+256,108)}bnT.needsUpdate=true};
  const bnT=tx(bnC);
  const[fsC]=logoTex(1024,140,'#ffffff',null,92);const fsT=tx(fsC);
  const[toC,toX]=mk(256,1024);
  const drawTO=()=>{const g=toX.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#4361ff');g.addColorStop(1,'#141c5c');toX.fillStyle=g;toX.fillRect(0,0,256,1024);toX.fillStyle='#fff';wide(toX);toX.font='800 190px Archivo, Arial';toX.textAlign='center';toX.fillText('J',128,300);toX.font='600 32px Inter, Arial';I.three.totem.forEach((w,i)=>toX.fillText(w,128,600+i*58));toT.needsUpdate=true};
  const toT=tx(toC);
  const[rgC,rgX]=mk(512,512);rgX.fillStyle='#2a2c33';rgX.fillRect(0,0,512,512);for(let i=0;i<9000;i++){rgX.fillStyle=`rgba(255,255,255,${rnd()*.04})`;rgX.fillRect(rnd()*512,rnd()*512,2,2)}rgX.strokeStyle='#4361ff';rgX.lineWidth=6;rgX.strokeRect(22,22,468,468);const rgT=tx(rgC);
  const[glC,glX]=mk(128,128);{const g=glX.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,244,225,1)');g.addColorStop(.25,'rgba(255,236,205,.45)');g.addColorStop(1,'rgba(255,236,205,0)');glX.fillStyle=g;glX.fillRect(0,0,128,128)}const glT=tx(glC);
  const redraw=()=>{drawLB();drawBN();drawTO();const[c]=logoTex(1024,140,'#ffffff',null,92);fsC.getContext('2d').clearRect(0,0,1024,140);fsC.getContext('2d').drawImage(c,0,0);fsT.needsUpdate=true};
  redraw();document.fonts&&document.fonts.ready.then(redraw);

  /* stand: sei strati, ogni pezzo con la sua animazione di montaggio */
  let prodRef=null;const OFF=2.0;
  const stand=new THREE.Group();scene.add(stand);
  const LY=[0,1,2,3,4,5].map(()=>{const g=new THREE.Group();stand.add(g);return g});
  const P=[],lineBase=new THREE.LineBasicMaterial({color:0x6f86ff,transparent:true,opacity:0,depthWrite:false});
  function piece(obj,pos,layer,d,anim='drop',o={}){
    const bb=new THREE.Box3().setFromObject(obj),sz=bb.getSize(V()),ct=bb.getCenter(V());
    const g=new THREE.Group();g.add(obj);g.position.copy(pos);LY[layer].add(g);
    const mats=[];obj.traverse(m=>{if(m.isMesh||m.isSprite){if(m.isMesh){m.castShadow=o.cs??true;m.receiveShadow=true}(Array.isArray(m.material)?m.material:[m.material]).forEach(mt=>{if(!mats.includes(mt))mats.push(mt)})}});
    mats.forEach(mt=>{mt.userData.o=mt.userData.o??mt.opacity;mt.userData.keep=mt.userData.keep??mt.transparent;mt.transparent=true;mt.opacity=0});
    const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(Math.max(sz.x,.02),Math.max(sz.y,.02),Math.max(sz.z,.02))),lineBase.clone());
    e.position.copy(pos).add(ct);LY[layer].add(e);
    P.push({g,mats,layer,lm:e.material,pos:pos.clone(),d,anim,dur:o.dur??.9,ax:o.axis||'x',dir:o.dirn||1,from:o.from??.5,spin:(rnd()-.5)*.5,lift:o.lift??.9});
    return g;
  }
  const PT=.12,white=()=>std(0xf2f0eb,.72,0,{envMapIntensity:.45}),alu=()=>std(0xd4d7dd,.3,1),blk=()=>std(0x15161a,.35,.4),cobE=(i=1.6)=>std(0x4361ff,.4,0,{emissive:0x4361ff,emissiveIntensity:i});

  // Pedana
  {const top=std(0xffffff,.5,0,{map:wood,envMapIntensity:.7}),sd2=std(0x1a1b1f,.35,.7);
   piece(G3(M(RBX(10,PT,8,.03,3),sd2),M(new THREE.PlaneGeometry(9.95,7.95).rotateX(-Math.PI/2),top,0,PT/2+.002,0)),V(0,PT/2,0),0,1.4,'grow',{dur:.85,cs:false});
   const a=alu();piece(G3(M(RBX(10.04,.035,.04),a,0,0,4),M(RBX(10.04,.035,.04),a,0,0,-4),M(RBX(.04,.035,8),a,5,0,0),M(RBX(.04,.035,8),a,-5,0,0)),V(0,PT,0),0,1.95,'fade',{dur:.5,cs:false});
   piece(M(RBX(10.06,.025,8.06),cobE(2.2)),V(0,.02,0),0,2.05,'fade',{dur:.5,cs:false});}
  // Pareti e vetri
  const wall=(len,h,th,alongZ)=>{const g=RBX(alongZ?th:len,h,alongZ?len:th,.015,3);g.translate(0,h/2,0);const t=panelT.clone();t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(Math.max(1,Math.round(len)),1);return M(g,std(0xffffff,.8,0,{map:t,envMapIntensity:.45}))};
  piece(wall(8.2,3.2,.12,false),V(-.9,PT,-3.94),1,2.5,'tilt',{dur:1});
  piece(wall(2.8,3.2,.12,true),V(-4.94,PT,-2.6),1,2.65,'tilt',{axis:'z',dur:1});
  piece(wall(4.4,3.6,.3,false),V(1.0,PT,-3.0),1,2.8,'tilt',{dur:1.05});
  piece(wall(.73,3.2,.1,true),V(3.15,PT,-3.52),1,2.95,'tilt',{axis:'z',dirn:-1,dur:.8});
  {const glass=()=>{const m=std(0xd8e6ff,.04,.1,{transparent:true,opacity:.17,envMapIntensity:1.8});m.userData.keep=true;return m};
   const pane=(len,alongZ)=>{const a=alu(),fr=std(0xffffff,.9,0,{transparent:true,opacity:.6});fr.userData.keep=true;const g=new THREE.Group();
     const w=alongZ?[.02,2.95,len]:[len,2.95,.02];g.add(M(RBX(...w),glass(),0,1.475,0));
     const rl=alongZ?[.06,.05,len]:[len,.05,.06];g.add(M(RBX(...rl),a,0,.025,0),M(RBX(...rl),a,0,2.93,0));
     const bd=alongZ?[.03,.36,len]:[len,.36,.03];g.add(M(RBX(...bd),fr,0,1.25,0));return g};
   piece(pane(2.6,false),V(-3.7,PT,-1.2),1,3.3,'drop',{lift:.6,cs:false});
   piece(pane(1.65,true),V(-1.2,PT,-2.03),1,3.4,'drop',{lift:.6,cs:false});
   piece(M(RBX(3.8,.5,.16),std(0x4361ff,.45)),V(-3.1,PT+3.2,-1.2),1,3.5,'drop',{lift:.8});}
  // Arredi
  {const ang=Math.PI/2,a0=-ang-.75,a1=-ang+.75,cG=new THREE.Group();
   cG.add(M(arcBand(1.28,1.4,a0,a1,1.0),std(0xf7f7f4,.22,0,{envMapIntensity:.9}),0,0,0));
   cG.add(M(arcBand(.95,1.47,a0-.04,a1+.04,.05),std(0x15161a,.18,.3),0,1.0,0));
   cG.add(M(arcBand(1.405,1.42,a0,a1,.03),cobE(2.4),0,.07,0));
   cG.add(M(RBX(.5,.32,.03),blk(),0,1.21,-.95));
   piece(cG,V(2.4,PT,1.5),2,4.7,'drop');
   [[2.0,3.35],[2.85,3.35]].forEach((s,i)=>piece(G3(M(new THREE.CylinderGeometry(.19,.17,.08,28),std(0x4361ff,.85),0,.76,0),M(new THREE.CylinderGeometry(.022,.022,.72,10),alu(),0,.38,0),M(new THREE.CylinderGeometry(.2,.22,.02,28),alu(),0,.01,0)),V(s[0],PT,s[1]),2,4.85+i*.06,'drop'));
   piece(M(new THREE.PlaneGeometry(3.6,2.6),std(0xffffff,.95,0,{map:rgT})).rotateX(-Math.PI/2),V(-2.7,PT+.006,2.15),2,4.6,'grow',{cs:false,dur:.6});
   const sofa=(w,c)=>{const f=std(c,.95,0,{bumpMap:fabT,bumpScale:.0025}),f2=std(new THREE.Color(c).offsetHSL(0,0,.04).getHex(),.95,0,{bumpMap:fabT,bumpScale:.0025}),l=alu(),g=new THREE.Group();
     g.add(M(RBX(w,.22,.86,.05,4),f,0,.23,0),M(RBX(w,.5,.2,.08,4),f,0,.55,-.33),M(RBX(.18,.44,.86,.07,4),f,-w/2+.09,.36,0),M(RBX(.18,.44,.86,.07,4),f,w/2-.09,.36,0));
     const n=w>1.5?2:1,cw=(w-.36)/n;for(let k=0;k<n;k++){g.add(M(RBX(cw-.02,.15,.62,.06,4),f2,-w/2+.18+cw*(k+.5),.41,.08),M(RBX(cw-.04,.36,.14,.06,4),f2,-w/2+.18+cw*(k+.5),.64,-.2))}
     [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(k=>g.add(M(new THREE.CylinderGeometry(.018,.012,.12,10),l,k[0]*(w/2-.1),.06,k[1]*.36)));return g};
   piece(sofa(2.2,0x3b3e46),V(-2.7,PT,1.15),2,4.95);
   [[-3.65,3.05],[-1.75,3.05]].forEach((p,i)=>{const s=sofa(.95,0x4361ff);s.rotation.y=Math.PI;piece(s,V(p[0],PT,p[1]),2,5.05+i*.07)});
   piece(G3(M(new THREE.CylinderGeometry(.5,.5,.035,40),std(0xf4f3ef,.12,0,{envMapIntensity:1.2}),0,.4,0),M(new THREE.CylinderGeometry(.05,.12,.38,16),alu(),0,.19,0)),V(-2.7,PT,2.15),2,5.15);
   const tbl=G3(M(RBX(2.2,.04,.95),std(0xf4f3ef,.2),0,.74,0),M(RBX(.05,.72,.6),alu(),-.9,.36,0),M(RBX(.05,.72,.6),alu(),.9,.36,0));
   piece(tbl,V(-3.1,PT,-2.6),2,5.0);
   const chair=()=>{const c=std(0x2a2c33,.9,0,{bumpMap:fabT,bumpScale:.002}),l=alu();return G3(M(RBX(.46,.06,.44),c,0,.46,0),M(RBX(.46,.42,.05),c,0,.72,-.2),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(k=>M(new THREE.CylinderGeometry(.013,.013,.44,6),l,k[0]*.19,.22,k[1]*.18)))};
   [-3.8,-3.1,-2.4].forEach((x,i)=>{const c1=chair();c1.rotation.y=0;piece(c1,V(x,PT,-3.32),2,5.1+i*.04);const c2=chair();c2.rotation.y=Math.PI;piece(c2,V(x,PT,-1.88),2,5.12+i*.04)});
   piece(G3(M(RBX(1.6,.05,.14),std(0x111,.4,.5,{emissive:0xfff1dc,emissiveIntensity:.9}),0,0,0),M(new THREE.CylinderGeometry(.004,.004,.7,4),alu(),-.6,.37,0),M(new THREE.CylinderGeometry(.004,.004,.7,4),alu(),.6,.37,0)),V(-3.1,PT+2.35,-2.6),2,5.3,'drop',{cs:false});
   const pod=G3(M(new THREE.CylinderGeometry(.72,.76,.5,48),std(0xf5f4f0,.25),0,.25,0),M(new THREE.TorusGeometry(.74,.012,8,64).rotateX(Math.PI/2),cobE(3),0,.5,0));
   const prod=new THREE.Group();prod.add(M(RBX(.5,.62,.34),std(0x0e0f12,.12,.7,{envMapIntensity:1.6}),0,.31,0),M(RBX(.38,.06,.012),cobE(3),0,.48,.172),M(new THREE.CylinderGeometry(.08,.08,.02,24).rotateX(Math.PI/2),alu(),0,.3,.175));prod.position.y=.5;pod.add(prod);prodRef=prod;
   piece(pod,V(0.4,PT,.6),2,5.2);
   [[4.45,-.1],[4.45,.85]].forEach((p,i)=>{const gm=std(0xd8e6ff,.04,.1,{transparent:true,opacity:.2,envMapIntensity:1.8});gm.userData.keep=true;
     piece(G3(M(RBX(.5,1.0,.5),std(0xf5f4f0,.4),0,.5,0),M(RBX(.48,.48,.48),gm,0,1.25,0),M(new THREE.SphereGeometry(.13,32,20),std(0xc9ccd2,.15,1),0,1.14,0),M(RBX(.5,.03,.5),cobE(2),0,1.005,0)),V(p[0],PT,p[1]),2,5.3+i*.07)});
   const blade=new THREE.ConeGeometry(.045,1,4,1);blade.translate(0,.5,0);blade.scale(1,1,.28);
   const plant=s=>{const g=G3(M(new THREE.CylinderGeometry(.24*s,.19*s,.5*s,32),std(0x1c1d22,.35,.3),0,.25*s,0),M(new THREE.CylinderGeometry(.22*s,.22*s,.02,32),std(0x2a1d14,1),0,.5*s,0));
     for(let i=0;i<34;i++){const lf=std(new THREE.Color().setHSL(.31+rnd()*.04,.42,.2+rnd()*.12).getHex(),.7,0,{side:THREE.DoubleSide});const b=M(blade,lf,(rnd()-.5)*.24*s,.5*s,(rnd()-.5)*.24*s);
       const h=(.7+rnd()*.9)*s;b.scale.set(1+rnd()*.6,h,1);b.rotation.set((rnd()-.5)*.55,rnd()*Math.PI*2,(rnd()-.5)*.55);g.add(b)}return g};
   [[-4.45,.3,1.2],[-0.75,-2.45,1.35],[4.4,-.95+2.1,0]].slice(0,2).forEach((p,i)=>piece(plant(p[2]),V(p[0],PT,p[1]),2,5.4+i*.08));
   piece(plant(1.1),V(1.55,PT,-2.45),2,5.5);}
  // Grafica e LED
  const ledW=3.92,ledH=2.205,[lc,lx]=mk(1024,576),ledT=tx(lc);
  const[pxC,pxX]=mk(1024,576);pxX.fillStyle='rgba(0,0,0,.24)';for(let y=0;y<576;y+=4)pxX.fillRect(0,y,1024,1);for(let x=0;x<1024;x+=4)pxX.fillRect(x,0,1,576);
  {const lb=new THREE.CylinderGeometry(1.8,1.8,3.2,64,1,true,Math.PI/2,Math.PI/2);lb.translate(0,-1.6,0);
   const lbM=std(0xffffff,.85,0,{map:lbT,emissiveMap:lbT,emissive:0xffffff,emissiveIntensity:.06,side:THREE.DoubleSide});
   const rail=y=>M(new THREE.TorusGeometry(1.8,.035,6,48,Math.PI/2).rotateX(-Math.PI/2),alu(),0,y,0);
   piece(G3(M(lb,lbM),rail(0),rail(-3.2)),V(3.2,PT+3.2,-1.0),3,3.95,'unroll',{dur:1});
   three_lb=lbM;
   piece(G3(M(RBX(ledW+.18,ledH+.18,.1),std(0x0c0d10,.3,.6),0,0,0),M(new THREE.PlaneGeometry(ledW,ledH),new THREE.MeshBasicMaterial({map:ledT,toneMapped:false}),0,0,.052)),V(1.0,PT+2.05,-2.8),3,4.1,'drop',{lift:.5,cs:false});
   if(THREE.RectAreaLightUniformsLib){const a1=new THREE.RectAreaLight(0x4a64ff,0,ledW,ledH);a1.position.set(1.0,PT+2.05,-2.68);a1.lookAt(1.0,PT+1.5,3);LY[3].add(a1);areas.push([a1,'led']);
     const a2=new THREE.RectAreaLight(0xeef0ff,0,2.2,2.8);a2.position.set(3.75,PT+1.6,-2.1);a2.lookAt(0,PT+1,1.5);LY[3].add(a2);areas.push([a2,'lb'])}
   piece(M(new THREE.PlaneGeometry(3.4,.46),new THREE.MeshBasicMaterial({map:fsT,transparent:true,toneMapped:false})),V(-3.1,PT+3.45,-1.115),3,4.3,'unroll',{cs:false,dur:.6});
   const totem=()=>{const s1=std(0x111216,.35,.4),f=std(0xffffff,.5,0,{map:toT,emissiveMap:toT,emissive:0xffffff,emissiveIntensity:.3});const g=RBX(.6,2.4,.32,.04,3);g.translate(0,1.2,0);return G3(M(g,s1),M(new THREE.PlaneGeometry(.54,2.32),f,0,1.2,.162),M(new THREE.PlaneGeometry(.54,2.32).rotateY(Math.PI),f,0,1.2,-.162))};
   piece(totem(),V(-4.55,PT,3.55),3,4.4,'tilt',{dur:.8,dirn:-1});
   piece(totem(),V(4.55,PT,3.55),3,4.48,'tilt',{dur:.8,dirn:-1});
   const bn=new THREE.Group(),bm=std(0xffffff,.8,0,{map:bnT});
   bn.add(M(new THREE.CylinderGeometry(2.83,2.83,1.2,4,1,true,Math.PI/4),bm));
   [-.6,.6].forEach(y=>bn.add(M(new THREE.CylinderGeometry(2.85,2.85,.04,4,1,true,Math.PI/4),std(0xd4d7dd,.3,1,{side:THREE.DoubleSide}),0,y,0)));
   [[-2,-2],[2,-2],[-2,2],[2,2]].forEach(k=>bn.add(M(new THREE.CylinderGeometry(.006,.006,9,4),std(0x888b92,.4,.8),k[0],.6+4.5,k[1])));
   piece(bn,V(0,PT+6.3,0),3,4.5,'hoist',{from:PT+1,dur:1.3});}
  // Struttura
  {[[-4.75,-3.75],[4.75,-3.75],[-4.75,3.75],[4.75,3.75]].forEach((p,i)=>{const g=trussGeo(4.45);g.rotateZ(Math.PI/2);g.translate(0,2.225,0);
     piece(G3(M(g,alu()),M(RBX(.7,.02,.7),std(0x2a2b30,.5,.6),0,.01,0)),V(p[0],PT,p[1]),4,2.3+i*.07,'tilt',{dirn:p[1]<0?1:-1,dur:1})});
   const rig=new THREE.Group(),am=alu();
   [[0,-3.75,9.5,0],[0,3.75,9.5,0],[-4.75,0,7.5,1],[4.75,0,7.5,1]].forEach(b=>{const m=M(trussGeo(b[2]),am,b[0],0,b[1]);if(b[3])m.rotation.y=Math.PI/2;rig.add(m)});
   [[-4.75,-3.75],[4.75,-3.75],[-4.75,3.75],[4.75,3.75]].forEach(k=>rig.add(M(RBX(.33,.33,.33),am,k[0],0,k[1])));
   piece(rig,V(0,PT+4.6,0),4,3.15,'hoist',{from:PT+.5,dur:1.25,cs:false});}
  // Luci
  const FX=[],spots=[],beams=[],glows=[];
  {const fixY=PT+4.6-.38;
   const list=[[-3.6,3.75,-2.7,2.2],[-1.2,3.75,-.3,.8],[1.2,3.75,.6,.7],[3.6,3.75,2.4,1.6],[-2.2,-3.75,.2,-2.75],[2.2,-3.75,1.8,-2.75],[-4.75,-1.4,-3.1,-2.6],[-4.75,1.6,-2.7,2.1],[4.75,-1.6,3.4,-1.4],[4.75,1.5,4.4,.4]];
   list.forEach((f,i)=>{const pos=V(f[0],fixY,f[1]),tgt=V(f[2],PT,f[3]),dir=tgt.clone().sub(pos).normalize();
     const yk=std(0x1a1b1f,.45,.6),body=new THREE.Group();
     body.add(M(new THREE.CylinderGeometry(.1,.13,.34,24).rotateX(Math.PI/2),yk),M(new THREE.CylinderGeometry(.115,.115,.05,24).rotateX(Math.PI/2),std(0x0b0b0d,.3,.8),0,0,.17));
     const lens=new THREE.Mesh(new THREE.CircleGeometry(.095,24),new THREE.MeshBasicMaterial({color:0xfff2dc,transparent:true,opacity:0,toneMapped:false}));lens.position.z=.196;body.add(lens);lens.material.userData.live=true;
     const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glT,color:0xfff2dc,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));glow.material.userData.live=true;glow.scale.set(.9,.9,.9);glow.position.z=.25;body.add(glow);
     body.lookAt(dir);const g=G3(M(RBX(.1,.2,.1),yk,0,.25,0),body);
     piece(g,pos,5,5.55+i*.045,'drop',{lift:.35,dur:.5,cs:false});
     FX.push({lens,glow,t:6.05+i*.08});
     const bmM=new THREE.MeshBasicMaterial({color:0xfff1dc,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
     const len=Math.min(5.2,tgt.distanceTo(pos)),bmG=new THREE.ConeGeometry(Math.tan(.36)*len,len,40,1,true);
     const bmesh=new THREE.Mesh(bmG,bmM);bmesh.position.copy(pos).addScaledVector(dir,len/2);bmesh.quaternion.setFromUnitVectors(V(0,-1,0),dir);LY[5].add(bmesh);beams.push(bmesh);
     if(i<4||i===4){const sp=new THREE.SpotLight(0xfff0d8,0,18,.42,.55,1.3);sp.position.copy(pos);sp.target.position.copy(tgt);LY[5].add(sp,sp.target);spots.push(sp)}
   });}
  // persone: visitatori nei corridoi e nello stand, entrano all'apertura
  const pplM=std(0x9fa2a9,.85,0,{transparent:true,opacity:0});
  const legG=new THREE.CylinderGeometry(.07,.055,.9,8);legG.translate(0,-.45,0);
  const person=s=>{const g=new THREE.Group(),t=M(new THREE.CylinderGeometry(.2,.15,.62,14),pplM,0,1.24,0);t.scale.z=.6;
    const l1=M(legG,pplM,-.08,.93,0),l2=M(legG,pplM,.08,.93,0);g.add(t,M(new THREE.SphereGeometry(.105,16,12),pplM,0,1.67,0),l1,l2);g.traverse(m=>{if(m.isMesh)m.castShadow=true});g.scale.setScalar(s);g.userData={l1,l2};g.visible=false;return g};
  const walkers=Array.from({length:0},()=>{const p=person(.94+rnd()*.12);scene.add(p);return{p,u:rnd()*52,v:(rnd()>.5?1:-1)*(.8+rnd()*.5),off:(rnd()-.5)*2.2,ph:rnd()*6}});
  const guests=[].map(g=>{const p=person(.98);p.position.set(g[0],g[1],g[2]);p.rotation.y=g[3];LY[2].add(p);return p});
  const rect=(u)=>{const ax=7.2,az=6,P2=4*(ax+az);u=((u%P2)+P2)%P2;
    if(u<2*ax)return[-ax+u,-az,1,0];u-=2*ax;if(u<2*az)return[ax,-az+u,0,1];u-=2*az;if(u<2*ax)return[ax-u,az,-1,0];u-=2*ax;return[-ax,az-u,0,-1]};
  // quote tecniche
  const dv=[-5,.02,4.6,5,.02,4.6,-5,.02,4.4,-5,.02,4.8,5,.02,4.4,5,.02,4.8,5.6,.02,-4,5.6,.02,4,5.4,.02,-4,5.8,.02,-4,5.4,.02,4,5.8,.02,4,-5.45,PT,-3.94,-5.45,PT+3.2,-3.94,-5.6,PT,-3.94,-5.3,PT,-3.94,-5.6,PT+3.2,-3.94,-5.3,PT+3.2,-3.94];
  const dGeo=new THREE.BufferGeometry();dGeo.setAttribute('position',new THREE.Float32BufferAttribute(dv,3));
  const dimM=new THREE.LineBasicMaterial({color:0x93a3ff,transparent:true,opacity:0});scene.add(new THREE.LineSegments(dGeo,dimM));
  const dims=[[V(0,.02,4.6),I.three.dims[0]],[V(5.6,.02,0),I.three.dims[1]],[V(-5.45,PT+1.6,-3.94),I.three.dims[2]],[V(0,PT+5.05,-3.75),I.three.dims[3]]];
  $('#dims').innerHTML=dims.map(d=>`<span>${d[1]}</span>`).join('');const dEl=$$('#dims span');
  const tagN=I.three.tags,tagA=[V(5.1,.06,2.6),V(-5,1.8,-2.6),V(-3.6,.8,3.4),V(4.9,2.2,-1.1),V(4.75,PT+4.6,3.75),V(-3.6,PT+4.2,3.75)];
  $('#tags').innerHTML=tagN.map(n=>`<span>${n}</span>`).join('');const tEl=$$('#tags span');
  // LED wall: spento, avvio con disturbo, poi contenuti
  function drawLed(t,s){const W=1024,H=576;
    if(s<=0){lx.fillStyle='#060709';lx.fillRect(0,0,W,H)}
    else if(s<.3){lx.fillStyle='#000';lx.fillRect(0,0,W,H);for(let i=0;i<180;i++){const v=Math.random()*255|0;lx.fillStyle=`rgb(${v*.35|0},${v*.45|0},${v})`;lx.fillRect(Math.random()*W,Math.random()*H,8+Math.random()*80,3+Math.random()*10)}}
    else{const g=lx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#050a26');g.addColorStop(1,'#1c32c8');lx.fillStyle=g;lx.fillRect(0,0,W,H);
      const hy=318;lx.strokeStyle='rgba(147,163,255,.38)';lx.lineWidth=1.5;
      for(let i=-16;i<=16;i++){lx.beginPath();lx.moveTo(W/2+i*16,hy);lx.lineTo(W/2+i*150,H);lx.stroke()}
      for(let j=0;j<12;j++){const z=(j+(t*.5)%1)/12,y=hy+(H-hy)*z*z;lx.globalAlpha=z;lx.beginPath();lx.moveTo(0,y);lx.lineTo(W,y);lx.stroke()}lx.globalAlpha=1;
      const cx=780,cy=200,r=86,a=t*.6;lx.strokeStyle='rgba(255,255,255,.85)';lx.lineWidth=2;const pts=[];for(let k=0;k<8;k++){const x=(k&1?1:-1),y=(k&2?1:-1),z=(k&4?1:-1);const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);const Y=y*.6;const f=3/(3+Z*.5);pts.push([cx+X*r*f,cy+(Y*Math.cos(.5)-Z*Math.sin(.5))*r*f])}
      [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(e=>{lx.beginPath();lx.moveTo(...pts[e[0]]);lx.lineTo(...pts[e[1]]);lx.stroke()});
      const al=cl((s-.3)/.4);lx.globalAlpha=al;wide(lx);lx.fillStyle='#fff';lx.font='800 96px Archivo, Arial';lx.textAlign='left';lx.textBaseline='alphabetic';lx.fillText('JECTA MEDIA',60,190);lx.font='500 34px Inter, Arial';lx.fillStyle='rgba(255,255,255,.86)';lx.fillText(I.three.led,64,244);lx.globalAlpha=1;
      const sx=((t*260)%(W+600))-300,sg=lx.createLinearGradient(sx,0,sx+300,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.1)');sg.addColorStop(1,'rgba(255,255,255,0)');lx.fillStyle=sg;lx.fillRect(sx,0,300,H)}
    lx.drawImage(pxC,0,0);ledT.needsUpdate=true}
  // dimensioni e interazione
  let W=1,Hh=1;
  const size=()=>{W=wrap.clientWidth;Hh=wrap.clientHeight;R.setSize(W,Hh,false);cam.aspect=W/Hh;if(W>900)cam.setViewOffset(W,Hh,(document.dir==='rtl'?1:-1)*W*.19,0,W,Hh);else cam.setViewOffset(W,Hh,0,-Hh*.17,W,Hh);cam.updateProjectionMatrix()};
  let comp=null,ssao=null,bokeh=null,fin=null,fxaa=null;const noAO=[];
  if(THREE.EffectComposer&&THREE.UnrealBloomPass&&THREE.ShaderPass&&THREE.CopyShader){try{
    const rt=new THREE.WebGLRenderTarget(4,4,{type:R.capabilities.isWebGL2?THREE.HalfFloatType:THREE.UnsignedByteType});
    comp=new THREE.EffectComposer(R,rt);
    if(HQ&&THREE.SSAOPass&&THREE.SimplexNoise&&THREE.SSAOShader){ssao=new THREE.SSAOPass(scene,cam,4,4);ssao.kernelRadius=.35;ssao.minDistance=.002;ssao.maxDistance=.06;comp.addPass(ssao);
      const oro=ssao.renderOverride.bind(ssao);ssao.renderOverride=(r,m,t,cc,ca)=>{const n=m===ssao.normalMaterial;if(n)noAO.forEach(o=>{o.userData.v=o.visible;o.visible=false});oro(r,m,t,cc,ca);if(n)noAO.forEach(o=>{o.visible=o.userData.v})};
    }else comp.addPass(new THREE.RenderPass(scene,cam));
    comp.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.42,.5,.86));
    if(HQ&&THREE.BokehPass&&THREE.BokehShader){bokeh=new THREE.BokehPass(scene,cam,{focus:21,aperture:.00016,maxblur:.0045,width:4,height:4});bokeh.setSize=(w,h)=>{bokeh.renderTargetDepth.setSize(w,h);bokeh.uniforms.aspect.value=w/h};comp.addPass(bokeh)}
    fin=new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D tDiffuse;uniform float t;varying vec2 vUv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 col=LinearTosRGB(vec4(max(c.rgb,0.),1.)).rgb;col=mix(col,col*col*(3.-2.*col),.16);float v=smoothstep(1.2,.3,length(vUv-.5)*1.3);col*=mix(.7,1.,v);col+=(h(vUv*731.)-.5)*.026;gl_FragColor=vec4(col,1.);}'});
    comp.addPass(fin);
    if(THREE.FXAAShader){fxaa=new THREE.ShaderPass(THREE.FXAAShader);comp.addPass(fxaa)}
  }catch(e){console.log('post off',e);comp=null}}
  const size2=()=>{size();if(comp){const pr=R.getPixelRatio();comp.setPixelRatio(pr);comp.setSize(W,Hh);if(fxaa)fxaa.uniforms.resolution.value.set(1/(W*pr),1/(Hh*pr))}};
  const roS=new ResizeObserver(size2);roS.observe(wrap);size2();
  const ptr={x:0,y:0,tx:0,ty:0},user={a:0};let drag=null;
  addEventListener('pointermove',e=>{ptr.tx=e.clientX/innerWidth-.5;ptr.ty=e.clientY/innerHeight-.5;if(drag!==null){user.a-=(e.clientX-drag)*.006;drag=e.clientX}});
  wrap.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')drag=e.clientX});
  addEventListener('pointerup',()=>{drag=null});
  const tmp=new THREE.Vector3();let orbit=0;
  function frame(T,clock,E,dt){
    const Tb=T-OFF;
    for(const p of P){
      const ea=cl((T-(p.d-1.4)*.25)/.5),s=cl((Tb-p.d)/p.dur),e=ease(s),g=p.g;
      g.visible=s>0;g.position.copy(p.pos);g.rotation.set(0,0,0);g.scale.set(1,1,1);
      if(p.anim==='drop'){g.position.y+=(1-e)*p.lift;g.rotation.y=(1-e)*p.spin}
      else if(p.anim==='tilt'){if(p.ax==='x')g.rotation.x=-(1-ioe(s))*Math.PI/2*p.dir;else g.rotation.z=(1-ioe(s))*Math.PI/2*p.dir}
      else if(p.anim==='grow'){g.scale.set(Math.max(e,.001),1,Math.max(cl(e*1.3-.15),.001))}
      else if(p.anim==='hoist'){g.position.y=p.from+(p.pos.y-p.from)*ioe(s)}
      else if(p.anim==='unroll'){g.scale.y=Math.max(e,.001)}
      const op=cl(s*(p.anim==='fade'?1:3.5));
      p.mats.forEach(m=>{if(m.userData.live)return;const v=op*m.userData.o;m.opacity=v;const want=m.userData.keep||v<.999;if(m.transparent!==want){m.transparent=want;m.needsUpdate=true}});
      p.lm.opacity=ea*(.85-.78*cl((Tb-p.d-p.dur)/.6));
    }
    // luci in sequenza con piccolo sfarfallio d'accensione
    let L=0;FX.forEach((f,i)=>{const v=cl((Tb-f.t)/.3),fl=v<=0?0:v<1?v*(.55+.45*Math.sin(T*97+i*3)):1;f.lens.material.opacity=fl;f.glow.material.opacity=fl*.9;beams[i].material.opacity=fl*.05;if(spots[i])spots[i].intensity=fl*2.1;L+=fl/FX.length});
    three_lb.emissiveIntensity=.06+L*.85;
    drawLed(clock,cl((Tb-6.5)/.8));
    // persone
    const vis=cl((Tb-7.2)/1);pplM.opacity=vis;const pv=vis>0;
    walkers.forEach(w=>{w.p.visible=pv;if(!pv)return;if(!reduce)w.u+=w.v*dt;const r=rect(w.u),dx=r[2]*Math.sign(w.v),dz=r[3]*Math.sign(w.v);
      w.p.position.set(r[0]+(-r[3])*w.off,0,r[1]+r[2]*w.off);w.p.rotation.y=Math.atan2(dx,dz);const ph=w.u*3.2+w.ph;w.p.userData.l1.rotation.x=Math.sin(ph)*.42;w.p.userData.l2.rotation.x=-Math.sin(ph)*.42;w.p.position.y=Math.abs(Math.cos(ph))*.025});
    guests.forEach((g,i)=>{g.visible=pv;g.rotation.z=Math.sin(clock*.8+i)*.01});
    // esploso
    LY.forEach((l,i)=>{l.position.y=E*i*2.3});
    // camera: dalla pianta dall'alto alla vista ad altezza d'occhio
    ptr.x+=(ptr.tx-ptr.x)*.05;ptr.y+=(ptr.ty-ptr.y)*.05;
    const k0=reduce?1:sm(0,1,cl((T-.3)/2.6)),k=reduce?1:sm(0,1,cl((T-9.0)/2.4));if(k>=1&&!reduce)orbit+=dt*.035;
    const mob=W<=900,a=-.18-.5*k0-.1*k+orbit+ptr.x*.3+user.a+E*.35;
    const r=(14+13*k0-1.5*k)+(mob?12:0)+E*(mob?16:12),y=(24-9*k0-6.5*k)-ptr.y*1.1+E*10,ly=4.2*k0-.4*k+E*5.8;
    cam.position.set(Math.sin(a)*r,y,Math.cos(a)*r);cam.lookAt(0,ly,0);
    if(comp){if(bokeh)bokeh.uniforms.focus.value=cam.position.distanceTo(V(0,ly,0));fin.uniforms.t.value=clock%10;comp.render()}else R.render(scene,cam);
    const ledOn=cl((Tb-6.5)/.8);areas.forEach(a=>{a[0].intensity=a[1]==='led'?ledOn*5:L*3.5});
    const dO=cl(T/.8)*(1-cl((Tb-6.2)/1))*(1-cl(E*4));dimM.opacity=dO*.8;
    const put=(v,el,o)=>{tmp.copy(v).project(cam);if(tmp.z>1||o<=.01){el.style.opacity=0;return}el.style.left=Math.min((tmp.x+1)/2*W,W-170)+'px';el.style.top=Math.max(96,(1-tmp.y)/2*Hh)+'px';el.style.opacity=o};
    dims.forEach((d,i)=>put(d[0],dEl[i],W<=900?0:dO));
    tagA.forEach((v,i)=>{tmp.copy(v);tmp.y+=E*i*2.3;put(tmp.clone(),tEl[i],sm(.35+i*.08,.6+i*.08,E))});
    prodSpin(dt);partners(T,Tb,E,dt,clock,put);
  }
  stand.traverse(o=>{if(o.isLineSegments||o.isSprite||(o.isMesh&&o.material&&!Array.isArray(o.material)&&(o.material.blending===THREE.AdditiveBlending||(o.material.userData&&o.material.userData.keep))))noAO.push(o)});scene.children.forEach(o=>{if(o.isLineSegments)noAO.push(o)});
  /* rete dei partner: Jecta sceglie, i partner costruiscono */
  const PN=I.three.partners.map((q,i)=>[q[0],q[1],i]).map((q,i)=>{
    const ps=P.filter(x=>x.layer===q[2]),th=2.05+(i-2.5)*.46;
    return{n:q[0],job:q[1],L:q[2],t0:Math.min(...ps.map(x=>x.d)),t1:Math.max(...ps.map(x=>x.d+x.dur)),pos:V(Math.sin(th)*10.5,4.8+(i%2)*1.6,Math.cos(th)*10.5),sel:1.75+i*.24,st:null}});
  const HUB=V(0,9.2,0),nodeG=new THREE.Group();scene.add(nodeG);
  const mkOrb=(r,col)=>{const g=new THREE.Group(),core=M(new THREE.SphereGeometry(r,32,20),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0,toneMapped:false})),ring=M(new THREE.TorusGeometry(r*1.8,r*.05,8,72),new THREE.MeshBasicMaterial({color:0x93a3ff,transparent:true,opacity:0,toneMapped:false})),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glT,color:col,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(r*8);g.add(core,ring,halo);g.userData={core,ring,halo};return g};
  const lnM=()=>new THREE.LineBasicMaterial({color:0x93a3ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const hub=mkOrb(.5,0xffffff);hub.position.copy(HUB);nodeG.add(hub);
  PN.forEach(p=>{p.orb=mkOrb(.28,0x4361ff);p.orb.position.copy(p.pos);nodeG.add(p.orb);
    p.hl=new THREE.Line(new THREE.BufferGeometry().setFromPoints([HUB,HUB.clone()]),lnM());nodeG.add(p.hl);
    const tg=tagA[p.L].clone(),mid=p.pos.clone().add(tg).multiplyScalar(.5);mid.y+=2.4;p.curve=new THREE.QuadraticBezierCurve3(p.pos.clone(),mid,tg);
    p.bl=new THREE.Line(new THREE.BufferGeometry().setFromPoints(p.curve.getPoints(60)),lnM());p.bl.geometry.setDrawRange(0,0);nodeG.add(p.bl);
    p.pk=[0,1,2,3,4].map(()=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glT,color:0xc9d2ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));sp.scale.setScalar(.6);nodeG.add(sp);return sp})});
  nodeG.traverse(o=>{if(o.isMesh||o.isSprite||o.isLine)noAO.push(o)});
  $('#pn').innerHTML=PN.map(p=>`<span><b>${p.n}</b><em></em></span>`).join('')+`<span class="hubl"><b>Jecta Media</b><em>${I.three.hub}</em></span><span class="idea"><b>${I.three.idea}</b><em>${I.three.idea_sub}</em></span>`;
  const pnEl=$$('#pn span');PN.forEach((p,i)=>p.el=pnEl[i]);const hubEl=pnEl[6],ideaEl=pnEl[7];
  const setOrb=(o,v,pl,clock)=>{const u=o.userData;u.core.material.opacity=v;u.ring.material.opacity=v*.7;u.halo.material.opacity=v*(.3+.3*pl);u.ring.rotation.set(1.25,0,clock*.7);o.scale.setScalar(.5+.5*ease(Math.min(1,v)))};
  function partners(T,Tb,E,dt,clock,put){
    const fo=1-cl(E*3),hv=sm(.9,1.6,T)*fo;
    setOrb(hub,hv,.5+.5*Math.sin(clock*2.2),clock);
    PN.forEach(p=>{
      const sv=ease(cl((T-p.sel)/.45)),a=p.hl.geometry.attributes.position;a.setXYZ(1,HUB.x+(p.pos.x-HUB.x)*sv,HUB.y+(p.pos.y-HUB.y)*sv,HUB.z+(p.pos.z-HUB.z)*sv);a.needsUpdate=true;
      const work=Tb>=p.t0-.35&&Tb<=p.t1+.15,done=Tb>p.t1+.15,nv=cl((T-p.sel-.3)/.3)*fo;
      p.hl.material.opacity=sv*fo*(work?.95:.4);
      setOrb(p.orb,nv,work?.5+.5*Math.sin(clock*9):.15,clock);p.orb.userData.core.material.color.setHex(work?0xffffff:done?0x93a3ff:0x4361ff);
      const bp=cl((Tb-(p.t0-.6))/.4);p.bl.geometry.setDrawRange(0,Math.floor(61*bp));p.bl.material.opacity=fo*bp*(work?1:done?.28:0);
      p.pk.forEach((sp,k)=>{if(!work||reduce){sp.material.opacity=0;return}const u=(clock*.8+k/5)%1;p.curve.getPoint(u,sp.position);sp.material.opacity=fo*Math.sin(u*Math.PI)});
      const st=work?I.three.working.replace('{job}',p.job):done?I.three.done:sv>0?I.three.selected:'';
      if(p.st!==st){p.st=st;p.el.querySelector('em').textContent=st;p.el.classList.toggle('on',work);p.el.classList.toggle('ok',done)}
      put(p.pos,p.el,W<=900&&!work?0:nv);
    });
    put(HUB,hubEl,hv);put(V(0,.6,0),ideaEl,sm(.15,.6,T)*(1-sm(1.9,2.7,T))*fo);
  }
  const prodSpin=dt=>{if(prodRef&&!reduce)prodRef.rotation.y+=dt*.5};
  return{frame};
}
// avanzamento
const whoNames=I.three.who,whoEl=$('#who'),phEl=$('#phase'),pct=$('#pct'),pb=$$('#phases b');
function readout(t){
  let i=phaseEnds.findIndex(e=>t<e);if(i<0)i=7;
  phEl.textContent=phaseNames[i];whoEl.textContent=whoNames[i];pct.textContent=Math.round(cl(t/9.3)*100)+'%';
  pb.forEach((b,k)=>{const s=k?phaseEnds[k-1]:0;b.style.transform=`scaleX(${cl((t-s)/(phaseEnds[k]-s))})`});
}
$('#replay').addEventListener('click',()=>{T=0});
const ioH=new IntersectionObserver(es=>{heroVis=es[0].isIntersecting});ioH.observe($('#hero'));
const heroEl=$('#hero'),hcopy=$('#hcopy'),hud=$('#hud'),xp=$('#xp'),lis=$$('#layers li'),hint=$('#hint');
let last=performance.now(),clock=0,started=reduce;
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(heroVis){
    const r=heroEl.getBoundingClientRect(),q=cl(-r.top/Math.max(1,heroEl.offsetHeight-innerHeight));
    const fo=1-sm(.06,.22,q),E=sm(.3,.86,q),xo=sm(.28,.42,q);
    hcopy.style.opacity=fo;hcopy.style.transform=`translateY(${(-(1-fo)*40).toFixed(1)}px)`;hcopy.style.visibility=fo<.01?'hidden':'';
    hud.style.opacity=fo;hud.style.visibility=fo<.01?'hidden':'';hint.style.opacity=fo;
    xp.style.opacity=xo;xp.style.pointerEvents=xo>.5?'auto':'none';lis.forEach((l,i)=>l.classList.toggle('on',E>i/6+.05));
    clock+=dt;if(started)T+=dt;if(three)three.frame(T,clock,E,dt);readout(T);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if(!three){$('#stagewrap').style.background='radial-gradient(circle at 65% 55%,#1b2560,#0b0c0f 60%)'}

/* ---------- intro ---------- */
const loader=$('#loader');
function intro(){
  started=true;
  if(G&&!reduce){
    G.from('#hcopy h1 .w>span',{yPercent:110,rotate:3,duration:1.1,ease:'power4.out',stagger:.06});
    G.from('#hcopy .lead,#hcopy .cta,#readout',{y:30,opacity:0,duration:1,ease:'power3.out',stagger:.12,delay:.35});
    G.from('.nav',{yPercent:-100,duration:.9,ease:'power3.out',delay:.2,clearProps:'transform'});
  }
}
if(G)G.ticker.lagSmoothing(0);
if(!reduce){
  const t0=performance.now(),tick=()=>{const v=Math.min(1,(performance.now()-t0)/1300);$('#lnum').textContent=String(Math.round(v*100)).padStart(3,'0');$('#lbar').style.transform=`scaleX(${v})`;if(v<1)requestAnimationFrame(tick)};tick();
  setTimeout(()=>{loader.style.animation='none';loader.style.transition='transform .9s cubic-bezier(.7,0,.2,1)';loader.style.transform='translateY(-100%)';setTimeout(()=>loader.remove(),950);setTimeout(intro,250)},1400);
}else{loader.remove();started=true}

/* ---------- scroll motion ---------- */
if(G&&ST&&!reduce){
  $$('[data-r]').forEach(el=>G.from(el,{y:50,opacity:0,duration:1.1,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
  if($('#manifesto')){const mtl=G.timeline({scrollTrigger:{trigger:'#manifesto',start:'top top',end:'+=170%',pin:true,scrub:.6}});
    $$('.ml.no span').forEach(sp=>{mtl.to(sp,{'--s':1,duration:1,ease:'power2.inOut'}).to(sp.parentElement,{opacity:.32,duration:.5},'-=.3')});
    mtl.fromTo('.ml.yes',{opacity:.1,y:40},{opacity:1,y:0,stagger:.7,duration:1.1,ease:'power3.out'}).to({},{duration:.6});}
  G.from('.flow .node li',{opacity:0,x:-18,stagger:.07,duration:.6,ease:'power2.out',scrollTrigger:{trigger:'.flow',start:'top 78%',once:true}});
  G.to('#stmt .sw',{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'#stmt',start:'top 80%',end:'bottom 45%',scrub:true}});
  const mq=$('.marq');let sk=0;
  ST.create({onUpdate:s=>{sk=cl(s.getVelocity()/-260,-8,8)}});
  G.ticker.add(()=>{sk*=.9;mq.style.transform=`skewX(${sk.toFixed(2)}deg)`});
  const mm=G.matchMedia();
  mm.add('(min-width: 901px)',()=>{
    const tr=$('#track'),dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
    G.to(tr,{x:()=>(document.dir==='rtl'?1:-1)*dist(),ease:'none',scrollTrigger:{trigger:'#metodo',pin:true,scrub:1,start:'top top',end:()=>'+='+dist(),invalidateOnRefresh:true,onUpdate:s=>$('#pbar').style.transform=`scaleX(${s.progress})`}});
  });
  $$('.step').forEach(s=>{const paths=s.querySelectorAll('.ic svg *');G.fromTo(paths,{strokeDashoffset:400},{strokeDashoffset:0,duration:1.8,ease:'power2.out',stagger:.08,scrollTrigger:{trigger:'#metodo',start:'top 70%',once:true}})});
  // nav
  let ly=0;ST.create({onUpdate:()=>{const y=scrollY,n=$('#nav');n.classList.toggle('solid',y>40);n.classList.toggle('hide',y>ly&&y>400);ly=y}});
  addEventListener('load',()=>ST.refresh());
}else{
  addEventListener('scroll',()=>$('#nav').classList.toggle('solid',scrollY>40),{passive:true});
}

/* ---------- card tilt, magnetic, cursor ---------- */
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
if(fine&&!reduce){
  $$('.card').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform=`rotateX(${(.5-y)*10}deg) rotateY(${(x-.5)*12}deg)`;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});
    c.addEventListener('pointerleave',()=>{c.style.transform=''});
  });
  $$('.mag').forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.22}px,${(e.clientY-r.top-r.height/2)*.3}px)`});
    b.addEventListener('pointerleave',()=>{b.style.transform='';b.style.transition='transform .5s cubic-bezier(.2,.7,.2,1),background .3s,border-color .3s,color .3s'});
  });
  const c1=$('#cur'),c2=$('#cur2');let cx=innerWidth/2,cy=innerHeight/2,rx=cx,ry=cy;
  addEventListener('pointermove',e=>{cx=e.clientX;cy=e.clientY;c1.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`});
  const cl2=()=>{rx+=(cx-rx)*.16;ry+=(cy-ry)*.16;c2.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`;requestAnimationFrame(cl2)};cl2();
  document.addEventListener('pointerover',e=>c2.classList.toggle('big',!!e.target.closest('a,button,summary,.card,.type,input,select,textarea')));
}

/* ---------- network ---------- */
const nc=$('#net'),nx=nc.getContext('2d');
const hubN=I.network.hubs;
const hubs=hubN.map((n,i)=>{const ph=Math.acos(1-2*(i+.5)/6),th=Math.PI*(1+Math.sqrt(5))*i;return{n,x:Math.sin(ph)*Math.cos(th),y:Math.cos(ph),z:Math.sin(ph)*Math.sin(th)}});
let ns=11;const nr=()=>(ns=ns*16807%2147483647)/2147483647;
const kids=[];hubs.forEach((h,hi)=>{for(let k=0;k<9;k++){let x=h.x+(nr()-.5)*.8,y=h.y+(nr()-.5)*.8,z=h.z+(nr()-.5)*.8;const l=Math.hypot(x,y,z)/(1.35+nr()*.25);kids.push({hi,x:x/l,y:y/l,z:z/l})}});
const pulses=Array.from({length:14},()=>({h:Math.floor(nr()*6),p:nr(),v:.25+nr()*.35}));
let nW=0,nH=0,nVis=false,npx=0,npy=0;
const nsize=()=>{const d=Math.min(devicePixelRatio,2);nW=nc.clientWidth;nH=nc.clientHeight;nc.width=nW*d;nc.height=nH*d;nx.setTransform(d,0,0,d,0,0)};
const roN=new ResizeObserver(nsize);roN.observe(nc);nsize();
new IntersectionObserver(es=>{nVis=es[0].isIntersecting}).observe(nc);
nc.parentElement.addEventListener('pointermove',e=>{const r=nc.getBoundingClientRect();npx=(e.clientX-r.left)/r.width-.5;npy=(e.clientY-r.top)/r.height-.5});
let nt=0;
function proj(p,ry,rx){const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);let x=p.x*cy-p.z*sy,z=p.x*sy+p.z*cy,y=p.y*cx-z*sx;z=p.y*sx+z*cx;const R=Math.min(nW,nH)*(nW<520?.23:.3),f=3.4/(3.4+z);return{x:nW/2+x*R*f,y:nH/2+y*R*f,f,z}}
function net(){
  requestAnimationFrame(net);if(!nVis&&nt>0)return;nt+=reduce?0:.016;
  const ry=nt*.18+npx*1.2,rx=.25+npy*.8;nx.clearRect(0,0,nW,nH);
  const H2=hubs.map(h=>proj(h,ry,rx)),K=kids.map(k=>proj(k,ry,rx)),C={x:nW/2,y:nH/2};
  nx.lineWidth=1;
  K.forEach((k,i)=>{const h=H2[kids[i].hi];nx.strokeStyle=`rgba(147,163,255,${.08+.18*k.f**3})`;nx.beginPath();nx.moveTo(h.x,h.y);nx.lineTo(k.x,k.y);nx.stroke()});
  H2.forEach(h=>{nx.strokeStyle=`rgba(67,97,255,${.25+.45*h.f**2})`;nx.lineWidth=1.5;nx.beginPath();nx.moveTo(C.x,C.y);nx.lineTo(h.x,h.y);nx.stroke()});
  pulses.forEach(p=>{p.p+=p.v*.016*(reduce?0:1);if(p.p>1){p.p=0;p.h=Math.floor(nr()*6)}const h=H2[p.h],x=C.x+(h.x-C.x)*p.p,y=C.y+(h.y-C.y)*p.p;nx.fillStyle='#fff';nx.beginPath();nx.arc(x,y,2.2,0,7);nx.fill();nx.fillStyle='rgba(147,163,255,.25)';nx.beginPath();nx.arc(x,y,6,0,7);nx.fill()});
  K.forEach(k=>{nx.fillStyle=`rgba(220,226,255,${.25+.6*k.f**3})`;nx.beginPath();nx.arc(k.x,k.y,1.6*k.f+.6,0,7);nx.fill()});
  const g=nx.createRadialGradient(C.x,C.y,0,C.x,C.y,70);g.addColorStop(0,'rgba(67,97,255,.45)');g.addColorStop(1,'rgba(67,97,255,0)');nx.fillStyle=g;nx.fillRect(C.x-70,C.y-70,140,140);
  nx.fillStyle='#4361ff';nx.beginPath();nx.arc(C.x,C.y,26,0,7);nx.fill();nx.fillStyle='#fff';nx.font='800 24px Archivo, Arial';nx.textAlign='center';nx.textBaseline='middle';nx.fillText('J',C.x+1,C.y+1);
  H2.map((h,i)=>({h,i})).sort((a,b)=>b.h.z-a.h.z).forEach(({h,i})=>{
    nx.fillStyle='#0b0c0f';nx.strokeStyle='#93a3ff';nx.lineWidth=1.5;nx.beginPath();nx.arc(h.x,h.y,7*h.f,0,7);nx.fill();nx.stroke();
    nx.font=`600 ${nW<420?13:14}px Inter, Arial`;nx.textAlign=h.x<C.x?'right':'left';nx.textBaseline='middle';
    const tx=h.x+(h.x<C.x?-14:14);nx.lineWidth=4;nx.strokeStyle='#0d0f16';nx.strokeText(hubN[i],tx,h.y);nx.fillStyle=`rgba(243,241,236,${.45+.55*h.f**2})`;nx.fillText(hubN[i],tx,h.y);
  });
}
net();

document.addEventListener('click',e=>{$$('details.lang[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})});
/* ---------- form ---------- */
const form=$('#form'),F=I.form;
if(form){
form.addEventListener('submit',e=>{
  e.preventDefault();
  const n=$('#f-nome'),m=$('#f-mail');let ok=true;
  [n,m].forEach(f=>{const bad=!f.value.trim()||(f.type==='email'&&!/^\S+@\S+\.\S+$/.test(f.value));f.style.borderColor=bad?'#e5484d':'';if(bad)ok=false});
  if(!ok){$('#fnote').textContent=F.error;$('#fnote').style.color='#c62f34';return}
  $('#fnote').textContent=F.note;$('#fnote').style.color='';
  const L=[[F.name,n.value],[F.company,$('#f-az').value],[F.email,m.value],[F.phone,$('#f-tel').value],[F.type,$('#f-tipo').value],[F.size,$('#f-mq').value&&$('#f-mq').value+' m²'],[F.where,$('#f-dove').value],[F.msg,$('#f-msg').value]].filter(r=>r[1]);
  const body=L.map(r=>r[0]+': '+r[1]).join('\n');$('#sum').textContent=body;$('#sent').classList.add('on');
  location.href='mailto:'+F.to+'?subject='+encodeURIComponent(F.subject+' · '+n.value)+'&body='+encodeURIComponent(body);
});
$('#copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('#sum').textContent);$('#copy').textContent=F.copied}catch(e){$('#copy').textContent=F.copy_fail}});
}
}
