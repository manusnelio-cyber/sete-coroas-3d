import {o as game} from './index-BBzyJVmJ.js';
const key='sc.beta.v1', day=()=>Math.floor(Date.now()/86400000);
let log=null;
try{log=JSON.parse(localStorage.getItem(key))}catch{}
if(log||new URLSearchParams(location.search).get('beta')==='1') beta();
function beta(){
 const dlg=document.createElement('dialog');dlg.id='beta';document.body.append(dlg);
 const app=document.querySelector('#app'),modal=document.querySelector('#modal');
 let battle=null,settled=false,unavailable=false;
 function update(){
  if(!log)return;
  const d=day()-log.start;if(d<0||d>30)return;
  if(!log.days.includes(d))log.days.push(d);
  try{localStorage.setItem(key,JSON.stringify(log))}catch{unavailable=true}
 }
 function track(){
  if(!log||document.hidden||day()-log.start>30)return;
  if(game.screen==='batalha'&&battle!==game.battle){battle=game.battle;settled=false;log.started++;log.first??=Math.round(performance.now()/1000)}
  if(game.screen==='campanha')log.campaign=true;
  if(game.screen==='personagens')log.heroes=true;
  if(battle&&!settled&&modal.querySelector('.fim')){log.finished++;settled=true}
  if(game.screen!=='batalha')battle=null;
  update();
 }
 function mount(){
  const menu=app.querySelector('.menu-more nav');if(!menu||menu.querySelector('.beta-open'))return;
  const btn=document.createElement('button');btn.className='nav-link beta-open';btn.textContent='Teste beta';btn.onclick=()=>{menu.parentElement.open=false;show()};menu.prepend(btn);
 }
 function show(){
  dlg.innerHTML=`<h2>Teste voluntário</h2><p>Durante 30 dias, este navegador pode guardar um código aleatório, dia de início e dias ativos (UTC), visitas à campanha e aos heróis, batalhas iniciadas e concluídas na campanha ou arena e segundos desde a abertura até a primeira batalha.</p><p>Não inclui nome, mensagens ou pagamentos. Nada deste teste é enviado automaticamente. Você decide se entrega o arquivo à equipe. Acesse em Mais → Teste beta.</p>${log?`<p>${log.started} iniciadas · ${log.finished} concluídas · ${log.days.length} dias ativos${unavailable?' · armazenamento indisponível':''}</p><button class="btn primary" data-export-beta>Baixar relatório</button> <button class="btn" data-delete-beta>Parar e apagar dados</button>`:'<button class="btn primary" data-accept>Participar</button>'} <button class="btn" data-close>${log?'Fechar':'Jogar sem participar'}</button>`;
  if(!dlg.open)dlg.showModal();
 }
 dlg.onclick=e=>{
  if(e.target.hasAttribute('data-accept')){log={format:'sc-beta-1',id:Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),start:day(),days:[],started:0,finished:0,first:null,campaign:false,heroes:false};track();dlg.close()}
  if(e.target.hasAttribute('data-close'))dlg.close();
  if(e.target.hasAttribute('data-delete-beta')){log=null;try{localStorage.removeItem(key)}catch{}dlg.close()}
  if(e.target.hasAttribute('data-export-beta')&&log){update();const a=document.createElement('a');a.download=`teste-${log.id.slice(0,6)}.json`;a.href=URL.createObjectURL(new Blob([JSON.stringify({...log,exported:day()})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 };
 new MutationObserver(()=>{mount();track()}).observe(app,{childList:true});
 new MutationObserver(track).observe(modal,{childList:true});
 document.addEventListener('visibilitychange',track);mount();if(log)track();else show();
}
