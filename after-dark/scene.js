import * as T from 'three';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT='Outfit,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';

export function makeScene(host,dice){
  const R=new T.WebGLRenderer({antialias:true});
  R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;host.append(R.domElement);
  R.domElement.setAttribute('aria-hidden','true');
  const S=new T.Scene();S.background=new T.Color(0x1a040b);
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.32;
  const cam=new T.PerspectiveCamera(34,1,.1,60);
  const add=(g,m,p=S)=>{const o=new T.Mesh(g,m);p.add(o);return o};

  // table: velvet top, brass rim
  const top=add(new T.CylinderGeometry(4.1,4.1,.3,96),new T.MeshPhysicalMaterial({color:0x7d0a22,roughness:.95,sheen:1,sheenColor:new T.Color(0xff4a63),sheenRoughness:.45,envMapIntensity:.4}));
  top.position.y=-.15;top.receiveShadow=true;
  const brass=new T.MeshStandardMaterial({color:0xd99a4e,metalness:1,roughness:.28,envMapIntensity:2});
  const rim=add(new T.TorusGeometry(4.12,.11,16,128),brass);rim.rotation.x=Math.PI/2;
  const ring=add(new T.TorusGeometry(2.35,.018,8,128),brass);ring.rotation.x=Math.PI/2;ring.position.y=.005;

  const key=new T.SpotLight(0xffd2b0,150,20,.5,.7,2);key.position.set(-2.5,8,2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0005;S.add(key,key.target);
  const glow=new T.PointLight(0xff8a3c,14,7,2);glow.position.set(0,1.4,0);S.add(glow);

  // bottle, lying along +X, neck outward
  const bottle=new T.Group();S.add(bottle);
  const lathe=a=>new T.LatheGeometry(a.map(p=>new T.Vector2(p[0],p[1])),48);
  const body=new T.Group();body.rotation.z=-Math.PI/2;body.position.y=.47;bottle.add(body);
  const glass=add(lathe([[0,-1.5],[.36,-1.5],[.45,-1.42],[.46,-1.2],[.46,.1],[.43,.32],[.3,.58],[.19,.78],[.165,1],[.165,1.52],[.2,1.54],[.2,1.64],[.15,1.66]]),new T.MeshPhysicalMaterial({color:0x2f6b3a,roughness:.06,transparent:true,opacity:.72,clearcoat:1,envMapIntensity:3,side:T.DoubleSide}),body);glass.castShadow=true;
  add(lathe([[0,-1.42],[.38,-1.4],[.4,-1.2],[.4,.08],[.36,.3],[.22,.55],[0,.6]]),new T.MeshStandardMaterial({color:0x4a0212,roughness:.3}),body);
  const foil=add(lathe([[.175,1.05],[.18,1.1],[.18,1.5],[.215,1.53],[.215,1.66],[0,1.68]]),brass,body);foil.castShadow=true;
  const lc=canvas(512,400),lx=lc.getContext('2d');lx.fillStyle='#ffe9e0';lx.fillRect(0,0,512,400);lx.fillStyle='#c4122f';lx.fillRect(0,18,512,8);lx.fillRect(0,374,512,8);lx.textAlign='center';lx.textBaseline='middle';lx.font='700 150px "Songti SC","Noto Serif SC","Noto Serif CJK SC",serif';lx.translate(256,200);lx.rotate(-Math.PI/2);lx.fillText('微醺',0,0);
  const lab=add(new T.CylinderGeometry(.468,.468,.95,48,1,true,-1.3,2.6),new T.MeshStandardMaterial({map:tex(lc),roughness:.7}),body);lab.position.y=-.6;lab.rotation.y=-Math.PI/2;

  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
  function fit(x,s,max,size,w){do x.font=w+' '+size+'px '+FONT;while(x.measureText(s).width>max&&(size-=4)>20)}

  // dice
  const face=(p,bg,ink)=>{const c=canvas(256,256),x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,256);x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';fit(x,p[1],210,86,600);x.fillText(p[1],128,104);fit(x,p[0],206,46,600);x.fillText(p[0],128,186);return new T.MeshPhysicalMaterial({map:tex(c),roughness:.25,clearcoat:1,envMapIntensity:1.6})};
  const mk=(f,bg,ink)=>{const d=add(new RoundedBoxGeometry(1.5,1.5,1.5,5,.17),f.map(p=>face(p,bg,ink)));d.castShadow=true;d.visible=false;return d};
  const dA=mk(dice.a,'#e0173b','#fff'),dB=mk(dice.b,'#ffe9e0','#7d0a22');
  const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),neg=v=>v.clone().negate();
  const sides=[[X,Y],[neg(X),Y],[Y,neg(Z)],[neg(Y),Z],[Z,Y],[neg(Z),Y]];
  const basis=(n,u)=>new T.Matrix4().makeBasis(u.clone().cross(n),u,n);
  const faceUp=i=>new T.Quaternion().setFromRotationMatrix(basis(Y,neg(Z)).multiply(basis(...sides[i]).invert()));

  // players as candles
  const ps=new T.Group();S.add(ps);let seats=[],hot=-1;
  const wax=new T.MeshStandardMaterial({color:0xffe2cc,roughness:.55,emissive:0xff6a2a,emissiveIntensity:.25});
  const gc=canvas(128,128),gx=gc.getContext('2d'),gr=gx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,190,110,.9)');gr.addColorStop(.25,'rgba(255,130,50,.35)');gr.addColorStop(1,'rgba(255,90,30,0)');gx.fillStyle=gr;gx.fillRect(0,0,128,128);const haloT=tex(gc);
  const flameG=lathe([[0,0],[.07,.06],[.085,.14],[.05,.27],[0,.42]]),flameM=new T.MeshBasicMaterial({color:0xffd58a,toneMapped:false}),waxG=new T.CylinderGeometry(.19,.21,.55,24),dishG=new T.CylinderGeometry(.34,.28,.07,32);
  const angle=(i,n)=>Math.PI/2+i*2*Math.PI/n+(n===2?Math.PI/2:0);
  function setPlayers(names){
    ps.traverse(o=>{if(o.userData.own){o.material.map.dispose();o.material.dispose()}});ps.clear();hot=-1;
    seats=names.map((n,i)=>{
      const g=new T.Group(),a=angle(i,names.length);g.position.set(Math.cos(a)*3.25,0,Math.sin(a)*3.25);ps.add(g);
      const ds=add(dishG,brass,g);ds.position.y=.035;const w=add(waxG,wax,g);w.position.y=.33;w.castShadow=true;
      const f=add(flameG,flameM,g);f.position.y=.63;
      const h=new T.Sprite(new T.SpriteMaterial({map:haloT,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));h.position.y=.8;g.add(h);
      const c=canvas(384,96),x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';fit(x,n,360,58,600);x.lineWidth=12;x.lineJoin='round';x.strokeStyle='#1a040b';x.strokeText(n,192,50);x.fillStyle='#fff';x.fillText(n,192,50);
      const s=new T.Sprite(new T.SpriteMaterial({map:tex(c),depthTest:false}));s.userData.own=1;s.scale.set(2,.5,1);s.position.y=1.42;s.renderOrder=5;g.add(s);
      return{g,f,h,k:i*1.7}});
  }

  // tweens, driven by the render clock
  const tw=new Set(),tween=(sec,fn)=>new Promise(r=>tw.add({t:0,sec:calm?Math.min(sec,.15):sec,fn,r}));
  const mod=v=>((v%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
  function spin(i){
    hot=-1;const n=seats.length,from=bottle.rotation.y,to=-angle(i,n)+(Math.random()-.5)*(2*Math.PI/n)*.45;
    const d=mod(to-from)+2*Math.PI*(4+Math.floor(Math.random()*2));
    return tween(4.2,k=>{bottle.rotation.y=from+d*(1-(1-k)**3.4)}).then(()=>{hot=i});
  }
  const out=k=>1-(1-k)**3;
  function roll(a,b){
    const go=(d,i,x,z,dl)=>{const q=faceUp(i),yaw=new T.Quaternion().setFromAxisAngle(Y,(Math.random()-.5)*.3),end=yaw.multiply(q),ax=new T.Vector3(Math.random()+.4,Math.random()-.5,-Math.random()-.4).normalize(),r=new T.Quaternion();d.visible=true;
      return tween(1.5+dl,k=>{const e=out(k);d.position.set(x*e+(x-3.5)*(1-e),.76+Math.abs(Math.cos(k*Math.PI*3.5))*3.4*(1-k)**1.8,z*e+(z+3)*(1-e));d.quaternion.copy(r.setFromAxisAngle(ax,(1-e)*15)).multiply(end)})};
    bottle.visible=false;return Promise.all([go(dA,a,-.95,.15,0),go(dB,b,.95,.15,.25)]);
  }
  function clear(){dA.visible=dB.visible=false;bottle.visible=true}

  function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;
    const t=Math.tan(cam.fov*Math.PI/360),dist=Math.max(4.6/(t*cam.aspect),4.1/t)+1.2;cam.position.set(0,dist*.8,dist*.6);cam.lookAt(0,.25,0);cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(size);ro.observe(host);size();
  const ck=new T.Clock(),gp=new T.Vector3();
  R.setAnimationLoop(()=>{const dt=Math.min(ck.getDelta(),.05),t=ck.elapsedTime;
    for(const w of[...tw]){w.t+=dt;const k=Math.min(1,w.t/w.sec);w.fn(k);if(k===1){tw.delete(w);w.r()}}
    seats.forEach((s,i)=>{const on=i===hot,b=on?1.7:1,fl=calm?0:Math.sin(t*9+s.k)*.08+Math.sin(t*23+s.k*2)*.05;s.f.scale.set(b*(1-fl*.5),b*(1+fl),b*(1-fl*.5));s.h.scale.setScalar((on?3:1.5)*(1+fl*.4))});
    if(hot>=0)gp.copy(seats[hot].g.position).multiplyScalar(.85).setY(1.3);else gp.set(0,1.6,0);
    glow.position.lerp(gp,Math.min(1,dt*5));glow.intensity=(hot>=0?26:12)*(1+(calm?0:Math.sin(t*11)*.06));
    R.render(S,cam)});
  return{setPlayers,spin,roll,clear};
}
