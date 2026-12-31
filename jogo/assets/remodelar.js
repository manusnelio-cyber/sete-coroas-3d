import {o as game} from './index-BBzyJVmJ.js';
const app=document.querySelector('#app');
const paintings={arena:'cover',serra:'horizon',dunas:'glacier',ponte:'forest',jardim:'forest',nevoa:'glacier',cidadela:'ashes',corredor:'cover',catacumbas:'glacier',abismo:'horizon',pantano:'forest',gelo:'glacier',vulcao:'ashes'};
const objectives={aniquilar:'Eliminar o time rival',reliquias:'Capturar relíquias',portoes:'Destruir os portões',area:'Controlar a área'};
const unavailable=new Set(['bento','zafira','yara','vesper','zena']);
function paint(el,id){el.style.setProperty('--realm',`url(../art/${paintings[id]||'cover'}.webp)`)}
function roster(){
 for(const card of app.querySelectorAll('.hcard:not([data-portrait])')){
  const canvas=card.querySelector('.hport [data-ch]');if(!canvas)continue;
  const id=canvas.dataset.ch,hero=game.heroes.find(h=>h.id===id);if(!hero)continue;
  card.dataset.portrait=id;card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label',hero.nome);
  card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};
  card.querySelector(':scope > b').textContent=hero.nome;
  if(unavailable.has(id))continue;
  const img=new Image();img.alt='';img.loading='lazy';img.className='roster-art';img.src=`portraits/${id}.webp`;
  img.onload=()=>{canvas.hidden=true;img.classList.toggle('bust',img.naturalWidth>=180)};
  img.onerror=()=>img.remove();canvas.after(img);
 }
}
const watch=new MutationObserver(roster);
function update(){
 watch.disconnect();const main=app.querySelector('main');if(!main||main.dataset.enhanced)return;main.dataset.enhanced='1';
 const legacy=main.querySelector('.legacy-content');
 if(legacy){watch.observe(legacy,{childList:true,subtree:true});roster()}
 const chapter=main.querySelector('.chapter-link.current[data-chapter]');
 if(chapter){
  const cap=game.chapters.find(c=>c.id===Number(chapter.dataset.chapter));
  const diff=game.difficulties[game.difficulty],n=game.profile.pve.vencidas[diff.id]||0;
  const banner=main.querySelector('.campaign-banner');paint(banner,cap.mapa);
  banner.querySelector('p').textContent=`${diff.nome} · ${n} de ${diff.etapas} etapas concluídas`;
  banner.querySelector('p').insertAdjacentHTML('afterend',`<progress aria-label="Etapas concluídas" value="${n}" max="${diff.etapas}"></progress>`);
  const list=chapter.parentElement;list.scrollLeft=Math.max(0,chapter.offsetLeft-list.offsetLeft-12);
  for(const tile of main.querySelectorAll('.stage-tile')){
   const stage=game.stageDefinition(diff.id,+tile.dataset.stage);
   if(stage.boss||stage.elite){const label=stage.boss?'Chefe':'Elite';tile.classList.add(stage.boss?'boss-node':'elite-node');tile.setAttribute('aria-label',tile.getAttribute('aria-label')+' · '+label);if(tile.disabled)tile.querySelector('small').textContent=label}
  }
 }
 const field=main.querySelector('.map-panel');
 if(field){
  const map=game.maps.find(m=>m.id===game.map);paint(main.querySelector('.arena-banner'),map.id);
  const mode=main.querySelector('[data-mode].current').dataset.mode;
  main.querySelector('.arena-banner p').textContent=`${game.controlled[mode]} de 7 heróis sob seu comando · ${mode==='treino'?'Treino sem troféus':'Disputa com troféus'}`;
  field.querySelector('p').insertAdjacentHTML('beforebegin',`<div class="objective-label">✦ ${objectives[map.objetivo]||'Objetivo da arena'}</div>`);
  for(const btn of main.querySelectorAll('[data-mode]')){
   const allies=7-game.controlled[btn.dataset.mode];btn.querySelector('small').textContent=allies?`${allies} aliados automáticos`:btn.dataset.mode==='treino'?'IA reduzida':'Controle total';
  }
 }
}
new MutationObserver(update).observe(app,{childList:true});update();
