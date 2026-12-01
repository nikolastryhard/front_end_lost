const $=id=>document.getElementById(id),GX=30,GY=22,SX=2600,SY=600,W=GX*200,H=GY*200,DAY=600;
const S=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
let cfg=Object.assign({vol:.5,speed:1,res:800},S('lc_cfg')||{}),me=null,g=null,scr='auth',back='menu',looping=false,AC;
const K={},J={x:0,y:0},touchUI=matchMedia('(pointer:coarse)').matches;
const T={comida:{n:'Comida',w:1,c:0,i:'🥫',d:'Restaura 40 de fome.'},agua:{n:'Água',w:1,c:0,i:'💧',d:'Restaura 40 de sede.'},medkit:{n:'Kit médico',w:1,c:0,i:'🩹',d:'Recupera 35 de vida. Espera de 10 s entre usos.'},ferramenta:{n:'Ferramenta',w:3,c:2,i:'🔧',d:'Aumenta a mochila em 5 kg.'},municao:{n:'Munição',w:1,c:2,i:'🔸',d:'Pente de 6 balas. Recarregue com R.'},bastao:{n:'Bastão',w:2,c:1,wp:1,dm:16,rg:38,cd:.45,d:'Corpo a corpo, sem munição.'},faca:{n:'Facão',w:1,c:1,wp:1,dm:24,rg:34,cd:.28,d:'Corpo a corpo rápido e leve.'},pistola:{n:'Pistola',w:2,c:1,wp:1,dm:26,rg:280,cd:.32,mg:8,rl:1,ac:.04,f:320,d:'Equilibrada e precisa.'},revolver:{n:'Revólver',w:2,c:1,wp:1,dm:50,rg:300,cd:.7,mg:6,rl:1.6,ac:.025,f:250,d:'Muito dano, cadência lenta.'},espingarda:{n:'Espingarda',w:3,c:1,wp:1,dm:22,rg:150,cd:.85,mg:4,sp:1,rl:1.4,ac:.1,f:170,d:'Dano em cone a curta distância.'},smg:{n:'Submetralhadora',w:3,c:1,wp:1,dm:11,rg:230,cd:.09,mg:20,rl:1.5,ac:.14,f:380,d:'Rajada rápida, menos precisa.'},rifle:{n:'Rifle',w:4,c:1,wp:1,dm:65,rg:520,cd:1.05,mg:5,rl:1.9,ac:.008,f:200,d:'Longo alcance e alta precisão.'}};
const CN=['Bolso frontal: consumíveis','Compartimento principal: armas','Bolso lateral: equipamento'];
const COL={comida:'#f2a93b',agua:'#4aa3ff',ferramenta:'#e5484d',medkit:'#ff5a5f',municao:'#d9c25a',bastao:'#a9743f',pistola:'#c8ced8',espingarda:'#b58a5a',faca:'#c8ced8',revolver:'#aab1bd',smg:'#8a929e',rifle:'#8a5a2b',vida:'#e5484d'};
const ICO={
medkit:'<rect x="6" y="14" width="36" height="27" rx="4" fill="#e8ecef"/><rect x="6" y="14" width="36" height="7" rx="3" fill="#c9d0d6"/><path d="M17 14v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" fill="none" stroke="#8a929e" stroke-width="3"/><rect x="21" y="23" width="6" height="14" fill="#d63a3f"/><rect x="17" y="27" width="14" height="6" fill="#d63a3f"/>',
comida:'<ellipse cx="24" cy="40" rx="12" ry="3" fill="#9aa1ac"/><rect x="12" y="14" width="24" height="26" fill="#c9ced6"/><rect x="12" y="21" width="24" height="12" fill="#d9482b"/><circle cx="24" cy="27" r="4" fill="#ffd58a"/><ellipse cx="24" cy="14" rx="12" ry="3" fill="#eef0f4"/>',
agua:'<path d="M20 10h8v5l5 6v19a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V21l5-6z" fill="#4aa3ff"/><rect x="15" y="27" width="18" height="8" fill="#fff" opacity=".55"/><rect x="19" y="4" width="10" height="6" rx="1" fill="#f2f4f8"/><path d="M18 22v14" stroke="#fff" opacity=".5" stroke-width="2"/>',
ferramenta:'<rect x="5" y="20" width="38" height="22" rx="3" fill="#c23a2c"/><rect x="5" y="20" width="38" height="8" rx="3" fill="#9a2a20"/><path d="M16 20v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" fill="none" stroke="#2b2f36" stroke-width="3"/><rect x="20" y="25" width="8" height="7" rx="1" fill="#e6c25a" stroke="#7a5c14"/><rect x="5" y="34" width="38" height="2" fill="#00000030"/><g fill="#aab3c0"><rect x="6" y="21" width="4" height="4"/><rect x="38" y="21" width="4" height="4"/><rect x="6" y="37" width="4" height="4"/><rect x="38" y="37" width="4" height="4"/></g>',
municao:'<rect x="5" y="16" width="38" height="24" rx="2" fill="#5c6b3a"/><rect x="4" y="12" width="40" height="8" rx="2" fill="#48552f"/><rect x="5" y="27" width="38" height="4" fill="#e6c25a"/><path d="M17 12v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" fill="none" stroke="#23281a" stroke-width="3"/><rect x="20" y="20" width="8" height="5" rx="1" fill="#2b2f36"/><g fill="#b98a2a"><rect x="9" y="33" width="3" height="5"/><rect x="14" y="33" width="3" height="5"/><rect x="31" y="33" width="3" height="5"/><rect x="36" y="33" width="3" height="5"/></g>',
bastao:'<g transform="rotate(-45 24 24)"><rect x="1" y="21" width="16" height="6" rx="2" fill="#2a2013"/><path d="M4 21v6M8 21v6M12 21v6" stroke="#c9a85a" stroke-width="1.5"/><path d="M17 22l14-2v8l-14-2z" fill="#a9743f"/><rect x="30" y="17" width="15" height="14" rx="4" fill="#8a5a2b"/><rect x="33" y="17" width="3" height="14" fill="#8b95a2"/><rect x="40" y="17" width="2.5" height="14" fill="#8b95a2"/><g fill="#d6dbe2"><path d="M37 17l1.5-4 1.5 4z"/><path d="M37 31l1.5 4 1.5-4z"/><path d="M43 17l1.2-3 1.2 3z"/></g></g>',
faca:'<polygon points="12,36 36,8 42,13 22,42" fill="#c8ced8"/><polygon points="5,39 12,36 22,42 12,46" fill="#5a3b1e"/>',
pistola:'<rect x="6" y="12" width="36" height="10" rx="2" fill="#c8ced8"/><rect x="9" y="21" width="10" height="19" rx="2" fill="#3a3d44" transform="rotate(-10 14 30)"/><path d="M20 22h8v5h-8z" fill="#8a929e"/>',
revolver:'<rect x="18" y="12" width="26" height="6" fill="#c8ced8"/><circle cx="20" cy="20" r="8" fill="#aab1bd"/><rect x="6" y="14" width="14" height="8" fill="#aab1bd"/><rect x="6" y="24" width="9" height="17" rx="2" fill="#7a4a25" transform="rotate(-14 10 32)"/>',
espingarda:'<rect x="16" y="15" width="30" height="5" fill="#c8ced8"/><rect x="16" y="20" width="22" height="4" fill="#8a929e"/><path d="M3 22l13-7v10l-9 6z" fill="#8a5a2b"/><rect x="26" y="24" width="10" height="3" fill="#8a5a2b"/>',
smg:'<rect x="6" y="13" width="32" height="10" rx="2" fill="#aeb5c0"/><rect x="38" y="16" width="8" height="4" fill="#8a929e"/><rect x="20" y="23" width="6" height="18" fill="#3a3d44"/><rect x="9" y="23" width="7" height="11" rx="2" fill="#3a3d44" transform="rotate(-10 12 28)"/>',
rifle:'<rect x="14" y="21" width="32" height="4" fill="#c8ced8"/><rect x="20" y="14" width="14" height="5" rx="2" fill="#3a3d44"/><path d="M2 23l12-2v9L5 34z" fill="#8a5a2b"/><rect x="15" y="25" width="16" height="6" fill="#8a5a2b"/>',
vida:'<path d="M24 41C5 28 8 11 18 11c4 0 6 3 6 5 0-2 2-5 6-5 10 0 13 17-6 30z" fill="#e5484d"/>'};
const Wd=[26,45,30],Dk=[220,10,22],Mt=[215,10,55],WM={bastao:[[-11,7,3.4,0,3.4,[28,25,16]],[-9,1,3.8,0,3.6,[40,50,50]],[-6.5,1,3.8,0,3.6,[40,50,50]],[-4,13,4,0,4,Wd],[9,7,5.6,-.4,4.6,[26,40,24]],[9,1.6,6,-.6,4.8,[215,10,55]],[12,1,1.4,4.6,6.4,[215,10,80]],[14.5,1,1.4,4.6,6.4,[215,10,80]]],faca:[[-6,14,3,0,2,[210,8,72]],[-11,5,3.5,0,3,Dk]],pistola:[[-6,12,4,3,4,Mt],[-6,4,4,0,3,Dk]],revolver:[[-3,13,3,4,3,Mt],[-7,6,5,2,5,Mt],[-8,4,4,0,3,Wd]],espingarda:[[-2,14,3,3,3,Mt],[-13,14,4,1,4,Wd]],smg:[[-4,14,4,3,4,[215,8,38]],[-1,5,4,0,4,Dk],[-8,4,4,1,3,Dk]],rifle:[[-2,18,3,4,3,Mt],[-14,13,4,1,5,Wd],[-8,5,3,7,2,Dk]]},GR={bastao:8,faca:8.5,pistola:4,revolver:6,espingarda:5,smg:-1.5,rifle:6.5},TH={smg:1,espingarda:1,rifle:1},IT={
ferramenta:(x,y,z)=>{box(x-8,y-5,16,10,z+8,[4,68,40],z);box(x-8.4,y-5.4,16.8,10.8,z+11,[4,68,28],z+8);box(x-2,y+5.4,4,.8,z+10,[45,80,62],z+6);box(x-5,y-1,1.6,2,z+15,[0,0,25],z+11);box(x+3.4,y-1,1.6,2,z+15,[0,0,25],z+11);box(x-5,y-1,10,2,z+16,[0,0,32],z+14.4)},
municao:(x,y,z)=>{box(x-7,y-4.5,14,9,z+8,[75,32,28],z);box(x-7.5,y-5,15,10,z+11,[75,30,20],z+8);box(x-7.6,y-5.1,15.2,10.2,z+6,[48,90,55],z+4);box(x-3,y-1,6,2,z+14,[0,0,18],z+11);box(x-2,y+5,4,.8,z+9,[0,0,60],z+5)}};
const ic=t=>`<svg class="ic" viewBox="0 0 48 48">${ICO[t]}</svg>`,st=t=>{const w=T[t];return w.wp?(w.mg?`Dano ${w.dm} · Alcance ${w.rg} · ${(1/w.cd).toFixed(1)} tiros/s · Pente ${w.mg} · Recarga ${w.rl}s · Precisão ${Math.round((1-w.ac*4)*100)}%`:`Dano ${w.dm} · Alcance ${w.rg} · ${(1/w.cd).toFixed(1)} golpes/s`):''};

const API_BASE = '/api';
let saveRequest = Promise.resolve();
async function api(path, options={}) {
  const headers = {'Content-Type':'application/json', ...(options.headers||{})};
  if (me && me.token) headers.Authorization = `Bearer ${me.token}`;
  const response = await fetch(API_BASE + path, {...options, headers});
  const data = await response.json().catch(()=>({erro:'Resposta inválida do servidor'}));
  if (!response.ok) throw new Error(data.erro || 'Não foi possível concluir a operação.');
  return data;
}
function applyPlayer(data) {
  me = {
    id:data.id, email:data.email, n:data.nickname,
    token:data.token || (me && me.token),
    st:{w:Number(data.wins||0),l:Number(data.losses||0),best:Number(data.best_day||0)},
    sv:data.save_data || null
  };
  mk = String(me.id);
}
function show(id){document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id===id));scr=id;if(id=='cfg'){$('cv1').value=cfg.vol;$('cv2').value=cfg.speed;$('cv3').value=cfg.res}}
function beep(f,d=.1){if(!cfg.vol)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),v=AC.createGain();o.frequency.value=f;v.gain.value=cfg.vol*.15;o.connect(v);v.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const err=m=>{$('er').textContent=m};
async function doAuth(reg){
  const e=$('em').value.trim().toLowerCase(),p=$('pw').value,n=$('nk').value.trim();
  if(!e||!p)return err('Preencha e-mail e senha.');
  if(reg && (!n || p.length<6))return err('Informe nickname e senha com 6+ caracteres.');
  const buttons=[$('bLogin'),$('bReg')];buttons.forEach(b=>b.disabled=true);
  err('Conectando ao servidor...');
  try {
    const data=await api(reg?'/auth/register':'/auth/login',{
      method:'POST',body:JSON.stringify(reg?{email:e,password:p,nickname:n}:{email:e,password:p})
    });
    applyPlayer(data);err('');$('pw').value='';toMenu();
  } catch(error) { err(error.message); }
  finally {buttons.forEach(b=>b.disabled=false);}
}
function logout(){
  saveGame();
  me=null;mk=null;g=null;
  $('pw').value='';err('');show('auth');
}
function toMenu(){
  saveGame();g=null;
  const s=me.st;
  $('mn').innerHTML=`<b class="hi">Olá, ${String(me.n).replace(/[<>&]/g,'')}!</b><div class="stats"><div><b>${s.w}</b><small>Vitórias</small></div><div><b>${s.l}</b><small>Derrotas</small></div><div><b>${s.best}</b><small>Melhor dia</small></div></div>${me.sv?'<button onclick="start(1)">Continuar (dia '+(Math.floor(me.sv.t/DAY)+1)+')</button>':''}<button ${me.sv?'class="g" ':''}onclick="start()">Novo jogo</button><button class="g" onclick="back='menu';show('cfg')">Configurações</button><button class="g" onclick="logout()">Sair</button>`;
  show('menu');
}
function saveCfg(){cfg={vol:+$('cv1').value,speed:+$('cv2').value,res:+$('cv3').value};S('lc_cfg',cfg);sizeCv();show(back);if(back=='game')kick()}
function sizeCv(){const c=$('cv');c.width=cfg.res;c.height=Math.round(cfg.res*.625)}
const B=[],ZM=[],PO=[],BC={},kd=(i,j)=>{const h=(i*7+j*13)%10;if(i>=19&&j>=14)return 4;if(i>=11&&i<=17&&j>=1&&j<=3)return(i*3+j)%4?0:1;if(j<5)return h<6?1:0;if(i>=8&&i<=17&&j>=6&&j<=12)return h<5?2:h<8?0:3;if(i<8&&j>=9)return h<6?3:1;return h<3?1:h==3?2:h==4?3:0};
for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const k=kd(i,j),a=BC[i+','+j]=[];ZM[j*GX+i]=k;if(k>1)PO.push([i,j]);if(k==4){if(i==19&&j!=16){const w={x:i*200+8,y:j*200,w:8,h:200,i,j,c:'hsl(40,6%,32%)',z:34,wl:1};B.push(w);a.push(w)}if(j==14&&i!=23){const w={x:i*200,y:j*200+8,w:200,h:8,i,j,c:'hsl(40,6%,32%)',z:34,wl:1};B.push(w);a.push(w)}}
 if(k==1){for(let n=0;n<7;n++){const t={x:i*200+30+(i*31+j*17+n*53)%130,y:j*200+30+(i*13+j*29+n*71)%130,w:10,h:10,tr:1,z:34+n%3*10,i,j,c:'hsl(28,40%,25%)'};B.push(t);a.push(t)}continue}
 if(k==0&&(i*7+j*3)%10<3)continue;
 const b={x:i*200+40,y:j*200+40,w:120,h:120,i,j,c:k==4?`hsl(95,14%,${24+(i+j)%3*4}%)`:k==2?`hsl(${(i*j*7)%20},22%,${18+(i+j)%3*4}%)`:k==3?`hsl(35,8%,${26+(i+j)%3*4}%)`:`hsl(${210+(i*j*13)%40},12%,${22+((i+j)%3)*5}%)`};
 if(k!=3){b.w=96+(i*7+j*3)%25;b.h=94+(i*5+j*11)%27}if(k==3){b.h=70+(i*5)%40;b.z=38}else if(k==2)b.z=95+(i+j)%3*15;else if(k==4)b.z=48+(i*3+j)%3*10;B.push(b);a.push(b)}
const bl=(x,y)=>g&&g.in?g.in.w:BC[(x/200|0)+','+(y/200|0)]||[],hit=(x,y,r)=>x<r||y<r||x>W-r||y>H-r||bl(x,y).some(b=>x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r);
const blk=(x,y)=>bl(x,y).some(b=>!b.tr&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h),los=(x0,y0,x1,y1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/16);for(let i=1;i<n;i++)if(blk(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true};
const WP=['bastao','faca','pistola','revolver','espingarda','smg','rifle'],WW=[[3,3,3,2,2,1,1],[1,1,2,3,3,4,4]],PK=[[.3,.6,.72,.86,.95],[.4,.75,.85,.93,.97],[.1,.2,.3,.5,.62],[.25,.5,.66,.8,.9],[.12,.24,.3,.55,.72]],zn=(x,y)=>ZM[(y/200|0)*GX+(x/200|0)]||0;
const TR=[['comida','agua','comida','agua','bastao','faca'],['municao','ferramenta','municao','pistola'],['medkit','revolver','espingarda','smg','medkit'],['rifle','smg','medkit']],PC=[[.62,.9,.985],[.7,.93,.99],[.5,.82,.97],[.55,.85,.975],[.5,.8,.94]];
const pick=z=>{const r=Math.random(),t=PC[z||0],k=t.findIndex(v=>r<v);return TR[k<0?3:k][Math.random()*TR[k<0?3:k].length|0]};
const dens=(x,y)=>((((x/200|0)*73856093)^((y/200|0)*19349663))>>>0)%100/100;function spawn(t,nr){for(let k=0;k<30;k++){const c=!nr&&Math.random()<.25?PO[Math.random()*PO.length|0]:0,x=nr?SX-190+Math.random()*380:c?c[0]*200+Math.random()*200:Math.random()*W,y=nr?SX-190+Math.random()*380:c?c[1]*200+Math.random()*200:Math.random()*H;if(hit(x,y,14))continue;if(!nr&&(dens(x,y)<.55||Math.hypot(x-g.p.x,y-g.p.y)<600||zn(x,y)==4&&Math.random()<.9))continue;g.items.push({x,y,t:t||pick(zn(x,y))});return}}
function start(c){try{AC=AC||new AudioContext();AC.resume()}catch(e){}sizeCv();g={p:{x:SX,y:SY},fx:1,fy:0,hp:100,f:100,s:100,t:0,inv:[],cap:10,items:[],sp:0,mon:[],ms:2,eq:null,mag:{},res:0,cd:0,rl:0,sw:0,kills:0,sel:null,tr:null,veh:[],iv:0,kx:0,ky:0,hurt:0,sh:0,es:0,cause:'',paused:false,over:false,msg:'',mt:0,last:performance.now()};
 MM=MM||mkMap();g.fog=mkFog();setMm(0);if(c&&me.sv){Object.assign(g,JSON.parse(JSON.stringify(me.sv)));if(!me.sv.v)g.items=g.items.filter(()=>Math.random()<.2);const u=S('lc_fog_'+mk);if(u){const im=new Image();im.onload=()=>{const C=g.fog.getContext('2d');C.globalCompositeOperation='copy';C.drawImage(im,0,0);C.globalCompositeOperation='source-over'};im.src=u}}else{for(let i=0;i<60;i++)spawn();['bastao','comida','agua'].forEach(t=>spawn(t,1));PO.forEach(([i,j])=>{const z=ZM[j*GX+i],q=Math.random(),n=z==4?(q<.04?3:q<.2?1:0):(q<.4?1:0);for(let c=0;c<n;c++)for(let k=0;k<20;k++){const x=i*200+Math.random()*200,y=j*200+Math.random()*200;if(!hit(x,y,14)){g.items.push({x,y,t:pick(z)});break}}});[[27,20,3],[22,17,1],[2,2,1],[27,3,1],[4,18,1],[16,20,1],[24,9,1]].forEach(([i,j,n])=>{for(let c=0;c<n;c++)if(Math.random()<.5)for(let k=0;k<20;k++){const x=i*200+Math.random()*200,y=j*200+Math.random()*200;if(!hit(x,y,14)){g.items.push({x,y,t:['medkit','revolver','smg','rifle','espingarda'][Math.random()*5|0]});break}}})}for(let i=0;i<VMAX;i++)spawnVeh();$('end').classList.remove('on');$('inv').classList.remove('on');renderInv();[['sh','vida','Vida'],['sf','comida','Fome'],['ss','agua','Sede']].forEach(([i,t,n])=>$(i).querySelector('span').innerHTML=ic(t)+n);show('game');kick()}
function kick(){if(!looping){looping=true;g.last=performance.now();requestAnimationFrame(loop)}}
const wt=()=>g.inv.reduce((a,t)=>a+T[t].w,0);
const playing=()=>scr=='game'&&g&&!g.over&&!g.paused;
function say(m){g.msg=m;g.mt=1.6}
function collect(){if(!playing())return;const it=near();if(!it){door();return}if(wt()+T[it.t].w>g.cap){beep(120);return say('Mochila cheia!')}
 g.inv.push(it.t);g.items.splice(g.items.indexOf(it),1);beep(520);fx(g.p.x,g.p.y,COL[it.t]);say('+ '+T[it.t].n);renderInv()}
function near(){return g.items.find(i=>Math.hypot(i.x-g.p.x,i.y-g.p.y)<28)}
function use(t){const i=g.inv.indexOf(t);if(i<0||g.over||g.paused)return;
 if(T[t].wp)return equip(t);if(t=='municao')return say('Use R para recarregar');
 if(t=='medkit'){if(g.hp>=100)return say('Vida cheia');if(g.mc>0)return say('Aguarde '+Math.ceil(g.mc)+'s')}
 g.inv.splice(i,1);if(t=='comida')g.f=Math.min(100,g.f+40);else if(t=='agua')g.s=Math.min(100,g.s+40);else if(t=='medkit'){g.hp=Math.min(100,g.hp+35);g.mc=10;say('+35 de vida')}else{g.cap+=5;say('Mochila +5 kg')}beep(700);fx(g.p.x,g.p.y,COL[t]);renderInv()}
function equip(t){g.eq=g.eq==t?null:t;if(g.eq&&g.mag[t]==null)g.mag[t]=0;beep(380);say(g.eq?T[t].n+' equipado':'Arma guardada');renderInv()}
function drop(t){const i=g.inv.indexOf(t);if(i<0)return;g.inv.splice(i,1);if(g.eq==t&&!g.inv.includes(t))g.eq=null;const x=g.p.x+g.fx*22,y=g.p.y+g.fy*22;g.items.push(hit(x,y,10)?{x:g.p.x,y:g.p.y,t}:{x,y,t});beep(300);renderInv()}
function sel(t){g.sel=g.sel==t?null:t;renderInv()}
function renderInv(){if(!g)return;const w=wt();let h=`<div class="bk"><div class="hd"><b>Mochila</b><span>${w}/${g.cap} kg</span><button class="g" onclick="toggleInv()" aria-label="Fechar">✕</button></div>`;
 for(let c=0,k;c<3;c++){k=0;h+=`<div class="cp"><small>${CN[c]}</small><div class="gr">`;for(const t in T){if(T[t].c!=c)continue;const n=g.inv.filter(i=>i===t).length;if(n){k++;h+=`<button class="sl${g.sel==t?' on':''}${g.eq==t?' eq':''}" onclick="sel('${t}')">${ic(t)}<b>×${n}</b><small>${T[t].n}</small></button>`}}h+='<div class="sl em"></div>'.repeat(Math.max(4,Math.ceil(k/4)*4)-k)+'</div></div>'}
 h+=`<div class="cp"><small>Ocupado ${w} kg · livre ${g.cap-w} kg</small><div class="oc">${g.inv.flatMap(t=>Array(T[t].w).fill(t)).map(t=>`<i style="background:${COL[t]}"></i>`).join('')}${'<i class="fr"></i>'.repeat(g.cap-w)}</div></div>`;
 const s=g.sel&&g.inv.includes(g.sel)?g.sel:null;
 h+=`<div class="ds">${s?`<b>${T[s].n}</b><small>${T[s].w} kg. ${T[s].d}</small><small>${st(s)}</small><div><button onclick="use('${s}')" ${s=='municao'?'disabled':''}>${T[s].wp?(g.eq==s?'Desequipar':'Equipar'):'Usar'}</button><button class="g" onclick="drop('${s}')">Largar</button></div>`:'<small>Toque em um item para selecioná-lo.</small>'}</div></div>`;$('inv').innerHTML=h}
function cycle(){if(!playing())return;const w=WP.filter(t=>g.inv.includes(t)),i=w.indexOf(g.eq);g.eq=i+1<w.length?w[i+1]:null;if(g.eq&&g.mag[g.eq]==null)g.mag[g.eq]=0;say(g.eq?T[g.eq].n:'Desarmado');renderInv()}
function reload(){if(!playing()||!g.eq||!T[g.eq].mg||g.rl>0||(g.mag[g.eq]|0)>=T[g.eq].mg)return;if(!g.res&&!g.inv.includes('municao'))return say('Sem munição');g.rl=T[g.eq].rl;beep(240,.15);say('Recarregando...')}
function doRl(){const t=g.eq;if(!t||!T[t].mg)return;while((g.mag[t]|0)<T[t].mg){if(!g.res){const i=g.inv.indexOf('municao');if(i<0)break;g.inv.splice(i,1);g.res=6}g.mag[t]=(g.mag[t]|0)+1;g.res--}beep(420,.1);renderInv()}
function attack(){if(!playing()||g.cd>0||g.rl>0)return;const t=g.eq,w=t?T[t]:{dm:6,rg:24,cd:.5};
 if(w.mg){if(!g.mag[t]){beep(150,.05);g.cd=.3;return g.res||g.inv.includes('municao')?reload():say('Sem munição')}g.mag[t]--}
 const p=g.p;let a=g.fx,b=g.fy;g.cd=w.cd;if(w.ac){const q=(Math.random()-.5)*w.ac*2,c=Math.cos(q),n=Math.sin(q);[a,b]=[a*c-b*n,a*n+b*c]}
 let hs=g.mon.map(m=>{const dx=m.x-p.x,dy=m.y-p.y,l=dx*a+dy*b,d=Math.abs(dx*b-dy*a);return[m,l>0&&l<w.rg+12&&m.ls!==false&&d<(w.sp?l*.4+12:w.mg?13:22)?l:0]}).filter(h=>h[1]).sort((u,v)=>u[1]-v[1]);
 if(!w.sp)hs=hs.slice(0,1);hs.forEach(h=>hurtM(h[0],w.dm));
 if(w.mg){const l=hs.length&&!w.sp?hs[0][1]:w.rg;g.tr={x:p.x+a*10,y:p.y+b*10,x2:p.x+a*l,y2:p.y+b*l,l:.08};fx(p.x+a*14,p.y+b*14,'#ffd58a',4);beep(w.f,.1);g.sh=Math.max(g.sh,t=='rifle'?.4:.15)}else{g.sw=.2;beep(210,.07)}}
function hurtM(m,d){m.hp-=d;m.fl=.12;fx(m.x,m.y,'#8a1c1c',6);beep(260,.05);const l=Math.hypot(m.x-g.p.x,m.y-g.p.y)||1,nx=m.x+(m.x-g.p.x)/l*6,ny=m.y+(m.y-g.p.y)/l*6;if(!hit(nx,ny,9)){m.x=nx;m.y=ny}
 if(m.hp<=0){g.mon.splice(g.mon.indexOf(m),1);g.kills++;fx(m.x,m.y,'#4d6142',18);beep(140,.2);const r=Math.random(),t=r<.06?'comida':r<.11?'municao':r<.14?'agua':r<.15?'ferramenta':r<.16?'medkit':0;if(t)g.items.push({x:m.x,y:m.y,t});say('Derrotado: '+m.nm)}}
const MX=()=>(g.t%DAY/DAY>.5?4:3)+({2:1,3:1,4:1}[zn(g.p.x,g.p.y)]||0);
const MT={n:{hp:40,v:55,dm:6,det:230,lm:3,rg:20,s:1,cd:1,nm:'zumbi',k:['#7f9a6a','#4d6142','#5c4a3a'],e:'#ffe066'},run:{hp:22,v:118,dm:5,det:320,lm:2,rg:18,s:.9,cd:.7,nm:'corredor',k:['#b8b07a','#7a6a3a','#6a3a2a'],e:'#fff'},brute:{hp:240,v:36,dm:22,det:210,lm:4,rg:30,s:1.7,cd:1.7,nm:'brutamontes',k:['#8a7a5a','#5a2a2a','#4e2c2c'],e:'#ff8a3a'},crawl:{hp:26,v:55,dm:9,det:120,lm:2,rg:14,s:.6,cd:1.1,nm:'rastejante',k:['#5f6f5a','#3a4436','#2a2f2a'],e:'#9aff9a'},hunt:{hp:75,v:92,dm:12,det:520,lm:10,rg:20,s:1.05,cd:.9,nm:'caçador',k:['#8a4a4a','#4a1f1f','#2a1a1a'],e:'#ff4040'},mut:{hp:520,v:66,dm:34,det:420,lm:12,rg:34,s:2.2,cd:2,nm:'mutante',k:['#7a4f8f','#3f2450','#2a1a38'],e:'#c8ff40'}},MK=['n','run','brute','crawl','hunt','mut'],MW=[[48,14,1,30,7,0],[40,4,2,0,22,.1],[38,30,4,12,10,.15],[25,8,32,14,12,.5],[12,2,25,0,35,2]];
function spawnM(){for(let k=0;k<12;k++){const a=Math.random()*6.28,r=320+Math.random()*300,x=g.p.x+Math.cos(a)*r,y=g.p.y+Math.sin(a)*r;if(hit(x,y,14))continue;const w=(MW[zn(x,y)]||MW[0]).slice(),cn=t=>g.mon.filter(m=>m.ty==t).length;if(x%200<30||y%200<30)w[1]+=18;if(cn('mut'))w[5]=0;if(cn('brute')>1)w[2]=0;if(cn('hunt')>1)w[4]=0;let q=Math.random()*w.reduce((a,b)=>a+b),i=0;while(i<5&&(q-=w[i])>0)i++;const ty=MK[i],T=MT[ty],d=Math.floor(g.t/DAY),h=T.hp*(1+d*.04);g.mon.push({x,y,ty,s:T.s,hp:h,mh:h,v:T.v*(1+Math.min(d,20)*.01),dm:T.dm+(d/6|0),det:T.det,lm:T.lm,rg:T.rg,cdn:T.cd,nm:T.nm,c0:T.k[0],c1:T.k[1],c2:T.k[2],ey:T.e,hr:Math.round(9*Math.min(T.s,1.5)),fl:0,ac:0,w:0,a:0,dx:0,dy:1,ph:Math.random()*6,ch:0});return}}
function updMon(dt){if(g.tr)g.tr.l-=dt;g.ms-=dt;if(g.ms<=0){g.ms=6;if(!g.in&&g.mon.length<MX())spawnM()}
 for(let i=g.mon.length-1;i>=0;i--){const m=g.mon[i];m.fl-=dt;m.ac-=dt;const dx=g.p.x-m.x,dy=g.p.y-m.y,d=Math.hypot(dx,dy)||1;
  if(d>1000){g.mon.splice(i,1);continue}if(d>650){m.vs=false;m.ch=false;continue}
  m.lt=(m.lt||0)-dt;if(m.lt<=0){m.lt=.15+Math.random()*.1;m.ls=los(m.x,m.y,g.p.x,g.p.y)}if(d<m.det&&m.ls)m.mem=m.lm;m.mem=(m.mem||0)-dt;m.vs=m.ls&&d<(m.ty=='crawl'?190:Math.max(270,m.det+40)+(1-(g.nt||0))*250);m.ch=m.mem>0;let vx,vy,s=m.v;if(m.ch){vx=dx/d;vy=dy/d}else{m.w-=dt;if(m.w<=0){m.w=1.5+Math.random()*2;m.a=Math.random()*6.28}vx=Math.cos(m.a);vy=Math.sin(m.a);s*=.35}
  if(m.ty=='crawl'){if(m.bu>0){m.bu-=dt;s=m.v*2.6}else if(d<110&&m.ls&&!m.cl){m.bu=1;m.cl=3}else s=m.ch?m.v*.4:0;m.cl=Math.max(0,(m.cl||0)-dt)}else if(m.ty=='mut'){if(m.wu>0){m.wu-=dt;s=0;if(m.wu<=0){fx(m.x,m.y,'#a04030',16);if(d<75&&g.iv<=0){dmg(m.dm+10,'mutante');g.iv=.5}}}else if(m.ch&&d<95&&(m.sl||0)<=0){m.sl=5;m.wu=1;m.ac=1.6}m.sl=(m.sl||0)-dt}else if(m.ty=='run'&&m.ch)s*=1.15;else if(m.ty=='hunt'){if(m.ch){m.lx=g.p.x;m.ly=g.p.y}else if(m.lx!=null&&m.mem>-7){const ex=m.lx-m.x,ey=m.ly-m.y,e=Math.hypot(ex,ey)||1;if(e>20){vx=ex/e;vy=ey/e;s=m.v*.8}}}
  m.dx=vx;m.dy=vy;if(d>m.rg-4){const nx=m.x+vx*s*dt,ny=m.y+vy*s*dt;if(!hit(nx,m.y,m.hr))m.x=nx;else m.a+=1.6;if(!hit(m.x,ny,m.hr))m.y=ny;else m.a+=1.6}
  if(d<m.rg&&m.ac<=0&&g.iv<=0){m.ac=m.cdn;dmg(m.dm,m.nm);g.iv=.5;fx(g.p.x,g.p.y,'#e5484d',10)}}}
function mon(m){const s=m.s||1,dx=m.dx,dy=m.dy,px=-dy,py=dx,f=m.fl>0,c=m.ch,at=m.ac>.7,ph=g.t*(c?7:4.5)+m.ph,w=Math.sin(ph),z=Math.abs(w)*(c?1.6:1),sk=f?'#fff':m.c0,sd=f?'#fff':m.c1,sh=f?'#fff':m.c2,pn=f?'#fff':'#343844',ln=at?5:c?3:1,sw=Math.sin(ph*.5)*1.5,
 P=(u,v,h,r,q)=>sph(m.x+(dx*u+px*v)*s,m.y+(dy*u+py*v)*s,z+h*s,r*s,q),
 body=()=>{P(-1+ln*.3,0,12,7,sh);P(ln*.5,0,18.5,6,sh);P(4+ln*.5,-2.5,19,1.9,f?'#fff':'#8a1c1c')},
 arms=()=>{for(const e of[-1,1]){if(c||at){P(6+ln,6.5*e,17,2.8,sk);P(12+ln+(at?5:0)+w*e*1.5,5.5*e,at?19:17,2.5,sd)}else{P(1,7.5*e,13,2.8,sk);P(2+w*e*2,8*e,8,2.5,sd)}}};
 for(const e of[-1,1]){P(w*e*4,3.4*e,7,3,pn);P(w*e*4+1,3.4*e,1.5,2.4,sd)}
 if(dy<0){arms();body()}else{body();arms()}
 P(2+ln,sw,26.5,5.6,sk);for(const e of[-1,1])P(6.6+ln,sw+2.2*e,27.5,1.1,f?'#fff':m.ey);
 if(m.hp<m.mh){const p=cam(m.x,m.y,46*s);if(p.z>N){const k=F/p.z,sx=cw/2+p.x*k,sy=cy0-p.y*k,bw=24*k;X.fillStyle='#000a';X.fillRect(sx-bw/2,sy,bw,3);X.fillStyle='#e5484d';X.fillRect(sx-bw/2,sy,bw*m.hp/m.mh,3)}}}
function wpart(x,y,z,a,b,u,l,wd,z0,z1,k,s){const px=-b,py=a,h=wd/2,c=[[u,-h],[u+l,-h],[u+l,h],[u,h]].map(([t,v])=>[x+(a*t+px*v)*s,y+(b*t+py*v)*s]),f=n=>`hsl(${k[0]},${k[1]}%,${Math.min(90,k[2]*n)}%)`,q=[];
 for(let i=0;i<4;i++){const e=c[i],n=c[(i+1)%4];q.push([e[1]+n[1],[[e[0],e[1],z+z0*s],[n[0],n[1],z+z0*s],[n[0],n[1],z+z1*s],[e[0],e[1],z+z1*s]],f(i%2?.7:.9)])}
 q.sort((m,n)=>m[0]-n[0]);for(const o of q)poly(o[1],o[2]);poly(c.map(p=>[p[0],p[1],z+z1*s]),f(1.5))}
function wpn(hx,hy,hz){const t=g.eq,G=GR[t];for(const q of WM[t])wpart(hx,hy,hz-2.5,g.fx,g.fy,q[0]+G,q[1],q[2],q[3],q[4],q[5],1.1);sph(hx,hy,hz,2.6,'#e0b48a')}
function drawTr(){const r=g.tr;if(!r||r.l<=0)return;const a=cam(r.x,r.y,22),b=cam(r.x2,r.y2,22);if(a.z>N&&b.z>N){X.strokeStyle='#ffe9a8';X.lineWidth=2;X.beginPath();X.moveTo(cw/2+a.x*F/a.z,cy0-a.y*F/a.z);X.lineTo(cw/2+b.x*F/b.z,cy0-b.y*F/b.z);X.stroke()}}
function hudW(){const t=g.eq,w=t&&T[t],s=w?ic(t)+' '+w.n+(w.mg?' '+(g.mag[t]|0)+'/'+(g.res+6*g.inv.filter(x=>x=='municao').length)+(g.rl>0?' ↻':''):''):'✊ Desarmado';if(hudW.l!==s)$('wp').innerHTML=hudW.l=s}
function mkTex(){PT={};const rnd=(()=>{let s=11;return()=>(s=s*16807%2147483647)/2147483647})(),SZ=128,
 mk=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=SZ;f(c.getContext('2d'));PT[n]=X.createPattern(c,'repeat')},
 sp=(x,n,a,s)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*a})`;x.fillRect(rnd()*SZ,rnd()*SZ,s*(.5+rnd()),s*(.5+rnd()))}};
 mk('brick',x=>{for(let r=0;r<8;r++){const o=r%2?16:0;for(let c=0;c<5;c++){x.fillStyle=`rgba(0,0,0,${rnd()*.22})`;x.fillRect(c*32-o,r*16,32,16);x.fillStyle='rgba(230,225,215,.28)';x.fillRect(c*32-o,r*16,2,14)}x.fillRect(0,r*16+14,SZ,2)}sp(x,200,.1,2)});
 mk('concrete',x=>{sp(x,900,.13,2);x.strokeStyle='rgba(0,0,0,.18)';for(let i=0;i<4;i++){let px=rnd()*SZ,py=rnd()*SZ;x.beginPath();x.moveTo(px,py);for(let k=0;k<5;k++)x.lineTo(px+=rnd()*14-7,py+=rnd()*14);x.stroke()}});
 mk('wood',x=>{for(let i=0;i<8;i++){x.fillStyle=`rgba(0,0,0,${rnd()*.18})`;x.fillRect(i*16,0,16,SZ);x.fillStyle='rgba(0,0,0,.4)';x.fillRect(i*16,0,1.5,SZ)}for(let i=0;i<70;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,220,160'},${rnd()*.14})`;x.fillRect(rnd()*SZ,rnd()*SZ,1,8+rnd()*40)}});
 mk('metal',x=>{for(let i=0;i<16;i++){x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,i*8,SZ,1);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*8+4,SZ,1.5)}for(let i=0;i<30;i++){x.fillStyle=`rgba(130,60,20,${rnd()*.22})`;x.fillRect(rnd()*SZ,rnd()*SZ,2+rnd()*8,2+rnd()*8)}sp(x,150,.08,1)});
 mk('asphalt',x=>sp(x,1200,.14,2));MAT=[PT.brick,PT.concrete,PT.wood,PT.metal]}
const MS=.2;let MM;
function mkMap(){const c=document.createElement('canvas');c.width=W*MS;c.height=H*MS;const x=c.getContext('2d'),ZC=['#2b3038','#1f3a24','#4a2c2c','#3d3c33','#2f3a2a'],BC2=['','','#c0705a','#b3ae94','#8a9a6a'];x.fillStyle='#4a515c';x.fillRect(0,0,c.width,c.height);
 for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){x.fillStyle=ZC[ZM[j*GX+i]];x.fillRect((i*200+20)*MS,(j*200+20)*MS,160*MS,160*MS)}
 for(const b of B){if(b.tr)continue;x.fillStyle=BC2[ZM[b.j*GX+b.i]]||'#8f9aad';x.fillRect(b.x*MS,b.y*MS,b.w*MS,b.h*MS)}
 x.fillStyle='#ffd23f';x.strokeStyle='#000';x.lineWidth=1;for(const[i,j]of PO){const a=(i*200+100)*MS,b=(j*200+100)*MS;x.beginPath();x.moveTo(a,b-6);x.lineTo(a+5,b);x.lineTo(a,b+6);x.lineTo(a-5,b);x.closePath();x.fill();x.stroke()}return c}
function mkFog(){const f=document.createElement('canvas');f.width=W*MS;f.height=H*MS;const x=f.getContext('2d');x.fillStyle='rgba(8,10,14,.95)';x.fillRect(0,0,f.width,f.height);return f}
function reveal(){const p=g.p;if(g.rx!=null&&Math.hypot(p.x-g.rx,p.y-g.ry)<25)return;g.rx=p.x;g.ry=p.y;const C=g.fog.getContext('2d'),x=p.x*MS,y=p.y*MS,r=260*MS,q=C.createRadialGradient(x,y,r*.6,x,y,r);C.globalCompositeOperation='destination-out';q.addColorStop(0,'#000');q.addColorStop(1,'#0000');C.fillStyle=q;C.beginPath();C.arc(x,y,r,0,7);C.fill();C.globalCompositeOperation='source-over'}
function setMm(b){const c=$('mm');c.classList.toggle('big',b);c.width=b?560:210;c.height=b?400:150}
function toggleMap(){if(g&&scr=='game')setMm(!$('mm').classList.contains('big'))}
function drawMap(){const c=$('mm'),C=c.getContext('2d'),p=g.in?{x:g.in.ox,y:g.in.oy}:g.p,s=c.width/W,q=c.width/(c.clientWidth||c.width),big=c.width>300,dist=o=>Math.hypot(o.x-p.x,o.y-p.y);
 C.drawImage(MM,0,0,c.width,c.height);C.drawImage(g.fog,0,0,c.width,c.height);
 for(const i of g.items)if(dist(i)<300){C.fillStyle=COL[i.t];C.fillRect(i.x*s-1.5*q,i.y*s-1.5*q,3*q,3*q)}
 for(const v of g.veh){if(dist(v)>420)continue;const a=(v.ax?v.t.w:v.t.L)*s,b=(v.ax?v.t.L:v.t.w)*s;C.fillStyle='#ffd23f';C.strokeStyle='#000';C.lineWidth=q*.8;C.fillRect(v.x*s-Math.max(a,3*q)/2,v.y*s-Math.max(b,3*q)/2,Math.max(a,3*q),Math.max(b,3*q));C.strokeRect(v.x*s-Math.max(a,3*q)/2,v.y*s-Math.max(b,3*q)/2,Math.max(a,3*q),Math.max(b,3*q))}
 C.fillStyle='#e5484d';for(const m of g.mon)if(m.vs&&dist(m)<350){C.beginPath();C.arc(m.x*s,m.y*s,2.5*q,0,7);C.fill()}
 C.strokeStyle='#f2a93b';C.lineWidth=1.5*q;C.beginPath();C.arc(p.x*s,p.y*s,(7+Math.sin(g.t*5)*2)*q,0,7);C.stroke();
 C.save();C.translate(p.x*s,p.y*s);C.rotate(Math.atan2(g.fy,g.fx));C.scale(q,q);C.fillStyle='#fff';C.strokeStyle='#000';C.lineWidth=1.5;C.beginPath();C.moveTo(6,0);C.lineTo(-4,4.5);C.lineTo(-2,0);C.lineTo(-4,-4.5);C.closePath();C.fill();C.stroke();C.restore();
 if(big){C.fillStyle='#000b';C.fillRect(0,c.height-20,c.width,20);C.font='11px system-ui';C.textBaseline='middle';[['#fff','▲ Você'],['#c0705a','■ Construção'],['#ffd23f','◆ Ponto de saque'],['#ffd23f','▬ Veículo'],['#e5484d','● Zumbi']].reduce((x,[k,t])=>{C.fillStyle=k;C.fillText(t,x,c.height-10);return x+C.measureText(t).width+14},8)}}
function toggleInv(){$('inv').classList.toggle('on');renderInv()}
function pause(){if(!g||g.over)return;g.paused=!g.paused;const e=$('end');
 if(g.paused){e.innerHTML=`<h1>PAUSA</h1><button onclick="pause()">Continuar</button><button class="g" onclick="back='game';show('cfg')">Configurações</button><button class="g" onclick="toMenu()">Menu</button>`;e.classList.add('on')}else e.classList.remove('on')}
async function finish(w){
  if(!g || g.over)return;
  g.over=true;
  const d=Math.min(30,Math.floor(g.t/DAY)+1);
  const s=me.st;
  w?s.w++:s.l++;s.best=Math.max(s.best,d);
  me.sv=null;
  S('lc_fog_'+mk,null);
  $('end').innerHTML=`<h1>${w?'VITÓRIA':'GAME OVER'}</h1><p>${w?'Você sobreviveu aos 30 dias!':'Você morreu no dia '+d+(g.cause?' ('+g.cause+')':'')+'. A nova tentativa recomeça no dia 1.'}</p><button onclick="start()">Jogar novamente</button><button class="g" onclick="toMenu()">Menu</button><small id="finishStatus">Salvando resultado...</small>`;
  $('end').classList.add('on');beep(w?660:110,.5);
  try {
    const data=await api('/game/finish',{method:'POST',body:JSON.stringify({won:!!w,days:d})});
    me.st={w:Number(data.wins),l:Number(data.losses),best:Number(data.best_day)};
    me.sv=null;
    const status=$('finishStatus');if(status)status.textContent='Resultado salvo na sua conta.';
  } catch(error) {
    const status=$('finishStatus');if(status)status.textContent='Não foi possível sincronizar o resultado: '+error.message;
  }
}
addEventListener('keydown',e=>{
 if(scr=='auth'&&e.key=='Enter')return doAuth(0);
 if(scr!='game'||!g)return;const k=e.key.toLowerCase();K[k]=1;
 if(k.startsWith('arrow')||k==' ')e.preventDefault();
 if(k=='e')collect();if(k=='r')reload();if(k=='q')cycle();if(k=='m')toggleMap();if(k=='i'&&!g.over)toggleInv();
 if(k=='p'||k=='escape')pause();if(k=='1')use('comida');if(k=='2')use('agua');if(k=='3')use('ferramenta');if(k=='4')use('medkit')});
$('cv').addEventListener('mousedown',e=>{if(e.button==0){K.mouse=1;attack()}});$('cv').addEventListener('contextmenu',e=>e.preventDefault());addEventListener('mouseup',e=>{if(e.button==0)K.mouse=0});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;J.x=J.y=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scr=='game'&&g&&!g.paused)pause()});
$('bLogin').onclick=()=>doAuth(0);$('bReg').onclick=()=>doAuth(1);$('bSave').onclick=saveCfg;
$('bBack').onclick=()=>{show(back);if(back=='game')kick()};
$('tE').onclick=collect;$('tA').onclick=attack;$('tR').onclick=reload;$('tI').onclick=()=>{if(g&&!g.over)toggleInv()};$('tP').onclick=pause;$('mm').onclick=toggleMap;
const jz=$('joy'),kn=$('knob');
const jm=e=>{const r=jz.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}J.x=x;J.y=y;kn.style.transform=`translate(${x*R*.5}px,${y*R*.5}px)`};
const jr=()=>{J.x=J.y=0;kn.style.transform=''};
jz.addEventListener('pointerdown',e=>{jz.setPointerCapture(e.pointerId);jm(e)});
jz.addEventListener('pointermove',e=>{if(e.buttons)jm(e)});
jz.addEventListener('pointerup',jr);jz.addEventListener('pointercancel',jr);
const VT={carro:{v:105,L:34,w:18,h:12,c:7,m:1,k:[[8,60,45],[210,50,42],[45,70,50]]},caminhao:{v:65,L:54,w:22,h:22,c:0,m:1.7,k:[[25,55,35],[0,0,55]]},moto:{v:150,L:22,w:9,h:9,c:5,m:.5,k:[[0,75,45]]}},VS=['carro','carro','carro','caminhao','moto'],VMAX=28,VLANE=15,EDGE=50;
const FD=[44,58,80],FN=[10,13,20],mc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t|0),STAR=Array.from({length:40},(_,i)=>[(i*97%100)/100,(i*53%100)/100*.22,i%3?1:2]);
const lat=v=>v.d*VLANE*(v.ax?1:-1);
function vpos(v){if(v.ax){v.x=v.r*200+v.l;v.y=v.p}else{v.x=v.p;v.y=v.r*200+v.l}}
function spawnVeh(){for(let k=0;k<10;k++){const t=VT[VS[Math.random()*VS.length|0]],ax=Math.random()<.5?0:1,d=Math.random()<.5?-1:1,v={t,ax,d,r:1+(Math.random()*(ax?GX-1:GY-1)|0),p:60+Math.random()*((ax?H:W)-120),l:0,cr:t.v*(.8+Math.random()*.4),k:t.k[Math.random()*t.k.length|0]};
 v.l=lat(v);v.sp=v.cr;vpos(v);if(Math.hypot(v.x-g.p.x,v.y-g.p.y)<160||g.veh.some(o=>Math.hypot(o.x-v.x,o.y-v.y)<70))continue;g.veh.push(v);return}}
function updVeh(v,dt){let tg=v.cr;
 for(const o of g.veh){if(o===v||o.ax!==v.ax||o.r!==v.r||o.d!==v.d)continue;const gap=(o.p-v.p)*v.d-(v.t.L+o.t.L)/2;if(gap>-5&&gap<45)tg=Math.min(tg,gap<14?0:o.sp)}
 v.sp+=(tg-v.sp)*Math.min(1,dt*(tg<v.sp?4:1.2));
 const q=v.p,lim=v.ax?H:W;v.p+=v.d*v.sp*dt;
 if(v.p<EDGE||v.p>lim-EDGE){v.p=Math.min(lim-EDGE,Math.max(EDGE,v.p));v.d=-v.d;v.sp*=.3}
 const a=Math.floor(q/200),b=Math.floor(v.p/200),c=Math.max(a,b);
 if(a!==b&&c>=1&&c<=(v.ax?GY-1:GX-1)&&Math.random()<.3){const np=v.r*200+v.l;v.l=v.p-c*200;v.ax=1-v.ax;v.r=c;v.p=np;v.d=Math.random()<.5?-1:1}
 v.l+=(lat(v)-v.l)*Math.min(1,dt*3);vpos(v)}
function vHit(v){const p=g.p,hw=(v.ax?v.t.w:v.t.L)/2,hd=(v.ax?v.t.L:v.t.w)/2;return Math.hypot(p.x-Math.max(v.x-hw,Math.min(p.x,v.x+hw)),p.y-Math.max(v.y-hd,Math.min(p.y,v.y+hd)))<10}
function dmg(n,c){g.hp-=n;g.cause=c;g.hurt=.6;g.sh=1;beep(90,.25)}
function crash(v){const p=g.p,dx=p.x-v.x,dy=p.y-v.y,l=Math.hypot(dx,dy)||1,f=v.sp>20?v.sp*2:60;g.kx=dx/l*f;g.ky=dy/l*f;
 if(g.iv>0||v.sp<20)return;dmg(Math.round(v.sp*v.t.m*.3),'atropelamento');g.iv=1.2;v.sp*=.4;fx(p.x,p.y,'#e5484d',22)}
let EN;
function engine(a){if(!AC)return;if(!EN){const o=AC.createOscillator(),f=AC.createBiquadFilter(),v=AC.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=260;v.gain.value=0;o.connect(f);f.connect(v);v.connect(AC.destination);o.start();EN={o,v}}
 let m=1e9,s=0;if(a)for(const x of g.veh){const d=Math.hypot(x.x-g.p.x,x.y-g.p.y);if(d<m){m=d;s=x.sp}}
 EN.v.gain.setTargetAtTime(a?cfg.vol*.09*Math.max(0,1-m/450):0,AC.currentTime,.08);EN.o.frequency.setTargetAtTime(38+s*.5,AC.currentTime,.1)}
function loop(now){if(!g||scr!='game'){looping=false;engine(0);return}
 const dt=Math.min(.05,(now-g.last)/1000);g.last=now;
 if(!g.paused&&!g.over){
  const dx=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0)+J.x,dy=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0)+J.y,l=Math.hypot(dx,dy);
  if(l>.08){const m=Math.min(1,l)/l,v=150*cfg.speed*dt,nx=g.p.x+dx*m*v,ny=g.p.y+dy*m*v;g.fx=dx/l;g.fy=dy/l;if(!hit(nx,g.p.y,10))g.p.x=nx;if(!hit(g.p.x,ny,10))g.p.y=ny}
  if(g.kx||g.ky){const nx=g.p.x+g.kx*dt,ny=g.p.y+g.ky*dt;if(!hit(nx,g.p.y,10))g.p.x=nx;if(!hit(g.p.x,ny,10))g.p.y=ny;const q=Math.max(0,1-dt*6);g.kx*=q;g.ky*=q;if(Math.hypot(g.kx,g.ky)<5)g.kx=g.ky=0}
  g.t+=dt;g.f=Math.max(0,g.f-dt*100/480);g.s=Math.max(0,g.s-dt*100/360);
  if(g.f<=0){g.hp-=dt*3;g.cause='fome'}if(g.s<=0){g.hp-=dt*4;g.cause='sede'}if(g.f>50&&g.s>50)g.hp=Math.min(100,g.hp+dt*1.5);
  g.sp+=dt;if(g.sp>40){g.sp=0;if(!g.in&&g.items.length<70)spawn()}g.mt-=dt;if(!g.in)for(const v of g.veh)if(Math.abs(v.x-g.p.x)<900&&Math.abs(v.y-g.p.y)<900){updVeh(v,dt);if(vHit(v))crash(v)}g.iv-=dt;g.mc=Math.max(0,(g.mc||0)-dt);updMon(dt);g.cd-=dt;if(K.mouse)attack();g.sw-=dt;if(g.rl>0&&(g.rl-=dt)<=0)doRl();g.hurt=Math.max(0,g.hurt-dt);g.sh=Math.max(0,g.sh-dt*3);
  if(g.hp<=0){g.hp=0;finish(false)}else if(g.t>=30*DAY)finish(true)}
 if(++g.es%4==0)engine(!g.paused&&!g.over);
 draw();requestAnimationFrame(loop)}
let X,cw,ch,F,cy0,CX,CY;const vis=(x,y,r=1000)=>Math.hypot(x-CX,y-CY)<r;const D=520,CP=Math.cos(.95),SP=Math.sin(.95),N=30;
const cam=(x,y,z)=>{const dy=y-CY-D*CP,dz=z-D*SP;return{x:x-CX,y:-SP*dy+CP*dz,z:-CP*dy-SP*dz}};
let TP=null,PT,MAT;
function poly(a,fill,line){const q=a.map(p=>cam(...p)),o=[];for(let i=0;i<q.length;i++){const s=q[i],e=q[(i+1)%q.length],si=s.z>N;if(si)o.push(s);if(si!=e.z>N){const t=(N-s.z)/(e.z-s.z);o.push({x:s.x+(e.x-s.x)*t,y:s.y+(e.y-s.y)*t,z:N})}}
 if(o.length<3)return;X.beginPath();o.forEach((p,i)=>{const k=F/p.z;X[i?'lineTo':'moveTo'](cw/2+p.x*k,cy0-p.y*k)});X.closePath();if(fill){X.fillStyle=fill;X.fill();if(TP){X.fillStyle=TP;X.fill()}}if(line){X.strokeStyle=line;X.stroke()}}
const circ=(x,y,r,f,l)=>poly(Array.from({length:14},(_,i)=>[x+Math.cos(i*.4488)*r,y+Math.sin(i*.4488)*r,0]),f,l);
function sph(x,y,z,r,c){const p=cam(x,y,z);if(p.z<N)return;const k=F/p.z,sx=cw/2+p.x*k,sy=cy0-p.y*k,R=r*k,gr=X.createRadialGradient(sx-R*.35,sy-R*.35,R*.1,sx,sy,R);gr.addColorStop(0,'#fff');gr.addColorStop(.4,c);gr.addColorStop(1,'#0008');X.fillStyle=gr;X.beginPath();X.arc(sx,sy,R,0,7);X.fill()}
function box(x,y,w,d,h,k,z0=0){const f=l=>`hsl(${k[0]},${k[1]}%,${Math.min(90,k[2]*l)}%)`;
 poly([[x,y+d,z0],[x+w,y+d,z0],[x+w,y+d,h],[x,y+d,h]],f(1));
 if(CX<x)poly([[x,y,z0],[x,y+d,z0],[x,y+d,h],[x,y,h]],f(.65));else if(CX>x+w)poly([[x+w,y,z0],[x+w,y+d,z0],[x+w,y+d,h],[x+w,y,h]],f(.65));
 poly([[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]],f(1.6))}
function fx(x,y,c,n=14){g.pa=g.pa||[];if(g.pa.length>120)return;for(let i=0;i<n;i++){const a=Math.random()*6.28,s=n>1?40+Math.random()*60:15;g.pa.push({x,y,z:8,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:60+Math.random()*80,l:.6+Math.random()*.3,r:n>1?2.5:2,c})}}
let DK,DX;
function lit(C,x,y,r,c0){const p=cam(x,y,4);if(p.z<N)return;const k=F/p.z,sx=cw/2+p.x*k,sy=cy0-p.y*k,R=r*k;if(sx<-R||sx>cw+R||sy<-R||sy>ch+R)return;C.save();C.translate(sx,sy);C.scale(1,.8);const q=C.createRadialGradient(0,0,R*.08,0,0,R);q.addColorStop(0,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));C.fillStyle=q;C.beginPath();C.arc(0,0,R,0,7);C.fill();C.restore()}
function night(nt){const d=Math.min(1,nt*1.6),p=g.p,a=g.fx,b=g.fy,L=[];
 for(const[u,r,al]of[[0,75,1],[45,120,1],[105,110,.95],[165,85,.7]])L.push([p.x+a*u,p.y+b*u,r,al,u==105]);
 for(const v of g.veh){if(!vis(v.x,v.y,750))continue;const hw=(v.ax?v.t.w:v.t.L)/2,hd=(v.ax?v.t.L:v.t.w)/2;L.push([v.x,v.y,45,.8,0],[v.x+(v.ax?0:v.d*(hw+30)),v.y+(v.ax?v.d*(hd+30):0),105,.95,1])}
 for(const q of g.nb)if(!q.tr&&!q.wl&&(q.i*3+q.j)%3&&vis(q.x,q.y,650))L.push([q.x+q.w/2,q.y+q.h+12,80,.9,1]);
 if(!DK||DK.width!=cw||DK.height!=ch){DK=document.createElement('canvas');DK.width=cw;DK.height=ch;DX=DK.getContext('2d')}
 DX.globalCompositeOperation='source-over';DX.clearRect(0,0,cw,ch);DX.fillStyle=`rgba(3,6,20,${.8*d})`;DX.fillRect(0,0,cw,ch);DX.globalCompositeOperation='destination-out';
 for(const l of L)lit(DX,l[0],l[1],l[2],`rgba(0,0,0,${l[3]})`);X.drawImage(DK,0,0);
 X.globalCompositeOperation='lighter';for(const l of L)if(l[4])lit(X,l[0],l[1],l[2]*.8,`rgba(255,190,110,${.16*d})`);X.globalCompositeOperation='source-over'}
function draw(){const c=$('cv');X=c.getContext('2d');cw=c.width;ch=c.height;F=cw*.95;cy0=ch*.58;
 const now=performance.now(),dt=g.paused?0:Math.min(.05,(now-(g.lp||now))/1000);g.lp=now;
 if(g.cx==null){g.cx=g.p.x;g.cy=g.p.y}g.cx+=(g.p.x-g.cx)*Math.min(1,dt*9);g.cy+=(g.p.y-g.cy)*Math.min(1,dt*9);CX=g.cx;CY=g.cy;{const a=CX/200|0,b=CY/200|0,o=[];for(let i=Math.max(0,a-5);i<=Math.min(GX-1,a+5);i++)for(let j=Math.max(0,b-5);j<=Math.min(GY-1,b+5);j++)o.push(...BC[i+','+j]);g.nb=g.in?g.in.w:o}if(g.sh>0){CX+=(Math.random()-.5)*g.sh*14;CY+=(Math.random()-.5)*g.sh*14}
 g.mv=Math.hypot(g.p.x-(g.lx==null?g.p.x:g.lx),g.p.y-(g.ly==null?g.p.y:g.ly))>.05;g.lx=g.p.x;g.ly=g.p.y;
 if(g.mv&&!g.paused&&g.t-(g.dt2||0)>.14){g.dt2=g.t;fx(g.p.x,g.p.y,'#8a919c',1)}
 const ph=(g.t%DAY)/DAY,nt=Math.max(0,Math.sin((ph-.5)*Math.PI*2));g.nt=nt;
 const fc=mc(FD,FN,nt),f0=`rgb(${fc})`,f1=`rgba(${fc},0)`,bg=X.createLinearGradient(0,0,0,ch);bg.addColorStop(0,f0);bg.addColorStop(1,'#0e1116');X.fillStyle=bg;X.fillRect(0,0,cw,ch);
 if(!PT)mkTex();for(const n in PT)PT[n].setTransform(new DOMMatrix().translate(-CX*F/D,-CY*F/D*.8));TP=PT.asphalt;X.lineWidth=2;if(g.in){TP=PT.wood;poly(g.in.f,'#3a2f22')}else{poly([[0,0,0],[W,0,0],[W,H,0],[0,H,0]],'#1c2026');TP=PT.concrete}
 if(!g.in){const c0=CX/200|0,r0=CY/200|0,ZC=['#2b3038','#1f3a24','#3a2626','#33322a','#2f3a2a'];for(let i=Math.max(0,c0-5);i<=Math.min(GX-1,c0+5);i++)for(let j=Math.max(0,r0-5);j<=Math.min(GY-1,r0+5);j++)poly([[i*200+20,j*200+20,0],[i*200+180,j*200+20,0],[i*200+180,j*200+180,0],[i*200+20,j*200+180,0]],ZC[ZM[j*GX+i]])}TP=null;
 if(nt)circ(g.p.x,g.p.y,95,`rgba(255,200,120,${.14*nt})`);
 const sc=`rgba(0,0,0,${.4*(1-nt*.6)})`;
 for(const b of g.nb){if(!vis(b.x,b.y))continue;b.k=b.k||b.c.match(/[\d.]+/g).map(Number);if(!b.m){b.z=b.z||70+((b.i*3+b.j*5)%4)*15;b.m=MAT[(b.i*3+b.j*2)%4]}const o=b.z*.5;poly([[b.x+o,b.y+o/2,0],[b.x+b.w+o,b.y+o/2,0],[b.x+b.w+o,b.y+b.h+o/2,0],[b.x+o,b.y+b.h+o/2,0]],sc)}
 for(const i of g.items)if(vis(i.x,i.y,900))circ(i.x+3,i.y+2,8,sc);
 circ(g.p.x+3,g.p.y+3,11,sc);for(const m of g.mon)if(m.vs)circ(m.x+3,m.y+3,10,sc);for(const v of g.veh)if(vis(v.x,v.y,900))circ(v.x+3,v.y+3,v.t.L*.5,sc);
 const nr=near();if(nr)circ(nr.x,nr.y,17+Math.sin(g.t*8)*2,null,'#fff');
 const bld=b=>{if(b.wl){TP=b.m;box(b.x,b.y,b.w,b.h,b.z,b.k);TP=null;return}TP=b.m;box(b.x,b.y,b.w,b.h,b.z,b.k);TP=PT.metal;if(b.x/40%3<2)box(b.x+18,b.y+18,26,20,b.z+11,[210,8,42],b.z);TP=null;const near2=Math.hypot(b.x-CX,b.y-CY)<650;if(near2){const dx=b.x+b.w/2,yy=b.y+b.h+.3;poly([[dx-10,yy,0],[dx+10,yy,0],[dx+10,yy,30],[dx-10,yy,30]],(bt(b)?'#a87a34':'#4a2f18'),'#2a1a0d');if(nt>.2&&(b.i*3+b.j)%3)sph(dx,yy+3,34,2.4,'#fff3c4')}if(near2)for(let a=0;a<3;a++)for(let d=0;d<2;d++){const wx=b.x+16+a*34,wz=14+d*34,yy=b.y+b.h+.2;if(wz+18>b.z-6||a==1&&!d)continue;poly([[wx,yy,wz],[wx+20,yy,wz],[wx+20,yy,wz+18],[wx,yy,wz+18]],(b.x/40+b.y/40+a*d)%3?'rgba(8,10,14,.6)':'#f2a93bcc')}};
 const tree=b=>{box(b.x+2,b.y+2,6,6,b.z*.5,[28,40,25]);sph(b.x+5,b.y+5,b.z*.5+12,15,'#2f6b2f');sph(b.x+5,b.y+5,b.z*.5+24,10,'#3f8a3a')};
 const itm=i=>{const z=9+Math.sin(g.t*4+i.x)*2.5,x=i.x,y=i.y,t=i.t,k=1.4;X.shadowColor=COL[t];X.shadowBlur=vis(x,y,500)?12:0;
  if(t=='agua'){box(x-3.5,y-3.5,7,7,z+13,[208,75,55],z);box(x-2,y-2,4,4,z+18,[0,0,92],z+13)}
  else if(t=='medkit'){box(x-6,y-4.5,12,9,z+9,[200,12,90],z);box(x-4,y-1.4,8,2.8,z+9.6,[358,70,50],z+9);box(x-1.4,y-4,2.8,8,z+9.6,[358,70,50],z+9)}
  else if(t=='comida'){box(x-5,y-5,10,10,z+12,[210,12,72],z);box(x-5.4,y-5.4,10.8,10.8,z+9,[6,72,48],z+3)}
  else if(IT[t])IT[t](x,y,z);
  else for(const p of WM[t])box(x+p[0]*k,y-p[2]*k/2,p[1]*k,p[2]*k,z+(p[3]+p[4])*k,p[5],z+p[3]*k);
  X.shadowBlur=0};
 const plr=()=>{const p=g.p,a=g.fx,b=g.fy,px=-b,py=a,w=g.mv?Math.sin(g.t*14):0,m=Math.abs(w)*2,e0=g.eq&&T[g.eq],at=g.cd>(e0?e0.cd-.15:.3),th=e0&&TH[g.eq],o1=(e0&&e0.mg?at?-3:0:-w*5+(at?10:0)),rx=p.x+px*9+a*o1,ry=p.y+py*9+b*o1;
 for(const e of[-1,1])sph(p.x+px*4*e+a*w*e*6,p.y+py*4*e+b*w*e*6,5+(w*e>.6?2:0),4.5,'#2b3a55');
 sph(p.x-a*7,p.y-b*7,17+m,6.5,'#5a4a30');sph(p.x,p.y,14+m,8.5,g.hurt>0?'#e5484d':'#d8862b');sph(p.x,p.y,21+m,7,'#c8742a');
 for(const e of[-1,1]){let hx,hy;if(e==1){hx=rx;hy=ry}else if(th){hx=rx+a*11-px*4;hy=ry+b*11-py*4}else{hx=p.x-px*9+a*w*5;hy=p.y-py*9+b*w*5}sph(hx,hy,17+m,3.2,'#d8862b')}
 sph(p.x,p.y,29+m,6.5,'#e0b48a');sph(p.x-a*1.5,p.y-b*1.5,33+m,6.4,'#3b2a1a');sph(p.x+a*5,p.y+b*5,30+m,2,'#1b1b1f');if(g.eq)wpn(rx,ry,17+m)};
 const car=v=>{const t=v.t,hw=(v.ax?t.w:t.L)/2,hd=(v.ax?t.L:t.w)/2;if(nt>.3)circ(v.x+(v.ax?0:v.d*(hw+22)),v.y+(v.ax?v.d*(hd+22):0),34,`rgba(255,230,160,${.16*nt})`);TP=PT.metal;box(v.x-hw,v.y-hd,hw*2,hd*2,t.h,v.k,3);TP=null;if(t.c)box(v.x-hw*.6,v.y-hd*.6,hw*1.2,hd*1.2,t.h+t.c,[200,35,30],t.h);if(t.L>25)for(const a of[-1,1])for(const e of[-1,1]){const ex=hw>hd,wx=ex?a*hw*.6:e*hw,wy=ex?e*hd:a*hd*.6;box(v.x+wx-2.5,v.y+wy-2.5,5,5,5,[0,0,10])}};
 const wk=[-1e9,()=>box(-20,-20,W+40,20,16,[215,10,30])],wl=[-1e9,()=>box(-20,0,20,H,16,[215,10,30])],wr=[-1e9,()=>box(W,0,20,H,16,[215,10,30])];
 const L=g.in?[]:[wk,wl,wr];for(const b of g.nb)if(vis(b.x,b.y))L.push([b.y+(b.tr?5:60),()=>b.tr?tree(b):bld(b)]);for(const i of g.items)if(vis(i.x,i.y,900))L.push([i.y,()=>itm(i)]);if(!g.in)for(const v of g.veh)if(vis(v.x,v.y,900))L.push([v.y,()=>car(v)]);for(const m of g.mon)if(m.vs&&vis(m.x,m.y,900))L.push([m.y,()=>mon(m)]);L.push([g.p.y,plr]);if(!g.in)L.push([1e9,()=>box(-20,H,W+40,20,16,[215,10,30])]);
 L.sort((a,b)=>a[0]-b[0]);L.forEach(o=>o[1]());
 g.pa=(g.pa||[]).filter(p=>(p.l-=dt)>0);for(const p of g.pa){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=200*dt;p.z=Math.max(1,p.z+p.vz*dt);X.globalAlpha=Math.min(1,p.l*2.5);sph(p.x,p.y,p.z,p.r,p.c)}X.globalAlpha=1;
 drawTr();const fg=X.createLinearGradient(0,0,0,ch*.5);fg.addColorStop(0,f0);fg.addColorStop(1,f1);X.fillStyle=fg;X.fillRect(0,0,cw,ch*.5);
 if(nt>.05){X.fillStyle='#fff';X.globalAlpha=.8*nt;for(const t of STAR)X.fillRect(t[0]*cw,t[1]*ch,t[2],t[2]);X.globalAlpha=1}
 if(nt>.03)night(nt);
 const vg=X.createRadialGradient(cw/2,ch/2,ch*.45,cw/2,ch/2,cw*.7);vg.addColorStop(0,'#0000');vg.addColorStop(1,'#000a');X.fillStyle=vg;X.fillRect(0,0,cw,ch);
 if(g.hurt>0){X.fillStyle=`rgba(229,72,77,${g.hurt*.5})`;X.fillRect(0,0,cw,ch)}
 if(!g.in)reveal();if(g.es%2==0)drawMap();$('bh').style.width=g.hp+'%';hudW();$('bf').style.width=g.f+'%';$('bs').style.width=g.s+'%';
 $('sh').classList.toggle('low',g.hp<30);$('sf').classList.toggle('low',g.f<25);$('ss').classList.toggle('low',g.s<25);
 $('day').textContent=(nt>.3?'🌙 ':'☀️ ')+'Dia '+Math.min(30,Math.floor(g.t/DAY)+1)+'/30';
 const n=near(),h=$('hint');const m=g.mt>0?g.msg:n?(touchUI?'Toque em Coletar — ':'E — coletar ')+T[n.t].n:doorNear();h.textContent=m;h.style.display=m?'block':'none'}


/* ===== INTERIORES ===== */
const IX=700,IY=700,RS={casa:[340,240],mercado:[440,260],hospital:[460,280],delegacia:[400,260],oficina:[420,260],galpao:[520,300],alojamento:[400,240]},
LT={casa:['comida','agua','ferramenta','comida','bastao'],mercado:['comida','agua','comida','agua','medkit'],hospital:['medkit','medkit','agua','municao'],delegacia:['pistola','municao','municao','revolver','medkit'],oficina:['ferramenta','ferramenta','bastao','faca','municao'],galpao:['ferramenta','comida','municao'],alojamento:['municao','smg','medkit','rifle','espingarda']},
FU={casa:[[220,20,80,26,14,10],[190,120,44,34,15,30],[20,20,50,70,12,220],[100,20,30,40,20,30]],mercado:[[40,40,140,16,26,200],[40,90,140,16,26,200],[40,140,140,16,26,200],[240,40,140,16,26,200],[240,90,140,16,26,200],[300,180,100,22,16,30]],hospital:[[230,24,50,26,12,200],[300,24,50,26,12,200],[370,24,50,26,12,200],[24,24,110,20,16,150],[230,170,60,26,12,200]],delegacia:[[24,30,90,20,16,30],[220,30,50,30,15,30],[300,30,50,30,15,30],[220,140,120,14,26,220]],oficina:[[30,30,120,30,20,0],[300,30,80,60,24,10],[200,120,60,60,26,25]],galpao:[[40,40,60,60,28,30],[120,40,60,60,28,30],[40,120,60,60,28,30],[300,40,60,60,28,30],[430,40,60,60,28,30]],alojamento:[[24,24,50,26,12,100],[24,90,50,26,12,100],[230,24,50,26,12,100],[230,90,50,26,12,100]]},
PX={casa:150,hospital:200,delegacia:180,galpao:400,alojamento:200};
const bt=b=>{if(b.tr||b.wl)return null;const z=ZM[b.j*GX+b.i],h=(b.i*5+b.j*3)%7,l=(b.i+b.j*2)%5==0;
 return z==0?(h%3==0?{t:'casa',l}:null):z==2?(h%2==0?{t:['mercado','hospital','delegacia'][(b.i+b.j)%3],l}:null):z==3?(h%2?{t:(b.i+b.j)%2?'oficina':'galpao',l}:null):z==4?((b.i+b.j)%3==0?{t:'alojamento',l}:null):null};
const mkM=(ty,x,y)=>{const T=MT[ty],d=Math.floor(g.t/DAY),h=T.hp*(1+d*.04);return{x,y,ty,s:T.s,hp:h,mh:h,v:T.v*(1+Math.min(d,20)*.01),dm:T.dm+(d/6|0),det:T.det,lm:T.lm,rg:T.rg,cdn:T.cd,nm:T.nm,c0:T.k[0],c1:T.k[1],c2:T.k[2],ey:T.e,hr:Math.round(9*Math.min(T.s,1.5)),fl:0,ac:0,w:0,a:0,dx:0,dy:1,ph:Math.random()*6,ch:0}};
function mkIn(b,d){const[RW,RH]=RS[d.t],w=[],hu=(b.i*13+b.j*7)%40+10,wc=`hsl(${hu},10%,30%)`,
 A=(x,y,ww,hh,c,z,m)=>w.push({x:IX+x,y:IY+y,w:ww,h:hh,c,z,i:m?0:1,j:1,wl:1}),
 V=(x,y0,y1)=>{for(let y=y0;y<y1;y+=40)A(x,y,8,Math.min(40,y1-y),wc,34)},HW=(x0,x1,y)=>A(x0,y,x1-x0,8,wc,34);
 HW(0,RW,0);V(0,8,RH-8);V(RW-8,8,RH-8);HW(0,RW/2-24,RH-8);HW(RW/2+24,RW,RH-8);
 const px=PX[d.t];if(px){const gy=RH*.45|0;V(px,8,gy-23);V(px,gy+23,RH-8)}
 for(const f of FU[d.t])A(f[0],f[1],f[2],f[3],`hsl(${f[5]},25%,32%)`,f[4],1);
 const ok=(x,y)=>!w.some(q=>x>q.x-IX-14&&x<q.x-IX+q.w+14&&y>q.y-IY-14&&y<q.y-IY+q.h+14),it=[],mon=[];
 for(const[u,v]of[[.25,.3],[.75,.3],[.75,.62],[.22,.62],[.5,.42]]){const x=RW*u,y=RH*v;if(ok(x,y)&&Math.random()<(d.t=='alojamento'?.3:.55))it.push({x:IX+x,y:IY+y,t:LT[d.t][Math.random()*LT[d.t].length|0]})}
 const n=(b.i*5+b.j*3)%3,ty={hospital:'run',delegacia:'run',alojamento:'hunt',oficina:'crawl'}[d.t]||'n';
 for(let k=0;k<n;k++){const x=RW*(.65+k*.09),y=RH*(.3+k*.25);if(ok(x,y))mon.push(mkM(ty,IX+x,IY+y))}
 return{w,f:[[IX,IY,0],[IX+RW,IY,0],[IX+RW,IY+RH,0],[IX,IY+RH,0]],it,mon,sx:IX+RW/2,sy:IY+RH-26,ex:IX+RW/2,ey:IY+RH-8,ox:b.x+b.w/2,oy:b.y+b.h+22}}
function dB(){if(g.in)return Math.hypot(g.p.x-g.in.ex,g.p.y-g.in.ey)<34?g.in:0;for(const b of g.nb||[])if(Math.hypot(g.p.x-(b.x+b.w/2),g.p.y-(b.y+b.h+8))<34&&bt(b))return b;return 0}
function doorNear(){const b=dB();if(!b)return'';const p=touchUI?'Toque em Coletar — ':'E — ';if(g.in)return p+'Sair';const d=bt(b);return d.l?'Porta trancada':p+'Entrar ('+d.t+')'}
function door(){const b=dB();if(!b)return;
 if(g.in){const I=g.in;I.it=g.items;I.mon=g.mon;g.items=g.oit;g.mon=g.omon;g.p.x=I.ox;g.p.y=I.oy;g.fx=0;g.fy=1;g.in=null;g.cx=null;beep(300);return say('Você saiu')}
 const d=bt(b);if(d.l){beep(120);return say('Porta trancada')}
 const I=b.int||(b.int=mkIn(b,d));g.oit=g.items;g.omon=g.mon;g.items=I.it;g.mon=I.mon;g.in=I;g.p.x=I.sx;g.p.y=I.sy;g.fx=0;g.fy=-1;g.cx=null;beep(500);say('Entrou: '+d.t)}
let mk;
function saveGame(){
  if(!g||g.over||!me)return;
  const snapshot={
    p:g.in?{x:g.in.ox,y:g.in.oy}:g.p,fx:g.fx,fy:g.fy,hp:g.hp,f:g.f,s:g.s,t:g.t,
    inv:g.inv,cap:g.cap,items:g.in?g.oit:g.items,eq:g.eq,mag:g.mag,res:g.res,
    kills:g.kills,mc:g.mc||0,v:2
  };
  me.sv=snapshot;
  try{S('lc_fog_'+mk,g.fog.toDataURL())}catch(e){}
  const body=JSON.stringify({save_data:snapshot});
  const token=me.token;
  saveRequest=saveRequest.catch(()=>{}).then(()=>fetch(API_BASE+'/game/save',{
    method:'PUT',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},
    body,keepalive:true
  })).then(async response=>{
    if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.erro||'Falha ao salvar');}
  }).catch(error=>console.warn('Não foi possível salvar o progresso no servidor:',error.message));
  return saveRequest;
}
setInterval(()=>{if(scr=='game'&&g&&!g.paused)saveGame()},10000);
addEventListener('pagehide',saveGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame()});
