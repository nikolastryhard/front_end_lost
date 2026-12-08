// ============================================================
// CONFIGURAÇÕES, DADOS E ELEMENTOS DA INTERFACE
// ============================================================
const getElement=id=>document.getElementById(id), MAP_COLUMNS=30, MAP_ROWS=22, PLAYER_START_X=2600, PLAYER_START_Y=600, WORLD_WIDTH=MAP_COLUMNS*200, WORLD_HEIGHT=MAP_ROWS*200, SECONDS_PER_DAY=600;
const storage=(k, v)=> {
    try {
        if(v===undefined)return JSON.parse(localStorage.getItem(k));
        localStorage.setItem(k, JSON.stringify(v))
    }
    catch(e) {
        return null
    }
};
let gameSettings=Object.assign( {
    vol: .5, speed: 1, res: 800
},
storage('lc_cfg')|| {
})
, currentPlayer=null, gameState=null, currentScreen='auth', back='menu', looping=false, audioContext;
const pressedKeys= {
},
touchMovement= {
    x: 0, y: 0
},
isTouchDevice=matchMedia('(pointer:coarse)').matches;
const ITEM_DEFINITIONS= {
    comida: {
        n: 'Comida', w: 1, c: 0, i: '🥫', d: 'Restaura 40 de fome.'
    },
    agua: {
        n: 'Água', w: 1, c: 0, i: '💧', d: 'Restaura 40 de sede.'
    },
    medkit: {
        n: 'Kit médico', w: 1, c: 0, i: '🩹', d: 'Recupera 35 de vida. Espera de 10 s entre usos.'
    },
    ferramenta: {
        n: 'Ferramenta', w: 3, c: 2, i: '🔧', d: 'Aumenta a mochila em 5 kg.'
    },
    municao: {
        n: 'Munição', w: 1, c: 2, i: '🔸', d: 'Pente de 6 balas. Recarregue com R.'
    },
    bastao: {
        n: 'Bastão', w: 2, c: 1, wp: 1, dm: 16, rg: 38, cd: .45, d: 'Corpo a corpo, sem munição.'
    },
    faca: {
        n: 'Facão', w: 1, c: 1, wp: 1, dm: 24, rg: 34, cd: .28, d: 'Corpo a corpo rápido e leve.'
    },
    pistola: {
        n: 'Pistola', w: 2, c: 1, wp: 1, dm: 26, rg: 280, cd: .32, mg: 8, rl: 1, ac: .04, f: 320, d: 'Equilibrada e precisa.'
    },
    revolver: {
        n: 'Revólver', w: 2, c: 1, wp: 1, dm: 50, rg: 300, cd: .7, mg: 6, rl: 1.6, ac: .025, f: 250, d: 'Muito dano, cadência lenta.'
    },
    espingarda: {
        n: 'Espingarda', w: 3, c: 1, wp: 1, dm: 22, rg: 150, cd: .85, mg: 4, sp: 1, rl: 1.4, ac: .1, f: 170, d: 'Dano em cone a curta distância.'
    },
    smg: {
        n: 'Submetralhadora', w: 3, c: 1, wp: 1, dm: 11, rg: 230, cd: .09, mg: 20, rl: 1.5, ac: .14, f: 380, d: 'Rajada rápida, menos precisa.'
    },
    rifle: {
        n: 'Rifle', w: 4, c: 1, wp: 1, dm: 65, rg: 520, cd: 1.05, mg: 5, rl: 1.9, ac: .008, f: 200, d: 'Longo alcance e alta precisão.'
    }
};
const INVENTORY_SECTIONS=['Bolso frontal: consumíveis', 'Compartimento principal: armas', 'Bolso lateral: equipamento'];
const ITEM_COLORS= {
    comida: '#f2a93b', agua: '#4aa3ff', ferramenta: '#e5484d', medkit: '#ff5a5f', municao: '#d9c25a', bastao: '#a9743f', pistola: '#c8ced8', espingarda: '#b58a5a', faca: '#c8ced8', revolver: '#aab1bd', smg: '#8a929e', rifle: '#8a5a2b', vida: '#e5484d'
};
const ITEM_ICONS= {
    medkit: '<rect x="6" y="14" width="36" height="27" rx="4" fill="#e8ecef"/><rect x="6" y="14" width="36" height="7" rx="3" fill="#c9d0d6"/><path d="M17 14v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" fill="none" stroke="#8a929e" stroke-width="3"/><rect x="21" y="23" width="6" height="14" fill="#d63a3f"/><rect x="17" y="27" width="14" height="6" fill="#d63a3f"/>', comida: '<ellipse cx="24" cy="40" rx="12" ry="3" fill="#9aa1ac"/><rect x="12" y="14" width="24" height="26" fill="#c9ced6"/><rect x="12" y="21" width="24" height="12" fill="#d9482b"/><circle cx="24" cy="27" r="4" fill="#ffd58a"/><ellipse cx="24" cy="14" rx="12" ry="3" fill="#eef0f4"/>', agua: '<path d="M20 10h8v5l5 6v19a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V21l5-6z" fill="#4aa3ff"/><rect x="15" y="27" width="18" height="8" fill="#fff" opacity=".55"/><rect x="19" y="4" width="10" height="6" rx="1" fill="#f2f4f8"/><path d="M18 22v14" stroke="#fff" opacity=".5" stroke-width="2"/>', ferramenta: '<rect x="5" y="20" width="38" height="22" rx="3" fill="#c23a2c"/><rect x="5" y="20" width="38" height="8" rx="3" fill="#9a2a20"/><path d="M16 20v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" fill="none" stroke="#2b2f36" stroke-width="3"/><rect x="20" y="25" width="8" height="7" rx="1" fill="#e6c25a" stroke="#7a5c14"/><rect x="5" y="34" width="38" height="2" fill="#00000030"/><g fill="#aab3c0"><rect x="6" y="21" width="4" height="4"/><rect x="38" y="21" width="4" height="4"/><rect x="6" y="37" width="4" height="4"/><rect x="38" y="37" width="4" height="4"/></g>', municao: '<rect x="5" y="16" width="38" height="24" rx="2" fill="#5c6b3a"/><rect x="4" y="12" width="40" height="8" rx="2" fill="#48552f"/><rect x="5" y="27" width="38" height="4" fill="#e6c25a"/><path d="M17 12v-3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3" fill="none" stroke="#23281a" stroke-width="3"/><rect x="20" y="20" width="8" height="5" rx="1" fill="#2b2f36"/><g fill="#b98a2a"><rect x="9" y="33" width="3" height="5"/><rect x="14" y="33" width="3" height="5"/><rect x="31" y="33" width="3" height="5"/><rect x="36" y="33" width="3" height="5"/></g>', bastao: '<g transform="rotate(-45 24 24)"><rect x="1" y="21" width="16" height="6" rx="2" fill="#2a2013"/><path d="M4 21v6M8 21v6M12 21v6" stroke="#c9a85a" stroke-width="1.5"/><path d="M17 22l14-2v8l-14-2z" fill="#a9743f"/><rect x="30" y="17" width="15" height="14" rx="4" fill="#8a5a2b"/><rect x="33" y="17" width="3" height="14" fill="#8b95a2"/><rect x="40" y="17" width="2.5" height="14" fill="#8b95a2"/><g fill="#d6dbe2"><path d="M37 17l1.5-4 1.5 4z"/><path d="M37 31l1.5 4 1.5-4z"/><path d="M43 17l1.2-3 1.2 3z"/></g></g>', faca: '<polygon points="12,36 36,8 42,13 22,42" fill="#c8ced8"/><polygon points="5,39 12,36 22,42 12,46" fill="#5a3b1e"/>', pistola: '<rect x="6" y="12" width="36" height="10" rx="2" fill="#c8ced8"/><rect x="9" y="21" width="10" height="19" rx="2" fill="#3a3d44" transform="rotate(-10 14 30)"/><path d="M20 22h8v5h-8z" fill="#8a929e"/>', revolver: '<rect x="18" y="12" width="26" height="6" fill="#c8ced8"/><circle cx="20" cy="20" r="8" fill="#aab1bd"/><rect x="6" y="14" width="14" height="8" fill="#aab1bd"/><rect x="6" y="24" width="9" height="17" rx="2" fill="#7a4a25" transform="rotate(-14 10 32)"/>', espingarda: '<rect x="16" y="15" width="30" height="5" fill="#c8ced8"/><rect x="16" y="20" width="22" height="4" fill="#8a929e"/><path d="M3 22l13-7v10l-9 6z" fill="#8a5a2b"/><rect x="26" y="24" width="10" height="3" fill="#8a5a2b"/>', smg: '<rect x="6" y="13" width="32" height="10" rx="2" fill="#aeb5c0"/><rect x="38" y="16" width="8" height="4" fill="#8a929e"/><rect x="20" y="23" width="6" height="18" fill="#3a3d44"/><rect x="9" y="23" width="7" height="11" rx="2" fill="#3a3d44" transform="rotate(-10 12 28)"/>', rifle: '<rect x="14" y="21" width="32" height="4" fill="#c8ced8"/><rect x="20" y="14" width="14" height="5" rx="2" fill="#3a3d44"/><path d="M2 23l12-2v9L5 34z" fill="#8a5a2b"/><rect x="15" y="25" width="16" height="6" fill="#8a5a2b"/>', vida: '<path d="M24 41C5 28 8 11 18 11c4 0 6 3 6 5 0-2 2-5 6-5 10 0 13 17-6 30z" fill="#e5484d"/>'
};
const Wd=[26, 45, 30], Dk=[220, 10, 22], Mt=[215, 10, 55], WEAPON_SHAPES= {
    bastao: [[-11, 7, 3.4, 0, 3.4, [28, 25, 16]], [-9, 1, 3.8, 0, 3.6, [40, 50, 50]], [-6.5, 1, 3.8, 0, 3.6, [40, 50, 50]], [-4, 13, 4, 0, 4, Wd], [9, 7, 5.6, -.4, 4.6, [26, 40, 24]], [9, 1.6, 6, -.6, 4.8, [215, 10, 55]], [12, 1, 1.4, 4.6, 6.4, [215, 10, 80]], [14.5, 1, 1.4, 4.6, 6.4, [215, 10, 80]]], faca: [[-6, 14, 3, 0, 2, [210, 8, 72]], [-11, 5, 3.5, 0, 3, Dk]], pistola: [[-6, 12, 4, 3, 4, Mt], [-6, 4, 4, 0, 3, Dk]], revolver: [[-3, 13, 3, 4, 3, Mt], [-7, 6, 5, 2, 5, Mt], [-8, 4, 4, 0, 3, Wd]], espingarda: [[-2, 14, 3, 3, 3, Mt], [-13, 14, 4, 1, 4, Wd]], smg: [[-4, 14, 4, 3, 4, [215, 8, 38]], [-1, 5, 4, 0, 4, Dk], [-8, 4, 4, 1, 3, Dk]], rifle: [[-2, 18, 3, 4, 3, Mt], [-14, 13, 4, 1, 5, Wd], [-8, 5, 3, 7, 2, Dk]]
},
WEAPON_GRIP_OFFSETS= {
    bastao: 8, faca: 8.5, pistola: 4, revolver: 6, espingarda: 5, smg: -1.5, rifle: 6.5
},
TWO_HANDED_WEAPONS= {
    smg: 1, espingarda: 1, rifle: 1
},
ITEM_RENDERERS= {
    ferramenta: (x, y, z)=> {
        drawBox(x-8, y-5, 16, 10, z+8, [4, 68, 40], z);
        drawBox(x-8.4, y-5.4, 16.8, 10.8, z+11, [4, 68, 28], z+8);
        drawBox(x-2, y+5.4, 4, .8, z+10, [45, 80, 62], z+6);
        drawBox(x-5, y-1, 1.6, 2, z+15, [0, 0, 25], z+11);
        drawBox(x+3.4, y-1, 1.6, 2, z+15, [0, 0, 25], z+11);
        drawBox(x-5, y-1, 10, 2, z+16, [0, 0, 32], z+14.4)
    },
    municao: (x, y, z)=> {
        drawBox(x-7, y-4.5, 14, 9, z+8, [75, 32, 28], z);
        drawBox(x-7.5, y-5, 15, 10, z+11, [75, 30, 20], z+8);
        drawBox(x-7.6, y-5.1, 15.2, 10.2, z+6, [48, 90, 55], z+4);
        drawBox(x-3, y-1, 6, 2, z+14, [0, 0, 18], z+11);
        drawBox(x-2, y+5, 4, .8, z+9, [0, 0, 60], z+5)
    }
};
const createItemIcon=t=>`<svg class="ic" viewBox="0 0 48 48">${ITEM_ICONS[t]}</svg>`, getItemStats=t=> {
    const w=ITEM_DEFINITIONS[t];
    return w.wp?(w.mg?`Dano ${w.dm} · Alcance ${w.rg} · ${(1/w.cd).toFixed(1)} tiros/s · Pente ${w.mg} · Recarga ${w.rl}s · Precisão ${Math.round((1-w.ac*4)*100)}%`: `Dano ${w.dm} · Alcance ${w.rg} · ${(1/w.cd).toFixed(1)} golpes/s`): ''
};
// ============================================================
// COMUNICAÇÃO COM O SERVIDOR (Axios)
// ============================================================
const API_BASE = '/api';
let saveRequest = Promise.resolve();
async function api(path, options= {
})
{
    const headers = {
        'Content-Type': 'application/json', ...(options.headers|| {
        })
    };
    if (currentPlayer && currentPlayer.token) headers.Authorization = `Bearer ${currentPlayer.token}`;
    try {
        const response = await axios( {
            url: API_BASE + path, method: options.method || 'GET', headers, data: options.body ? JSON.parse(options.body) : undefined, timeout: 15000
        })
        ;
        return response.data;
    }
    catch (error) {
        const message = error.response?.data?.erro || (error.code === 'ECONNABORTED' ? 'O servidor demorou para responder.' : null) || 'Não foi possível concluir a operação. Verifique o servidor.';
        throw new Error(message);
    }
}
function applyPlayer(data) {
    currentPlayer = {
        id: data.id, email: data.email, nickname: data.nickname, token: data.token || (currentPlayer && currentPlayer.token), statistics: {
            w: Number(data.wins||0), l: Number(data.losses||0), best: Number(data.best_day||0)
        },
        saveData: data.save_data || null
    };
    playerKey = String(currentPlayer.id);
}
function show(id) {
    document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on', e.id===id));
    currentScreen=id;
    if(id=='cfg') {
        getElement('cv1').value=gameSettings.vol;
        getElement('cv2').value=gameSettings.speed;
        getElement('cv3').value=gameSettings.res
    }
}
function playSound(f, d=.1) {
    if(!gameSettings.vol)return;
    try {
        audioContext=audioContext||new AudioContext();
        const o=audioContext.createOscillator(), v=audioContext.createGain();
        o.frequency.value=f;
        v.gain.value=gameSettings.vol*.15;
        o.connect(v);
        v.connect(audioContext.destination);
        o.start();
        o.stop(audioContext.currentTime+d)
    }
    catch(e) {
    }
}
const showAuthError=m=> {
    getElement('er').textContent=m
};
async function doAuth(reg) {
    const e=getElement('em').value.trim().toLowerCase(), p=getElement('pw').value, n=getElement('nk').value.trim();
    if(!e||!p)return showAuthError('Preencha e-mail e senha.');
    if(reg && (!n || p.length<6))return showAuthError('Informe nickname e senha com 6+ caracteres.');
    const buttons=[getElement('bLogin'), getElement('bReg')];
    buttons.forEach(b=>b.disabled=true);
    showAuthError('Conectando ao servidor...');
    try {
        const data=await api(reg?'/auth/register': '/auth/login', {
            method: 'POST', body: JSON.stringify(reg? {
                email: e, password: p, nickname: n
            }
            : {
                email: e, password: p
            })
        })
        ;
        applyPlayer(data);
        showAuthError('');
        getElement('pw').value='';
        toMenu();
    }
    catch(error) {
        showAuthError(error.message);
    }
    finally {
        buttons.forEach(b=>b.disabled=false);
    }
}
function logout() {
    saveGame();
    currentPlayer=null;
    playerKey=null;
    gameState=null;
    getElement('pw').value='';
    showAuthError('');
    show('auth');
}
function toMenu() {
    saveGame();
    gameState=null;
    const s=currentPlayer.statistics;
    getElement('mn').innerHTML=`<b class="hi">Olá, ${String(currentPlayer.nickname).replace(/[<>&]/g,'')}!</b><div class="stats"><div><b>${s.w}</b><small>Vitórias</small></div><div><b>${s.l}</b><small>Derrotas</small></div><div><b>${s.best}</b><small>Melhor dia</small></div></div>${currentPlayer.saveData?'<button onclick="start(1)">Continuar (dia '+(Math.floor(currentPlayer.saveData.t/SECONDS_PER_DAY)+1)+')</button>':''}<button ${currentPlayer.saveData?'class="g" ':''}onclick="start()">Novo jogo</button><button class="g" onclick="back='menu';show('cfg')">Configurações</button><button class="g" onclick="logout()">Sair</button>`;
    show('menu');
}
function saveCfg() {
    gameSettings= {
        vol: +getElement('cv1').value, speed: +getElement('cv2').value, res: +getElement('cv3').value
    };
    storage('lc_cfg', gameSettings);
    sizeCv();
    show(back);
    if(back=='game')startGameLoop()
}
function sizeCv() {
    const c=getElement('cv');
    c.width=gameSettings.res;
    c.height=Math.round(gameSettings.res*.625)
}
// ============================================================
// MAPA, TERRENO, CONSTRUÇÕES E ITENS
// ============================================================
const worldObjects=[], terrainByCell=[], lootSpawnRegions=[], objectsByCell= {
},
getTerrainType=(i, j)=> {
    const h=(i*7+j*13)%10;
    if(i>=19&&j>=14)return 4;
    if(i>=11&&i<=17&&j>=1&&j<=3)return(i*3+j)%4?0: 1;
    if(j<5)return h<6?1: 0;
    if(i>=8&&i<=17&&j>=6&&j<=12)return h<5?2: h<8?0: 3;
    if(i<8&&j>=9)return h<6?3: 1;
    return h<3?1: h==3?2: h==4?3: 0
};
for(let j=0; j<MAP_ROWS; j++)for(let i=0; i<MAP_COLUMNS; i++) {
    const k=getTerrainType(i, j), a=objectsByCell[i+','+j]=[];
    terrainByCell[j*MAP_COLUMNS+i]=k;
    if(k>1)lootSpawnRegions.push([i, j]);
    if(k==4) {
        if(i==19&&j!=16) {
            const w= {
                x: i*200+8, y: j*200, w: 8, h: 200, i, j, c: 'hsl(40,6%,32%)', z: 34, wl: 1
            };
            worldObjects.push(w);
            a.push(w)
        }
        if(j==14&&i!=23) {
            const w= {
                x: i*200, y: j*200+8, w: 200, h: 8, i, j, c: 'hsl(40,6%,32%)', z: 34, wl: 1
            };
            worldObjects.push(w);
            a.push(w)
        }
    }
    if(k==1) {
        for(let n=0; n<7; n++) {
            const t= {
                x: i*200+30+(i*31+j*17+n*53)%130, y: j*200+30+(i*13+j*29+n*71)%130, w: 10, h: 10, tr: 1, z: 34+n%3*10, i, j, c: 'hsl(28,40%,25%)'
            };
            worldObjects.push(t);
            a.push(t)
        }
        continue
    }
    if(k==0&&(i*7+j*3)%10<3)continue;
    const b= {
        x: i*200+40, y: j*200+40, w: 120, h: 120, i, j, c: k==4?`hsl(95,14%,${24+(i+j)%3*4}%)`: k==2?`hsl(${(i*j*7)%20},22%,${18+(i+j)%3*4}%)`: k==3?`hsl(35,8%,${26+(i+j)%3*4}%)`: `hsl(${210+(i*j*13)%40},12%,${22+((i+j)%3)*5}%)`
    };
    if(k!=3) {
        b.w=96+(i*7+j*3)%25;
        b.h=94+(i*5+j*11)%27
    }
    if(k==3) {
        b.h=70+(i*5)%40;
        b.z=38
    }
    else if(k==2)b.z=95+(i+j)%3*15;
    else if(k==4)b.z=48+(i*3+j)%3*10;
    worldObjects.push(b);
    a.push(b)
}
const getNearbyBuildings=(x, y)=>gameState&&gameState.in?gameState.in.w: objectsByCell[(x/200|0)+','+(y/200|0)]||[], isCollision=(x, y, r)=>x<r||y<r||x>WORLD_WIDTH-r||y>WORLD_HEIGHT-r||getNearbyBuildings(x, y).some(b=>x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r);
const isBlocked=(x, y)=>getNearbyBuildings(x, y).some(b=>!b.tr&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h), hasLineOfSight=(x0, y0, x1, y1)=> {
    const n=Math.ceil(Math.hypot(x1-x0, y1-y0)/16);
    for(let i=1; i<n; i++)if(isBlocked(x0+(x1-x0)*i/n, y0+(y1-y0)*i/n))return false;
    return true
};
const WEAPON_TYPES=['bastao', 'faca', 'pistola', 'revolver', 'espingarda', 'smg', 'rifle'], WEAPON_SPAWN_WEIGHTS=[[3, 3, 3, 2, 2, 1, 1], [1, 1, 2, 3, 3, 4, 4]], WEAPON_LOOT_CHANCES=[[.3, .6, .72, .86, .95], [.4, .75, .85, .93, .97], [.1, .2, .3, .5, .62], [.25, .5, .66, .8, .9], [.12, .24, .3, .55, .72]], getZoneAt=(x, y)=>terrainByCell[(y/200|0)*MAP_COLUMNS+(x/200|0)]||0;
const LOOT_TABLES=[['comida', 'agua', 'comida', 'agua', 'bastao', 'faca'], ['municao', 'ferramenta', 'municao', 'pistola'], ['medkit', 'revolver', 'espingarda', 'smg', 'medkit'], ['rifle', 'smg', 'medkit']], LOOT_PROBABILITIES=[[.62, .9, .985], [.7, .93, .99], [.5, .82, .97], [.55, .85, .975], [.5, .8, .94]];
const chooseLoot=z=> {
    const r=Math.random(), t=LOOT_PROBABILITIES[z||0], k=t.findIndex(v=>r<v);
    return LOOT_TABLES[k<0?3: k][Math.random()*LOOT_TABLES[k<0?3: k].length|0]
};
const getLootDensity=(x, y)=>((((x/200|0)*73856093)^((y/200|0)*19349663))>>>0)%100/100;
function spawnLoot(t, nr) {
    for(let k=0; k<30; k++) {
        const c=!nr&&Math.random()<.25?lootSpawnRegions[Math.random()*lootSpawnRegions.length|0]: 0, x=nr?PLAYER_START_X-190+Math.random()*380: c?c[0]*200+Math.random()*200: Math.random()*WORLD_WIDTH, y=nr?PLAYER_START_X-190+Math.random()*380: c?c[1]*200+Math.random()*200: Math.random()*WORLD_HEIGHT;
        if(isCollision(x, y, 14))continue;
        if(!nr&&(getLootDensity(x, y)<.55||Math.hypot(x-gameState.p.x, y-gameState.p.y)<600||getZoneAt(x, y)==4&&Math.random()<.9))continue;
        gameState.items.push( {
            x, y, t: t||chooseLoot(getZoneAt(x, y))
        })
        ;
        return
    }
}
function start(c) {
    try {
        audioContext=audioContext||new AudioContext();
        audioContext.resume()
    }
    catch(e) {
    }
    sizeCv();
    gameState= {
        p: {
            x: PLAYER_START_X, y: PLAYER_START_Y
        },
        facingX: 1, facingY: 0, health: 100, f: 100, s: 100, t: 0, inventory: [], medkitCooldown: 0, cap: 10, items: [], sp: 0, mon: [], ms: 2, eq: null, mag: {
        },
        res: 0, cd: 0, rl: 0, sw: 0, kills: 0, sel: null, tr: null, veh: [], iv: 0, kx: 0, ky: 0, hurt: 0, sh: 0, es: 0, cause: '', paused: false, over: false, msg: '', mt: 0, last: performance.now()
    };
    minimapCanvas=minimapCanvas||createMap();
    gameState.fog=createFogOfWar();
    updateMiniMapCanvas(0);
    if(c&&currentPlayer.saveData) {
        Object.assign(gameState, JSON.parse(JSON.stringify(currentPlayer.saveData)));
        const savedProgress=currentPlayer.saveData;
        if(savedProgress.inventory===undefined&&Array.isArray(savedProgress.inv))gameState.inventory=savedProgress.inv;
        if(savedProgress.health===undefined&&savedProgress.hp!==undefined)gameState.health=savedProgress.hp;
        if(savedProgress.medkitCooldown===undefined&&savedProgress.mc!==undefined)gameState.medkitCooldown=savedProgress.mc;
        if(savedProgress.facingX===undefined&&savedProgress.fx!==undefined)gameState.facingX=savedProgress.fx;
        if(savedProgress.facingY===undefined&&savedProgress.fy!==undefined)gameState.facingY=savedProgress.fy;
        delete gameState.inv;
        delete gameState.hp;
        delete gameState.mc;
        delete gameState.fx;
        delete gameState.fy;
        if(!currentPlayer.saveData.v)gameState.items=gameState.items.filter(()=>Math.random()<.2);
        const u=storage('lc_fog_'+playerKey);
        if(u) {
            const im=new Image();
            im.onload=()=> {
                const C=gameState.fog.getContext('2d');
                C.globalCompositeOperation='copy';
                C.drawImage(im, 0, 0);
                C.globalCompositeOperation='source-over'
            };
            im.src=u
        }
    }
    else {
        for(let i=0; i<60; i++)spawnLoot();
        ['bastao', 'comida', 'agua'].forEach(t=>spawnLoot(t, 1));
        lootSpawnRegions.forEach(([i, j])=> {
            const z=terrainByCell[j*MAP_COLUMNS+i], q=Math.random(), n=z==4?(q<.04?3: q<.2?1: 0): (q<.4?1: 0); for(let c=0; c<n; c++)for(let k=0; k<20; k++) {
                const x=i*200+Math.random()*200, y=j*200+Math.random()*200; if(!isCollision(x, y, 14)) {
                    gameState.items.push( {
                        x, y, t: chooseLoot(z)
                    })
                    ; break
                }
            }
        })
        ;
        [[27, 20, 3], [22, 17, 1], [2, 2, 1], [27, 3, 1], [4, 18, 1], [16, 20, 1], [24, 9, 1]].forEach(([i, j, n])=> {
            for(let c=0; c<n; c++)if(Math.random()<.5)for(let k=0; k<20; k++) {
                const x=i*200+Math.random()*200, y=j*200+Math.random()*200; if(!isCollision(x, y, 14)) {
                    gameState.items.push( {
                        x, y, t: ['medkit', 'revolver', 'smg', 'rifle', 'espingarda'][Math.random()*5|0]
                    })
                    ; break
                }
            }
        })
    }
    for(let i=0; i<MAX_VEHICLES; i++)spawnVehicle();
    getElement('end').classList.remove('on');
    getElement('inv').classList.remove('on');
    renderInv();
    [['sh', 'vida', 'Vida'], ['sf', 'comida', 'Fome'], ['ss', 'agua', 'Sede']].forEach(([i, t, n])=>getElement(i).querySelector('span').innerHTML=createItemIcon(t)+n);
    show('game');
    startGameLoop()
}
function startGameLoop() {
    if(!looping) {
        looping=true;
        gameState.last=performance.now();
        requestAnimationFrame(loop)
    }
}
// ============================================================
// MECÂNICAS DO JOGADOR E INVENTÁRIO
// ============================================================
const calculateInventoryWeight=()=>gameState.inventory.reduce((a, t)=>a+ITEM_DEFINITIONS[t].w, 0);
const playing=()=>currentScreen=='game'&&gameState&&!gameState.over&&!gameState.paused;
function showMessage(m) {
    gameState.msg=m;
    gameState.mt=1.6
}
function collect() {
    if(!playing())return;
    const it=getNearbyItem();
    if(!it) {
        door();
        return
    }
    if(calculateInventoryWeight()+ITEM_DEFINITIONS[it.t].w>gameState.cap) {
        playSound(120);
        return showMessage('Mochila cheia!')
    }
    gameState.inventory.push(it.t);
    gameState.items.splice(gameState.items.indexOf(it), 1);
    playSound(520);
    createParticle(gameState.p.x, gameState.p.y, ITEM_COLORS[it.t]);
    showMessage('+ '+ITEM_DEFINITIONS[it.t].n);
    renderInv()
}
function getNearbyItem() {
    return gameState.items.find(i=>Math.hypot(i.x-gameState.p.x, i.y-gameState.p.y)<28)
}
function use(t) {
    const i=gameState.inventory.indexOf(t);
    if(i<0||gameState.over||gameState.paused)return;
    if(ITEM_DEFINITIONS[t].wp)return equip(t);
    if(t=='municao')return showMessage('Use R para recarregar');
    if(t=='medkit') {
        if(gameState.health>=100)return showMessage('Vida cheia');
        if(gameState.medkitCooldown>0)return showMessage('Aguarde '+Math.ceil(gameState.medkitCooldown)+'s')
    }
    gameState.inventory.splice(i, 1);
    if(t=='comida')gameState.f=Math.min(100, gameState.f+40);
    else if(t=='agua')gameState.s=Math.min(100, gameState.s+40);
    else if(t=='medkit') {
        gameState.health=Math.min(100, gameState.health+35);
        gameState.medkitCooldown=10;
        showMessage('+35 de vida')
    }
    else {
        gameState.cap+=5;
        showMessage('Mochila +5 kg')
    }
    playSound(700);
    createParticle(gameState.p.x, gameState.p.y, ITEM_COLORS[t]);
    renderInv()
}
function equip(t) {
    gameState.eq=gameState.eq==t?null: t;
    if(gameState.eq&&gameState.mag[t]==null)gameState.mag[t]=0;
    playSound(380);
    showMessage(gameState.eq?ITEM_DEFINITIONS[t].n+' equipado': 'Arma guardada');
    renderInv()
}
function drop(t) {
    const i=gameState.inventory.indexOf(t);
    if(i<0)return;
    gameState.inventory.splice(i, 1);
    if(gameState.eq==t&&!gameState.inventory.includes(t))gameState.eq=null;
    const x=gameState.p.x+gameState.facingX*22, y=gameState.p.y+gameState.facingY*22;
    gameState.items.push(isCollision(x, y, 10)? {
        x: gameState.p.x, y: gameState.p.y, t
    }
    : {
        x, y, t
    })
    ;
    playSound(300);
    renderInv()
}
function sel(t) {
    gameState.sel=gameState.sel==t?null: t;
    renderInv()
}
function renderInv() {
    if(!gameState)return;
    const w=calculateInventoryWeight();
    let h=`<div class="bk"><div class="hd"><b>Mochila</b><span>${w}/${gameState.cap} kg</span><button class="g" onclick="toggleInv()" aria-label="Fechar">✕</button></div>`;
    for(let c=0, k; c<3; c++) {
        k=0;
        h+=`<div class="cp"><small>${INVENTORY_SECTIONS[c]}</small><div class="gr">`;
        for(const t in ITEM_DEFINITIONS) {
            if(ITEM_DEFINITIONS[t].c!=c)continue;
            const n=gameState.inventory.filter(i=>i===t).length;
            if(n) {
                k++;
                h+=`<button class="sl${gameState.sel==t?' on':''}${gameState.eq==t?' eq':''}" onclick="sel('${t}')">${createItemIcon(t)}<b>×${n}</b><small>${ITEM_DEFINITIONS[t].n}</small></button>`
            }
        }
        h+='<div class="sl em"></div>'.repeat(Math.max(4, Math.ceil(k/4)*4)-k)+'</div></div>'
    }
    h+=`<div class="cp"><small>Ocupado ${w} kg · livre ${gameState.cap-w} kg</small><div class="oc">${gameState.inventory.flatMap(t=>Array(ITEM_DEFINITIONS[t].w).fill(t)).map(t=>`<i style="background:${ITEM_COLORS[t]}"></i>`).join('')}${'<i class="fr"></i>'.repeat(gameState.cap-w)}</div></div>`;
    const s=gameState.sel&&gameState.inventory.includes(gameState.sel)?gameState.sel: null;
    h+=`<div class="ds">${s?`<b>$ {
        ITEM_DEFINITIONS[s].n
    }
    </b><small>$ {
        ITEM_DEFINITIONS[s].w
    }
    kg. $ {
        ITEM_DEFINITIONS[s].d
    }
    </small><small>$ {
        getItemStats(s)
    }
    </small><div><button onclick="use('${s}')" $ {
        s=='municao'?'disabled': ''
    }
    >$ {
        ITEM_DEFINITIONS[s].wp?(gameState.eq==s?'Desequipar': 'Equipar'): 'Usar'
    }
    </button><button class="g" onclick="drop('${s}')">Largar</button></div>`:'<small>Toque em um item para selecioná-lo.</small>'}</div></div>`;
    getElement('inv').innerHTML=h
}
function cycle() {
    if(!playing())return;
    const w=WEAPON_TYPES.filter(t=>gameState.inventory.includes(t)), i=w.indexOf(gameState.eq);
    gameState.eq=i+1<w.length?w[i+1]: null;
    if(gameState.eq&&gameState.mag[gameState.eq]==null)gameState.mag[gameState.eq]=0;
    showMessage(gameState.eq?ITEM_DEFINITIONS[gameState.eq].n: 'Desarmado');
    renderInv()
}
function reload() {
    if(!playing()||!gameState.eq||!ITEM_DEFINITIONS[gameState.eq].mg||gameState.rl>0||(gameState.mag[gameState.eq]|0)>=ITEM_DEFINITIONS[gameState.eq].mg)return;
    if(!gameState.res&&!gameState.inventory.includes('municao'))return showMessage('Sem munição');
    gameState.rl=ITEM_DEFINITIONS[gameState.eq].rl;
    playSound(240, .15);
    showMessage('Recarregando...')
}
function finishReload() {
    const t=gameState.eq;
    if(!t||!ITEM_DEFINITIONS[t].mg)return;
    while((gameState.mag[t]|0)<ITEM_DEFINITIONS[t].mg) {
        if(!gameState.res) {
            const i=gameState.inventory.indexOf('municao');
            if(i<0)break;
            gameState.inventory.splice(i, 1);
            gameState.res=6
        }
        gameState.mag[t]=(gameState.mag[t]|0)+1;
        gameState.res--
    }
    playSound(420, .1);
    renderInv()
}
function attack() {
    if(!playing()||gameState.cd>0||gameState.rl>0)return;
    const t=gameState.eq, w=t?ITEM_DEFINITIONS[t]: {
        dm: 6, rg: 24, cd: .5
    };
    if(w.mg) {
        if(!gameState.mag[t]) {
            playSound(150, .05);
            gameState.cd=.3;
            return gameState.res||gameState.inventory.includes('municao')?reload(): showMessage('Sem munição')
        }
        gameState.mag[t]--
    }
    const p=gameState.p;
    let a=gameState.facingX, b=gameState.facingY;
    gameState.cd=w.cd;
    if(w.ac) {
        const q=(Math.random()-.5)*w.ac*2, c=Math.cos(q), n=Math.sin(q);
        [a, b]=[a*c-b*n, a*n+b*c]
    }
    let hs=gameState.mon.map(m=> {
        const dx=m.x-p.x, dy=m.y-p.y, l=dx*a+dy*b, d=Math.abs(dx*b-dy*a); return[m, l>0&&l<w.rg+12&&m.ls!==false&&d<(w.sp?l*.4+12: w.mg?13: 22)?l: 0]
    })
    .filter(h=>h[1]).sort((u, v)=>u[1]-v[1]);
    if(!w.sp)hs=hs.slice(0, 1);
    hs.forEach(h=>damageMonster(h[0], w.dm));
    if(w.mg) {
        const l=hs.length&&!w.sp?hs[0][1]: w.rg;
        gameState.tr= {
            x: p.x+a*10, y: p.y+b*10, x2: p.x+a*l, y2: p.y+b*l, l: .08
        };
        createParticle(p.x+a*14, p.y+b*14, '#ffd58a', 4);
        playSound(w.f, .1);
        gameState.sh=Math.max(gameState.sh, t=='rifle'?.4: .15)
    }
    else {
        gameState.sw=.2;
        playSound(210, .07)
    }
}
function damageMonster(m, d) {
    m.hp-=d;
    m.fl=.12;
    createParticle(m.x, m.y, '#8a1c1c', 6);
    playSound(260, .05);
    const l=Math.hypot(m.x-gameState.p.x, m.y-gameState.p.y)||1, nx=m.x+(m.x-gameState.p.x)/l*6, ny=m.y+(m.y-gameState.p.y)/l*6;
    if(!isCollision(nx, ny, 9)) {
        m.x=nx;
        m.y=ny
    }
    if(m.hp<=0) {
        gameState.mon.splice(gameState.mon.indexOf(m), 1);
        gameState.kills++;
        createParticle(m.x, m.y, '#4d6142', 18);
        playSound(140, .2);
        const r=Math.random(), t=r<.06?'comida': r<.11?'municao': r<.14?'agua': r<.15?'ferramenta': r<.16?'medkit': 0;
        if(t)gameState.items.push( {
            x: m.x, y: m.y, t
        })
        ;
        showMessage('Derrotado: '+m.nm)
    }
}
const getMaxMonsters=()=>(gameState.t%SECONDS_PER_DAY/SECONDS_PER_DAY>.5?4: 3)+( {
    2: 1, 3: 1, 4: 1
}
[getZoneAt(gameState.p.x, gameState.p.y)]||0);
const monsterTypes= {
    n: {
        hp: 40, v: 55, dm: 6, det: 230, lm: 3, rg: 20, s: 1, cd: 1, nm: 'zumbi', k: ['#7f9a6a', '#4d6142', '#5c4a3a'], e: '#ffe066'
    },
    run: {
        hp: 22, v: 118, dm: 5, det: 320, lm: 2, rg: 18, s: .9, cd: .7, nm: 'corredor', k: ['#b8b07a', '#7a6a3a', '#6a3a2a'], e: '#fff'
    },
    brute: {
        hp: 240, v: 36, dm: 22, det: 210, lm: 4, rg: 30, s: 1.7, cd: 1.7, nm: 'brutamontes', k: ['#8a7a5a', '#5a2a2a', '#4e2c2c'], e: '#ff8a3a'
    },
    crawl: {
        hp: 26, v: 55, dm: 9, det: 120, lm: 2, rg: 14, s: .6, cd: 1.1, nm: 'rastejante', k: ['#5f6f5a', '#3a4436', '#2a2f2a'], e: '#9aff9a'
    },
    hunt: {
        hp: 75, v: 92, dm: 12, det: 520, lm: 10, rg: 20, s: 1.05, cd: .9, nm: 'caçador', k: ['#8a4a4a', '#4a1f1f', '#2a1a1a'], e: '#ff4040'
    },
    mut: {
        hp: 520, v: 66, dm: 34, det: 420, lm: 12, rg: 34, s: 2.2, cd: 2, nm: 'mutante', k: ['#7a4f8f', '#3f2450', '#2a1a38'], e: '#c8ff40'
    }
},
monsterTypeOrder=['n', 'run', 'brute', 'crawl', 'hunt', 'mut'], monsterSpawnWeights=[[48, 14, 1, 30, 7, 0], [40, 4, 2, 0, 22, .1], [38, 30, 4, 12, 10, .15], [25, 8, 32, 14, 12, .5], [12, 2, 25, 0, 35, 2]];
function spawnMonster() {
    for(let k=0; k<12; k++) {
        const a=Math.random()*6.28, r=320+Math.random()*300, x=gameState.p.x+Math.cos(a)*r, y=gameState.p.y+Math.sin(a)*r;
        if(isCollision(x, y, 14))continue;
        const w=(monsterSpawnWeights[getZoneAt(x, y)]||monsterSpawnWeights[0]).slice(), cn=t=>gameState.mon.filter(m=>m.ty==t).length;
        if(x%200<30||y%200<30)w[1]+=18;
        if(cn('mut'))w[5]=0;
        if(cn('brute')>1)w[2]=0;
        if(cn('hunt')>1)w[4]=0;
        let q=Math.random()*w.reduce((a, b)=>a+b), i=0;
        while(i<5&&(q-=w[i])>0)i++;
        const ty=monsterTypeOrder[i], monsterStats=monsterTypes[ty], d=Math.floor(gameState.t/SECONDS_PER_DAY), h=monsterStats.hp*(1+d*.04);
        gameState.mon.push( {
            x, y, ty, s: monsterStats.s, hp: h, mh: h, v: monsterStats.v*(1+Math.min(d, 20)*.01), dm: monsterStats.dm+(d/6|0), det: monsterStats.det, lm: monsterStats.lm, rg: monsterStats.rg, cdn: monsterStats.cd, nm: monsterStats.nm, c0: monsterStats.k[0], c1: monsterStats.k[1], c2: monsterStats.k[2], ey: monsterStats.e, hr: Math.round(9*Math.min(monsterStats.s, 1.5)), fl: 0, ac: 0, w: 0, a: 0, dx: 0, dy: 1, ph: Math.random()*6, ch: 0
        })
        ;
        return
    }
}
function updateMonsters(dt) {
    if(gameState.tr)gameState.tr.l-=dt;
    gameState.ms-=dt;
    if(gameState.ms<=0) {
        gameState.ms=6;
        if(!gameState.in&&gameState.mon.length<getMaxMonsters())spawnMonster()
    }
    for(let i=gameState.mon.length-1; i>=0; i--) {
        const m=gameState.mon[i];
        m.fl-=dt;
        m.ac-=dt;
        const dx=gameState.p.x-m.x, dy=gameState.p.y-m.y, d=Math.hypot(dx, dy)||1;
        if(d>1000) {
            gameState.mon.splice(i, 1);
            continue
        }
        if(d>650) {
            m.vs=false;
            m.ch=false;
            continue
        }
        m.lt=(m.lt||0)-dt;
        if(m.lt<=0) {
            m.lt=.15+Math.random()*.1;
            m.ls=hasLineOfSight(m.x, m.y, gameState.p.x, gameState.p.y)
        }
        if(d<m.det&&m.ls)m.mem=m.lm;
        m.mem=(m.mem||0)-dt;
        m.vs=m.ls&&d<(m.ty=='crawl'?190: Math.max(270, m.det+40)+(1-(gameState.nt||0))*250);
        m.ch=m.mem>0;
        let vx, vy, s=m.v;
        if(m.ch) {
            vx=dx/d;
            vy=dy/d
        }
        else {
            m.w-=dt;
            if(m.w<=0) {
                m.w=1.5+Math.random()*2;
                m.a=Math.random()*6.28
            }
            vx=Math.cos(m.a);
            vy=Math.sin(m.a);
            s*=.35
        }
        if(m.ty=='crawl') {
            if(m.bu>0) {
                m.bu-=dt;
                s=m.v*2.6
            }
            else if(d<110&&m.ls&&!m.cl) {
                m.bu=1;
                m.cl=3
            }
            else s=m.ch?m.v*.4: 0;
            m.cl=Math.max(0, (m.cl||0)-dt)
        }
        else if(m.ty=='mut') {
            if(m.wu>0) {
                m.wu-=dt;
                s=0;
                if(m.wu<=0) {
                    createParticle(m.x, m.y, '#a04030', 16);
                    if(d<75&&gameState.iv<=0) {
                        applyPlayerDamage(m.dm+10, 'mutante');
                        gameState.iv=.5
                    }
                }
            }
            else if(m.ch&&d<95&&(m.sl||0)<=0) {
                m.sl=5;
                m.wu=1;
                m.ac=1.6
            }
            m.sl=(m.sl||0)-dt
        }
        else if(m.ty=='run'&&m.ch)s*=1.15;
        else if(m.ty=='hunt') {
            if(m.ch) {
                m.lx=gameState.p.x;
                m.ly=gameState.p.y
            }
            else if(m.lx!=null&&m.mem>-7) {
                const ex=m.lx-m.x, ey=m.ly-m.y, e=Math.hypot(ex, ey)||1;
                if(e>20) {
                    vx=ex/e;
                    vy=ey/e;
                    s=m.v*.8
                }
            }
        }
        m.dx=vx;
        m.dy=vy;
        if(d>m.rg-4) {
            const nx=m.x+vx*s*dt, ny=m.y+vy*s*dt;
            if(!isCollision(nx, m.y, m.hr))m.x=nx;
            else m.a+=1.6;
            if(!isCollision(m.x, ny, m.hr))m.y=ny;
            else m.a+=1.6
        }
        if(d<m.rg&&m.ac<=0&&gameState.iv<=0) {
            m.ac=m.cdn;
            applyPlayerDamage(m.dm, m.nm);
            gameState.iv=.5;
            createParticle(gameState.p.x, gameState.p.y, '#e5484d', 10)
        }
    }
}
function drawMonster(m) {
    const s=m.s||1, dx=m.dx, dy=m.dy, px=-dy, py=dx, f=m.fl>0, c=m.ch, at=m.ac>.7, ph=gameState.t*(c?7: 4.5)+m.ph, w=Math.sin(ph), z=Math.abs(w)*(c?1.6: 1), sk=f?'#fff': m.c0, sd=f?'#fff': m.c1, sh=f?'#fff': m.c2, pn=f?'#fff': '#343844', ln=at?5: c?3: 1, sw=Math.sin(ph*.5)*1.5, P=(u, v, h, r, q)=>drawSphere(m.x+(dx*u+px*v)*s, m.y+(dy*u+py*v)*s, z+h*s, r*s, q), body=()=> {
        P(-1+ln*.3, 0, 12, 7, sh);
        P(ln*.5, 0, 18.5, 6, sh);
        P(4+ln*.5, -2.5, 19, 1.9, f?'#fff': '#8a1c1c')
    },
    arms=()=> {
        for(const e of[-1, 1]) {
            if(c||at) {
                P(6+ln, 6.5*e, 17, 2.8, sk);
                P(12+ln+(at?5: 0)+w*e*1.5, 5.5*e, at?19: 17, 2.5, sd)
            }
            else {
                P(1, 7.5*e, 13, 2.8, sk);
                P(2+w*e*2, 8*e, 8, 2.5, sd)
            }
        }
    };
    for(const e of[-1, 1]) {
        P(w*e*4, 3.4*e, 7, 3, pn);
        P(w*e*4+1, 3.4*e, 1.5, 2.4, sd)
    }
    if(dy<0) {
        arms();
        body()
    }
    else {
        body();
        arms()
    }
    P(2+ln, sw, 26.5, 5.6, sk);
    for(const e of[-1, 1])P(6.6+ln, sw+2.2*e, 27.5, 1.1, f?'#fff': m.ey);
    if(m.hp<m.mh) {
        const p=projectWorldToCamera(m.x, m.y, 46*s);
        if(p.z>NEAR_CLIP_DISTANCE) {
            const k=F/p.z, sx=cw/2+p.x*k, sy=cy0-p.y*k, bw=24*k;
            canvasContext.fillStyle='#000a';
            canvasContext.fillRect(sx-bw/2, sy, bw, 3);
            canvasContext.fillStyle='#e5484d';
            canvasContext.fillRect(sx-bw/2, sy, bw*m.hp/m.mh, 3)
        }
    }
}
function drawWeaponPart(x, y, z, a, b, u, l, wd, z0, z1, k, s) {
    const px=-b, py=a, h=wd/2, c=[[u, -h], [u+l, -h], [u+l, h], [u, h]].map(([t, v])=>[x+(a*t+px*v)*s, y+(b*t+py*v)*s]), f=n=>`hsl(${k[0]},${k[1]}%,${Math.min(90,k[2]*n)}%)`, q=[];
    for(let i=0; i<4; i++) {
        const e=c[i], n=c[(i+1)%4];
        q.push([e[1]+n[1], [[e[0], e[1], z+z0*s], [n[0], n[1], z+z0*s], [n[0], n[1], z+z1*s], [e[0], e[1], z+z1*s]], f(i%2?.7: .9)])
    }
    q.sort((m, n)=>m[0]-n[0]);
    for(const o of q)drawPolygon(o[1], o[2]);
    drawPolygon(c.map(p=>[p[0], p[1], z+z1*s]), f(1.5))
}
function drawWeapon(hx, hy, hz) {
    const t=gameState.eq, G=WEAPON_GRIP_OFFSETS[t];
    for(const q of WEAPON_SHAPES[t])drawWeaponPart(hx, hy, hz-2.5, gameState.facingX, gameState.facingY, q[0]+G, q[1], q[2], q[3], q[4], q[5], 1.1);
    drawSphere(hx, hy, hz, 2.6, '#e0b48a')
}
function drawTransition() {
    const r=gameState.tr;
    if(!r||r.l<=0)return;
    const a=projectWorldToCamera(r.x, r.y, 22), b=projectWorldToCamera(r.x2, r.y2, 22);
    if(a.z>NEAR_CLIP_DISTANCE&&b.z>NEAR_CLIP_DISTANCE) {
        canvasContext.strokeStyle='#ffe9a8';
        canvasContext.lineWidth=2;
        canvasContext.beginPath();
        canvasContext.moveTo(cw/2+a.x*F/a.z, cy0-a.y*F/a.z);
        canvasContext.lineTo(cw/2+b.x*F/b.z, cy0-b.y*F/b.z);
        canvasContext.stroke()
    }
}
function updateWeaponHud() {
    const t=gameState.eq, w=t&&ITEM_DEFINITIONS[t], s=w?createItemIcon(t)+' '+w.n+(w.mg?' '+(gameState.mag[t]|0)+'/'+(gameState.res+6*gameState.inventory.filter(x=>x=='municao').length)+(gameState.rl>0?' ↻': ''): ''): '✊ Desarmado';
    if(updateWeaponHud.l!==s)getElement('wp').innerHTML=updateWeaponHud.l=s
}
function createTextures() {
    textures= {
    };
    const rnd=(()=> {
        let s=11; return()=>(s=s*16807%2147483647)/2147483647
    })
    (), SZ=128, playerKey=(n, f)=> {
        const c=document.createElement('canvas');
        c.width=c.height=SZ;
        f(c.getContext('2d'));
        textures[n]=canvasContext.createPattern(c, 'repeat')
    },
    sp=(x, n, a, s)=> {
        for(let i=0; i<n; i++) {
            x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*a})`;
            x.fillRect(rnd()*SZ, rnd()*SZ, s*(.5+rnd()), s*(.5+rnd()))
        }
    };
    playerKey('brick', x=> {
        for(let r=0; r<8; r++) {
            const o=r%2?16: 0; for(let c=0; c<5; c++) {
                x.fillStyle=`rgba(0,0,0,${rnd()*.22})`; x.fillRect(c*32-o, r*16, 32, 16); x.fillStyle='rgba(230,225,215,.28)'; x.fillRect(c*32-o, r*16, 2, 14)
            }
            x.fillRect(0, r*16+14, SZ, 2)
        }
        sp(x, 200, .1, 2)
    })
    ;
    playerKey('concrete', x=> {
        sp(x, 900, .13, 2); x.strokeStyle='rgba(0,0,0,.18)'; for(let i=0; i<4; i++) {
            let px=rnd()*SZ, py=rnd()*SZ; x.beginPath(); x.moveTo(px, py); for(let k=0; k<5; k++)x.lineTo(px+=rnd()*14-7, py+=rnd()*14); x.stroke()
        }
    })
    ;
    playerKey('wood', x=> {
        for(let i=0; i<8; i++) {
            x.fillStyle=`rgba(0,0,0,${rnd()*.18})`; x.fillRect(i*16, 0, 16, SZ); x.fillStyle='rgba(0,0,0,.4)'; x.fillRect(i*16, 0, 1.5, SZ)
        }
        for(let i=0; i<70; i++) {
            x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,220,160'},${rnd()*.14})`; x.fillRect(rnd()*SZ, rnd()*SZ, 1, 8+rnd()*40)
        }
    })
    ;
    playerKey('metal', x=> {
        for(let i=0; i<16; i++) {
            x.fillStyle='rgba(255,255,255,.2)'; x.fillRect(0, i*8, SZ, 1); x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0, i*8+4, SZ, 1.5)
        }
        for(let i=0; i<30; i++) {
            x.fillStyle=`rgba(130,60,20,${rnd()*.22})`; x.fillRect(rnd()*SZ, rnd()*SZ, 2+rnd()*8, 2+rnd()*8)
        }
        sp(x, 150, .08, 1)
    })
    ;
    playerKey('asphalt', x=>sp(x, 1200, .14, 2));
    MAT=[textures.brick, textures.concrete, textures.wood, textures.metal]
}
const MAP_TEXTURE_SCALE=.2;
let minimapCanvas;
function createMap() {
    const c=document.createElement('canvas');
    c.width=WORLD_WIDTH*MAP_TEXTURE_SCALE;
    c.height=WORLD_HEIGHT*MAP_TEXTURE_SCALE;
    const x=c.getContext('2d'), ZC=['#2b3038', '#1f3a24', '#4a2c2c', '#3d3c33', '#2f3a2a'], BC2=['', '', '#c0705a', '#b3ae94', '#8a9a6a'];
    x.fillStyle='#4a515c';
    x.fillRect(0, 0, c.width, c.height);
    for(let j=0; j<MAP_ROWS; j++)for(let i=0; i<MAP_COLUMNS; i++) {
        x.fillStyle=ZC[terrainByCell[j*MAP_COLUMNS+i]];
        x.fillRect((i*200+20)*MAP_TEXTURE_SCALE, (j*200+20)*MAP_TEXTURE_SCALE, 160*MAP_TEXTURE_SCALE, 160*MAP_TEXTURE_SCALE)
    }
    for(const b of worldObjects) {
        if(b.tr)continue;
        x.fillStyle=BC2[terrainByCell[b.j*MAP_COLUMNS+b.i]]||'#8f9aad';
        x.fillRect(b.x*MAP_TEXTURE_SCALE, b.y*MAP_TEXTURE_SCALE, b.w*MAP_TEXTURE_SCALE, b.h*MAP_TEXTURE_SCALE)
    }
    x.fillStyle='#ffd23f';
    x.strokeStyle='#000';
    x.lineWidth=1;
    for(const[i, j]of lootSpawnRegions) {
        const a=(i*200+100)*MAP_TEXTURE_SCALE, b=(j*200+100)*MAP_TEXTURE_SCALE;
        x.beginPath();
        x.moveTo(a, b-6);
        x.lineTo(a+5, b);
        x.lineTo(a, b+6);
        x.lineTo(a-5, b);
        x.closePath();
        x.fill();
        x.stroke()
    }
    return c
}
function createFogOfWar() {
    const f=document.createElement('canvas');
    f.width=WORLD_WIDTH*MAP_TEXTURE_SCALE;
    f.height=WORLD_HEIGHT*MAP_TEXTURE_SCALE;
    const x=f.getContext('2d');
    x.fillStyle='rgba(8,10,14,.95)';
    x.fillRect(0, 0, f.width, f.height);
    return f
}
function updateFogOfWar() {
    const p=gameState.p;
    if(gameState.rx!=null&&Math.hypot(p.x-gameState.rx, p.y-gameState.ry)<25)return;
    gameState.rx=p.x;
    gameState.ry=p.y;
    const C=gameState.fog.getContext('2d'), x=p.x*MAP_TEXTURE_SCALE, y=p.y*MAP_TEXTURE_SCALE, r=260*MAP_TEXTURE_SCALE, q=C.createRadialGradient(x, y, r*.6, x, y, r);
    C.globalCompositeOperation='destination-out';
    q.addColorStop(0, '#000');
    q.addColorStop(1, '#0000');
    C.fillStyle=q;
    C.beginPath();
    C.arc(x, y, r, 0, 7);
    C.fill();
    C.globalCompositeOperation='source-over'
}
function updateMiniMapCanvas(b) {
    const c=getElement('mm');
    c.classList.toggle('big', b);
    c.width=b?560: 210;
    c.height=b?400: 150
}
function toggleMap() {
    if(gameState&&currentScreen=='game')updateMiniMapCanvas(!getElement('mm').classList.contains('big'))
}
function drawMiniMap() {
    const c=getElement('mm'), C=c.getContext('2d'), p=gameState.in? {
        x: gameState.in.ox, y: gameState.in.oy
    }
    : gameState.p, s=c.width/WORLD_WIDTH, q=c.width/(c.clientWidth||c.width), big=c.width>300, dist=o=>Math.hypot(o.x-p.x, o.y-p.y);
    C.drawImage(minimapCanvas, 0, 0, c.width, c.height);
    C.drawImage(gameState.fog, 0, 0, c.width, c.height);
    for(const i of gameState.items)if(dist(i)<300) {
        C.fillStyle=ITEM_COLORS[i.t];
        C.fillRect(i.x*s-1.5*q, i.y*s-1.5*q, 3*q, 3*q)
    }
    for(const v of gameState.veh) {
        if(dist(v)>420)continue;
        const a=(v.ax?v.t.w: v.t.L)*s, b=(v.ax?v.t.L: v.t.w)*s;
        C.fillStyle='#ffd23f';
        C.strokeStyle='#000';
        C.lineWidth=q*.8;
        C.fillRect(v.x*s-Math.max(a, 3*q)/2, v.y*s-Math.max(b, 3*q)/2, Math.max(a, 3*q), Math.max(b, 3*q));
        C.strokeRect(v.x*s-Math.max(a, 3*q)/2, v.y*s-Math.max(b, 3*q)/2, Math.max(a, 3*q), Math.max(b, 3*q))
    }
    C.fillStyle='#e5484d';
    for(const m of gameState.mon)if(m.vs&&dist(m)<350) {
        C.beginPath();
        C.arc(m.x*s, m.y*s, 2.5*q, 0, 7);
        C.fill()
    }
    C.strokeStyle='#f2a93b';
    C.lineWidth=1.5*q;
    C.beginPath();
    C.arc(p.x*s, p.y*s, (7+Math.sin(gameState.t*5)*2)*q, 0, 7);
    C.stroke();
    C.save();
    C.translate(p.x*s, p.y*s);
    C.rotate(Math.atan2(gameState.facingY, gameState.facingX));
    C.scale(q, q);
    C.fillStyle='#fff';
    C.strokeStyle='#000';
    C.lineWidth=1.5;
    C.beginPath();
    C.moveTo(6, 0);
    C.lineTo(-4, 4.5);
    C.lineTo(-2, 0);
    C.lineTo(-4, -4.5);
    C.closePath();
    C.fill();
    C.stroke();
    C.restore();
    if(big) {
        C.fillStyle='#000b';
        C.fillRect(0, c.height-20, c.width, 20);
        C.font='11px system-ui';
        C.textBaseline='middle';
        [['#fff', '▲ Você'], ['#c0705a', '■ Construção'], ['#ffd23f', '◆ Ponto de saque'], ['#ffd23f', '▬ Veículo'], ['#e5484d', '● Zumbi']].reduce((x, [k, t])=> {
            C.fillStyle=k; C.fillText(t, x, c.height-10); return x+C.measureText(t).width+14
        },
        8)
    }
}
function toggleInv() {
    getElement('inv').classList.toggle('on');
    renderInv()
}
function pause() {
    if(!gameState||gameState.over)return;
    gameState.paused=!gameState.paused;
    const e=getElement('end');
    if(gameState.paused) {
        e.innerHTML=`<h1>PAUSA</h1><button onclick="pause()">Continuar</button><button class="g" onclick="back='game';show('cfg')">Configurações</button><button class="g" onclick="toMenu()">Menu</button>`;
        e.classList.add('on')
    }
    else e.classList.remove('on')
}
async function finish(w) {
    if(!gameState || gameState.over)return;
    gameState.over=true;
    const d=Math.min(30, Math.floor(gameState.t/SECONDS_PER_DAY)+1);
    const s=currentPlayer.statistics;
    w?s.w++: s.l++;
    s.best=Math.max(s.best, d);
    currentPlayer.saveData=null;
    storage('lc_fog_'+playerKey, null);
    getElement('end').innerHTML=`<h1>${w?'VITÓRIA':'GAME OVER'}</h1><p>${w?'Você sobreviveu aos 30 dias!':'Você morreu no dia '+d+(gameState.cause?' ('+gameState.cause+')':'')+'. A nova tentativa recomeça no dia 1.'}</p><button onclick="start()">Jogar novamente</button><button class="g" onclick="toMenu()">Menu</button><small id="finishStatus">Salvando resultado...</small>`;
    getElement('end').classList.add('on');
    playSound(w?660: 110, .5);
    try {
        const data=await api('/game/finish', {
            method: 'POST', body: JSON.stringify( {
                won: !!w, days: d
            })
        })
        ;
        currentPlayer.statistics= {
            w: Number(data.wins), l: Number(data.losses), best: Number(data.best_day)
        };
        currentPlayer.saveData=null;
        const status=getElement('finishStatus');
        if(status)status.textContent='Resultado salvo na sua conta.';
    }
    catch(error) {
        const status=getElement('finishStatus');
        if(status)status.textContent='Não foi possível sincronizar o resultado: '+error.message;
    }
}
addEventListener('keydown', e=> {
    if(currentScreen=='auth'&&e.key=='Enter')return doAuth(0); if(currentScreen!='game'||!gameState)return; const k=e.key.toLowerCase(); pressedKeys[k]=1; if(k.startsWith('arrow')||k==' ')e.preventDefault(); if(k=='e')collect(); if(k=='r')reload(); if(k=='q')cycle(); if(k=='m')toggleMap(); if(k=='i'&&!gameState.over)toggleInv(); if(k=='p'||k=='escape')pause(); if(k=='1')use('comida'); if(k=='2')use('agua'); if(k=='3')use('ferramenta'); if(k=='4')use('medkit')
})
;
getElement('cv').addEventListener('mousedown', e=> {
    if(e.button==0) {
        pressedKeys.mouse=1; attack()
    }
})
;
getElement('cv').addEventListener('contextmenu', e=>e.preventDefault());
addEventListener('mouseup', e=> {
    if(e.button==0)pressedKeys.mouse=0
})
;
addEventListener('keyup', e=> {
    pressedKeys[e.key.toLowerCase()]=0
})
;
addEventListener('blur', ()=> {
    for(const k in pressedKeys)pressedKeys[k]=0; touchMovement.x=touchMovement.y=0
})
;
document.addEventListener('visibilitychange', ()=> {
    if(document.hidden&&currentScreen=='game'&&gameState&&!gameState.paused)pause()
})
;
getElement('bLogin').onclick=()=>doAuth(0);
getElement('bReg').onclick=()=>doAuth(1);
getElement('bSave').onclick=saveCfg;
getElement('bBack').onclick=()=> {
    show(back);
    if(back=='game')startGameLoop()
};
getElement('tE').onclick=collect;
getElement('tA').onclick=attack;
getElement('tR').onclick=reload;
getElement('tI').onclick=()=> {
    if(gameState&&!gameState.over)toggleInv()
};
getElement('tP').onclick=pause;
getElement('mm').onclick=toggleMap;
const jz=getElement('joy'), kn=getElement('knob');
const handleJoystickMove=e=> {
    const r=jz.getBoundingClientRect(), R=r.width/2;
    let x=(e.clientX-r.left-R)/R, y=(e.clientY-r.top-R)/R;
    const l=Math.hypot(x, y);
    if(l>1) {
        x/=l;
        y/=l
    }
    touchMovement.x=x;
    touchMovement.y=y;
    kn.style.transform=`translate(${x*R*.5}px,${y*R*.5}px)`
};
const resetJoystick=()=> {
    touchMovement.x=touchMovement.y=0;
    kn.style.transform=''
};
jz.addEventListener('pointerdown', e=> {
    jz.setPointerCapture(e.pointerId); handleJoystickMove(e)
})
;
jz.addEventListener('pointermove', e=> {
    if(e.buttons)handleJoystickMove(e)
})
;
jz.addEventListener('pointerup', resetJoystick);
jz.addEventListener('pointercancel', resetJoystick);
// ============================================================
// VEÍCULOS E MOVIMENTAÇÃO
// ============================================================
const VEHICLE_DEFINITIONS= {
    carro: {
        v: 105, L: 34, w: 18, h: 12, c: 7, m: 1, k: [[8, 60, 45], [210, 50, 42], [45, 70, 50]]
    },
    caminhao: {
        v: 65, L: 54, w: 22, h: 22, c: 0, m: 1.7, k: [[25, 55, 35], [0, 0, 55]]
    },
    moto: {
        v: 150, L: 22, w: 9, h: 9, c: 5, m: .5, k: [[0, 75, 45]]
    }
},
VEHICLE_SPAWN_TYPES=['carro', 'carro', 'carro', 'caminhao', 'moto'], MAX_VEHICLES=28, VEHICLE_LANE_OFFSET=15, EDGE=50;
const DAY_SKY_COLOR=[44, 58, 80], NIGHT_SKY_COLOR=[10, 13, 20], interpolateColor=(a, b, t)=>a.map((v, i)=>v+(b[i]-v)*t|0), STAR_POSITIONS=Array.from( {
    length: 40
},
(_, i)=>[(i*97%100)/100, (i*53%100)/100*.22, i%3?1: 2]);
const getVehicleLaneOffset=v=>v.d*VEHICLE_LANE_OFFSET*(v.ax?1: -1);
function updateVehiclePosition(v) {
    if(v.ax) {
        v.x=v.r*200+v.l;
        v.y=v.p
    }
    else {
        v.x=v.p;
        v.y=v.r*200+v.l
    }
}
function spawnVehicle() {
    for(let k=0; k<10; k++) {
        const t=VEHICLE_DEFINITIONS[VEHICLE_SPAWN_TYPES[Math.random()*VEHICLE_SPAWN_TYPES.length|0]], ax=Math.random()<.5?0: 1, d=Math.random()<.5?-1: 1, v= {
            t, ax, d, r: 1+(Math.random()*(ax?MAP_COLUMNS-1: MAP_ROWS-1)|0), p: 60+Math.random()*((ax?H: WORLD_WIDTH)-120), l: 0, cr: t.v*(.8+Math.random()*.4), k: t.k[Math.random()*t.k.length|0]
        };
        v.l=getVehicleLaneOffset(v);
        v.sp=v.cr;
        updateVehiclePosition(v);
        if(Math.hypot(v.x-gameState.p.x, v.y-gameState.p.y)<160||gameState.veh.some(o=>Math.hypot(o.x-v.x, o.y-v.y)<70))continue;
        gameState.veh.push(v);
        return
    }
}
function updateVehicles(v, dt) {
    let tg=v.cr;
    for(const o of gameState.veh) {
        if(o===v||o.ax!==v.ax||o.r!==v.r||o.d!==v.d)continue;
        const gap=(o.p-v.p)*v.d-(v.t.L+o.t.L)/2;
        if(gap>-5&&gap<45)tg=Math.min(tg, gap<14?0: o.sp)
    }
    v.sp+=(tg-v.sp)*Math.min(1, dt*(tg<v.sp?4: 1.2));
    const q=v.p, lim=v.ax?H: WORLD_WIDTH;
    v.p+=v.d*v.sp*dt;
    if(v.p<EDGE||v.p>lim-EDGE) {
        v.p=Math.min(lim-EDGE, Math.max(EDGE, v.p));
        v.d=-v.d;
        v.sp*=.3
    }
    const a=Math.floor(q/200), b=Math.floor(v.p/200), c=Math.max(a, b);
    if(a!==b&&c>=1&&c<=(v.ax?MAP_ROWS-1: MAP_COLUMNS-1)&&Math.random()<.3) {
        const np=v.r*200+v.l;
        v.l=v.p-c*200;
        v.ax=1-v.ax;
        v.r=c;
        v.p=np;
        v.d=Math.random()<.5?-1: 1
    }
    v.l+=(getVehicleLaneOffset(v)-v.l)*Math.min(1, dt*3);
    updateVehiclePosition(v)
}
function checkVehicleCollision(v) {
    const p=gameState.p, hw=(v.ax?v.t.w: v.t.L)/2, hd=(v.ax?v.t.L: v.t.w)/2;
    return Math.hypot(p.x-Math.max(v.x-hw, Math.min(p.x, v.x+hw)), p.y-Math.max(v.y-hd, Math.min(p.y, v.y+hd)))<10
}
function applyPlayerDamage(n, c) {
    gameState.health-=n;
    gameState.cause=c;
    gameState.hurt=.6;
    gameState.sh=1;
    playSound(90, .25)
}
function crash(v) {
    const p=gameState.p, dx=p.x-v.x, dy=p.y-v.y, l=Math.hypot(dx, dy)||1, f=v.sp>20?v.sp*2: 60;
    gameState.kx=dx/l*f;
    gameState.ky=dy/l*f;
    if(gameState.iv>0||v.sp<20)return;
    applyPlayerDamage(Math.round(v.sp*v.t.m*.3), 'atropelamento');
    gameState.iv=1.2;
    v.sp*=.4;
    createParticle(p.x, p.y, '#e5484d', 22)
}
let EN;
function engine(a) {
    if(!audioContext)return;
    if(!EN) {
        const o=audioContext.createOscillator(), f=audioContext.createBiquadFilter(), v=audioContext.createGain();
        o.type='sawtooth';
        f.type='lowpass';
        f.frequency.value=260;
        v.gain.value=0;
        o.connect(f);
        f.connect(v);
        v.connect(audioContext.destination);
        o.start();
        EN= {
            o, v
        }
    }
    let m=1e9, s=0;
    if(a)for(const x of gameState.veh) {
        const d=Math.hypot(x.x-gameState.p.x, x.y-gameState.p.y);
        if(d<m) {
            m=d;
            s=x.sp
        }
    }
    EN.v.gain.setTargetAtTime(a?gameSettings.vol*.09*Math.max(0, 1-m/450): 0, audioContext.currentTime, .08);
    EN.o.frequency.setTargetAtTime(38+s*.5, audioContext.currentTime, .1)
}
function loop(now) {
    if(!gameState||currentScreen!='game') {
        looping=false;
        engine(0);
        return
    }
    const dt=Math.min(.05, (now-gameState.last)/1000);
    gameState.last=now;
    if(!gameState.paused&&!gameState.over) {
        const dx=(pressedKeys.d||pressedKeys.arrowright?1: 0)-(pressedKeys.a||pressedKeys.arrowleft?1: 0)+touchMovement.x, dy=(pressedKeys.s||pressedKeys.arrowdown?1: 0)-(pressedKeys.w||pressedKeys.arrowup?1: 0)+touchMovement.y, l=Math.hypot(dx, dy);
        if(l>.08) {
            const m=Math.min(1, l)/l, v=150*gameSettings.speed*dt, nx=gameState.p.x+dx*m*v, ny=gameState.p.y+dy*m*v;
            gameState.facingX=dx/l;
            gameState.facingY=dy/l;
            if(!isCollision(nx, gameState.p.y, 10))gameState.p.x=nx;
            if(!isCollision(gameState.p.x, ny, 10))gameState.p.y=ny
        }
        if(gameState.kx||gameState.ky) {
            const nx=gameState.p.x+gameState.kx*dt, ny=gameState.p.y+gameState.ky*dt;
            if(!isCollision(nx, gameState.p.y, 10))gameState.p.x=nx;
            if(!isCollision(gameState.p.x, ny, 10))gameState.p.y=ny;
            const q=Math.max(0, 1-dt*6);
            gameState.kx*=q;
            gameState.ky*=q;
            if(Math.hypot(gameState.kx, gameState.ky)<5)gameState.kx=gameState.ky=0
        }
        gameState.t+=dt;
        gameState.f=Math.max(0, gameState.f-dt*100/480);
        gameState.s=Math.max(0, gameState.s-dt*100/360);
        if(gameState.f<=0) {
            gameState.health-=dt*3;
            gameState.cause='fome'
        }
        if(gameState.s<=0) {
            gameState.health-=dt*4;
            gameState.cause='sede'
        }
        if(gameState.f>50&&gameState.s>50)gameState.health=Math.min(100, gameState.health+dt*1.5);
        gameState.sp+=dt;
        if(gameState.sp>40) {
            gameState.sp=0;
            if(!gameState.in&&gameState.items.length<70)spawnLoot()
        }
        gameState.mt-=dt;
        if(!gameState.in)for(const v of gameState.veh)if(Math.abs(v.x-gameState.p.x)<900&&Math.abs(v.y-gameState.p.y)<900) {
            updateVehicles(v, dt);
            if(checkVehicleCollision(v))crash(v)
        }
        gameState.iv-=dt;
        gameState.medkitCooldown=Math.max(0, (gameState.medkitCooldown||0)-dt);
        updateMonsters(dt);
        gameState.cd-=dt;
        if(pressedKeys.mouse)attack();
        gameState.sw-=dt;
        if(gameState.rl>0&&(gameState.rl-=dt)<=0)finishReload();
        gameState.hurt=Math.max(0, gameState.hurt-dt);
        gameState.sh=Math.max(0, gameState.sh-dt*3);
        if(gameState.health<=0) {
            gameState.health=0;
            finish(false)
        }
        else if(gameState.t>=30*SECONDS_PER_DAY)finish(true)
    }
    if(++gameState.es%4==0)engine(!gameState.paused&&!gameState.over);
    draw();
    requestAnimationFrame(loop)
}
let canvasContext, cw, ch, F, cy0, cameraX, cameraY;
const isVisible=(x, y, r=1000)=>Math.hypot(x-cameraX, y-cameraY)<r;
const CAMERA_DISTANCE=520, CAMERA_PITCH_COS=Math.cos(.95), CAMERA_PITCH_SIN=Math.sin(.95), NEAR_CLIP_DISTANCE=30;
const projectWorldToCamera=(x, y, z)=> {
    const dy=y-cameraY-CAMERA_DISTANCE*CAMERA_PITCH_COS, dz=z-CAMERA_DISTANCE*CAMERA_PITCH_SIN;
    return {
        x: x-cameraX, y: -CAMERA_PITCH_SIN*dy+CAMERA_PITCH_COS*dz, z: -CAMERA_PITCH_COS*dy-CAMERA_PITCH_SIN*dz
    }
};
// ============================================================
// DESENHO E RENDERIZAÇÃO DO MUNDO
// ============================================================
let currentTexture=null, textures, MAT;
function drawPolygon(a, fill, line) {
    const q=a.map(p=>projectWorldToCamera(...p)), o=[];
    for(let i=0; i<q.length; i++) {
        const s=q[i], e=q[(i+1)%q.length], si=s.z>NEAR_CLIP_DISTANCE;
        if(si)o.push(s);
        if(si!=e.z>NEAR_CLIP_DISTANCE) {
            const t=(NEAR_CLIP_DISTANCE-s.z)/(e.z-s.z);
            o.push( {
                x: s.x+(e.x-s.x)*t, y: s.y+(e.y-s.y)*t, z: NEAR_CLIP_DISTANCE
            })
        }
    }
    if(o.length<3)return;
    canvasContext.beginPath();
    o.forEach((p, i)=> {
        const k=F/p.z; canvasContext[i?'lineTo': 'moveTo'](cw/2+p.x*k, cy0-p.y*k)
    })
    ;
    canvasContext.closePath();
    if(fill) {
        canvasContext.fillStyle=fill;
        canvasContext.fill();
        if(currentTexture) {
            canvasContext.fillStyle=currentTexture;
            canvasContext.fill()
        }
    }
    if(line) {
        canvasContext.strokeStyle=line;
        canvasContext.stroke()
    }
}
const drawCircle=(x, y, r, f, l)=>drawPolygon(Array.from( {
    length: 14
},
(_, i)=>[x+Math.cos(i*.4488)*r, y+Math.sin(i*.4488)*r, 0]), f, l);
function drawSphere(x, y, z, r, c) {
    const p=projectWorldToCamera(x, y, z);
    if(p.z<NEAR_CLIP_DISTANCE)return;
    const k=F/p.z, sx=cw/2+p.x*k, sy=cy0-p.y*k, R=r*k, gr=canvasContext.createRadialGradient(sx-R*.35, sy-R*.35, R*.1, sx, sy, R);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(.4, c);
    gr.addColorStop(1, '#0008');
    canvasContext.fillStyle=gr;
    canvasContext.beginPath();
    canvasContext.arc(sx, sy, R, 0, 7);
    canvasContext.fill()
}
function drawBox(x, y, w, d, h, k, z0=0) {
    const f=l=>`hsl(${k[0]},${k[1]}%,${Math.min(90,k[2]*l)}%)`;
    drawPolygon([[x, y+d, z0], [x+w, y+d, z0], [x+w, y+d, h], [x, y+d, h]], f(1));
    if(cameraX<x)drawPolygon([[x, y, z0], [x, y+d, z0], [x, y+d, h], [x, y, h]], f(.65));
    else if(cameraX>x+w)drawPolygon([[x+w, y, z0], [x+w, y+d, z0], [x+w, y+d, h], [x+w, y, h]], f(.65));
    drawPolygon([[x, y, h], [x+w, y, h], [x+w, y+d, h], [x, y+d, h]], f(1.6))
}
function createParticle(x, y, c, n=14) {
    gameState.pa=gameState.pa||[];
    if(gameState.pa.length>120)return;
    for(let i=0; i<n; i++) {
        const a=Math.random()*6.28, s=n>1?40+Math.random()*60: 15;
        gameState.pa.push( {
            x, y, z: 8, vx: Math.cos(a)*s, vy: Math.sin(a)*s, vz: 60+Math.random()*80, l: .6+Math.random()*.3, r: n>1?2.5: 2, c
        })
    }
}
let DK, DX;
function drawLight(C, x, y, r, c0) {
    const p=projectWorldToCamera(x, y, 4);
    if(p.z<NEAR_CLIP_DISTANCE)return;
    const k=F/p.z, sx=cw/2+p.x*k, sy=cy0-p.y*k, R=r*k;
    if(sx<-R||sx>cw+R||sy<-R||sy>ch+R)return;
    C.save();
    C.translate(sx, sy);
    C.scale(1, .8);
    const q=C.createRadialGradient(0, 0, R*.08, 0, 0, R);
    q.addColorStop(0, c0);
    q.addColorStop(1, c0.replace(/[\d.]+\)$/, '0)'));
    C.fillStyle=q;
    C.beginPath();
    C.arc(0, 0, R, 0, 7);
    C.fill();
    C.restore()
}
function drawNightLighting(nt) {
    const d=Math.min(1, nt*1.6), p=gameState.p, a=gameState.facingX, b=gameState.facingY, L=[];
    for(const[u, r, al]of[[0, 75, 1], [45, 120, 1], [105, 110, .95], [165, 85, .7]])L.push([p.x+a*u, p.y+b*u, r, al, u==105]);
    for(const v of gameState.veh) {
        if(!isVisible(v.x, v.y, 750))continue;
        const hw=(v.ax?v.t.w: v.t.L)/2, hd=(v.ax?v.t.L: v.t.w)/2;
        L.push([v.x, v.y, 45, .8, 0], [v.x+(v.ax?0: v.d*(hw+30)), v.y+(v.ax?v.d*(hd+30): 0), 105, .95, 1])
    }
    for(const q of gameState.nb)if(!q.tr&&!q.wl&&(q.i*3+q.j)%3&&isVisible(q.x, q.y, 650))L.push([q.x+q.w/2, q.y+q.h+12, 80, .9, 1]);
    if(!DK||DK.width!=cw||DK.height!=ch) {
        DK=document.createElement('canvas');
        DK.width=cw;
        DK.height=ch;
        DX=DK.getContext('2d')
    }
    DX.globalCompositeOperation='source-over';
    DX.clearRect(0, 0, cw, ch);
    DX.fillStyle=`rgba(3,6,20,${.8*d})`;
    DX.fillRect(0, 0, cw, ch);
    DX.globalCompositeOperation='destination-out';
    for(const l of L)drawLight(DX, l[0], l[1], l[2], `rgba(0,0,0,${l[3]})`);
    canvasContext.drawImage(DK, 0, 0);
    canvasContext.globalCompositeOperation='lighter';
    for(const l of L)if(l[4])drawLight(canvasContext, l[0], l[1], l[2]*.8, `rgba(255,190,110,${.16*d})`);
    canvasContext.globalCompositeOperation='source-over'
}
function draw() {
    const c=getElement('cv');
    canvasContext=c.getContext('2d');
    cw=c.width;
    ch=c.height;
    F=cw*.95;
    cy0=ch*.58;
    const now=performance.now(), dt=gameState.paused?0: Math.min(.05, (now-(gameState.lp||now))/1000);
    gameState.lp=now;
    if(gameState.cx==null) {
        gameState.cx=gameState.p.x;
        gameState.cy=gameState.p.y
    }
    gameState.cx+=(gameState.p.x-gameState.cx)*Math.min(1, dt*9);
    gameState.cy+=(gameState.p.y-gameState.cy)*Math.min(1, dt*9);
    cameraX=gameState.cx;
    cameraY=gameState.cy;
    {
        const a=cameraX/200|0, b=cameraY/200|0, o=[];
        for(let i=Math.max(0, a-5); i<=Math.min(MAP_COLUMNS-1, a+5); i++)for(let j=Math.max(0, b-5); j<=Math.min(MAP_ROWS-1, b+5); j++)o.push(...BC[i+','+j]);
        gameState.nb=gameState.in?gameState.in.w: o
    }
    if(gameState.sh>0) {
        cameraX+=(Math.random()-.5)*gameState.sh*14;
        cameraY+=(Math.random()-.5)*gameState.sh*14
    }
    gameState.mv=Math.hypot(gameState.p.x-(gameState.lx==null?gameState.p.x: gameState.lx), gameState.p.y-(gameState.ly==null?gameState.p.y: gameState.ly))>.05;
    gameState.lx=gameState.p.x;
    gameState.ly=gameState.p.y;
    if(gameState.mv&&!gameState.paused&&gameState.t-(gameState.dt2||0)>.14) {
        gameState.dt2=gameState.t;
        createParticle(gameState.p.x, gameState.p.y, '#8a919c', 1)
    }
    const ph=(gameState.t%SECONDS_PER_DAY)/SECONDS_PER_DAY, nt=Math.max(0, Math.sin((ph-.5)*Math.PI*2));
    gameState.nt=nt;
    const fc=interpolateColor(DAY_SKY_COLOR, NIGHT_SKY_COLOR, nt), f0=`rgb(${fc})`, f1=`rgba(${fc},0)`, bg=canvasContext.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, f0);
    bg.addColorStop(1, '#0e1116');
    canvasContext.fillStyle=bg;
    canvasContext.fillRect(0, 0, cw, ch);
    if(!textures)createTextures();
    for(const n in textures)textures[n].setTransform(new DOMMatrix().translate(-cameraX*F/CAMERA_DISTANCE, -cameraY*F/CAMERA_DISTANCE*.8));
    currentTexture=textures.asphalt;
    canvasContext.lineWidth=2;
    if(gameState.in) {
        currentTexture=textures.wood;
        drawPolygon(gameState.in.f, '#3a2f22')
    }
    else {
        drawPolygon([[0, 0, 0], [WORLD_WIDTH, 0, 0], [WORLD_WIDTH, WORLD_HEIGHT, 0], [0, WORLD_HEIGHT, 0]], '#1c2026');
        currentTexture=textures.concrete
    }
    if(!gameState.in) {
        const c0=cameraX/200|0, r0=cameraY/200|0, ZC=['#2b3038', '#1f3a24', '#3a2626', '#33322a', '#2f3a2a'];
        for(let i=Math.max(0, c0-5); i<=Math.min(MAP_COLUMNS-1, c0+5); i++)for(let j=Math.max(0, r0-5); j<=Math.min(MAP_ROWS-1, r0+5); j++)drawPolygon([[i*200+20, j*200+20, 0], [i*200+180, j*200+20, 0], [i*200+180, j*200+180, 0], [i*200+20, j*200+180, 0]], ZC[terrainByCell[j*MAP_COLUMNS+i]])
    }
    currentTexture=null;
    if(nt)drawCircle(gameState.p.x, gameState.p.y, 95, `rgba(255,200,120,${.14*nt})`);
    const sc=`rgba(0,0,0,${.4*(1-nt*.6)})`;
    for(const b of gameState.nb) {
        if(!isVisible(b.x, b.y))continue;
        b.k=b.k||b.c.match(/[\d.]+/g).map(Number);
        if(!b.m) {
            b.z=b.z||70+((b.i*3+b.j*5)%4)*15;
            b.m=MAT[(b.i*3+b.j*2)%4]
        }
        const o=b.z*.5;
        drawPolygon([[b.x+o, b.y+o/2, 0], [b.x+b.w+o, b.y+o/2, 0], [b.x+b.w+o, b.y+b.h+o/2, 0], [b.x+o, b.y+b.h+o/2, 0]], sc)
    }
    for(const i of gameState.items)if(isVisible(i.x, i.y, 900))drawCircle(i.x+3, i.y+2, 8, sc);
    drawCircle(gameState.p.x+3, gameState.p.y+3, 11, sc);
    for(const m of gameState.mon)if(m.vs)drawCircle(m.x+3, m.y+3, 10, sc);
    for(const v of gameState.veh)if(isVisible(v.x, v.y, 900))drawCircle(v.x+3, v.y+3, v.t.L*.5, sc);
    const nr=getNearbyItem();
    if(nr)drawCircle(nr.x, nr.y, 17+Math.sin(gameState.t*8)*2, null, '#fff');
    const drawBuilding=b=> {
        if(b.wl) {
            currentTexture=b.m;
            drawBox(b.x, b.y, b.w, b.h, b.z, b.k);
            currentTexture=null;
            return
        }
        currentTexture=b.m;
        drawBox(b.x, b.y, b.w, b.h, b.z, b.k);
        currentTexture=textures.metal;
        if(b.x/40%3<2)drawBox(b.x+18, b.y+18, 26, 20, b.z+11, [210, 8, 42], b.z);
        currentTexture=null;
        const near2=Math.hypot(b.x-cameraX, b.y-cameraY)<650;
        if(near2) {
            const dx=b.x+b.w/2, yy=b.y+b.h+.3;
            drawPolygon([[dx-10, yy, 0], [dx+10, yy, 0], [dx+10, yy, 30], [dx-10, yy, 30]], (getBuildingInterior(b)?'#a87a34': '#4a2f18'), '#2a1a0d');
            if(nt>.2&&(b.i*3+b.j)%3)drawSphere(dx, yy+3, 34, 2.4, '#fff3c4')
        }
        if(near2)for(let a=0; a<3; a++)for(let d=0; d<2; d++) {
            const wx=b.x+16+a*34, wz=14+d*34, yy=b.y+b.h+.2;
            if(wz+18>b.z-6||a==1&&!d)continue;
            drawPolygon([[wx, yy, wz], [wx+20, yy, wz], [wx+20, yy, wz+18], [wx, yy, wz+18]], (b.x/40+b.y/40+a*d)%3?'rgba(8,10,14,.6)': '#f2a93bcc')
        }
    };
    const tree=b=> {
        drawBox(b.x+2, b.y+2, 6, 6, b.z*.5, [28, 40, 25]);
        drawSphere(b.x+5, b.y+5, b.z*.5+12, 15, '#2f6b2f');
        drawSphere(b.x+5, b.y+5, b.z*.5+24, 10, '#3f8a3a')
    };
    const drawItem=i=> {
        const z=9+Math.sin(gameState.t*4+i.x)*2.5, x=i.x, y=i.y, t=i.t, k=1.4;
        canvasContext.shadowColor=ITEM_COLORS[t];
        canvasContext.shadowBlur=isVisible(x, y, 500)?12: 0;
        if(t=='agua') {
            drawBox(x-3.5, y-3.5, 7, 7, z+13, [208, 75, 55], z);
            drawBox(x-2, y-2, 4, 4, z+18, [0, 0, 92], z+13)
        }
        else if(t=='medkit') {
            drawBox(x-6, y-4.5, 12, 9, z+9, [200, 12, 90], z);
            drawBox(x-4, y-1.4, 8, 2.8, z+9.6, [358, 70, 50], z+9);
            drawBox(x-1.4, y-4, 2.8, 8, z+9.6, [358, 70, 50], z+9)
        }
        else if(t=='comida') {
            drawBox(x-5, y-5, 10, 10, z+12, [210, 12, 72], z);
            drawBox(x-5.4, y-5.4, 10.8, 10.8, z+9, [6, 72, 48], z+3)
        }
        else if(ITEM_RENDERERS[t])ITEM_RENDERERS[t](x, y, z);
        else for(const p of WEAPON_SHAPES[t])drawBox(x+p[0]*k, y-p[2]*k/2, p[1]*k, p[2]*k, z+(p[3]+p[4])*k, p[5], z+p[3]*k);
        canvasContext.shadowBlur=0
    };
    const drawPlayer=()=> {
        const p=gameState.p, a=gameState.facingX, b=gameState.facingY, px=-b, py=a, w=gameState.mv?Math.sin(gameState.t*14): 0, m=Math.abs(w)*2, e0=gameState.eq&&ITEM_DEFINITIONS[gameState.eq], at=gameState.cd>(e0?e0.cd-.15: .3), th=e0&&TWO_HANDED_WEAPONS[gameState.eq], o1=(e0&&e0.mg?at?-3: 0: -w*5+(at?10: 0)), rx=p.x+px*9+a*o1, ry=p.y+py*9+b*o1;
        for(const e of[-1, 1])drawSphere(p.x+px*4*e+a*w*e*6, p.y+py*4*e+b*w*e*6, 5+(w*e>.6?2: 0), 4.5, '#2b3a55');
        drawSphere(p.x-a*7, p.y-b*7, 17+m, 6.5, '#5a4a30');
        drawSphere(p.x, p.y, 14+m, 8.5, gameState.hurt>0?'#e5484d': '#d8862b');
        drawSphere(p.x, p.y, 21+m, 7, '#c8742a');
        for(const e of[-1, 1]) {
            let hx, hy;
            if(e==1) {
                hx=rx;
                hy=ry
            }
            else if(th) {
                hx=rx+a*11-px*4;
                hy=ry+b*11-py*4
            }
            else {
                hx=p.x-px*9+a*w*5;
                hy=p.y-py*9+b*w*5
            }
            drawSphere(hx, hy, 17+m, 3.2, '#d8862b')
        }
        drawSphere(p.x, p.y, 29+m, 6.5, '#e0b48a');
        drawSphere(p.x-a*1.5, p.y-b*1.5, 33+m, 6.4, '#3b2a1a');
        drawSphere(p.x+a*5, p.y+b*5, 30+m, 2, '#1b1b1f');
        if(gameState.eq)drawWeapon(rx, ry, 17+m)
    };
    const drawVehicle=v=> {
        const t=v.t, hw=(v.ax?t.w: t.L)/2, hd=(v.ax?t.L: t.w)/2;
        if(nt>.3)drawCircle(v.x+(v.ax?0: v.d*(hw+22)), v.y+(v.ax?v.d*(hd+22): 0), 34, `rgba(255,230,160,${.16*nt})`);
        currentTexture=textures.metal;
        drawBox(v.x-hw, v.y-hd, hw*2, hd*2, t.h, v.k, 3);
        currentTexture=null;
        if(t.c)drawBox(v.x-hw*.6, v.y-hd*.6, hw*1.2, hd*1.2, t.h+t.c, [200, 35, 30], t.h);
        if(t.L>25)for(const a of[-1, 1])for(const e of[-1, 1]) {
            const ex=hw>hd, wx=ex?a*hw*.6: e*hw, wy=ex?e*hd: a*hd*.6;
            drawBox(v.x+wx-2.5, v.y+wy-2.5, 5, 5, 5, [0, 0, 10])
        }
    };
    const wk=[-1e9, ()=>drawBox(-20, -20, WORLD_WIDTH+40, 20, 16, [215, 10, 30])], wl=[-1e9, ()=>drawBox(-20, 0, 20, WORLD_HEIGHT, 16, [215, 10, 30])], wr=[-1e9, ()=>drawBox(WORLD_WIDTH, 0, 20, WORLD_HEIGHT, 16, [215, 10, 30])];
    const L=gameState.in?[]: [wk, wl, wr];
    for(const b of gameState.nb)if(isVisible(b.x, b.y))L.push([b.y+(b.tr?5: 60), ()=>b.tr?tree(b): drawBuilding(b)]);
    for(const i of gameState.items)if(isVisible(i.x, i.y, 900))L.push([i.y, ()=>drawItem(i)]);
    if(!gameState.in)for(const v of gameState.veh)if(isVisible(v.x, v.y, 900))L.push([v.y, ()=>drawVehicle(v)]);
    for(const m of gameState.mon)if(m.vs&&isVisible(m.x, m.y, 900))L.push([m.y, ()=>drawMonster(m)]);
    L.push([gameState.p.y, drawPlayer]);
    if(!gameState.in)L.push([1e9, ()=>drawBox(-20, WORLD_HEIGHT, WORLD_WIDTH+40, 20, 16, [215, 10, 30])]);
    L.sort((a, b)=>a[0]-b[0]);
    L.forEach(o=>o[1]());
    gameState.pa=(gameState.pa||[]).filter(p=>(p.l-=dt)>0);
    for(const p of gameState.pa) {
        p.x+=p.vx*dt;
        p.y+=p.vy*dt;
        p.vz-=200*dt;
        p.z=Math.max(1, p.z+p.vz*dt);
        canvasContext.globalAlpha=Math.min(1, p.l*2.5);
        drawSphere(p.x, p.y, p.z, p.r, p.c)
    }
    canvasContext.globalAlpha=1;
    drawTransition();
    const fg=canvasContext.createLinearGradient(0, 0, 0, ch*.5);
    fg.addColorStop(0, f0);
    fg.addColorStop(1, f1);
    canvasContext.fillStyle=fg;
    canvasContext.fillRect(0, 0, cw, ch*.5);
    if(nt>.05) {
        canvasContext.fillStyle='#fff';
        canvasContext.globalAlpha=.8*nt;
        for(const t of STAR_POSITIONS)canvasContext.fillRect(t[0]*cw, t[1]*ch, t[2], t[2]);
        canvasContext.globalAlpha=1
    }
    if(nt>.03)drawNightLighting(nt);
    const vg=canvasContext.createRadialGradient(cw/2, ch/2, ch*.45, cw/2, ch/2, cw*.7);
    vg.addColorStop(0, '#0000');
    vg.addColorStop(1, '#000a');
    canvasContext.fillStyle=vg;
    canvasContext.fillRect(0, 0, cw, ch);
    if(gameState.hurt>0) {
        canvasContext.fillStyle=`rgba(229,72,77,${gameState.hurt*.5})`;
        canvasContext.fillRect(0, 0, cw, ch)
    }
    if(!gameState.in)updateFogOfWar();
    if(gameState.es%2==0)drawMiniMap();
    getElement('bh').style.width=gameState.health+'%';
    updateWeaponHud();
    getElement('bf').style.width=gameState.f+'%';
    getElement('bs').style.width=gameState.s+'%';
    getElement('sh').classList.toggle('low', gameState.health<30);
    getElement('sf').classList.toggle('low', gameState.f<25);
    getElement('ss').classList.toggle('low', gameState.s<25);
    getElement('day').textContent=(nt>.3?'🌙 ': '☀️ ')+'Dia '+Math.min(30, Math.floor(gameState.t/SECONDS_PER_DAY)+1)+'/30';
    const n=getNearbyItem(), h=getElement('hint');
    const m=gameState.mt>0?gameState.msg: n?(isTouchDevice?'Toque em Coletar — ': 'E — coletar ')+ITEM_DEFINITIONS[n.t].n: doorNear();
    h.textContent=m;
    h.style.display=m?'block': 'none'
}
/* ===== INTERIORES ===== */
// ============================================================
// INTERIORES E ENTRADA NOS EDIFÍCIOS
// ============================================================
const INTERIOR_ORIGIN_X=700, INTERIOR_ORIGIN_Y=700, INTERIOR_SIZES= {
    casa: [340, 240], mercado: [440, 260], hospital: [460, 280], delegacia: [400, 260], oficina: [420, 260], galpao: [520, 300], alojamento: [400, 240]
},
INTERIOR_LOOT= {
    casa: ['comida', 'agua', 'ferramenta', 'comida', 'bastao'], mercado: ['comida', 'agua', 'comida', 'agua', 'medkit'], hospital: ['medkit', 'medkit', 'agua', 'municao'], delegacia: ['pistola', 'municao', 'municao', 'revolver', 'medkit'], oficina: ['ferramenta', 'ferramenta', 'bastao', 'faca', 'municao'], galpao: ['ferramenta', 'comida', 'municao'], alojamento: ['municao', 'smg', 'medkit', 'rifle', 'espingarda']
},
INTERIOR_FURNITURE= {
    casa: [[220, 20, 80, 26, 14, 10], [190, 120, 44, 34, 15, 30], [20, 20, 50, 70, 12, 220], [100, 20, 30, 40, 20, 30]], mercado: [[40, 40, 140, 16, 26, 200], [40, 90, 140, 16, 26, 200], [40, 140, 140, 16, 26, 200], [240, 40, 140, 16, 26, 200], [240, 90, 140, 16, 26, 200], [300, 180, 100, 22, 16, 30]], hospital: [[230, 24, 50, 26, 12, 200], [300, 24, 50, 26, 12, 200], [370, 24, 50, 26, 12, 200], [24, 24, 110, 20, 16, 150], [230, 170, 60, 26, 12, 200]], delegacia: [[24, 30, 90, 20, 16, 30], [220, 30, 50, 30, 15, 30], [300, 30, 50, 30, 15, 30], [220, 140, 120, 14, 26, 220]], oficina: [[30, 30, 120, 30, 20, 0], [300, 30, 80, 60, 24, 10], [200, 120, 60, 60, 26, 25]], galpao: [[40, 40, 60, 60, 28, 30], [120, 40, 60, 60, 28, 30], [40, 120, 60, 60, 28, 30], [300, 40, 60, 60, 28, 30], [430, 40, 60, 60, 28, 30]], alojamento: [[24, 24, 50, 26, 12, 100], [24, 90, 50, 26, 12, 100], [230, 24, 50, 26, 12, 100], [230, 90, 50, 26, 12, 100]]
},
INTERIOR_PARTITIONS= {
    casa: 150, hospital: 200, delegacia: 180, galpao: 400, alojamento: 200
};
const getBuildingInterior=b=> {
    if(b.tr||b.wl)return null;
    const z=terrainByCell[b.j*MAP_COLUMNS+b.i], h=(b.i*5+b.j*3)%7, l=(b.i+b.j*2)%5==0;
    return z==0?(h%3==0? {
        t: 'casa', l
    }
    : null): z==2?(h%2==0? {
        t: ['mercado', 'hospital', 'delegacia'][(b.i+b.j)%3], l
    }
    : null): z==3?(h%2? {
        t: (b.i+b.j)%2?'oficina': 'galpao', l
    }
    : null): z==4?((b.i+b.j)%3==0? {
        t: 'alojamento', l
    }
    : null): null
};
const createMonster=(ty, x, y)=> {
    const monsterStats=monsterTypes[ty], d=Math.floor(gameState.t/SECONDS_PER_DAY), h=monsterStats.hp*(1+d*.04);
    return {
        x, y, ty, s: monsterStats.s, hp: h, mh: h, v: monsterStats.v*(1+Math.min(d, 20)*.01), dm: monsterStats.dm+(d/6|0), det: monsterStats.det, lm: monsterStats.lm, rg: monsterStats.rg, cdn: monsterStats.cd, nm: monsterStats.nm, c0: monsterStats.k[0], c1: monsterStats.k[1], c2: monsterStats.k[2], ey: monsterStats.e, hr: Math.round(9*Math.min(monsterStats.s, 1.5)), fl: 0, ac: 0, w: 0, a: 0, dx: 0, dy: 1, ph: Math.random()*6, ch: 0
    }
};
function createInterior(b, d) {
    const[RW, RH]=INTERIOR_SIZES[d.t], w=[], hu=(b.i*13+b.j*7)%40+10, wc=`hsl(${hu},10%,30%)`, A=(x, y, ww, hh, c, z, m)=>w.push( {
        x: INTERIOR_ORIGIN_X+x, y: INTERIOR_ORIGIN_Y+y, w: ww, h: hh, c, z, i: m?0: 1, j: 1, wl: 1
    })
    , V=(x, y0, y1)=> {
        for(let y=y0; y<y1; y+=40)A(x, y, 8, Math.min(40, y1-y), wc, 34)
    },
    HW=(x0, x1, y)=>A(x0, y, x1-x0, 8, wc, 34);
    HW(0, RW, 0);
    V(0, 8, RH-8);
    V(RW-8, 8, RH-8);
    HW(0, RW/2-24, RH-8);
    HW(RW/2+24, RW, RH-8);
    const px=INTERIOR_PARTITIONS[d.t];
    if(px) {
        const gy=RH*.45|0;
        V(px, 8, gy-23);
        V(px, gy+23, RH-8)
    }
    for(const f of INTERIOR_FURNITURE[d.t])A(f[0], f[1], f[2], f[3], `hsl(${f[5]},25%,32%)`, f[4], 1);
    const ok=(x, y)=>!w.some(q=>x>q.x-INTERIOR_ORIGIN_X-14&&x<q.x-INTERIOR_ORIGIN_X+q.w+14&&y>q.y-INTERIOR_ORIGIN_Y-14&&y<q.y-INTERIOR_ORIGIN_Y+q.h+14), it=[], spawnedMonsters=[];
    for(const[u, v]of[[.25, .3], [.75, .3], [.75, .62], [.22, .62], [.5, .42]]) {
        const x=RW*u, y=RH*v;
        if(ok(x, y)&&Math.random()<(d.t=='alojamento'?.3: .55))it.push( {
            x: INTERIOR_ORIGIN_X+x, y: INTERIOR_ORIGIN_Y+y, t: INTERIOR_LOOT[d.t][Math.random()*INTERIOR_LOOT[d.t].length|0]
        })
    }
    const n=(b.i*5+b.j*3)%3, ty= {
        hospital: 'run', delegacia: 'run', alojamento: 'hunt', oficina: 'crawl'
    }
    [d.t]||'n';
    for(let k=0; k<n; k++) {
        const x=RW*(.65+k*.09), y=RH*(.3+k*.25);
        if(ok(x, y))spawnedMonsters.push(createMonster(ty, INTERIOR_ORIGIN_X+x, INTERIOR_ORIGIN_Y+y))
    }
    return {
        w, f: [[INTERIOR_ORIGIN_X, INTERIOR_ORIGIN_Y, 0], [INTERIOR_ORIGIN_X+RW, INTERIOR_ORIGIN_Y, 0], [INTERIOR_ORIGIN_X+RW, INTERIOR_ORIGIN_Y+RH, 0], [INTERIOR_ORIGIN_X, INTERIOR_ORIGIN_Y+RH, 0]], it, mon: spawnedMonsters, sx: INTERIOR_ORIGIN_X+RW/2, sy: INTERIOR_ORIGIN_Y+RH-26, ex: INTERIOR_ORIGIN_X+RW/2, ey: INTERIOR_ORIGIN_Y+RH-8, ox: b.x+b.w/2, oy: b.y+b.h+22
    }
}
function getNearbyDoor() {
    if(gameState.in)return Math.hypot(gameState.p.x-gameState.in.ex, gameState.p.y-gameState.in.ey)<34?gameState.in: 0;
    for(const b of gameState.nb||[])if(Math.hypot(gameState.p.x-(b.x+b.w/2), gameState.p.y-(b.y+b.h+8))<34&&getBuildingInterior(b))return b;
    return 0
}
function doorNear() {
    const b=getNearbyDoor();
    if(!b)return'';
    const p=isTouchDevice?'Toque em Coletar — ': 'E — ';
    if(gameState.in)return p+'Sair';
    const d=getBuildingInterior(b);
    return d.l?'Porta trancada': p+'Entrar ('+d.t+')'
}
function door() {
    const b=getNearbyDoor();
    if(!b)return;
    if(gameState.in) {
        const I=gameState.in;
        I.it=gameState.items;
        I.mon=gameState.mon;
        gameState.items=gameState.oit;
        gameState.mon=gameState.omon;
        gameState.p.x=I.ox;
        gameState.p.y=I.oy;
        gameState.facingX=0;
        gameState.facingY=1;
        gameState.in=null;
        gameState.cx=null;
        playSound(300);
        return showMessage('Você saiu')
    }
    const d=getBuildingInterior(b);
    if(d.l) {
        playSound(120);
        return showMessage('Porta trancada')
    }
    const I=b.int||(b.int=createInterior(b, d));
    gameState.oit=gameState.items;
    gameState.omon=gameState.mon;
    gameState.items=I.it;
    gameState.mon=I.mon;
    gameState.in=I;
    gameState.p.x=I.sx;
    gameState.p.y=I.sy;
    gameState.facingX=0;
    gameState.facingY=-1;
    gameState.cx=null;
    playSound(500);
    showMessage('Entrou: '+d.t)
}
// ============================================================
// SALVAMENTO E SINCRONIZAÇÃO DO PROGRESSO
// ============================================================
let playerKey;
function saveGame() {
    if(!gameState||gameState.over||!currentPlayer)return;
    const snapshot= {
        p: gameState.in? {
            x: gameState.in.ox, y: gameState.in.oy
        }
        : gameState.p, facingX: gameState.facingX, facingY: gameState.facingY, health: gameState.health, f: gameState.f, s: gameState.s, t: gameState.t, inventory: gameState.inventory, cap: gameState.cap, items: gameState.in?gameState.oit: gameState.items, eq: gameState.eq, mag: gameState.mag, res: gameState.res, kills: gameState.kills, medkitCooldown: gameState.medkitCooldown||0, v: 2
    };
    currentPlayer.saveData=snapshot;
    try {
        storage('lc_fog_'+playerKey, gameState.fog.toDataURL())
    }
    catch(e) {
    }
    const token=currentPlayer.token;
    saveRequest=saveRequest.catch(()=> {
    })
    .then(()=>axios.put(API_BASE+'/game/save', {
        save_data: snapshot
    },
    {
        headers: {
            'Content-Type': 'application/json', Authorization: `Bearer ${token}`
        },
        timeout: 15000
    })
    ).catch(error=> {
        const message=error.response?.data?.erro||error.message||'Falha ao salvar'; console.warn('Não foi possível salvar o progresso no servidor:', message);
    })
    ;
    return saveRequest;
}
setInterval(()=> {
    if(currentScreen=='game'&&gameState&&!gameState.paused)saveGame()
},
10000);
addEventListener('pagehide', saveGame);
document.addEventListener('visibilitychange', ()=> {
    if(document.hidden)saveGame()
})
;
