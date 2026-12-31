import {o as game} from './index-BBzyJVmJ.js';
import './beta.js';

const chapters = [
 ['Pátio dos Aprendizes','helena','glacier',
 'O sino tocou sete vezes. Na oitava, meu irmão sumiu. Eu estava segurando a mão dele, comandante. Agora só tenho isto.',
 'Helena abre a mão. Na pequena coroa de cobre, alguém gravou o nome de Ari. Do outro lado do pátio, um menino chama pela mãe. Os portões começam a fechar.',
 ['Segurar o portão para as famílias','Deixamos o mensageiro escapar. O menino, a salvo, desenha na poeira uma escada que desce por dentro do sino.'],
 ['Seguir o mensageiro da rainha','O portão se fecha atrás de nós. Na bolsa do mensageiro encontro uma planta da torre. Há uma escada dentro do sino.']],
 ['Corredor dos Sinos','orlando','horizon',
 'Cuidado com os degraus. Cada um tem um nome. Pisei no de minha filha há quinze anos. Desde então, a voz dela diz as horas na praça.',
 'Orlando encosta o ouvido no bronze. Entre as badaladas ouvimos Ari ditar uma lista de nomes. A última palavra é “amanhã”.',
 ['Fazer a cidade ouvir a lista','As janelas se acendem uma por uma. Os guardas também ouviram. Fugimos pela ponte com os sinos no nosso encalço.'],
 ['Copiar a lista em segredo','Orlando tira uma folha do livro de orações. No verso da lista surge a marca de Bruna, guardiã da ponte.']],
 ['Ponte dos Estandartes','bruna','forest',
 'Sim, o selo é meu. O rio um dia chegou à janela mais alta da torre. Pedi às sete coroas que segurassem as águas. Elas pediram sete vozes por ano.',
 'Uma menina de capa azul atravessa a ponte com um cesto de pão. Bruna acompanha cada passo. Reconheço o primeiro nome da lista.',
 ['Dar a lista à menina e alertar a vila','Ela esconde o papel entre os pães. Antes de anoitecer, os barcos da vila já sobem o rio. Bruna nos entrega a chave das catacumbas.'],
 ['Exigir de Bruna a chave do dique','Bruna arranca a chave do pescoço. “Faça melhor do que eu.” Ela volta à ponte para organizar a retirada.']],
 ['Catacumbas de Vidro','ines','glacier',
 'Sete coroas, sete comportas. Antes dos reis, cada bairro cuidava de uma. Dava trabalho, mas ninguém precisava cantar até se esquecer do próprio nome.',
 'Inês sopra o pó de uma manivela. O ferro cede sob seus dedos. Para fundir outra até o amanhecer, a forja precisa de todo o bronze da cidade.',
 ['Pedir os sinos de cada bairro','Chegam panelas, fivelas, um trompete e seis sinos. Orlando traz o último. Pela primeira vez em quinze anos, a praça fica em silêncio.'],
 ['Confiscar o arsenal real','A guarda observa enquanto derretemos as lanças. Uma a uma, as pontas de bronze viram dentes de engrenagem.']],
 ['Cidadela Partida','ari','ashes',
 'Helena? Não vejo seu rosto. Ainda usa aquela capa que eu queimei tentando fazer uma estrela de fogo?',
 'A voz sai de uma rachadura na muralha. A cada frase de Ari, a água sobe um palmo. Helena tira a capa. O pequeno furo em forma de estrela ainda está lá.',
 ['Cantar com Ari e dividir o esforço','Helena começa a cantiga desafinada dos dois. Entramos no refrão. O rio recua o bastante para alcançarmos o dique.'],
 ['Pedir a Ari que aguente até o amanhecer','“Então corre.” A voz dele volta a marcar o tempo. Helena passa por mim sem dizer nada.']],
 ['Beira do Abismo','bruna','horizon',
 'As engrenagens estão prontas. Mas alguém precisa descer até a corrente. O primeiro puxão pode levar a plataforma inteira.',
 'Bruna amarra uma corda na cintura. Helena olha a força da água e estende a mão para a outra ponta.',
 ['Descer junto com elas','A plataforma parte ao meio. Por um instante a corda sustenta nós três. Então a corrente gira e a névoa toma o vale.'],
 ['Assumir o comando do guincho','Espero a pausa entre duas ondas e solto o freio. A corrente gira. Puxo as duas de volta por entre a névoa.']],
 ['Névoa Fria','helena','glacier',
 'Olhe. As coroas estão caindo. Só falta a de Ari. Se eu abrir a mão, quem vai controlar a última comporta?',
 'O cobre se desdobra em sete pequenas chaves. Lá embaixo, a praça inteira espera. Pela primeira vez, ouço o rio sem o som dos sinos.',
 ['Entregar uma chave a cada bairro','Helena abre a mão. Sete pares de mãos se erguem para receber as chaves.'],
 ['Guardar as chaves sob um só comando','Helena põe as chaves no meu bolso. “Agora você vai ter de aprender o nome de todo mundo.”']]
];
const names={helena:'Helena',bruna:'Bruna',orlando:'Orlando',ines:'Inês',ari:'Ari'};
const endings=[['A cidade sem sino','Ari volta com uma pergunta: “Já é amanhã?” Na praça, sete bairros discutem de quem é o primeiro turno no dique. Helena dá ao irmão um pedaço de pão. “Já. E hoje a gente pode dormir.”'],['A oitava cadeira','Ari volta ao amanhecer. No conselho, reservamos uma cadeira vazia para quem ainda falta. Toda semana, uma família vem contar sua história. Na primeira reunião, Orlando finalmente ouve a filha chamar por ele na porta.'],['A vigília de bronze','Ari volta. A cidade me entrega o comando das águas e uma casa no alto da torre. Nunca mais perdemos alguém para o rio. Mas toda noite conto as sete chaves e acordo, de mão fechada, ao som de uma oitava badalada.']];
const key='sc-cronica-sinos-1';
let state={choices:[],phase:0,ends:[],large:false,sound:true},saved=true;
try { Object.assign(state,JSON.parse(localStorage.getItem(key)||'{}')); } catch {saved=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}};
const icons={crown:'M2 6l5 5 5-8 5 8 5-5-3 11H5L2 6zm3 14h14M12 10l2 3-2 2-2-2z',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',swords:'M3 3l4 1 12 12-3 3L4 7zM14 20l6-6m-2 4 4 4M14 9l5-5 3-1-1 4-5 5M9 15l-4 4m-2-5 7 7m-5-3-3 4',flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',party:'M16 21v-2a6 6 0 0 0-12 0v2M10 3a4 4 0 1 0 .01 8A4 4 0 0 0 10 3M17 4q6 3 0 7m1 3q4 1 4 7',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6'};
const icon=k=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[k]}"/></svg>`;
const roman=['I','II','III','IV','V','VI','VII'];
const app=document.querySelector('#app'), modal=document.createElement('dialog');
modal.id='story';document.body.append(modal);
const storyLabel=()=>state.choices.length===7&&state.phase===3?'Ver desfecho':state.phase||state.choices.length?'Continuar crônica':'Ler crônica';
const sparks=Array.from({length:42},(_,i)=>`<i style="left:${(i*37)%100}%;top:${i*59%100}%;animation-delay:-${i*.67}s"></i>`).join('');
function decorate(){
 const controls=app.querySelector('.battle-controls');
 if(controls&&!controls.querySelector('.guide')){
  const tip=document.createElement('details');tip.className='guide';tip.innerHTML=`<summary aria-label="Guia de batalha">?</summary><aside><strong>Seu primeiro turno</strong><p>Confira a ordem dos retratos. O primeiro herói é quem age agora.</p><p>Toque numa casa verde para se mover. Escolha um ataque ou habilidade e selecione um alvo ao alcance.</p><p>Sem alvo? Aproxime-se e passe o turno. Use <b>Sugerir jogada</b> para receber ajuda ou <b>Auto</b> para observar a estratégia da equipe.</p><button class="compact">Entendi</button></aside>`;
  tip.querySelector('button').onclick=()=>tip.open=false;controls.prepend(tip);
 }
 const head=app.querySelector('.site-header');if(!head||head.dataset.done)return;
 head.dataset.done='1';head.querySelector('.wordmark img').outerHTML=icon('crown');
 head.querySelector('nav').insertAdjacentHTML('beforeend','<button class="nav-link" data-extra="pvp">PvP</button><button class="nav-link" data-extra="loja" style="color:#52e39a;font-weight:700">💎 Loja Pix</button>');
 head.querySelector('details nav').insertAdjacentHTML('afterbegin','<button class="nav-link" data-extra="loja" style="color:#52e39a;font-weight:900;font-size:1.15em">💎 Loja Pix</button><button class="nav-link" data-extra="pvp">PvP</button><button class="nav-link" data-extra="story">Crônicas</button><button class="nav-link" data-extra="hub">Central A+</button>');
 const home=app.querySelector('.opening');
 if(home){
 const campaign=home.querySelector('.primary span').textContent;
 const group=home.querySelector('.party-cell b');group.textContent=group.textContent.replace(' recrutados','');
 home.querySelector('.opening-copy').innerHTML=`<div class="title-kicker">◆ &nbsp; RPG TÁTICO &nbsp; ◆</div><h1>Sete<br>Coroas</h1><div class="rule">✦</div><p>Sete reinos. Um juramento.<br>O destino das coroas está em suas mãos.</p><div class="action-row"><button class="btn primary" data-page="campanha">${icon('flag')}${campaign}</button><button class="btn sec" data-extra="story">${icon('book')}<span>${storyLabel()}</span></button></div>`;
 home.insertAdjacentHTML('afterbegin',`<div class="hero-art"></div><div class="sparks">${sparks}</div>`);
 const cards=home.querySelectorAll('.opening-cell');
 cards[0].firstElementChild.innerHTML=icon('flag');
 cards[2].dataset.page='treino';cards[2].innerHTML=`<span class="opening-symbol">${icon('swords')}</span><span><small>Treinamento</small><b>Arena de duelo</b></span><i>›</i>`;
 }
 window.SC_DAY?.refresh(game.profile);
 app.querySelector('.campaign-banner')?.insertAdjacentHTML('beforeend',`<button class="btn sec" data-extra="story">${icon('book')} <span>${storyLabel()}</span></button>`);
}
new MutationObserver(decorate).observe(app,{childList:true});decorate();
const lojaBtn=document.createElement('button');lojaBtn.id='loja-pix-fixo';lojaBtn.type='button';lojaBtn.textContent='💎 LOJA PIX';lojaBtn.setAttribute('aria-label','Abrir loja Pix com itens pagos');
lojaBtn.style.cssText='position:fixed;right:14px;bottom:86px;z-index:9999;background:linear-gradient(135deg,#00c853,#00e676);color:#04240f;font-weight:900;font-size:19px;letter-spacing:.5px;border:3px solid #fff;border-radius:999px;padding:14px 22px;box-shadow:0 6px 24px rgba(0,230,118,.55);cursor:pointer';
lojaBtn.onclick=()=>{document.getElementById('pvp-btn')?.click();let n=0;const t=setInterval(()=>{const b=document.querySelector('[data-a="loja"]');if(b){clearInterval(t);b.click()}else if(++n>40)clearInterval(t)},150)};
document.body.append(lojaBtn);
let ctx;
function chime(){if(!state.sound||!window.AudioContext)return;ctx??=new AudioContext();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain).connect(ctx.destination);osc.frequency.value=640;gain.gain.value=.035;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.45);osc.start();osc.stop(ctx.currentTime+.5)}
app.addEventListener('click',e=>{const action=e.target.closest('[data-extra]')?.dataset.extra;if(!action)return;app.querySelector('details').open=false;if(action==='story'){chime();render();modal.showModal()}else if(action==='loja'){document.getElementById('pvp-btn')?.click();let n=0;const t=setInterval(()=>{const b=document.querySelector('[data-a="loja"]');if(b){clearInterval(t);b.click()}else if(++n>40)clearInterval(t)},150)}else document.getElementById(action==='hub'?'sc-hub-btn':'pvp-btn')?.click()});
modal.onclose=()=>app.querySelectorAll('[data-extra=story] span').forEach(el=>el.textContent=storyLabel());
const button=(act,label)=>`<button data-do="${act}">${label}</button>`;
function render(view='read'){
 const {choices:c,phase:p}=state, i=c.length-(p>=2?1:0),[place,person,bg,line,narr,a,b]=chapters[i];
 const score=c.reduce((x,y)=>x+y,0),end=score<=2?0:score>=5?2:1;
 const echoes=['O menino da praça nos guia pela escuridão.','A planta roubada nos guia pela escuridão.','Uma multidão nos segue até a ponte.','Chegamos sem testemunhas.','Os barcos esperam à saída do túnel.','A chave de Bruna encaixa na fechadura.','O último sino se cala.','Do outro lado da muralha, a guarda está desarmada.','Ainda tenho a cantiga na garganta.','A cada segundo, a voz de Ari enfraquece.','Ainda trago a marca da corda nas mãos.','A roda do guincho para de girar.'];
 let title=names[person],text=line,actions=button('next','Continuar ›');
 if(p===1){title='Comandante';text=narr;actions=button('a',a[0])+button('b',b[0])}
 if(p===2){title=place;text=chapters[i][5+c[i]][1];actions=button('next',i===6?'Ver desfecho ›':'Próximo capítulo ›')}
 if(p===3){[title,text]=endings[end];actions=button('reset','Nova leitura')+button('campaign','Jogar campanha ›')}
 if(view==='log'){title='Diário das escolhas';text=c.map((v,j)=>`<strong>${roman[j]} · ${chapters[j][0]}</strong><br>${chapters[j][5+v][0]}`).join('<br><br>')||'Você ainda não fez nenhuma escolha.';text+=`<hr>Desfechos descobertos · ${state.ends.length}/3<br>${endings.map(([t],j)=>state.ends.includes(j)?t:'◇').join(' · ')}`;actions=button('read','Voltar à leitura')}
 modal.scrollTop=0;modal.className=state.large?'large':'';
 modal.style.setProperty('--scene',`url(../art/${bg}.webp)`);
 modal.innerHTML=`<header>${button('exit','‹ Voltar')}<b>O OITAVO SINO</b>${button('sound',icon(state.sound?'sound':'mute'))}${button('size','Aa')}${button(view==='log'?'read':'log',view==='log'?'Ler':'Diário')}</header><section><div class="chapter"><small>${p===3?'EPÍLOGO':`CAPÍTULO ${roman[i]} · ${place}`}</small><div>${roman.map((_,j)=>`<i class="${j<=i?'lit':''}"></i>`).join('')}</div></div><article><img src="portraits/${person}.webp" alt=""><div><h2>${title}</h2><div class="passage" aria-live="polite">${view==='read'&&!p&&i?`<em>${echoes[2*(i-1)+c[i-1]]}</em>`:''}${text}</div></div></article><footer>${actions}</footer><small>${saved?'Progresso salvo neste dispositivo':'Salvamento indisponível'}</small></section>`;
 modal.querySelector('[data-do=sound]').ariaLabel='Alternar som';modal.querySelector('[data-do=size]').ariaLabel='Alternar tamanho do texto';modal.querySelector('footer button').focus({preventScroll:true});
}
modal.onclick=e=>{const action=e.target.closest('button')?.dataset.do;if(!action)return;
 let view=modal.querySelector('[data-do=log]')?'read':'log';
 switch(action){
 case 'exit':return modal.close();
 case 'campaign':modal.close();return game.go('campanha');
 case 'log':case 'read':view=action;break;
 case 'sound':state.sound=!state.sound;break;
 case 'size':state.large=!state.large;break;
 case 'reset':state.choices=[];state.phase=0;break;
 case 'a':case 'b':state.choices.push(Number(action==='b'));state.phase=2;break;
 case 'next':if(state.phase===0)state.phase=1;else if(state.choices.length<7)state.phase=0;else{state.phase=3;const score=state.choices.reduce((a,b)=>a+b,0);state.ends=[...new Set([...state.ends,score<=2?0:score>=5?2:1])]}break;
 }
 save();chime();render(view);
};
window.__OHMYGAME_PLAYTEST__=()=>({scene:modal.open?'cronica':game.screen,choices:state.choices.length,phase:state.phase,ends:state.ends.length});
