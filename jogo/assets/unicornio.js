// ============================================================
// SETE COROAS 3D — Camada Unicórnio A+
// Online, nuvem, backup, conquistas, desafio, acessibilidade,
// desempenho, PWA/offline e compartilhamento. Sem dependências.
// Não altera as regras do jogo: lê o save oficial e protege o progresso.
// ============================================================
(() => {
'use strict';
const CFG = window.SC_CONFIG || {};
const SAVE_KEY = 'setecoroas.save.v1';
const LS = {
  settings:'sc.aplus.settings.v1', backups:'sc.aplus.backups.v1',
  token:'sc.aplus.playerToken.v1', cloud:'sc.aplus.cloudUrl.v1',
  daily:'sc.aplus.daily.v1', challenge:'sc.aplus.challenge.v1',
  streak:'sc.aplus.streak.v1', lastHash:'sc.aplus.lastHash.v1'
};
const $ = (s,r=document)=>r.querySelector(s);
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n=>(+n||0).toLocaleString('pt-BR');
const today = ()=>new Date().toISOString().slice(0,10);
let toastTimer=0;
function toast(msg,ms=4200){
  let t=$('#sc-toast'); if(!t){ t=document.createElement('div'); t.id='sc-toast'; t.setAttribute('role','status'); document.body.appendChild(t); }
  t.textContent=msg; t.hidden=false; clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.hidden=true,ms);
}
function loadJSON(key,fallback){ try{ const v=localStorage.getItem(key); return v?JSON.parse(v):fallback; }catch{ return fallback; } }
function saveJSON(key,val){ try{ localStorage.setItem(key,JSON.stringify(val)); return true; }catch{ return false; } }
function readSave(){ try{ const raw=localStorage.getItem(SAVE_KEY); return raw?JSON.parse(raw):null; }catch{ return null; } }
function writeSave(save){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); return true; }catch{ return false; } }
// Mesmo formato de código de backup do jogo original: base64( {v:1,s:save} )
function encodeSave(save){ return btoa(unescape(encodeURIComponent(JSON.stringify({v:1,s:save})))); }
function decodeSave(code){
  try{ const d=JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
    return d && d.s && d.s.personagens ? d.s : null; }catch{ return null; }
}
function playerToken(){
  let t=localStorage.getItem(LS.token);
  if(!t){ t='sc_'+Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(LS.token,t); }
  return t;
}
function cloudUrl(){ return (localStorage.getItem(LS.cloud)||CFG.cloudUrl||'').replace(/\/+$/,''); }

// ---------- Configurações / acessibilidade / desempenho ----------
const settings = Object.assign({font:100,contrast:false,motion:false,targets:false,eco:false,fps:false,ambience:false,volume:.5},
  loadJSON(LS.settings,{}));
function applySettings(){
  const h=document.documentElement;
  h.classList.toggle('sc-font-110',settings.font===110);
  h.classList.toggle('sc-font-125',settings.font===125);
  h.classList.toggle('sc-contrast',!!settings.contrast);
  h.classList.toggle('sc-motion',!!settings.motion);
  h.classList.toggle('sc-targets',!!settings.targets);
  h.classList.toggle('sc-eco',!!settings.eco);
  saveJSON(LS.settings,settings);
  toggleFps(!!settings.fps);
  if(settings.eco){ document.querySelectorAll('video').forEach(v=>{ v.preload='metadata'; }); }
}
// ---------- FPS ----------
let fpsOn=false,fpsRaf=0,frames=0,fpsT=0;
function toggleFps(on){
  let el=$('#sc-fps');
  if(on && !el){ el=document.createElement('div'); el.id='sc-fps'; document.body.appendChild(el); }
  if(el) el.hidden=!on;
  if(on && !fpsOn){ fpsOn=true; frames=0; fpsT=performance.now();
    const loop=t=>{ if(!fpsOn) return; frames++;
      if(t-fpsT>=1000){ const e=$('#sc-fps'); if(e) e.textContent=Math.round(frames*1000/(t-fpsT))+' FPS'; frames=0; fpsT=t; }
      fpsRaf=requestAnimationFrame(loop); };
    fpsRaf=requestAnimationFrame(loop);
  } else if(!on){ fpsOn=false; cancelAnimationFrame(fpsRaf); }
}
// ---------- Ambiente sonoro gerado (opcional, desligado por padrão) ----------
let audioCtx=null,audioGain=null,audioTimer=0;
function setAmbience(on){
  settings.ambience=on; applySettings();
  if(on){
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    audioCtx.resume();
    if(!audioGain){ audioGain=audioCtx.createGain(); audioGain.connect(audioCtx.destination); }
    audioGain.gain.value = .05*(settings.volume||.5)*2;
    const chords=[[196,246.9,293.7],[174.6,220,261.6],[164.8,196,246.9],[146.8,220,293.7]];
    let i=0;
    const play=()=>{ if(!settings.ambience) return;
      chords[i++%chords.length].forEach(f=>{ const o=audioCtx.createOscillator(),g=audioCtx.createGain();
        o.type='sine'; o.frequency.value=f; g.gain.setValueAtTime(0,audioCtx.currentTime);
        g.gain.linearRampToValueAtTime(.33,audioCtx.currentTime+1.6);
        g.gain.linearRampToValueAtTime(0,audioCtx.currentTime+5.8);
        o.connect(g); g.connect(audioGain); o.start(); o.stop(audioCtx.currentTime+6); });
      audioTimer=setTimeout(play,5200); };
    clearTimeout(audioTimer); play();
  } else { clearTimeout(audioTimer); if(audioGain) audioGain.gain.value=0; }
}
// ---------- Backup automático rotativo (proteção contra save corrompido) ----------
function snapshot(reason){
  const raw=localStorage.getItem(SAVE_KEY); if(!raw) return false;
  try{ JSON.parse(raw); }catch{ return false; }
  const list=loadJSON(LS.backups,[]);
  if(list[0] && list[0].raw===raw) return false;
  list.unshift({em:Date.now(),motivo:reason||'automático',raw});
  saveJSON(LS.backups,list.slice(0,5));
  return true;
}
function autoBackup(){
  const raw=localStorage.getItem(SAVE_KEY); if(!raw) return;
  let h=0; for(let i=0;i<raw.length;i+=97) h=(h*31+raw.charCodeAt(i))>>>0;
  const key=h+':'+raw.length;
  if(localStorage.getItem(LS.lastHash)!==key){ localStorage.setItem(LS.lastHash,key); snapshot('automático'); }
}
// ---------- Sequência de dias / meta diária ----------
function touchStreak(){
  const s=loadJSON(LS.streak,{ultimo:null,dias:0});
  if(s.ultimo!==today()){
    const ontem=new Date(Date.now()-864e5).toISOString().slice(0,10);
    s.dias = s.ultimo===ontem ? s.dias+1 : 1; s.ultimo=today(); saveJSON(LS.streak,s);
  }
  return s;
}
function dailyGoal(save){
  const st=save?.stats||{};
  let d=loadJSON(LS.daily,null);
  if(!d || d.data!==today()){ d={data:today(),partidas:st.partidas||0,vitorias:st.vitorias||0}; saveJSON(LS.daily,d); }
  const jogadas=Math.max(0,(st.partidas||0)-d.partidas), vencidas=Math.max(0,(st.vitorias||0)-d.vitorias);
  return {jogadas,vencidas,metaPartidas:3,metaVitorias:1,
    feita:jogadas>=3&&vencidas>=1};
}
// ---------- Conquistas calculadas do save real ----------
function achievements(save){
  const st=save?.stats||{}, heroes=Object.keys(save?.personagens||{}).length;
  const stars=Object.values(save?.pve?.estrelas||{}).reduce((a,b)=>a+(+b||0),0);
  const rows=[
    ['Primeira batalha','Jogue 1 partida',st.partidas||0,1],
    ['Comandante','Jogue 25 partidas',st.partidas||0,25],
    ['Lenda das Sete Coroas','Jogue 100 partidas',st.partidas||0,100],
    ['Primeira vitória','Vença 1 partida',st.vitorias||0,1],
    ['Vencedor nato','Vença 50 partidas',st.vitorias||0,50],
    ['Caçador','Some 100 abates',st.abates||0,100],
    ['Exército reunido','Tenha 15 heróis',heroes,15],
    ['Coleção completa','Tenha 40 heróis',heroes,40],
    ['Ascensão','Alcance o nível 10',save?.nivel||1,10],
    ['Tesouro real','Tenha 10.000 de ouro',save?.ouro||0,10000],
    ['Sequência de fogo','Vença 5 seguidas',st.melhorStreak||0,5],
    ['Estrelas da campanha','Some 30 estrelas no PvE',stars,30]
  ];
  return rows.map(([nome,desc,atual,meta])=>({nome,desc,atual,meta,feita:atual>=meta,
    pct:Math.min(100,Math.round(atual/meta*100))}));
}
// ---------- Nuvem (save + ranking) via servidor gratuito do dono ----------
async function cloudFetch(path,opts={}){
  const base=cloudUrl(); if(!base) throw new Error('sem_servidor');
  const r=await fetch(base+path,{...opts,headers:{'Content-Type':'application/json',
    Authorization:'Bearer '+playerToken(),...(opts.headers||{})}});
  if(!r.ok) throw new Error('HTTP '+r.status);
  return r.json().catch(()=>({}));
}
async function cloudPush(){
  const save=readSave(); if(!save) throw new Error('sem_save');
  return cloudFetch('/save',{method:'POST',body:JSON.stringify({dados:save,versao:save.versao,atualizadoEm:Date.now()})});
}
async function cloudPull(){
  const d=await cloudFetch('/save'); return d?.dados||null;
}
async function cloudScore(){
  const save=readSave(); if(!save) return null;
  const st=save.stats||{};
  return cloudFetch('/score',{method:'POST',body:JSON.stringify({
    nome:save.nome||'Comandante',nivel:save.nivel||1,vitorias:st.vitorias||0,
    partidas:st.partidas||0,abates:st.abates||0})});
}
async function cloudRanking(){
  const d=await cloudFetch('/ranking'); return Array.isArray(d?.ranking)?d.ranking:[];
}
// ---------- Desafio online por link (assíncrono, funciona em qualquer loja) ----------
function challengeLink(save){
  const st=save?.stats||{};
  const payload={nome:save?.nome||'Comandante',nivel:save?.nivel||1,vitorias:st.vitorias||0,meta:3,em:Date.now()};
  const code=btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const base=CFG.storeUrl||location.href.split(/[?#]/)[0];
  return base+(base.includes('?')?'&':'?')+'desafio='+encodeURIComponent(code);
}
function parseChallenge(){
  try{ const code=new URLSearchParams(location.search).get('desafio'); if(!code) return null;
    return JSON.parse(decodeURIComponent(escape(atob(code)))); }catch{ return null; }
}
function challengeProgress(save){
  const c=loadJSON(LS.challenge,null); if(!c) return null;
  const vencidas=Math.max(0,(save?.stats?.vitorias||0)-c.baseVitorias);
  return {...c,vencidas,feito:vencidas>=c.meta};
}
function showChallengeBanner(){
  const incoming=parseChallenge(); if(!incoming) return;
  if($('#sc-challenge')) return;
  const el=document.createElement('div'); el.id='sc-challenge'; el.setAttribute('role','dialog');
  el.innerHTML=`<b>⚔️ Desafio de ${esc(incoming.nome)}</b> (nível ${fmt(incoming.nivel)}, ${fmt(incoming.vitorias)} vitórias)<br>
    <span>Vença <b>${fmt(incoming.meta||3)} partidas</b> para completar o desafio.</span>
    <div class="sc-row"><button class="sc-btn" data-a="accept">Aceitar desafio</button>
    <button class="sc-btn sec" data-a="dismiss">Agora não</button></div>`;
  document.body.appendChild(el);
  el.querySelector('[data-a=dismiss]').onclick=()=>el.remove();
  el.querySelector('[data-a=accept]').onclick=()=>{
    const save=readSave();
    saveJSON(LS.challenge,{de:incoming.nome,meta:incoming.meta||3,
      baseVitorias:save?.stats?.vitorias||0,aceitoEm:Date.now()});
    el.remove();refreshDay();toast('Desafio aceito! Acompanhe suas vitórias no início.');
  };
}
// ---------- Compartilhar ----------
async function shareText(title,text,url){
  try{ if(navigator.share){ await navigator.share({title,text,url}); return 'shared'; } }catch(e){ if(e?.name==='AbortError') return 'cancel'; }
  try{ await navigator.clipboard.writeText(text+' '+url); toast('Link copiado! Cole onde quiser.'); return 'copied'; }
  catch{ toast('Copie o link: '+url,7000); return 'manual'; }
}
function download(name,content,type='application/json'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([content],{type})); a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
// A meta começa no primeiro acesso do dia, não na abertura da central.
let currentProfile;
function refreshDay(profile){
  currentProfile=profile||currentProfile;
  const save=currentProfile||readSave(); if(!save)return;
  const daily=dailyGoal(save),challenge=challengeProgress(save);
  const home=$('.opening-copy');if(!home)return;
  let chip=home.querySelector('.day-progress');
  if(!chip){chip=document.createElement('button');chip.className='day-progress';chip.dataset.extra='hub';home.append(chip)}
  chip.textContent=challenge&&!challenge.feito?`Desafio · ${challenge.vencidas}/${challenge.meta} vitórias ›`:daily.feita?'✦ Meta diária cumprida · Ver conquistas ›':`Meta diária · ${Math.min(3,daily.jogadas)}/3 partidas · ${Math.min(1,daily.vencidas)}/1 vitória ›`;
}
window.SC_DAY={refresh:refreshDay};
// ---------- Painel A+ ----------
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installPrompt=e; });
function ownerMode(){ return CFG.ownerPanelPublic || new URLSearchParams(location.search).get('dono')==='1'; }
function toggleBtn(label,key){
  return `<button class="sc-btn ${settings[key]?'':'sec'}" data-set="${key}" aria-pressed="${!!settings[key]}">${label}: ${settings[key]?'ligado':'desligado'}</button>`;
}
function renderPanel(){
  const save=currentProfile||readSave(), st=save?.stats||{}, heroes=Object.keys(save?.personagens||{}).length;
  const streak=touchStreak(), daily=dailyGoal(save), ach=achievements(save);
  const done=ach.filter(a=>a.feita).length, ch=challengeProgress(save);
  const backups=loadJSON(LS.backups,[]);
  const online=navigator.onLine;
  const panel=$('#sc-panel'); if(!panel) return;
  panel.innerHTML=`<div class="sc-sheet" role="dialog" aria-modal="true" aria-label="Central Unicórnio A mais">
    <div class="sc-top"><div><h2>✦ Sete Coroas — Central A+</h2>
    <p class="sc-sub">${online?'🟢 Online':'🔴 Offline — o jogo continua e salva neste aparelho'} ·
    Versão ${esc(CFG.version||'2.0')} · Sequência: <b>${streak.dias} dia(s)</b></p></div>
    <button class="sc-x" data-a="close" aria-label="Fechar">✕</button></div>

    <div class="sc-grid">
      <div class="sc-card"><b>${esc(save?.nome||'Comandante')}</b><span>Nível ${fmt(save?.nivel||1)}</span></div>
      <div class="sc-card"><b>${fmt(st.vitorias)} / ${fmt(st.partidas)}</b><span>Vitórias / partidas</span></div>
      <div class="sc-card"><b>${fmt(heroes)}</b><span>Heróis no elenco</span></div>
      <div class="sc-card"><b>${done}/${ach.length}</b><span>Conquistas A+</span></div>
    </div>

    <h3>🎯 Meta de hoje</h3>
    <p class="sc-sub">Jogue 3 partidas (${daily.jogadas}/3) e vença 1 (${daily.vencidas}/1).
    ${daily.feita?'<b class="sc-ok">Meta cumprida! 👑</b>':''}</p>
    <div class="sc-bar"><i style="width:${Math.min(100,Math.round((Math.min(daily.jogadas,3)/3+Math.min(daily.vencidas,1))/2*100))}%"></i></div>
    ${ch?`<p class="sc-sub">⚔️ Desafio de <b>${esc(ch.de)}</b>: ${ch.vencidas}/${ch.meta} vitórias ${ch.feito?'<b class="sc-ok">— completo! 🏆</b>':''}</p>`:''}

    <h3>🌐 Jogar online e desafiar amigos</h3>
    <p class="sc-sub">Envie seu desafio por link: quem abrir joga no navegador, sem instalar nada.
    ${cloudUrl()?'Save na nuvem e ranking real estão <b class="sc-ok">ativos</b> neste servidor.':'Save na nuvem/ranking real ativam quando o dono liga o servidor gratuito (veja o guia do pacote).'}</p>
    <div class="sc-row">
      <button class="sc-btn" data-a="challenge">⚔️ Criar desafio por link</button>
      <button class="sc-btn sec" data-a="share">📣 Compartilhar o jogo</button>
      <button class="sc-btn sec" data-a="fullscreen">⛶ Tela cheia</button>
      ${installPrompt?'<button class="sc-btn sec" data-a="install">📲 Instalar como app</button>':''}
    </div>
    <div class="sc-row">
      <button class="sc-btn sec" data-a="cloud-push" ${cloudUrl()?'':'disabled'}>☁️ Enviar save p/ nuvem</button>
      <button class="sc-btn sec" data-a="cloud-pull" ${cloudUrl()?'':'disabled'}>☁️ Baixar save da nuvem</button>
      <button class="sc-btn sec" data-a="ranking" ${cloudUrl()?'':'disabled'}>🏆 Ranking real</button>
    </div>
    <div id="sc-ranking"></div>

    <h3>💾 Seu progresso está protegido</h3>
    <p class="sc-sub">Backup automático ligado (${backups.length} cópia(s) guardada(s) neste aparelho).
    Guarde também o código ou o arquivo para trocar de aparelho.</p>
    <div class="sc-row">
      <button class="sc-btn" data-a="copy-code">📋 Copiar código do save</button>
      <button class="sc-btn sec" data-a="download-save">⬇️ Baixar arquivo do save</button>
      <button class="sc-btn sec" data-a="snapshot">🛟 Criar cópia agora</button>
    </div>
    <label class="sc-note" for="sc-restore">Restaurar de um código (substitui o progresso atual):</label>
    <textarea id="sc-restore" class="sc-inp" rows="2" placeholder="Cole o código do save aqui"></textarea>
    <div class="sc-row"><button class="sc-btn sec" data-a="restore">Restaurar código</button>
    ${backups.length?'<button class="sc-btn sec" data-a="restore-backup">Voltar à cópia automática mais recente</button>':''}</div>

    <h3>🏆 Conquistas A+</h3>
    ${ach.map(a=>`<div class="sc-ach"><div><b>${a.feita?'👑':'☆'} ${esc(a.nome)}</b>
      <small>${esc(a.desc)} — ${fmt(a.atual)}/${fmt(a.meta)}</small>
      <div class="sc-bar"><i style="width:${a.pct}%"></i></div></div>
      <span class="st">${a.pct}%</span></div>`).join('')}

    <h3>♿ Acessibilidade e conforto</h3>
    <div class="sc-row">
      <button class="sc-btn ${settings.font===100?'':'sec'}" data-font="100">Fonte normal</button>
      <button class="sc-btn ${settings.font===110?'':'sec'}" data-font="110">Fonte grande</button>
      <button class="sc-btn ${settings.font===125?'':'sec'}" data-font="125">Fonte enorme</button>
    </div>
    <div class="sc-row">
      ${toggleBtn('Alto contraste','contrast')}${toggleBtn('Reduzir movimento','motion')}
      ${toggleBtn('Botões maiores','targets')}
    </div>

    <h3>⚡ Desempenho e som</h3>
    <div class="sc-row">
      ${toggleBtn('Modo leve (celular fraco)','eco')}${toggleBtn('Mostrar FPS','fps')}
      ${toggleBtn('Música ambiente','ambience')}
    </div>
    <p class="sc-note">Modo leve reduz sombras/efeitos e evita baixar o vídeo de abertura à toa.
    A música ambiente é gerada no aparelho, sem baixar arquivo nenhum.</p>

    <h3>❓ Como jogar (resumo rápido)</h3>
    <p class="sc-sub">Monte um time, posicione os heróis no tabuleiro 12×12 e vença por turnos:
    terreno alto dá dano e alcance, mata protege de flechas, flanco e crítico decidem batalhas.
    Suba na Campanha (110 etapas), teste times na Arena e refine equipamentos na Forja.</p>
    <div class="sc-row">
      <a class="sc-btn sec" style="text-decoration:none;display:inline-flex;align-items:center" href="privacidade.html" target="_blank" rel="noopener">Privacidade</a>
      <a class="sc-btn sec" style="text-decoration:none;display:inline-flex;align-items:center" href="termos.html" target="_blank" rel="noopener">Termos</a>
    </div>
    ${ownerMode()?`<h3>Validação comercial</h3><a class="sc-btn" href="painel.html" target="_blank" rel="noopener">Analisar testes da beta</a>
    <p class="sc-sub">Use ?beta=1 para testes voluntários. Relatórios locais não medem faturamento. Verifique o servidor, o suporte e a privacidade antes da publicação.</p>
    <label class="sc-note" for="sc-cloud">URL do seu servidor gratuito (save na nuvem + ranking):</label>
    <input id="sc-cloud" class="sc-inp" placeholder="https://sete-coroas.seu-usuario.workers.dev" value="${esc(cloudUrl())}">
    <div class="sc-row"><button class="sc-btn" data-a="save-cloud">Salvar servidor</button></div>`:''}
  </div>`;
  panel.hidden=false;
  panel.querySelector('[data-a=close]').focus();
  wirePanel(panel);
}
function wirePanel(panel){
  const save=()=>readSave();
  panel.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.set; settings[k]=!settings[k];
    if(k==='ambience') setAmbience(settings[k]); else applySettings();
    renderPanel();
  });
  panel.querySelectorAll('[data-font]').forEach(b=>b.onclick=()=>{
    settings.font=+b.dataset.font; applySettings(); renderPanel();
  });
  const act={
    close:()=>{ panel.hidden=true; $('#sc-hub-btn')?.focus(); },
    challenge:async()=>{ const link=challengeLink(save());
      await shareText('Desafio Sete Coroas','⚔️ Te desafio no Sete Coroas 3D! Vença 3 partidas e prove que merece a coroa:',link); },
    share:async()=>{ const url=CFG.storeUrl||location.href.split(/[?#]/)[0];
      await shareText('Sete Coroas 3D','👑 Sete Coroas 3D — RPG tático com 55 heróis, jogável grátis no navegador:',url); },
    fullscreen:()=>{ if(document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(()=>toast('Tela cheia não liberada neste navegador.')); },
    install:async()=>{ if(!installPrompt) return; installPrompt.prompt();
      const r=await installPrompt.userChoice; if(r.outcome==='accepted') toast('📲 Instalando Sete Coroas…'); installPrompt=null; renderPanel(); },
    'cloud-push':async()=>{ try{ await cloudPush(); await cloudScore().catch(()=>{});
        toast('☁️ Save enviado para a nuvem e ranking atualizado!'); }
      catch(e){ toast('Não deu para enviar agora ('+e.message+'). Seu save local está seguro.'); } },
    'cloud-pull':async()=>{ try{ const dados=await cloudPull();
        if(!dados?.personagens){ toast('Nenhum save encontrado na nuvem para este aparelho.'); return; }
        if(!confirm('Baixar o save da nuvem e substituir o progresso deste aparelho? Uma cópia do atual fica guardada.')) return;
        snapshot('antes de baixar da nuvem'); writeSave(dados); toast('☁️ Save da nuvem restaurado! Recarregando…');
        setTimeout(()=>location.reload(),900); }
      catch(e){ toast('Não deu para baixar agora ('+e.message+').'); } },
    ranking:async()=>{ const box=$('#sc-ranking'); box.innerHTML='<p class="sc-sub">Carregando ranking…</p>';
      try{ const rows=await cloudRanking();
        box.innerHTML=rows.length?rows.slice(0,20).map((r,i)=>
          `<div class="sc-ach"><div><b>${i+1}. ${esc(r.nome)}</b><small>Nível ${fmt(r.nivel)} · ${fmt(r.partidas)} partidas</small></div>
           <span class="st">${fmt(r.vitorias)} vitórias</span></div>`).join('')
          :'<p class="sc-sub">Ranking ainda vazio — seja a primeira lenda! Envie seu save para a nuvem.</p>';
      }catch(e){ box.innerHTML='<p class="sc-sub sc-warn">Ranking indisponível agora ('+esc(e.message)+').</p>'; } },
    'copy-code':async()=>{ const s=save(); if(!s){ toast('Jogue uma vez para criar o save primeiro.'); return; }
      try{ await navigator.clipboard.writeText(encodeSave(s)); toast('📋 Código do save copiado. Guarde em lugar seguro!'); }
      catch{ download('sete-coroas-save.txt',encodeSave(s),'text/plain'); toast('Código baixado como arquivo.'); } },
    'download-save':()=>{ const s=save(); if(!s){ toast('Jogue uma vez para criar o save primeiro.'); return; }
      download('sete-coroas-save.json',JSON.stringify(s,null,2)); toast('⬇️ Arquivo do save baixado.'); },
    snapshot:()=>{ toast(snapshot('manual')?'🛟 Cópia de segurança criada!':'Seu progresso já estava copiado.'); renderPanel(); },
    restore:()=>{ const code=$('#sc-restore').value; const dados=decodeSave(code);
      if(!dados){ toast('Código inválido. Confira se copiou inteiro.'); return; }
      if(!confirm('Substituir o progresso atual pelo código colado? Uma cópia do atual fica guardada.')) return;
      snapshot('antes de restaurar código'); writeSave(dados); toast('Progresso restaurado! Recarregando…');
      setTimeout(()=>location.reload(),900); },
    'restore-backup':()=>{ const list=loadJSON(LS.backups,[]); if(!list.length) return;
      if(!confirm('Voltar à cópia automática de '+new Date(list[0].em).toLocaleString('pt-BR')+'?')) return;
      try{ writeSave(JSON.parse(list[0].raw)); toast('Cópia restaurada! Recarregando…');
        setTimeout(()=>location.reload(),900); }catch{ toast('Essa cópia está danificada.'); } },
    'save-cloud':()=>{ const v=$('#sc-cloud').value.trim().replace(/\/+$/,'');
      if(v && !/^https:\/\//.test(v)){ toast('Use uma URL https:// do seu servidor.'); return; }
      localStorage.setItem(LS.cloud,v); toast(v?'☁️ Servidor salvo neste aparelho. Para valer para todos, coloque no config.js.':'Servidor removido.');
      renderPanel(); }
  };
  panel.querySelectorAll('[data-a]').forEach(b=>{ if(act[b.dataset.a]) b.onclick=act[b.dataset.a]; });
  panel.onclick=e=>{ if(e.target===panel) panel.hidden=true; };
}
// ---------- Inicialização ----------
function init(){
  applySettings(); touchStreak(); autoBackup();refreshDay();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){touchStreak();refreshDay()}});
  new MutationObserver(()=>{
    const box=$('#modal .fim');if(!box||box.querySelector('.day-result'))return;
    const save=currentProfile||readSave();if(!save)return;
    const d=dailyGoal(save),el=document.createElement('div');el.className='day-result';
    el.textContent=d.feita?'✦ Meta diária cumprida!':`Meta diária · ${Math.min(3,d.jogadas)}/3 partidas · ${Math.min(1,d.vencidas)}/1 vitória`;
    if(CFG.storeUrl){const share=document.createElement('button');share.className='compact';share.textContent='Desafiar amigos';share.onclick=()=>shareText('Sete Coroas','Você consegue vencer três batalhas?',challengeLink(save));el.append(share)}
    box.append(el);
  }).observe($('#modal'),{childList:true});
  const btn=document.createElement('button'); btn.id='sc-hub-btn'; btn.type='button';
  btn.setAttribute('aria-label','Abrir central A mais: online, save, conquistas e acessibilidade');
  const paint=()=>{ btn.innerHTML='✦ A+<span class="dot'+(navigator.onLine?' on':'')+'"></span>'; };
  paint(); document.body.appendChild(btn);
  const panel=document.createElement('div'); panel.id='sc-panel'; panel.hidden=true; document.body.appendChild(panel);
  btn.onclick=()=>{ renderPanel(); };
  window.addEventListener('online',()=>{ paint(); toast('🟢 Você está online.'); });
  window.addEventListener('offline',()=>{ paint(); toast('🔴 Sem internet — o jogo segue offline e salva no aparelho.'); });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !panel.hidden){ panel.hidden=true; btn.focus(); }
    if((e.key==='?'||e.key.toLowerCase()==='h') && !/input|textarea/i.test(document.activeElement?.tagName||'')) renderPanel();
  });
  showChallengeBanner();
  setInterval(autoBackup,15000);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) autoBackup(); });
  window.addEventListener('pagehide',autoBackup);
  // Plataforma de lançamento: itch.io (jogo roda em iframe no domínio da loja)
  const onItch=/itch\.(io|zone)$/.test(location.hostname)||new URLSearchParams(location.search).get('plataforma')==='itch';
  if(onItch){
    document.documentElement.classList.add('sc-itch');
    // setas/espaço não rolam a página da loja durante a batalha
    document.addEventListener('keydown',e=>{
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key) &&
         !/input|textarea|select/i.test(document.activeElement?.tagName||'')) e.preventDefault();
    });
    window.addEventListener('beforeunload',autoBackup);
  }
  // PWA / offline fora da loja (no iframe do itch.io service worker não se aplica)
  if(!onItch && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
  // Aviso de atualização quando o dono publica versão nova no mesmo endereço
  if(navigator.onLine && CFG.version && typeof fetch==='function'){
    fetch('version.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(v=>{
      if(v?.version && v.version!==CFG.version) toast('✨ Nova versão do Sete Coroas disponível! Recarregue a página para atualizar.',7000);
    }).catch(()=>{});
  }
  // Recuperação elegante: erro inesperado não apaga progresso
  window.addEventListener('error',()=>{ autoBackup(); });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
