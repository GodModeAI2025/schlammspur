import {Wire,nonce,extraServer} from './wire.js';

// Eine Spielseite, zwei Plätze. Die Einladung bleibt im Fragment des Links.
export const net={
  active:false,hold:false,seat:0,round:'',there:null,ended:false,
  get guest(){return this.active&&this.seat===1},
  get host(){return this.active&&this.seat===0}
};
const look=`
#duo,#duo *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
#duo{color-scheme:dark;position:fixed;inset:0;max-height:min(94dvh,780px);width:min(465px,94vw);max-width:94vw;background:#101b27f7;color:#f5f7fb;text-align:left;border:1px solid #ffffff36;box-shadow:0 12px 60px #01061366;border-radius:22px;padding:clamp(18px,3vw,31px);margin:auto;z-index:99;overflow:auto;touch-action:pan-y;line-height:1.41}
#duo::backdrop{background:#0107109c;backdrop-filter:blur(6px)}
#duo .network{color:#8cf3cf;text-transform:uppercase;letter-spacing:.144em;font:720 11px/1.26 system-ui}
#duo h2{color:#fff;font-size:clamp(23px,3vh,32px);max-width:none;line-height:1.08;letter-spacing:-.034em;margin:10px 0 12px;text-transform:none;font-weight:780}
#duo p,#duo summary{color:#cbd6e5;font-size:14px;line-height:1.41;margin:8px 0;text-wrap:pretty;white-space:pre-line}
#duo p:empty,#duo div:empty,#duo [hidden]{display:none!important}
#duo .duoNote{font-size:12px;color:#a8b7c8;margin:14px 0 4px;line-height:1.43}
#duo summary{cursor:pointer;padding:7px 0;min-height:44px;font-size:13px;font-weight:680}
#duo label{font-size:12px;display:block;margin:7px 0;color:#a9bcce}
#duo input{display:block;color:white;background:#09121c;border:1px solid #697b8e63;width:100%;margin-top:5px;border-radius:9px;padding:10px 12px;font-size:16px;user-select:text;-webkit-user-select:text;touch-action:auto}
#duo .duoActions{display:flex;flex-flow:row wrap;gap:8px;margin-top:18px}
#duo button{background:#293847;color:#f1f3f5;border:1px solid #ffffff20;display:inline-flex;justify-content:center;align-items:center;font-size:14px;min-height:45px;padding:10px 15px;line-height:1.25;font-weight:670;letter-spacing:0;border-radius:10px;cursor:pointer;flex:1 0 auto;min-width:0;max-width:100%;touch-action:manipulation;box-shadow:none;text-transform:none}
#duo button[data-main]{background:#98ffce;color:#0a1a1b}
#duo button:disabled{opacity:.52}#duo button:focus-visible,#duo input:focus-visible{outline:2px solid #c1eaff;outline-offset:3px}
#duo [role=status]{color:#a7ffd3;font-size:14px}
#duo .duoLink{display:flex;gap:8px;align-items:center;margin-top:13px}#duo .duoLink input{margin:0;min-width:0;font:500 14px monospace;line-height:20px}
#duo .duoScores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:17px 0}
#duo .duoScores div{background:#233240;border:1px solid #ffffff1a;border-radius:12px;padding:11px 12px;font-weight:570;color:#becee2;font-size:12px}
#duo .duoScores b{display:block;color:white;font-size:16px;line-height:1.31;white-space:pre-line;margin-top:6px;overflow-wrap:anywhere}
#duo[data-step=count]{width:265px;text-align:center}#duo[data-step=count] h2{font-size:80px;color:#adfbd2;margin:16px 0}
#duoBadge{display:inline-flex;align-items:center;gap:8px;position:fixed;z-index:6;left:50%;bottom:max(15px,env(safe-area-inset-bottom));transform:translateX(-50%);border-radius:24px;padding:8px 13px;background:#071b29dc;color:#c5ffeb;max-width:min(370px,46vw);font:680 13px/1.24 system-ui;box-shadow:0 1px 5px #00131d30;text-align:center;border:1px solid #e4fffc55;min-height:44px;pointer-events:auto}
#duoBadge:before{content:'';flex:none;width:8px;height:8px;background:#7ffed4;border-radius:50%}
#duoBadge[hidden],body:has(#duo[open]) #duoBadge{display:none!important}
@media(min-width:861px) and (hover:hover) and (pointer:fine){body:has(#duoBadge:not([hidden])) #coach{display:none!important}}
@media(max-width:860px),(pointer:coarse){#duoBadge{font-size:11px;max-width:min(75vw,330px);bottom:calc(127px + env(safe-area-inset-bottom));padding:6px 11px}body:has(#duoBadge:not([hidden])) #coach{display:none!important}}
@media(max-height:500px){#duo{padding:15px 19px}#duo p,#duo .duoNote{margin:5px 0}#duo .duoActions{margin:10px 0 0}#duoBadge{bottom:12px;max-width:34vw;left:42%}}
`;
const allowed=a=>Array.isArray(a)&&a.length<=740&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<1e10);
export function online(cfg){
  const style=document.createElement('style');style.textContent=look;document.head.append(style);
  const el=document.createElement('dialog'),badge=document.createElement('button');
  el.id='duo';el.setAttribute('aria-labelledby','duoTitle');
  el.innerHTML=`<div class="network">Online · Zwei Geräte</div><h2 id="duoTitle"></h2><p id="duoLead"></p><div id="duoSlot"></div><p role="status" id="duoStatus"></p><div class="duoActions"></div>`;
  badge.id='duoBadge';badge.type='button';badge.hidden=true;badge.title='Online-Partie pausieren';
  document.body.append(el,badge);
  const get=sel=>el.querySelector(sel);
  const title=get('h2'),lead=get('#duoLead'),slot=get('#duoSlot'),msg=get('[role=status]'),actions=get('.duoActions');
  let wire,link,partner,addr,serial,timer,tick,alarm,receivedAt,readyAt,stage='',own,other,again=false,peerAgain=false,resuming=false;
  const roomToken=()=>new URLSearchParams(location.hash.slice(1)).get('duo');
  const valid=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
  function message(s){msg.textContent=s}
  function show(k,h,p=''){
    stage=el.dataset.step=k;title.textContent=h;lead.textContent=p;
    message('');actions.replaceChildren();slot.replaceChildren();
    if(!el.open)el.showModal();
    el.scrollTop=0;badge.hidden=true;
  }
  function button(id,text,fn,main=false,parent=actions){
    const b=document.createElement('button');b.type='button';b.dataset.action=id;b.textContent=text;
    if(main)b.dataset.main='';
    b.onclick=()=>{cfg.audio?.();fn(b)};parent.append(b);return b;
  }
  function clear(){
    clearInterval(timer);clearTimeout(alarm);clearInterval(tick);
  }
  function packet(op,data={}){
    return !!link?.send({op,round:net.round,...data});
  }
  function release(){
    clear();wire?.end();wire=null;link=partner=null;
    Object.assign(net,{active:false,hold:false,seat:0,round:'',there:null,ended:false});
    own=other=null;resuming=again=peerAgain=false;serial=null;
    badge.hidden=true;stage='';delete document.body.dataset.duo;
  }
  function leave(tell=true){
    if(tell&&link)packet('leave');
    const was=net.active;
    release();el.close();
    if(roomToken()!==null){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
    if(was)cfg.leave();
  }
  function exitButton(){
    button('leave',net.active?'Partie verlassen':'Zurück',()=>leave());
  }
  function invite(){
    if(!addr||net.seat!==0)return;
    const row=document.createElement('div');row.className='duoLink';
    const box=document.createElement('input');box.value=addr;box.readOnly=true;
    box.setAttribute('aria-label','Einladungslink');box.type='url';box.onclick=()=>box.select();
    row.append(box);slot.append(row);
    button('copy','Kopieren',async b=>{
      try{await navigator.clipboard.writeText(addr);b.textContent='Kopiert'}
      catch{box.select();message('Link markiert. Wähle im Gerätemenü „Kopieren“.')}
    },false,row);
    const note=document.createElement('p');note.className='duoNote';
    note.textContent='Teile den Link privat. Wer ihn hat, kann den freien Platz belegen. Lass diesen Tab offen.';slot.append(note);
  }
  function waitRoom(){
    show('wait','Dein Raum ist offen','Schick den Link an eine Person auf einem zweiten Gerät.');
    invite();message('Warte auf den zweiten Platz …');exitButton();
  }
  function lobby(reset=false){
    show('lobby',net.seat?'Platz 2 ist deiner':'Beide sind da',cfg.about);
    if(reset)message('Die andere Seite hat neu geladen. Beginnt die Runde gemeinsam von vorn.');
    if(!net.seat)button('start','Gemeinsam starten',()=>prepare(false),true);
    else if(!reset)message('Die andere Person kann die Partie jetzt starten.');
    exitButton();
  }
  function breakRoom(){
    if(!wire||!net.active||!link)return;
    net.hold=true;cfg.freeze?.();
    clearInterval(timer);clearTimeout(alarm);
    show('pause','Gemeinsame Pause',cfg.keys||cfg.about);
    button('resume','Fortsetzen',()=>{
      if(net.host)prepare(true);else packet('resume');
    },true);
    if(!net.seat)invite();
    exitButton();
  }
  function pause(){
    if(!net.active||net.hold||net.ended||!link)return;
    packet('pause');breakRoom();
  }
  function offline(){
    if(!wire)return;
    clearInterval(timer);clearTimeout(alarm);
    if(net.active){net.hold=true;cfg.freeze?.()}
    show('lost','Verbindung unterbrochen','Die Partie wartet. Die Verbindung wird automatisch neu aufgebaut.');
    if(!net.seat)invite();
    else button('retry','Erneut versuchen',()=>wire?.retryNow(),true);
    exitButton();
  }
  function prepare(resume){
    if(!link||net.seat)return;
    if(!resume)net.round=nonce();
    resuming=resume;readyAt=performance.now();
    show('ready','Gleich geht es los','Warte auf das zweite Gerät …');exitButton();
    packet('prepare',{resume});
    clearTimeout(alarm);alarm=setTimeout(()=>{if(stage==='ready')link?.close()},9000);
  }
  function countdown(resume,wait){
    clearTimeout(alarm);clearInterval(timer);
    show('count','2',resume?'Weiter geht’s':'Gemeinsamer Start');
    const until=performance.now()+wait;
    timer=setInterval(()=>{
      if(!link||stage!=='count'){clearInterval(timer);return}
      const ms=until-performance.now();
      title.textContent=String(Math.max(1,Math.ceil(ms/1000)));
      if(ms>0)return;
      clearInterval(timer);el.close();stage='run';
      if(!resume){net.ended=false;own=other=null;again=peerAgain=false;net.there=null}
      net.active=true;net.hold=false;document.body.dataset.duo=String(net.seat+1);
      if(resume&&net.ended){results();return}
      if(resume)cfg.thaw?.();else cfg.start();
      updateBadge();
      if(document.hidden)pause();
    },19);
  }
  function updateBadge(){
    if(!net.active||net.hold||net.ended||el.open)return;
    const s=cfg.badge?.(net.there,!!other)||'Zu zweit · '+(net.seat?'Platz 2':'Platz 1');
    if(s!==badge.textContent)badge.textContent=s;
    badge.hidden=!!cfg.hideBadge?.();
  }
  function results(){
    const coop=cfg.shared,final=!!other||coop;
    const rank=x=>cfg.rank?cfg.rank(x.values,x.won):x.values[0];
    const diff=coop||!other?0:rank(own)-rank(other);
    let status=coop?cfg.outcome?.(own.won,own.values)||own.title:!final?'Dein Ergebnis':diff===0?'Gleichstand':diff>0?'Du gewinnst':'Platz zwei';
    show('results',status,coop?own.text:final?cfg.rule:'Die andere Person spielt noch. Ihr Stand wird weiter aktualisiert.');
    if(!coop){
      const scores=document.createElement('div');scores.className='duoScores';
      scores.innerHTML='<div>Du<b></b></div><div>Gegenüber<b></b></div>';
      scores.firstElementChild.querySelector('b').textContent=cfg.show(own.values);
      scores.lastElementChild.querySelector('b').textContent=other?cfg.show(other.values):net.there?cfg.show(net.there):'…';
      slot.append(scores);
    }
    if(final){
      if(!again)button('again','Revanche',()=>{
        again=true;packet('again');results();vote();
      },true);
      if(again)message('Warte auf das zweite Ja …');
      else if(peerAgain)message('Die andere Person möchte noch einmal spielen.');
    }
    exitButton();
  }
  function vote(){if(again&&peerAgain&&net.host)prepare(false)}
  function done(won,title,text){
    if(!net.active||net.ended)return;
    const values=cfg.read?.()||[];
    net.ended=true;own={won,values,title,text};cfg.freeze?.();
    packet('end',{won,values});results();
  }
  function disconnect(){
    release();cfg.leave();
    show('closed','Partie beendet','Die andere Person hat den Raum verlassen.');
    button('leave','Zum Start',()=>leave(false),true);
  }

  function arrived(peer,m){
    if(peer!==link)return;
    receivedAt=performance.now();
    const op=m.op;
    if(op==='leave'){disconnect();return}
    if(op==='hello'&&valid(m.serial)){
      const reset=!!partner&&partner!==m.serial;
      partner=m.serial;
      if(!reset&&net.active&&m.round===net.round&&m.active===true){
        if(net.ended){net.hold=false;packet('end',{won:own.won,values:own.values});results()}
        else breakRoom();
      }else lobby(reset||net.active||m.active);
      return;
    }
    if(!partner)return;
    if(op==='prepare'&&net.seat&&valid(m.round)&&typeof m.resume==='boolean'){
      if(m.resume&&(!net.active||m.round!==net.round||(!net.hold&&!net.ended)))return;
      if(!m.resume&&!['lobby','results','ready'].includes(stage))return;
      if(!m.resume&&stage==='results'&&!again)return;
      net.round=m.round;resuming=m.resume;show('ready','Beide bereit');packet('ack');return;
    }
    if(m.round!==net.round)return;
    if(op==='ack'&&stage==='ready'&&!net.seat){
      const offset=Math.min(500,Math.round((performance.now()-readyAt)/2));
      packet('go',{delay:1900-offset});countdown(resuming,1900);return;
    }
    if(op==='go'&&stage==='ready'&&net.seat&&Number.isInteger(m.delay)&&m.delay>=1400&&m.delay<=1900){
      countdown(resuming,m.delay);return;
    }
    if(!net.active)return;
    if(op==='state'&&allowed(m.values)&&!other&&!net.hold){
      if(cfg.accept&&!cfg.accept(m.values))return;
      net.there=m.values;cfg.receive?.(m.values);updateBadge();
      if(net.ended&&!cfg.shared&&stage==='results'){
        const b=slot.querySelector('.duoScores div:last-child b');if(b)b.textContent=cfg.show(m.values);
      }
    }else if(op==='end'&&allowed(m.values)&&typeof m.won==='boolean'){
      if(cfg.shared){
        if(net.guest&&!net.ended&&(!cfg.acceptEnd||cfg.acceptEnd(m.values))){
          cfg.final?.(m.won,m.values);
          net.ended=true;own={won:m.won,values:m.values,title:m.won?'Geschafft':'Runde beendet',text:cfg.summary?.(m.values)||cfg.rule};cfg.freeze?.();results();
        }
      }else{
        if(cfg.accept&&!cfg.accept(m.values))return;
        other={won:m.won,values:m.values};net.there=m.values;
        if(net.ended)results();else updateBadge();
      }
    }else if(op==='pause'&&!net.hold&&!other)breakRoom();
    else if(op==='resume'&&net.host&&(stage==='pause'||net.ended))prepare(true);
    else if(op==='again'&&stage==='results'){peerAgain=true;results();vote()}
    else if(op==='action'&&!net.hold&&!net.ended&&allowed(m.values))cfg.action?.(m.values);
  }
  async function connect(token){
    const guest=!!token;
    let turn;
    try{turn=extraServer(get('#duoServer').value.trim(),get('#duoName').value,get('#duoPass').value)}
    catch(e){message(e.message);return}
    release();net.seat=guest?1:0;serial=nonce();
    show('connect',guest?'Du trittst bei':'Raum wird erstellt','Die Geräte suchen eine direkte Verbindung.');
    exitButton();
    const channel=new Wire({id:cfg.id,host:!guest,key:token||nonce(),turn},{
      status(s){if(wire===channel&&!link)message(s)},
      ready(key){
        if(wire!==channel||partner||link)return;
        const url=new URL(location.protocol==='file:'?'https://godmodeai2025.github.io/'+cfg.id+'/':location.origin+location.pathname);
        url.hash='duo='+key;addr=url.href;waitRoom();
      },
      retry(){if(wire===channel)offline()},
      up(peer){
        if(wire!==channel||link){peer.close();return}
        link=peer;receivedAt=performance.now();
        packet('hello',{serial,active:net.active});
      },
      message(peer,m){if(wire===channel)arrived(peer,m)},
      down(peer){if(wire!==channel||peer!==link)return;link=null;offline()}
    });
    wire=channel;
    try{
      await channel.run();
      if(wire!==channel)return;
      tick=setInterval(()=>{
        if(!link)return;
        if(performance.now()-receivedAt>14000){link.close();return}
        packet('alive');
      },3600);
    }catch(e){if(wire===channel)message(e.message||'Die Verbindung ist fehlgeschlagen.')}
  }
  function open(){
    const token=roomToken();
    if(token!==null&&!valid(token)){
      show('invalid','Unvollständige Einladung','Lass dir den vollständigen Link schicken.');exitButton();return;
    }
    show('setup',token?'Einladung zum Spiel':'Online zu zweit',cfg.about);
    slot.innerHTML=`<p class="duoNote">Zwei Geräte mit Internet. Für die Verbindung verwenden wir PeerJS Cloud und Google STUN. Beim direkten Spielen können die Beteiligten die IP-Adresse der Gegenseite sehen. Die Spieldaten sind zusätzlich hybrid verschlüsselt. Kein Mikrofon, keine Kamera.</p>
      <details><summary>Eigener TURN-Server (optional)</summary>
      <p class="duoNote">Für eingeschränkte Netze. Die Angaben bleiben in diesem Tab und werden nur für den gewählten Dienst verwendet.</p>
      <label>Server<input id="duoServer" autocomplete="off" placeholder="turns:server.example:443" maxlength="255" spellcheck="false"></label>
      <label>Benutzername<input id="duoName" autocomplete="off" maxlength="256"></label>
      <label>Zugangsdaten<input id="duoPass" type="password" maxlength="512" autocomplete="off"></label></details>`;
    button(token?'join':'create',token?'Beitreten':'Raum erstellen',()=>connect(token),true);exitButton();
  }
  el.oncancel=e=>{e.preventDefault();if(!net.active)leave()};
  badge.onclick=pause;
  Object.assign(net,{
    open,pause,leave,done,updateBadge,
    getPending:()=>el.open,
    send(values){
      if(net.active&&!net.hold&&link&&!net.ended&&allowed(values))packet('state',{values});
    },
    act(values){
      if(net.active&&!net.hold&&link&&!net.ended&&allowed(values))packet('action',{values});
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  addEventListener('pagehide',()=>{
    if(!wire)return;
    if(!net.seat)packet('leave');
    release();
  });
  addEventListener('hashchange',()=>{if(!wire&&roomToken()!==null)open()});
  if(roomToken()!==null)open();
}
