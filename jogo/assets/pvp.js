// ============================================================
// SETE COROAS 3D — PvP Online 1x1..10x10 (cliente)
// Fila ranqueada (Elo), sala privada por código, revanche,
// reconexão, emotes e treino contra o bot (offline).
// Servidor autoritativo: aqui só enviamos intenções.
// URL do servidor: config.js (pvpUrl) ou campo na tela ou,
// se o jogo foi servido pelo próprio servidor PvP, mesmo endereço.
// ============================================================
(() => {
'use strict';
const CFG = window.SC_CONFIG || {};
const HEROES = ('almir ana anselmo ari aurelio beto bruna caim cecilia celia dara deba dede ' +
  'dragao_imperial dragao_rubro elcio esfinge fabia fenix fenrir galo helena ines iris italo ivan ivo ' +
  'joca kira kitsune lila lobisomem luna marta minotauro mirna nara nieve nil nina orlando otavio ' +
  'quimera rasga ravina rui ruivo rurik sara simurgh solange sombra teresa tomas vasco').split(' ');

// ---------- Criaturas fantásticas e demoníacas (v3.1) ----------
const CREATURES = {
  // ✨ Fantásticas
  unicornio_celeste:{nome:'Unicórnio Celeste',cls:'Curandeiro',tipo:'fantastica',emoji:'🦄',skill:'Chifre da Aurora'},
  grifo_dourado:{nome:'Grifo Dourado',cls:'Assassino',tipo:'fantastica',emoji:'🦅',skill:'Mergulho Real'},
  fada_rainha:{nome:'Fada Rainha',cls:'Mago',tipo:'fantastica',emoji:'🧚',skill:'Pó de Estrelas'},
  dragao_cristal:{nome:'Dragão de Cristal',cls:'Mago',tipo:'fantastica',emoji:'🐉',skill:'Sopro de Diamante'},
  sereia_encantada:{nome:'Sereia Encantada',cls:'Curandeiro',tipo:'fantastica',emoji:'🧜‍♀️',skill:'Canto do Mar'},
  centauro_guerreiro:{nome:'Centauro Guerreiro',cls:'Arqueiro',tipo:'fantastica',emoji:'🐎',skill:'Chuva de Flechas'},
  pegaso_branco:{nome:'Pégaso Branco',cls:'Assassino',tipo:'fantastica',emoji:'🪽',skill:'Voo Cortante'},
  golem_jade:{nome:'Golem de Jade',cls:'Guardiao',tipo:'fantastica',emoji:'🗿',skill:'Muralha Viva'},
  hidra_ancestral:{nome:'Hidra Ancestral',cls:'Guardiao',tipo:'fantastica',emoji:'🐍',skill:'Sete Cabeças'},
  basilisco_real:{nome:'Basilisco Real',cls:'Assassino',tipo:'fantastica',emoji:'🦎',skill:'Olhar de Pedra'},
  kraken_profundo:{nome:'Kraken Profundo',cls:'Guardiao',tipo:'fantastica',emoji:'🦑',skill:'Tentáculos do Abismo'},
  arvore_ancia:{nome:'Árvore Anciã',cls:'Curandeiro',tipo:'fantastica',emoji:'🌳',skill:'Raízes da Vida'},
  // 😈 Demoníacas
  demonio_chamas:{nome:'Demônio de Chamas',cls:'Mago',tipo:'demoniaca',emoji:'😈',skill:'Inferno Vivo'},
  sucubo_sombria:{nome:'Súcubo Sombria',cls:'Assassino',tipo:'demoniaca',emoji:'🦇',skill:'Beijo Fatal'},
  cerbero_infernal:{nome:'Cérbero Infernal',cls:'Guardiao',tipo:'demoniaca',emoji:'🐺',skill:'Três Mandíbulas'},
  vampiro_ancestral:{nome:'Vampiro Ancestral',cls:'Assassino',tipo:'demoniaca',emoji:'🧛',skill:'Sede Eterna'},
  lich_supremo:{nome:'Lich Supremo',cls:'Mago',tipo:'demoniaca',emoji:'💀',skill:'Toque da Morte'},
  cavaleiro_sem_cabeca:{nome:'Cavaleiro Sem Cabeça',cls:'Guerreiro',tipo:'demoniaca',emoji:'🎃',skill:'Lâmina Fantasma'},
  gargula_pedra:{nome:'Gárgula de Pedra',cls:'Guardiao',tipo:'demoniaca',emoji:'👺',skill:'Pele de Granito'},
  leviata_sombrio:{nome:'Leviatã Sombrio',cls:'Guardiao',tipo:'demoniaca',emoji:'🐙',skill:'Maré Negra'},
  aranha_rainha:{nome:'Aranha Rainha',cls:'Assassino',tipo:'demoniaca',emoji:'🕷️',skill:'Teia Mortal'},
  espectro_vingador:{nome:'Espectro Vingador',cls:'Mago',tipo:'demoniaca',emoji:'👻',skill:'Grito do Além'},
  bruxa_abismo:{nome:'Bruxa do Abismo',cls:'Mago',tipo:'demoniaca',emoji:'🧙‍♀️',skill:'Maldição Negra'},
  senhor_abismo:{nome:'Senhor do Abismo',cls:'Guerreiro',tipo:'demoniaca',emoji:'👑',skill:'Decreto Infernal'}
};
const CREATURE_IDS = Object.keys(CREATURES);

// ---------- Novos personagens (v3.2) ----------
Object.assign(CREATURES, {
  serafina:{nome:'Serafina',cls:'Curandeiro',tipo:'heroi',emoji:'🕊️',skill:'Bênção Serena'},
  baltazar:{nome:'Baltazar',cls:'Mago',tipo:'heroi',emoji:'🔮',skill:'Nova Arcana'},
  morgana:{nome:'Morgana',cls:'Mago',tipo:'heroi',emoji:'🌙',skill:'Véu da Lua'},
  kael:{nome:'Kael',cls:'Assassino',tipo:'heroi',emoji:'🗡️',skill:'Passo Fatal'},
  lyra:{nome:'Lyra',cls:'Arqueiro',tipo:'heroi',emoji:'🎵',skill:'Flecha Melódica'},
  dario:{nome:'Dario',cls:'Guerreiro',tipo:'heroi',emoji:'⚔️',skill:'Investida Real'},
  selene:{nome:'Selene',cls:'Assassino',tipo:'heroi',emoji:'🌑',skill:'Eclipse'},
  orion:{nome:'Orion',cls:'Arqueiro',tipo:'heroi',emoji:'🏹',skill:'Tiro das Estrelas'},
  aurora:{nome:'Aurora',cls:'Curandeiro',tipo:'heroi',emoji:'🌅',skill:'Luz do Amanhecer'},
  magnus:{nome:'Magnus',cls:'Mago',tipo:'heroi',emoji:'📜',skill:'Runa Suprema'},
  freya:{nome:'Freya',cls:'Guerreiro',tipo:'heroi',emoji:'🪓',skill:'Fúria do Norte'},
  dante:{nome:'Dante',cls:'Guerreiro',tipo:'heroi',emoji:'🔥',skill:'Lâmina Ígnea'},
  isolde:{nome:'Isolde',cls:'Curandeiro',tipo:'heroi',emoji:'❄️',skill:'Neve Curativa'},
  ragnar:{nome:'Ragnar',cls:'Guardiao',tipo:'heroi',emoji:'🛡️',skill:'Muralha Viking'},
  yara:{nome:'Yara',cls:'Arqueiro',tipo:'heroi',emoji:'🌿',skill:'Flecha da Mata'},
  cyrus:{nome:'Cyrus',cls:'Mago',tipo:'heroi',emoji:'⚡',skill:'Tempestade'},
  nadia:{nome:'Nadia',cls:'Assassino',tipo:'heroi',emoji:'🦂',skill:'Ferrão'},
  elric:{nome:'Elric',cls:'Guerreiro',tipo:'heroi',emoji:'👑',skill:'Juramento da Coroa'},
  mira:{nome:'Mira',cls:'Curandeiro',tipo:'heroi',emoji:'💧',skill:'Fonte da Vida'},
  tobias:{nome:'Tobias',cls:'Guardiao',tipo:'heroi',emoji:'🔔',skill:'Sino da Guarda'},
  zara:{nome:'Zara',cls:'Mago',tipo:'heroi',emoji:'☀️',skill:'Chama Solar'}
});
CREATURE_IDS.push(...['serafina','baltazar','morgana','kael','lyra','dario','selene','orion',
  'aurora','magnus','freya','dante','isolde','ragnar','yara','cyrus','nadia','elric','mira','tobias','zara']);
HEROES.push(...CREATURE_IDS);

// ---------- Conteúdo premium (comprado via Pix) ----------
const PREMIUM_CHARS = {
  rei_dourado:{nome:'Rei Dourado',cls:'Guerreiro',tipo:'premium',emoji:'🤴',skill:'Decreto Real',mult:1.3},
  rainha_sombras:{nome:'Rainha das Sombras',cls:'Assassino',tipo:'premium',emoji:'👸',skill:'Beijo da Noite',mult:1.3},
  arcanjo_miguel:{nome:'Arcanjo Miguel',cls:'Curandeiro',tipo:'premium',emoji:'😇',skill:'Luz Divina',mult:1.3},
  demonio_supremo:{nome:'Demônio Supremo',cls:'Mago',tipo:'premium',emoji:'👹',skill:'Apocalipse',mult:1.35},
  tita_guerra:{nome:'Titã da Guerra',cls:'Guardiao',tipo:'premium',emoji:'🏔️',skill:'Montanha Viva',mult:1.35},
  cacadora_lendaria:{nome:'Caçadora Lendária',cls:'Arqueiro',tipo:'premium',emoji:'🎯',skill:'Flecha do Destino',mult:1.3}
};
Object.assign(CREATURES, PREMIUM_CHARS);
CREATURE_IDS.push(...Object.keys(PREMIUM_CHARS));
HEROES.push(...Object.keys(PREMIUM_CHARS));
// Habilidade premium (3ª) por classe — desbloqueada na loja Pix
const SKILL3 = {
  Guardiao:{nome:'Muralha das Sete Coroas',emoji:'🏰',alvo:'self',desc:'+150 de escudo em todos os aliados'},
  Guerreiro:{nome:'Fúria Lendária',emoji:'🔥',alvo:'inimigo',desc:'Golpe devastador 2.4x de dano'},
  Assassino:{nome:'Morte Silenciosa',emoji:'💀',alvo:'inimigo',desc:'2.2x de dano, crítico garantido'},
  Arqueiro:{nome:'Chuva de Mil Flechas',emoji:'🌠',alvo:'inimigo',desc:'Dano em TODOS os inimigos'},
  Mago:{nome:'Meteoro',emoji:'☄️',alvo:'inimigo',desc:'2.0x de dano e vizinhos sofrem 1.0x'},
  Curandeiro:{nome:'Ressurreição',emoji:'🌟',alvo:'self',desc:'Cura 200 em todos os aliados vivos'}
};
// Catálogo da loja Pix (preços em R$; entrega automática após pagamento aprovado)
const SHOP = [
  {id:'pacote_iniciante',nome:'Pacote Iniciante',emoji:'🎁',preco:4.90,
   desc:'500 coroas + 1 equipamento Raro',entrega:{coroas:500,equip:['drop:espada_flamejante:raro']}},
  {id:'mochila_itens',nome:'Mochila de Itens',emoji:'🎒',preco:9.90,
   desc:'5 de cada item consumível (30 itens)',entrega:{itensTodos:5}},
  {id:'passe_coroas',nome:'Passe das Sete Coroas',emoji:'👑',preco:14.90,
   desc:'2.000 coroas + drops em dobro nas fases',entrega:{coroas:2000,passe:true}},
  {id:'equip_epico',nome:'Kit Épico Completo',emoji:'🟣',preco:19.90,
   desc:'Arma + armadura + relíquia Épicas',entrega:{equip:['drop:espada_flamejante:epico','drop:placas_dragao:epico','drop:coroa_sete:epico']}},
  {id:'equip_lendario',nome:'Kit Lendário Completo',emoji:'🟡',preco:34.90,
   desc:'Arma + armadura + relíquia Lendárias (muito mais fortes)',entrega:{equip:['drop:cajado_arcano:lendario','drop:placas_dragao:lendario','drop:coracao_fenix:lendario']}},
  {id:'equip_mitico',nome:'Kit Mítico Supremo',emoji:'🔴',preco:59.90,
   desc:'Arma + armadura + relíquia Míticas (o mais forte do jogo)',entrega:{equip:['drop:machado_brutal:mitico','drop:escudo_torre:mitico','drop:coroa_sete:mitico']}},
  {id:'personagem_rei',nome:'Personagem: Rei Dourado',emoji:'🤴',preco:24.90,
   desc:'Guerreiro premium +30% de atributos',entrega:{personagem:'rei_dourado'}},
  {id:'personagem_rainha',nome:'Personagem: Rainha das Sombras',emoji:'👸',preco:24.90,
   desc:'Assassina premium +30% de atributos',entrega:{personagem:'rainha_sombras'}},
  {id:'personagem_arcanjo',nome:'Personagem: Arcanjo Miguel',emoji:'😇',preco:24.90,
   desc:'Curandeiro premium +30% de atributos',entrega:{personagem:'arcanjo_miguel'}},
  {id:'personagem_demonio',nome:'Personagem: Demônio Supremo',emoji:'👹',preco:29.90,
   desc:'Mago premium +35% de atributos',entrega:{personagem:'demonio_supremo'}},
  {id:'personagem_tita',nome:'Personagem: Titã da Guerra',emoji:'🏔️',preco:29.90,
   desc:'Guardião premium +35% de atributos',entrega:{personagem:'tita_guerra'}},
  {id:'personagem_cacadora',nome:'Personagem: Caçadora Lendária',emoji:'🎯',preco:24.90,
   desc:'Arqueira premium +30% de atributos',entrega:{personagem:'cacadora_lendaria'}},
  {id:'todos_personagens',nome:'TODOS os Personagens Premium',emoji:'⭐',preco:99.90,
   desc:'Os 6 personagens premium de uma vez (economize)',entrega:{personagensTodos:true}},
  {id:'habilidade_premium',nome:'Habilidades Premium (3ª habilidade)',emoji:'🌟',preco:19.90,
   desc:'Desbloqueia a 3ª habilidade devastadora de todas as classes',entrega:{habilidadePremium:true}},
  {id:'coroas_5000',nome:'Baú de 5.000 Coroas',emoji:'💰',preco:19.90,
   desc:'5.000 coroas da expedição',entrega:{coroas:5000}},
  {id:'pacote_supremo',nome:'PACOTE SUPREMO',emoji:'🏆',preco:149.90,
   desc:'TUDO: 6 personagens + habilidades premium + kit mítico + passe + 10.000 coroas',
   entrega:{personagensTodos:true,habilidadePremium:true,passe:true,coroas:10000,
     equip:['drop:machado_brutal:mitico','drop:escudo_torre:mitico','drop:coroa_sete:mitico']}}
];



const NAMES = { dragao_imperial:'Dragão Imperial', dragao_rubro:'Dragão Rubro', lobisomem:'Lobisomem',
  quimera:'Quimera', fenix:'Fênix', kitsune:'Kitsune', fenrir:'Fenrir', simurgh:'Simurgh',
  minotauro:'Minotauro', esfinge:'Esfinge', cecilia:'Cecília', celia:'Célia', aurelio:'Aurélio',
  elcio:'Élcio', fabia:'Fábia', ines:'Inês', italo:'Ítalo', marta:'Marta', otavio:'Otávio',
  tomas:'Tomás', solange:'Solange', teresa:'Teresa' };
const MYTHIC = ['dragao_rubro','dragao_imperial','lobisomem','quimera','fenix','kitsune','fenrir','simurgh','minotauro','esfinge'];
const MYTHIC_CLASS = { dragao_rubro:'Mago', dragao_imperial:'Mago', lobisomem:'Assassino', quimera:'Mago',
  fenix:'Curandeiro', kitsune:'Mago', fenrir:'Guardiao', simurgh:'Curandeiro', minotauro:'Guardiao', esfinge:'Mago' };
const CLASSES = ['Guerreiro','Guardiao','Assassino','Arqueiro','Mago','Curandeiro'];
const CLASS_STATS = {
  Guardiao:{hp:360,atk:34,def:19,spd:8,range:1,move:3,skill:'Escudo Real'},
  Guerreiro:{hp:300,atk:45,def:13,spd:10,range:1,move:3,skill:'Golpe Brutal'},
  Assassino:{hp:240,atk:53,def:9,spd:16,range:1,move:4,skill:'Execução'},
  Arqueiro:{hp:245,atk:47,def:10,spd:13,range:3,move:3,skill:'Tiro Perfurante'},
  Mago:{hp:230,atk:56,def:8,spd:11,range:3,move:3,skill:'Bola de Fogo'},
  Curandeiro:{hp:255,atk:36,def:11,spd:12,range:3,move:3,skill:'Cura Maior'} };
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const heroClass=id=>CREATURES[id]?.cls||MYTHIC_CLASS[id]||CLASSES[hashStr(id)%CLASSES.length];
const heroName=id=>CREATURES[id]?.nome||NAMES[id]||(id.charAt(0).toUpperCase()+id.slice(1));
const dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
function heroImg(id){
  const c=CREATURES[id];
  if(window.scRetrato)return window.scRetrato(id,heroClass(id),c?.tipo);
  if(!c) return 'portraits/'+id+'.webp';
  const fant=c.tipo==='fantastica'||c.tipo==='heroi';
  const h=hashStr(id)%360;
  const bg1=fant?`hsl(${h},80%,72%)`:`hsl(${h},70%,16%)`;
  const bg2=fant?`hsl(${(h+70)%360},85%,45%)`:`hsl(${(h+40)%360},80%,32%)`;
  const deco=c.tipo==='heroi'?'⚔️':fant?'✨':'🔥';
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs><radialGradient id="g" cx="50%" cy="38%" r="80%">
      <stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/>
    </radialGradient></defs>
    <rect width="200" height="200" fill="url(#g)"/>
    <text x="18" y="38" font-size="26">${deco}</text>
    <text x="158" y="38" font-size="26">${deco}</text>
    <text x="100" y="138" font-size="104" text-anchor="middle">${c.emoji}</text>
    <text x="100" y="184" font-size="17" font-weight="bold" text-anchor="middle"
      fill="${fant?'#231303':'#ffd977'}" font-family="Georgia,serif">${c.nome}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}

// ---------- Equipamentos e itens (v3.2) ----------
const EQUIPMENTS = {
  espada_flamejante:{nome:'Espada Flamejante',slot:'arma',emoji:'🗡️',desc:'+12% de ataque',atkPct:.12},
  arco_elfico:{nome:'Arco Élfico',slot:'arma',emoji:'🏹',desc:'+10% de ataque, +1 de alcance',atkPct:.10,rangeAdd:1},
  cajado_arcano:{nome:'Cajado Arcano',slot:'arma',emoji:'🪄',desc:'+15% de ataque',atkPct:.15},
  machado_brutal:{nome:'Machado Brutal',slot:'arma',emoji:'🪓',desc:'+18% de ataque, -1 de velocidade',atkPct:.18,spdAdd:-1},
  lanca_real:{nome:'Lança Real',slot:'arma',emoji:'🔱',desc:'+10% de ataque, +1 de movimento',atkPct:.10,moveAdd:1},
  adaga_sombria:{nome:'Adaga Sombria',slot:'arma',emoji:'🌑',desc:'+8% de ataque, +2 de velocidade',atkPct:.08,spdAdd:2},
  placas_dragao:{nome:'Placas de Dragão',slot:'armadura',emoji:'🐲',desc:'+18% de vida, +4 de defesa',hpPct:.18,defAdd:4},
  couro_sombrio:{nome:'Couro Sombrio',slot:'armadura',emoji:'🦇',desc:'+8% de vida, +2 de velocidade',hpPct:.08,spdAdd:2},
  manto_arcano:{nome:'Manto Arcano',slot:'armadura',emoji:'🧙',desc:'+10% de vida, +6 de defesa',hpPct:.10,defAdd:6},
  escudo_torre:{nome:'Escudo Torre',slot:'armadura',emoji:'🛡️',desc:'+25% de vida, -1 de movimento',hpPct:.25,moveAdd:-1},
  armadura_jade:{nome:'Armadura de Jade',slot:'armadura',emoji:'💚',desc:'+14% de vida, +3 de defesa',hpPct:.14,defAdd:3},
  vestes_fada:{nome:'Vestes de Fada',slot:'armadura',emoji:'🧚',desc:'+8% de vida, poção cura muito mais',hpPct:.08,potionPct:.55},
  olho_basilisco:{nome:'Olho de Basilisco',slot:'reliquia',emoji:'👁️',desc:'+12% de chance de crítico',critAdd:.12},
  coracao_fenix:{nome:'Coração de Fênix',slot:'reliquia',emoji:'🔥',desc:'Cada herói renasce 1x com 30% de vida',revive:true},
  coroa_sete:{nome:'Coroa das Sete',slot:'reliquia',emoji:'👑',desc:'+8% de ataque e +8% de vida',atkPct:.08,hpPct:.08},
  ampulheta_tempo:{nome:'Ampulheta do Tempo',slot:'reliquia',emoji:'⏳',desc:'Habilidades recarregam 1 turno mais rápido',cdMax:2},
  botas_vento:{nome:'Botas do Vento',slot:'reliquia',emoji:'💨',desc:'+1 de movimento, +2 de velocidade',moveAdd:1,spdAdd:2},
  calice_vida:{nome:'Cálice da Vida',slot:'reliquia',emoji:'🏆',desc:'Começa com 40 de escudo, poção cura 60%',shieldStart:40,potionPct:.60}
};
const ITEMS = {
  bomba_fogo:{nome:'Bomba de Fogo',emoji:'💣',alvo:'inimigo',desc:'Dano em área num inimigo e vizinhos'},
  pergaminho_raio:{nome:'Pergaminho de Raio',emoji:'⚡',alvo:'inimigo',desc:'Dano forte num inimigo, ignora defesa'},
  elixir_vida:{nome:'Elixir de Vida',emoji:'🧪',alvo:'aliado',desc:'Cura 150 de um aliado'},
  cristal_escudo:{nome:'Cristal de Escudo',emoji:'💎',alvo:'aliado',desc:'+80 de escudo num aliado'},
  eter:{nome:'Éter',emoji:'✨',alvo:'aliado',desc:'Zera a recarga da habilidade de um aliado'},
  tonico_guerra:{nome:'Tônico de Guerra',emoji:'🍷',alvo:'aliado',desc:'+25% de ataque permanente num aliado'}
};

// ---------- Raridades e drops dos bichos (v3.2) ----------
const RARITIES = {
  comum:{nome:'Comum',mult:1,cor:'#b8c4d4',emoji:'⚪'},
  incomum:{nome:'Incomum',mult:1.3,cor:'#52e39a',emoji:'🟢'},
  raro:{nome:'Raro',mult:1.7,cor:'#4da3ff',emoji:'🔵'},
  epico:{nome:'Épico',mult:2.2,cor:'#c084fc',emoji:'🟣'},
  lendario:{nome:'Lendário',mult:3,cor:'#ffd977',emoji:'🟡'},
  mitico:{nome:'Mítico',mult:4,cor:'#ff6b6b',emoji:'🔴'}
};
// Equipamento dropado: id no formato drop:<base>:<raridade>
function parseEquipId(id){
  if(EQUIPMENTS[id]) return {base:id,raridade:null,def:EQUIPMENTS[id]};
  const m=/^drop:([a-z_]+):(comum|incomum|raro|epico|lendario|mitico)$/.exec(String(id||''));
  if(m&&EQUIPMENTS[m[1]]) return {base:m[1],raridade:m[2],def:EQUIPMENTS[m[1]]};
  return null;
}
function equipDisplayName(id){
  const p=parseEquipId(id); if(!p) return id;
  return p.raridade?`${RARITIES[p.raridade].emoji} ${p.def.nome} ${RARITIES[p.raridade].nome}`:p.def.nome;
}

function validEquip(list){
  if(!Array.isArray(list)||list.length>3) return false;
  const slots=new Set();
  for(const id of list){ const parsed=parseEquipId(id); if(!parsed||slots.has(parsed.def.slot)) return false; slots.add(parsed.def.slot); }
  return true;
}
function validItems(list){
  return Array.isArray(list)&&list.length<=2&&new Set(list).size===list.length&&
    list.every(id=>ITEMS[id]);
}
function applyEquip(unit, equip){
  (equip||[]).forEach(id=>{ const parsed=parseEquipId(id); if(!parsed) return;
    const e=parsed.def, mult=parsed.raridade?RARITIES[parsed.raridade].mult:1;
    if(e.atkPct) unit.atk=Math.round(unit.atk*(1+e.atkPct*mult));
    if(e.hpPct){ unit.maxHp=Math.round(unit.maxHp*(1+e.hpPct*mult)); unit.hp=unit.maxHp; }
    if(e.defAdd) unit.def+=Math.round(e.defAdd*mult);
    if(e.spdAdd) unit.spd=Math.max(1,unit.spd+Math.round(e.spdAdd*Math.min(mult,2)));
    if(e.moveAdd) unit.move=Math.max(1,unit.move+e.moveAdd);
    if(e.rangeAdd) unit.range+=e.rangeAdd;
    if(e.critAdd) unit.crit=(unit.crit||0.15)+e.critAdd*mult;
    if(e.shieldStart) unit.shield+=Math.round(e.shieldStart*mult);
    if(e.potionPct) unit.potionPct=Math.max(unit.potionPct||0.35,e.potionPct);
    if(e.cdMax) unit.cdMax=e.cdMax;
    if(e.revive) unit.revive=true;
  });
  return unit;
}


// ---------- Talentos (bônus) e 2ª habilidade por classe (v3.2) ----------
const TALENTS = {
  furia:{nome:'Fúria',emoji:'🔥',desc:'+15% de dano nas habilidades',skillDmgPct:.15},
  precisao:{nome:'Precisão',emoji:'🎯',desc:'+8% de chance de crítico',critAdd:.08},
  vitalidade:{nome:'Vitalidade',emoji:'❤️',desc:'+12% de vida para todo o time',hpPct:.12},
  velocidade:{nome:'Velocidade',emoji:'💨',desc:'+3 de velocidade (age antes)',spdAdd:3},
  cura_amplificada:{nome:'Cura Amplificada',emoji:'✨',desc:'+30% de cura nas habilidades',healPct:.30},
  recarga_rapida:{nome:'Recarga Rápida',emoji:'⏳',desc:'Habilidades recarregam mais rápido',cdMax:2}
};
const SKILL2 = {
  Guardiao:{nome:'Terremoto',emoji:'🌋',alvo:'self',desc:'Dano em todos os inimigos ao redor'},
  Guerreiro:{nome:'Grito de Guerra',emoji:'📣',alvo:'self',desc:'+20% de ataque permanente'},
  Assassino:{nome:'Sangramento',emoji:'🩸',alvo:'inimigo',desc:'Dano e -4 de defesa permanente no alvo'},
  Arqueiro:{nome:'Chuva de Flechas',emoji:'🌧️',alvo:'inimigo',desc:'Dano no alvo e nos vizinhos, alcance +1'},
  Mago:{nome:'Nevasca',emoji:'❄️',alvo:'inimigo',desc:'Dano e o alvo não se move na próxima vez'},
  Curandeiro:{nome:'Bênção',emoji:'🕊️',alvo:'aliado',desc:'Cura 60, +60 de escudo e remove enraizamento'}
};
function applyTalent(unit, talentId){
  const t=TALENTS[talentId]; if(!t) return unit;
  if(t.skillDmgPct) unit.skillDmgPct=(unit.skillDmgPct||0)+t.skillDmgPct;
  if(t.healPct) unit.healPct=(unit.healPct||0)+t.healPct;
  if(t.critAdd) unit.crit=(unit.crit||0.15)+t.critAdd;
  if(t.hpPct){ unit.maxHp=Math.round(unit.maxHp*(1+t.hpPct)); unit.hp=unit.maxHp; }
  if(t.spdAdd) unit.spd+=t.spdAdd;
  if(t.cdMax) unit.cdMax=Math.min(unit.cdMax||3,t.cdMax);
  return unit;
}


// ---------- Catálogo expandido: centenas de itens grátis (v3.2) ----------
(function(){
  // +60 personagens grátis
  const nomes=('Adrian Beatriz Caio Diana Enzo Flora Gael Helena2 Igor Jade Kaique Lara Miguel Nina '+
    'Otto Paula Raul Sofia Theo Ursula Vitor Wanda Yuri Zoe Alan Bia Cesar Dora Elias Fabi Gabi Hugo '+
    'Iris2 Jonas Kika Leo Maia Nilo Olga Pedro Rosa Samir Tina Uelton Vera Wagner Xenia Yan Zeca '+
    'Aline Bruno Carla Diego Elisa Fabio Gisele Heitor Ivana Jorge').split(' ');
  const emojis=['⚔️','🛡️','🏹','🔮','🗡️','🌿','🔥','❄️','⚡','🌙','☀️','🌊'];
  nomes.forEach((nome,i)=>{
    const id='heroi_'+nome.toLowerCase().replace('2','')+'_'+i;
    CREATURES[id]={nome:nome.replace('2',''),cls:CLASSES[i%CLASSES.length],tipo:'heroi',
      emoji:emojis[i%emojis.length],skill:'Golpe de '+nome.replace('2','')};
    CREATURE_IDS.push(id); HEROES.push(id);
  });
  // +42 equipamentos grátis (14 por espaço)
  const armas=['Espada do Amanhecer','Lâmina do Crepúsculo','Machado do Trovão','Arco do Vento',
    'Cajado das Marés','Lança do Deserto','Adaga da Serpente','Martelo da Montanha','Foice da Lua',
    'Espada de Gelo','Arco de Fogo','Cajado Estelar','Lança do Relâmpago','Garras do Lobo'];
  const armaduras=['Armadura do Carvalho','Cota de Malha Real','Manto do Peregrino','Placas do Vulcão',
    'Couro do Caçador','Vestes do Oráculo','Armadura Glacial','Escudo do Carvalho','Manto das Sombras',
    'Placas Solares','Cota do Mar','Vestes da Floresta','Armadura do Trovão','Manto Real'];
  const reliquias=['Anel do Poder','Amuleto da Sorte','Broche do Falcão','Talismã do Rio',
    'Pedra do Coração','Olho do Corvo','Chave do Abismo','Selo das Sete','Espelho da Verdade',
    'Cálice do Rei','Coroa Menor','Ampulheta Menor','Botas do Peregrino','Coração de Jade'];
  const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
  armas.forEach((nome,i)=>{ EQUIPMENTS[slug(nome)]={nome,slot:'arma',emoji:'🗡️',
    desc:`+${6+i}% de ataque`,atkPct:(6+i)/100}; });
  armaduras.forEach((nome,i)=>{ EQUIPMENTS[slug(nome)]={nome,slot:'armadura',emoji:'🛡️',
    desc:`+${5+i}% de vida, +${1+(i%5)} de defesa`,hpPct:(5+i)/100,defAdd:1+(i%5)}; });
  reliquias.forEach((nome,i)=>{
    const efeitos=[{critAdd:.05},{spdAdd:2},{shieldStart:30},{potionPct:.5},
      {moveAdd:1},{atkPct:.05,hpPct:.05},{cdMax:2}];
    const e=efeitos[i%efeitos.length];
    const desc={critAdd:'+5% de crítico',spdAdd:'+2 de velocidade',shieldStart:'+30 de escudo inicial',
      potionPct:'Poção cura 50%',moveAdd:'+1 de movimento',atkPct:'+5% ataque e vida',
      cdMax:'Recarga mais rápida'}[Object.keys(e)[0]];
    EQUIPMENTS[slug(nome)]={nome,slot:'reliquia',emoji:'💎',desc,...e};
  });
  // +24 itens consumíveis grátis (efeitos variados)
  const itensNovos=[
    ['bomba_gelo','Bomba de Gelo','🧊','inimigo','dano_area',55],
    ['bomba_veneno','Bomba de Veneno','☠️','inimigo','dano_area',65],
    ['flecha_fogo','Flecha de Fogo','🏹','inimigo','dano',80],
    ['raio_menor','Raio Menor','🌩️','inimigo','dano',70],
    ['meteoro_menor','Meteoro Menor','☄️','inimigo','dano_area',85],
    ['pocao_maior','Poção Maior','🧪','aliado','cura',220],
    ['elixir_menor','Elixir Menor','🍶','aliado','cura',90],
    ['agua_benta','Água Benta','💧','aliado','cura',130],
    ['escudo_menor','Escudo Menor','🛡️','aliado','escudo',50],
    ['escudo_maior','Escudo Maior','🏰','aliado','escudo',120],
    ['barreira_arcana','Barreira Arcana','🔮','aliado','escudo',90],
    ['eter_maior','Éter Maior','🌟','aliado','eter',0],
    ['tonico_forca','Tônico de Força','💪','aliado','buff',20],
    ['tonico_furia','Tônico de Fúria','😤','aliado','buff',35],
    ['pergaminho_gelo','Pergaminho de Gelo','❄️','inimigo','dano',95],
    ['pergaminho_fogo','Pergaminho de Fogo','🔥','inimigo','dano_area',75],
    ['bomba_luz','Bomba de Luz','💡','inimigo','dano',60],
    ['bomba_sombra','Bomba de Sombra','🌑','inimigo','dano_area',95],
    ['cura_grupo','Cura de Grupo','💚','aliado','cura',110],
    ['bencao_menor','Bênção Menor','🕊️','aliado','escudo',70],
    ['frasco_raio','Frasco de Raio','⚡','inimigo','dano',110],
    ['frasco_lava','Frasco de Lava','🌋','inimigo','dano_area',105],
    ['elixir_supremo','Elixir Supremo','👑','aliado','cura',300],
    ['tonico_supremo','Tônico Supremo','🏆','aliado','buff',50]
  ];
  itensNovos.forEach(([id,nome,emoji,alvo,efeito,valor])=>{
    ITEMS[id]={nome,emoji,alvo,efeito,valor,
      desc:efeito==='cura'?`Cura ${valor} de um aliado`:
        efeito==='escudo'?`+${valor} de escudo num aliado`:
        efeito==='buff'?`+${valor}% de ataque num aliado`:
        efeito==='eter'?'Zera recargas de um aliado':
        efeito==='dano_area'?`Dano em área (${valor})`:`Dano ${valor} num inimigo`};
  });
  // itens originais ganham efeito/valor para o motor genérico
  Object.assign(ITEMS.bomba_fogo,{efeito:'dano_area',valor:70});
  Object.assign(ITEMS.pergaminho_raio,{efeito:'dano',valor:100});
  Object.assign(ITEMS.elixir_vida,{efeito:'cura',valor:150});
  Object.assign(ITEMS.cristal_escudo,{efeito:'escudo',valor:80});
  Object.assign(ITEMS.eter,{efeito:'eter',valor:0});
  Object.assign(ITEMS.tonico_guerra,{efeito:'buff',valor:25});
  // +12 talentos grátis
  Object.assign(TALENTS,{
    golpe_certeiro:{nome:'Golpe Certeiro',emoji:'🎯',desc:'+5% de crítico',critAdd:.05},
    pele_pedra:{nome:'Pele de Pedra',emoji:'🪨',desc:'+8% de vida',hpPct:.08},
    mente_arcana:{nome:'Mente Arcana',emoji:'🧠',desc:'+10% dano de habilidades',skillDmgPct:.10},
    passo_leve:{nome:'Passo Leve',emoji:'🪶',desc:'+2 de velocidade',spdAdd:2},
    coracao_valente:{nome:'Coração Valente',emoji:'🦁',desc:'+10% de vida',hpPct:.10},
    furia_controlada:{nome:'Fúria Controlada',emoji:'🌋',desc:'+12% dano de habilidades',skillDmgPct:.12},
    olhar_aguia:{nome:'Olhar de Águia',emoji:'🦅',desc:'+7% de crítico',critAdd:.07},
    fonte_vida:{nome:'Fonte da Vida',emoji:'⛲',desc:'+20% de cura',healPct:.20},
    vento_favor:{nome:'Vento a Favor',emoji:'🌬️',desc:'+4 de velocidade',spdAdd:4},
    titan:{nome:'Titã',emoji:'🏔️',desc:'+15% de vida',hpPct:.15},
    arcano_supremo:{nome:'Arcano Supremo',emoji:'🔮',desc:'+18% dano de habilidades',skillDmgPct:.18},
    milagre:{nome:'Milagre',emoji:'🌈',desc:'+40% de cura',healPct:.40}
  });
  // mais pacotes Pix (dinheiro do jogo e kits)
  SHOP.push(
    {id:'coroas_1000',nome:'Saco de 1.000 Coroas',emoji:'👛',preco:4.90,desc:'1.000 coroas do jogo',entrega:{coroas:1000}},
    {id:'coroas_2500',nome:'Cofre de 2.500 Coroas',emoji:'🧰',preco:9.90,desc:'2.500 coroas do jogo',entrega:{coroas:2500}},
    {id:'coroas_10000',nome:'Tesouro de 10.000 Coroas',emoji:'💎',preco:29.90,desc:'10.000 coroas do jogo',entrega:{coroas:10000}},
    {id:'coroas_25000',nome:'Fortuna de 25.000 Coroas',emoji:'🏦',preco:59.90,desc:'25.000 coroas do jogo',entrega:{coroas:25000}},
    {id:'coroas_100000',nome:'Império de 100.000 Coroas',emoji:'👑',preco:149.90,desc:'100.000 coroas do jogo',entrega:{coroas:100000}},
    {id:'kit_itens_mega',nome:'Mega Mochila de Itens',emoji:'🎒',preco:24.90,desc:'20 de cada item consumível',entrega:{itensTodos:20}},
    {id:'equip_raro',nome:'Kit Raro Completo',emoji:'🔵',preco:12.90,desc:'Arma + armadura + relíquia Raras',entrega:{equip:['drop:arco_elfico:raro','drop:armadura_jade:raro','drop:olho_basilisco:raro']}},
    {id:'talentos_todos',nome:'Todos os Talentos Premium',emoji:'🌟',preco:14.90,desc:'Bônus extra permanente de habilidades',entrega:{habilidadePremium:true,coroas:1000}}
  );
})();


// ---------- 120 habilidades grátis (além das pagas) ----------
const HABILIDADES120 = (() => {
  const elementos=['Fogo','Gelo','Raio','Terra','Vento','Luz','Sombra','Mar','Lua','Sol','Estrela','Abismo'];
  const formas=[
    ['Explosão','💥','dano_area',1.0],['Lâmina','🗡️','dano',1.35],['Chuva','🌧️','dano_area',0.85],
    ['Muralha','🧱','escudo',90],['Bênção','✨','cura',130],['Fúria','🔥','buff',20],
    ['Tempestade','🌪️','dano_area',1.15],['Golpe','👊','dano',1.5],['Aura','🌈','escudo',70],
    ['Renascimento','🌱','cura',170]
  ];
  const lista=[];
  elementos.forEach((el,ei)=>formas.forEach(([forma,emoji,efeito,valor],fi)=>{
    lista.push({id:'hab_'+(ei*10+fi),nome:`${forma} de ${el}`,emoji,efeito,valor,
      alvo:(efeito==='cura'||efeito==='escudo'||efeito==='buff')?'aliado':'inimigo',
      desc:efeito==='dano'?`Dano ${valor}x num inimigo`:
        efeito==='dano_area'?`Dano em área ${valor}x`:
        efeito==='cura'?`Cura ${valor} de um aliado`:
        efeito==='escudo'?`+${valor} de escudo num aliado`:`+${valor}% de ataque num aliado`});
  }));
  return lista;
})();
const HAB_POR_ID = Object.fromEntries(HABILIDADES120.map(h=>[h.id,h]));

function boardFor(size){ if(size<=2)return{cols:7,rows:5}; if(size<=4)return{cols:8,rows:6};
  if(size<=6)return{cols:9,rows:7}; if(size<=8)return{cols:10,rows:8}; return{cols:12,rows:10}; }
function loadJSON(k,f){try{const v=localStorage.getItem(k);return v?JSON.parse(v):f;}catch{return f;}}
function saveJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}
function playerToken(){
  let t=localStorage.getItem('sc.aplus.playerToken.v1')||localStorage.getItem('sc.pvp.token.v1');
  if(!t){ t='sc_'+Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,'0')).join('');
    localStorage.setItem('sc.pvp.token.v1',t); }
  return t;
}
function ownedHeroes(){
  try{ const s=JSON.parse(localStorage.getItem('setecoroas.save.v1')||'null');
    return new Set(Object.keys(s?.personagens||{})); }catch{ return new Set(); }
}
function saveName(){
  try{ const s=JSON.parse(localStorage.getItem('setecoroas.save.v1')||'null');
    return s?.nome||''; }catch{ return ''; }
}
// URL do servidor PvP
function serverWsUrl(){
  const manual=(localStorage.getItem('sc.pvp.serverUrl.v1')||'').trim();
  const cfg=(CFG.pvpUrl||'').trim();
  let base=manual||cfg;
  if(!base && CFG.pvpSameOrigin===false && !/(^|\.)onrender\.com$/.test(location.hostname)) return '';
  if(!base){
    if(/^https?:$/.test(location.protocol) && !/itch\.(io|zone)$/.test(location.hostname) &&
       !/netlify\.app$/.test(location.hostname) && !/github\.io$/.test(location.hostname) &&
       !/pages\.dev$/.test(location.hostname))
      base=location.origin; // servido pelo próprio servidor PvP (Render/VPS/local)
    else return '';
  }
  base=base.replace(/\/+$/,'');
  if(base.startsWith('ws://')||base.startsWith('wss://')) return base.endsWith('/pvp')?base:base+'/pvp';
  if(base.startsWith('https://')) return 'wss://'+base.slice(8)+'/pvp';
  if(base.startsWith('http://')) return 'ws://'+base.slice(7)+'/pvp';
  return 'wss://'+base+'/pvp';
}

// ---------- Estado da tela ----------
const S = {
  size: loadJSON('sc.pvp.size.v1',3),
  team: loadJSON('sc.pvp.team.v1',[]),
  nome: localStorage.getItem('sc.pvp.nome.v1')||saveName()||'Comandante',
  ws:null, connected:false, elo:null, tier:'', online:null,
  screen:'lobby', // lobby|queue|room|battle|end|ranking
  state:null, you:0, opponent:null, ranked:false, log:[], mode:null, // 'online'|'bot'
  actionMode:'attack', roomCode:'', endInfo:null, timerInt:null, botTimer:null,
  equip:loadJSON('sc.pvp.equip.v1',[]), itemsLoad:loadJSON('sc.pvp.itens.v1',[]),
  talent:localStorage.getItem('sc.pvp.talento.v1')||null, filtro:'todos',
  habExtra:localStorage.getItem('sc.pvp.habextra.v1')||null,
  compras:loadJSON('sc.compras.v1',[]), clan:null, clanRanking:[], loja:null, pix:null,
  presets:loadJSON('sc.pvp.presets.v1',[]), lastMode:'queue'
};
if(!Array.isArray(S.team)) S.team=[];
if(!Array.isArray(S.equip)) S.equip=[];
if(!Array.isArray(S.itemsLoad)) S.itemsLoad=[];
S.equip=S.equip.filter(id=>parseEquipId(id));
S.itemsLoad=S.itemsLoad.filter(id=>ITEMS[id]).slice(0,2);
if(S.talent&&!TALENTS[S.talent]) S.talent=null;
if(S.habExtra&&!HAB_POR_ID[S.habExtra]) S.habExtra=null;
function temCompra(produtoId){ return S.compras.some(c=>c.produto===produtoId); }
function premiumLiberado(id){
  return !PREMIUM_CHARS[id]||S.compras.some(c=>c.entrega?.personagem===id||c.entrega?.personagensTodos);
}
function habPremiumLiberada(){ return S.compras.some(c=>c.entrega?.habilidadePremium); }
function aplicarEntregaLocal(produtoId, entrega){
  if(!entrega||temCompra(produtoId)) return;
  S.compras.push({produto:produtoId,entrega,em:Date.now()});
  saveJSON('sc.compras.v1',S.compras);
  const inv=inventory();
  (entrega.equip||[]).forEach(id=>{ if(!inv.equipamentos.includes(id)) inv.equipamentos.push(id); });
  if(entrega.itensTodos) Object.keys(ITEMS).forEach(id=>{
    inv.itens[id]=(inv.itens[id]||0)+entrega.itensTodos; });
  saveJSON('sc.inventario.v1',inv);
  if(entrega.coroas){ const prog=expProgress(); prog.coroas=(prog.coroas||0)+entrega.coroas;
    saveJSON('sc.expedicao.v1',prog); }
  if(entrega.passe) localStorage.setItem('sc.passe.v1','1');
}
S.team=S.team.filter(id=>HEROES.includes(id));
let root=null;
function beep(freq,dur=0.12,type='sine',gain=0.05){
  try{ const ctx=beep.ctx||(beep.ctx=new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(),g=ctx.createGain(); o.type=type; o.frequency.value=freq;
    g.gain.setValueAtTime(gain,ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+dur);
    o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur); }catch{}
}
function floatEmoji(e){
  const el=document.createElement('div'); el.className='pvp-float'; el.textContent=e;
  document.body.appendChild(el); setTimeout(()=>el.remove(),1700);
}
function toastLog(lines){
  (lines||[]).forEach(l=>S.log.push(l));
  if(S.log.length>120) S.log=S.log.slice(-120);
}

// ---------- Conexão ----------
function connect(){
  const url=serverWsUrl();
  if(!url){ S.connected=false; render(); return false; }
  if(S.ws && (S.ws.readyState===0||S.ws.readyState===1)) return true;
  try{ S.ws=new WebSocket(url); }catch{ S.connected=false; render(); return false; }
  S.ws.onopen=()=>{ S.connected=true;
    S.ws.send(JSON.stringify({type:'hello',token:playerToken(),nome:S.nome})); render(); };
  S.ws.onclose=()=>{ S.connected=false; S.ws=null;
    if(S.screen==='battle'&&S.mode==='online') toastLog(['🔌 Conexão caiu. Tentando reconectar… (você tem 60s)']);
    render(); setTimeout(()=>{ if(root&&!root.hidden&&S.mode==='online') connect(); },2500); };
  S.ws.onerror=()=>{ try{S.ws.close();}catch{} };
  S.ws.onmessage=ev=>{ let m; try{m=JSON.parse(ev.data);}catch{return;} onServer(m); };
  return true;
}
function send(obj){
  if(S.ws&&S.ws.readyState===1){ S.ws.send(JSON.stringify(obj)); return true; }
  toastLog(['⚠️ Sem conexão com o servidor PvP.']); render(); return false;
}
function onServer(m){
  if(m.type==='welcome'){ S.elo=m.elo; S.tier=m.tier; S.online=m.online; S.clan=m.clan||null;
    (m.compras||[]).forEach(c=>aplicarEntregaLocal(c.produto,c.entrega)); }
  else if(m.type==='queued'){ S.screen='queue'; S.online=m.online;
    toastLog([`🔎 Procurando oponente ${m.size}x${m.size}… (${m.online} online)`]); }
  else if(m.type==='room'){ S.screen='room'; S.roomCode=m.code; }
  else if(m.type==='cancelled'){ S.screen='lobby'; }
  else if(m.type==='match_start'){ S.mode='online'; S.screen='battle'; S.you=m.you;
    S.state=m.state; S.opponent=m.opponent; S.ranked=m.ranked; S.size=m.size; S.endInfo=null;
    S.actionMode='attack'; toastLog(m.log); beep(660,0.18,'triangle',0.07); }
  else if(m.type==='state'){ S.state=m.state; toastLog(m.log); }
  else if(m.type==='match_end'){ S.state=m.state; toastLog(m.log); if(m.clanPts) toastLog([`🏰 +${m.clanPts.pontos} pontos para o clã ${m.clanPts.clan}!`]); S.screen='end';
    S.endInfo=m; S.elo=m.elo; S.tier=m.tier;
    if(m.winner===S.you){ beep(784,0.25,'triangle',0.08); setTimeout(()=>beep(1046,0.35,'triangle',0.08),180); }
    else beep(220,0.35,'sawtooth',0.04);
    if(navigator.vibrate) navigator.vibrate(m.winner===S.you?[80,40,120]:200); }
  else if(m.type==='emote'){ floatEmoji(m.text); }
  else if(m.type==='opponent_left'){ toastLog([`🔌 Oponente desconectou. Se não voltar em ${m.segundos}s, você vence.`]); }
  else if(m.type==='opponent_back'){ toastLog(['🔌 Oponente voltou à partida!']); }
  else if(m.type==='rematch_offer'){ toastLog(['🔁 O oponente quer revanche! Toque em Revanche para aceitar.']); }
  else if(m.type==='rematch_wait'){ toastLog(['🔁 Revanche pedida. Aguardando o oponente aceitar…']); }
  else if(m.type==='clan_info'){ S.clan=m.clan; S.clanRanking=m.ranking||[];
    if(m.aviso) toastLog([m.aviso]); if(S.screen!=='battle') S.screen='clan'; }
  else if(m.type==='ranking'){ S.screen='ranking'; S.ranking=m.rows; S.online=m.online; }
  else if(m.type==='pong'){ S.online=m.online; }
  else if(m.type==='error'){ toastLog(['⚠️ '+m.msg]); beep(180,0.15,'square',0.04); }
  render();
}


// ---------- PvE: 36 Fases Finais (criaturas só nas últimas fases) ----------
const FANT_IDS = CREATURE_IDS.filter(id=>CREATURES[id].tipo==='fantastica');
const DEMO_IDS = CREATURE_IDS.filter(id=>CREATURES[id].tipo==='demoniaca');
const BOSSES = {6:'fenrir',12:'dragao_imperial',18:'dragao_cristal',24:'kraken_profundo',
  30:'lich_supremo',36:'senhor_abismo'};
const FASES = Array.from({length:36},(_,i)=>{
  const n=i+1;
  const mundo = n<=12 ? '🌅 Portões das Sete Coroas'
    : n<=24 ? '🌈 Reino Fantástico' : '🔥 Abismo Demoníaco';
  const size = n<=4?2 : n<=8?3 : n<=12?4 : n<=16?4 : n<=20?5 : n<=24?6
    : n<=28?7 : n<=32?8 : n<36?9 : 10;
  const pool = n<=12 ? [...MYTHIC,'kira','ivan','helena','rurik','sara','vasco','luna','caim']
    : n<=24 ? FANT_IDS : DEMO_IDS;
  let foes=[];
  for(let k=0;k<size;k++) foes.push(pool[(n*2+k*3)%pool.length]);
  foes=[...new Set(foes)];
  let extra=0;
  while(foes.length<size){ const c=pool[(n+extra*5+1)%pool.length];
    if(!foes.includes(c)) foes.push(c); extra++; }
  const boss=BOSSES[n]||null;
  if(boss){ foes=[boss,...foes.filter(f=>f!==boss)].slice(0,size); }
  return { n, mundo, size, foes, boss,
    mult:+(0.82+n*0.022).toFixed(3),
    nome: boss ? `👑 Chefão: ${heroName(boss)}` :
      n<=12 ? `Guardiões do Portão ${n}` :
      n<=24 ? `Criaturas Fantásticas ${n-12}` : `Legião Demoníaca ${n-24}` };
});
function expProgress(){
  const d=loadJSON('sc.expedicao.v1',{desbloqueada:1,estrelas:{},coroas:0});
  if(!d.estrelas) d.estrelas={};
  return d;
}

// ---------- Drops: os bichos derrubam itens/equipamentos ----------
function inventory(){
  const d=loadJSON('sc.inventario.v1',{equipamentos:[],itens:{}});
  if(!Array.isArray(d.equipamentos)) d.equipamentos=[];
  if(!d.itens) d.itens={};
  return d;
}
function rollRarity(fase,boss){
  const r=Math.random();
  if(boss){
    if(fase===36) return r<0.35?'mitico':r<0.75?'lendario':'epico';
    if(fase>=25) return r<0.12?'mitico':r<0.45?'lendario':r<0.85?'epico':'raro';
    if(fase>=13) return r<0.08?'lendario':r<0.45?'epico':r<0.85?'raro':'incomum';
    return r<0.25?'epico':r<0.7?'raro':'incomum';
  }
  if(fase>=25) return r<0.03?'mitico':r<0.13?'lendario':r<0.38?'epico':r<0.72?'raro':r<0.93?'incomum':'comum';
  if(fase>=13) return r<0.02?'lendario':r<0.14?'epico':r<0.45?'raro':r<0.8?'incomum':'comum';
  return r<0.05?'epico':r<0.28?'raro':r<0.65?'incomum':'comum';
}
function rollDrops(fase){
  const f=FASES[fase-1], drops=[];
  const inv=inventory();
  // equipamento: chefão sempre dropa; fases de criaturas têm chance alta
  const chanceEquip=f.boss?1:Math.min(1,(fase>=13?0.65:0.3)*(localStorage.getItem('sc.passe.v1')?1.6:1));
  if(Math.random()<chanceEquip){
    const bases=Object.keys(EQUIPMENTS);
    const baseId=bases[Math.floor(Math.random()*bases.length)];
    const raridade=rollRarity(fase,f.boss);
    const id=`drop:${baseId}:${raridade}`;
    if(!inv.equipamentos.includes(id)) inv.equipamentos.push(id);
    drops.push({tipo:'equipamento',id,raridade,nome:equipDisplayName(id)});
  }
  // itens consumíveis: 1 a 3
  const qtd=f.boss?3:(Math.random()<0.5?2:1);
  const itemIds=Object.keys(ITEMS);
  for(let i=0;i<qtd;i++){
    const id=itemIds[Math.floor(Math.random()*itemIds.length)];
    inv.itens[id]=(inv.itens[id]||0)+1;
    drops.push({tipo:'item',id,nome:`${ITEMS[id].emoji} ${ITEMS[id].nome}`});
  }
  saveJSON('sc.inventario.v1',inv);
  return drops;
}

function startFase(n){
  const fase=FASES[n-1]; if(!fase) return;
  if(S.team.length!==fase.size){
    S.size=fase.size; saveJSON('sc.pvp.size.v1',S.size);
    if(S.team.length>S.size) S.team=S.team.slice(0,S.size);
    S.fasePendente=n; S.screen='lobby'; render();
    alert(`Fase ${n} é ${fase.size}x${fase.size}. Monte seu time com ${fase.size} lutador(es) e toque em "🐉 Fases Finais" para entrar.`);
    return;
  }
  S.fasePendente=null;
  Bot.start([...S.team],fase.size,{ foeTeam:fase.foes, foeMult:fase.mult,
    boss:!!fase.boss, fase:n,
    opponentName:`Fase ${n} — ${fase.nome}`,
    log:`🐉 Fase Final ${n}/36 · ${fase.mundo} · ${fase.nome} (${fase.size}x${fase.size}). `+
      (fase.n>12?'As criaturas lendárias despertaram…':'Os guardiões testam se você merece enfrentar as criaturas.') });
}

// ---------- Motor local (treino vs bot, mesmas regras do servidor) ----------
function makeUnit(heroId,side,idx,cols,rows,size){
  const cls=heroClass(heroId),base=CLASS_STATS[cls],h=hashStr(heroId),v=0.94+(h%13)/100;
  const perCol=Math.ceil(size/2),col=idx%2,rowIdx=Math.floor(idx/2);
  const y=Math.min(rows-1,Math.round((rowIdx+0.5)*rows/perCol-0.5));
  const x=side===0?col:cols-1-col, pMult=PREMIUM_CHARS[heroId]?.mult||1, maxHp=Math.round(base.hp*v*pMult);
  return {uid:'u'+side+'_'+idx,side,hero:heroId,nome:heroName(heroId),cls,x,y,hp:maxHp,maxHp,
    atk:Math.round(base.atk*v*pMult*(1+Math.max(0,size-3)*0.13)),def:base.def,spd:base.spd+(h%3),range:base.range,move:base.move,
    skill:CREATURES[heroId]?.skill||base.skill,skill2:SKILL2[cls].nome, skill3:SKILL3[cls].nome,cd:0,cd2:0,cd3:0,crit:0.15,potionPct:0.35,cdMax:3,shield:0,defending:false,potion:true,alive:true};
}
const Bot = {
  m:null,
  start(team,size,opts={}){
    const {cols,rows}=boardFor(size);
    const pool=HEROES.filter(h=>!team.includes(h)).sort(()=>Math.random()-0.5);
    const foeTeam=opts.foeTeam||pool.slice(0,size);
    this.m={size,cols,rows,round:1,turnIdx:0,order:[],moved:false,over:false,fase:opts.fase||null,
      items:[[...(opts.items||S.itemsLoad||[])],[]], itemUsed:false, rootedUid:null, habCd:[0,0], habExtra:[S.habExtra,null],
      units:[...team.map((h,i)=>applyTalent(applyEquip(makeUnit(h,0,i,cols,rows,size),opts.equip||S.equip),opts.talent||S.talent)),
             ...foeTeam.map((h,i)=>makeUnit(h,1,i,cols,rows,size))]};
    if(opts.foeMult) this.m.units.filter(u=>u.side===1).forEach((u,i)=>{
      const bossBoost=(opts.boss&&i===0)?1.35:1;
      u.maxHp=Math.round(u.maxHp*opts.foeMult*bossBoost); u.hp=u.maxHp;
      u.atk=Math.round(u.atk*opts.foeMult*((opts.boss&&i===0)?1.15:1));
      if(opts.boss&&i===0) u.nome='👑 '+u.nome;
    });
    this.newRound(true);
    S.mode='bot'; S.screen='battle'; S.you=0; S.ranked=false;
    S.opponent={nome:opts.opponentName||'Bot das Coroas 🤖',elo:'—',tier:opts.fase?'PvE · Fases Finais':'Treino'};
    S.endInfo=null; S.actionMode='attack';
    S.log=[opts.log||`🤖 Treino ${size}x${size} contra o Bot das Coroas. Sem Elo — só estratégia!`];
    this.sync(); this.maybeBot();
  },
  sync(){ const m=this.m;
    S.state={size:m.size,cols:m.cols,rows:m.rows,round:m.round,moved:m.moved,
      items:m.items,itemUsed:!!m.itemUsed,rootedUid:m.rootedUid||null,habCd:m.habCd,habExtra:m.habExtra,
      turnUid:m.order[m.turnIdx]||null,deadline:Date.now()+3600000,units:m.units.map(u=>({...u}))}; },
  cur(){ const m=this.m;
    while(m.turnIdx<m.order.length){ const u=m.units.find(x=>x.uid===m.order[m.turnIdx]);
      if(u&&u.alive) return u; m.turnIdx++; } return null; },
  newRound(first){ const m=this.m; if(!first)m.round++;
    m.order=m.units.filter(u=>u.alive).sort((a,b)=>b.spd-a.spd||Math.random()-0.5).map(u=>u.uid);
    m.turnIdx=0; this.begin(); },
  begin(){ const u=this.cur(); if(!u)return; u.defending=false; if(u.cd>0)u.cd--; if(u.cd2>0)u.cd2--; if(u.cd3>0)u.cd3--;
    this.m.moved=false; this.m.itemUsed=false;
    this.m.rootedUid=u.rooted?u.uid:null; u.rooted=false; },
  damage(att,tgt,mult,log,opts={}){
    const crit=!opts.noCrit&&Math.random()<(att.crit||0.15);
    const defEff=opts.ignoreDef?0:tgt.def*(tgt.defending?2.2:1);
    if(opts.skill)mult*=1+(att.skillDmgPct||0);
    if(this.m.round>12)mult*=1+(this.m.round-12)*0.18; // morte súbita
    let dmg=Math.max(1,Math.round(att.atk*mult*(0.9+Math.random()*0.2)*(crit?1.5:1)*100/(100+defEff)));
    let absorbed=0;
    if(tgt.shield>0){absorbed=Math.min(tgt.shield,dmg);tgt.shield-=absorbed;dmg-=absorbed;}
    tgt.hp-=dmg;
    log.push(`${crit?'💥 CRÍTICO! ':''}${att.nome} causou ${dmg+absorbed} de dano em ${tgt.nome}`+
      (tgt.hp<=0?` — ${tgt.nome} caiu! ☠️`:''));
    if(tgt.hp<=0){
      if(tgt.revive){tgt.revive=false;tgt.hp=Math.round(tgt.maxHp*0.3);
        log.push(`🔥 ${tgt.nome} renasceu das cinzas com ${tgt.hp} de vida (Coração de Fênix)!`);}
      else{tgt.hp=0;tgt.alive=false;}
    }
  },
  finish(winner,reason){
    const m=this.m; m.over=true; S.screen='end';
    S.endInfo={winner,reason,eloDelta:0,elo:S.elo,tier:S.tier};
    if(m.fase){
      const fase=m.fase;
      if(winner===0){
        const alive=m.units.filter(u=>u.side===0&&u.alive).length;
        const stars=alive===m.size?3:(alive>=Math.ceil(m.size/2)?2:1);
        const prog=expProgress();
        const first=!prog.estrelas[fase];
        const reward=first?50*fase:10*fase;
        prog.estrelas[fase]=Math.max(prog.estrelas[fase]||0,stars);
        prog.desbloqueada=Math.max(prog.desbloqueada,Math.min(36,fase+1));
        prog.coroas=(prog.coroas||0)+reward;
        saveJSON('sc.expedicao.v1',prog);
        const drops=rollDrops(fase);
        S.endInfo.expedicao={fase,stars,reward,proxima:fase<36?fase+1:null,drops};
        drops.forEach(d=>toastLog([`🎁 Drop do bicho: ${d.nome}${d.raridade?' ('+RARITIES[d.raridade].nome+')':''}`]));
        toastLog([`⭐ Fase ${fase} vencida com ${stars} estrela(s)! +${reward} coroas da expedição.`]);
        if(fase===36) toastLog(['👑 VOCÊ VENCEU O SENHOR DO ABISMO E COMPLETOU AS 36 FASES FINAIS!']);
      } else S.endInfo.expedicao={fase,stars:0,reward:0,proxima:null};
    }
    this.sync(); render();
  },
  advance(log){ const m=this.m;
    toastLog(log);
    const a=m.units.some(u=>u.side===0&&u.alive), b=m.units.some(u=>u.side===1&&u.alive);
    if(!a||!b) return this.finish(a?0:1,'eliminação');
    m.turnIdx++;
    while(m.turnIdx<m.order.length &&
          !m.units.find(x=>x.uid===m.order[m.turnIdx])?.alive) m.turnIdx++;
    if(m.turnIdx>=m.order.length){ if(m.round>=30){
        const pct=s=>{const us=m.units.filter(u=>u.side===s);
          return us.reduce((t,u)=>t+Math.max(0,u.hp),0)/us.reduce((t,u)=>t+u.maxHp,0);};
        return this.finish(pct(0)>=pct(1)?0:1,'limite de rodadas'); }
      this.newRound(); toastLog([`— Rodada ${m.round} —`]);
    } else this.begin();
    this.sync(); render(); this.maybeBot();
  },
  act(act){
    const m=this.m,u=this.cur(); if(!u||m.over)return;
    const log=[],target=act.targetId?m.units.find(x=>x.uid===act.targetId):null;
    if(act.kind==='move'){
      if(m.moved||m.rootedUid===u.uid)return;
      const x=+act.x,y=+act.y;
      if(Math.abs(x-u.x)+Math.abs(y-u.y)>u.move)return;
      if(m.units.some(o=>o.alive&&o.x===x&&o.y===y))return;
      u.x=x;u.y=y;m.moved=true; toastLog([`👣 ${u.nome} avançou.`]);
      this.sync(); render(); return;
    }
    if(act.kind==='attack'||act.kind==='skill'){
      const isSkill=act.kind==='skill';
      if(isSkill&&u.cd>0)return;
      if(u.cls==='Curandeiro'&&isSkill){
        if(!target||!target.alive||target.side!==u.side||dist(u,target)>u.range+1)return;
        const heal=Math.round((120+u.atk*0.6)*(1+(u.healPct||0)));
        target.hp=Math.min(target.maxHp,target.hp+heal); target.shield+=30; u.cd=u.cdMax||3;
        log.push(`✨ ${u.nome} usou Cura Maior em ${target.nome}: +${heal} de vida e +30 de escudo.`);
        return this.advance(log);
      }
      if(u.cls==='Guardiao'&&isSkill){
        const t=(target&&target.alive&&target.side===u.side)?target:u;
        if(dist(u,t)>2)return;
        t.shield+=90;u.cd=u.cdMax||3;
        log.push(`🛡️ ${u.nome} usou Escudo Real em ${t.nome}: +90 de escudo.`);
        return this.advance(log);
      }
      if(!target||!target.alive||target.side===u.side||dist(u,target)>u.range)return;
      if(isSkill){ u.cd=u.cdMax||3;
        if(u.cls==='Guerreiro'){log.push(`⚔️ ${u.nome} usou Golpe Brutal!`);this.damage(u,target,1.65,log,{skill:true});}
        else if(u.cls==='Assassino'){log.push(`🗡️ ${u.nome} usou Execução!`);
          this.damage(u,target,target.hp<target.maxHp*0.5?1.9:1.35,log,{skill:true});}
        else if(u.cls==='Arqueiro'){log.push(`🏹 ${u.nome} usou Tiro Perfurante!`);
          this.damage(u,target,1.45,log,{ignoreDef:true,skill:true});}
        else if(u.cls==='Mago'){log.push(`🔥 ${u.nome} usou Bola de Fogo!`);
          this.damage(u,target,1.5,log,{skill:true});
          m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
            .forEach(o=>this.damage(u,o,0.6,log,{noCrit:true,skill:true}));}
        else this.damage(u,target,1.5,log,{skill:true});
      } else this.damage(u,target,1,log);
      return this.advance(log);
    }

    if(act.kind==='item'){
      const item=ITEMS[act.itemId], inv=m.items[0];
      if(!item||!inv.includes(act.itemId)||m.itemUsed||!target||!target.alive)return;
      if(item.alvo==='inimigo'&&target.side===u.side)return;
      if(item.alvo==='aliado'&&target.side!==u.side)return;
      if(dist(u,target)>4)return;
      inv.splice(inv.indexOf(act.itemId),1); m.itemUsed=true;
      const baseDmg=(item.valor||60)+m.size*2;
      if(item.efeito&&!['bomba_fogo','pergaminho_raio','elixir_vida','cristal_escudo','eter','tonico_guerra'].includes(act.itemId)){
        log.push(`${item.emoji} ${u.nome} usou ${item.nome} em ${target.nome}!`);
        if(item.efeito==='dano')this.damage({...u,atk:baseDmg,crit:0},target,1,log,{noCrit:true});
        else if(item.efeito==='dano_area'){this.damage({...u,atk:baseDmg,crit:0},target,1,log,{noCrit:true});
          m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
            .forEach(o=>this.damage({...u,atk:baseDmg,crit:0},o,0.6,log,{noCrit:true}));}
        else if(item.efeito==='cura'){const heal=Math.round(item.valor*(1+(u.healPct||0)));
          target.hp=Math.min(target.maxHp,target.hp+heal);
          log.push(`✨ ${target.nome} recuperou ${heal} de vida.`);}
        else if(item.efeito==='escudo'){target.shield+=item.valor;
          log.push(`🛡️ ${target.nome} ganhou ${item.valor} de escudo.`);}
        else if(item.efeito==='buff'){target.atk=Math.round(target.atk*(1+item.valor/100));
          log.push(`🔥 ${target.nome} ganhou +${item.valor}% de ataque!`);}
        else if(item.efeito==='eter'){target.cd=0;target.cd2=0;target.cd3=0;}
        const a2=m.units.some(x=>x.side===0&&x.alive), b2=m.units.some(x=>x.side===1&&x.alive);
        toastLog(log);
        if(!a2||!b2) return this.finish(a2?0:1,'eliminação');
        this.sync(); render(); return;
      }
      if(act.itemId==='bomba_fogo'){
        log.push(`💣 ${u.nome} lançou Bomba de Fogo em ${target.nome}!`);
        const fake={...u,atk:baseDmg,crit:0};
        this.damage(fake,target,1,log,{noCrit:true});
        m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
          .forEach(o=>this.damage(fake,o,0.6,log,{noCrit:true}));
      } else if(act.itemId==='pergaminho_raio'){
        log.push(`⚡ ${u.nome} leu o Pergaminho de Raio em ${target.nome}!`);
        this.damage({...u,atk:baseDmg+30,crit:0},target,1,log,{noCrit:true,ignoreDef:true});
      } else if(act.itemId==='elixir_vida'){
        const heal=Math.round(150*(1+(u.healPct||0)));
        target.hp=Math.min(target.maxHp,target.hp+heal);
        log.push(`🧪 ${u.nome} usou Elixir de Vida em ${target.nome}: +${heal} de vida.`);
      } else if(act.itemId==='cristal_escudo'){
        target.shield+=80;
        log.push(`💎 ${u.nome} usou Cristal de Escudo em ${target.nome}: +80 de escudo.`);
      } else if(act.itemId==='eter'){
        target.cd=0; target.cd2=0;
        log.push(`✨ ${u.nome} usou Éter em ${target.nome}: habilidades prontas de novo!`);
      } else if(act.itemId==='tonico_guerra'){
        target.atk=Math.round(target.atk*1.25);
        log.push(`🍷 ${u.nome} deu Tônico de Guerra a ${target.nome}: +25% de ataque!`);
      }
      const a=m.units.some(x=>x.side===0&&x.alive), b=m.units.some(x=>x.side===1&&x.alive);
      toastLog(log);
      if(!a||!b) return this.finish(a?0:1,'eliminação');
      this.sync(); render(); return;
    }
    if(act.kind==='skill2'){
      if(u.cd2>0)return;
      const sk=SKILL2[u.cls];
      const useCd=()=>{u.cd2=(u.cdMax||3)+1;};
      if(sk.alvo==='self'){
        useCd();
        if(u.cls==='Guardiao'){
          log.push(`🌋 ${u.nome} usou Terremoto!`);
          const foes=m.units.filter(o=>o.alive&&o.side!==u.side&&dist(o,u)===1);
          if(!foes.length)log.push('…mas não havia inimigo ao redor.');
          foes.forEach(o=>this.damage(u,o,0.85,log,{skill:true}));
        } else {
          u.atk=Math.round(u.atk*1.2);
          log.push(`📣 ${u.nome} usou Grito de Guerra: +20% de ataque!`);
        }
        return this.advance(log);
      }
      if(!target||!target.alive)return;
      if(sk.alvo==='inimigo'&&target.side===u.side)return;
      if(sk.alvo==='aliado'&&target.side!==u.side)return;
      const range=u.range+(u.cls==='Arqueiro'?1:0)+(u.cls==='Curandeiro'?1:0);
      if(dist(u,target)>range)return;
      useCd();
      if(u.cls==='Assassino'){
        log.push(`🩸 ${u.nome} usou Sangramento em ${target.nome}!`);
        this.damage(u,target,1.3,log,{skill:true});
        if(target.alive){target.def=Math.max(0,target.def-4);
          log.push(`🩸 ${target.nome} perdeu 4 de defesa permanentemente.`);}
      } else if(u.cls==='Arqueiro'){
        log.push(`🌧️ ${u.nome} usou Chuva de Flechas!`);
        this.damage(u,target,0.85,log,{skill:true});
        m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
          .forEach(o=>this.damage(u,o,0.55,log,{noCrit:true,skill:true}));
      } else if(u.cls==='Mago'){
        log.push(`❄️ ${u.nome} usou Nevasca em ${target.nome}!`);
        this.damage(u,target,1.05,log,{skill:true});
        if(target.alive){target.rooted=true;
          log.push(`❄️ ${target.nome} congelou: não se move na próxima vez.`);}
      } else if(u.cls==='Curandeiro'){
        const heal=Math.round(60*(1+(u.healPct||0)));
        target.hp=Math.min(target.maxHp,target.hp+heal); target.shield+=60; target.rooted=false;
        log.push(`🕊️ ${u.nome} abençoou ${target.nome}: +${heal} de vida e +60 de escudo.`);
      }
      return this.advance(log);
    }

    if(act.kind==='habextra'||act.kind==='skill3'){
      const isPremium=act.kind==='skill3';
      if(isPremium&&!habPremiumLiberada())return;
      if(isPremium&&u.cd3>0)return;
      if(!isPremium&&(!S.habExtra||m.habCd[0]>0))return;
      const hab=isPremium?SKILL3[u.cls]:HAB_POR_ID[S.habExtra];
      if(hab.alvo==='self'){
        if(isPremium)u.cd3=5; else m.habCd[0]=3;
        if(u.cls==='Guardiao'&&isPremium){
          m.units.filter(o=>o.alive&&o.side===u.side).forEach(o=>o.shield+=150);
          log.push(`🏰 ${u.nome} usou Muralha das Sete Coroas: +150 de escudo em todo o time!`);
        } else if(u.cls==='Curandeiro'&&isPremium){
          m.units.filter(o=>o.alive&&o.side===u.side).forEach(o=>{
            o.hp=Math.min(o.maxHp,o.hp+Math.round(200*(1+(u.healPct||0))));});
          log.push(`🌟 ${u.nome} usou Ressurreição: +200 de vida em todo o time!`);
        }
        return this.advance(log);
      }
      if(!target||!target.alive)return;
      if(hab.alvo==='inimigo'&&target.side===u.side)return;
      if(hab.alvo==='aliado'&&target.side!==u.side)return;
      if(dist(u,target)>u.range+1)return;
      if(isPremium)u.cd3=5; else m.habCd[0]=3;
      log.push(`${hab.emoji} ${u.nome} usou ${hab.nome}!`);
      if(isPremium){
        if(u.cls==='Guerreiro')this.damage(u,target,2.4,log,{skill:true});
        else if(u.cls==='Assassino')this.damage({...u,crit:1},target,2.2,log,{skill:true});
        else if(u.cls==='Arqueiro')m.units.filter(o=>o.alive&&o.side!==u.side)
          .forEach(o=>this.damage(u,o,o===target?1.1:0.7,log,{skill:true}));
        else if(u.cls==='Mago'){this.damage(u,target,2.0,log,{skill:true});
          m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
            .forEach(o=>this.damage(u,o,1.0,log,{noCrit:true,skill:true}));}
      } else {
        if(hab.efeito==='dano')this.damage(u,target,hab.valor,log,{skill:true});
        else if(hab.efeito==='dano_area'){this.damage(u,target,hab.valor,log,{skill:true});
          m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
            .forEach(o=>this.damage(u,o,hab.valor*0.55,log,{noCrit:true,skill:true}));}
        else if(hab.efeito==='cura'){const heal=Math.round(hab.valor*(1+(u.healPct||0)));
          target.hp=Math.min(target.maxHp,target.hp+heal);
          log.push(`✨ ${target.nome} recuperou ${heal} de vida.`);}
        else if(hab.efeito==='escudo'){target.shield+=hab.valor;
          log.push(`🛡️ ${target.nome} ganhou ${hab.valor} de escudo.`);}
        else if(hab.efeito==='buff'){target.atk=Math.round(target.atk*(1+hab.valor/100));
          log.push(`🔥 ${target.nome} ganhou +${hab.valor}% de ataque!`);}
      }
      return this.advance(log);
    }
    if(act.kind==='potion'){ if(!u.potion||u.hp>=u.maxHp)return;
      u.potion=false;const heal=Math.round(u.maxHp*(u.potionPct||0.35));
      u.hp=Math.min(u.maxHp,u.hp+heal);
      log.push(`🧪 ${u.nome} usou a poção: +${heal} de vida.`); return this.advance(log); }
    if(act.kind==='defend'){u.defending=true;log.push(`🛡️ ${u.nome} entrou em defesa.`);return this.advance(log);}
    if(act.kind==='wait'){log.push(`⏳ ${u.nome} esperou.`);return this.advance(log);}
  },
  maybeBot(){
    const m=this.m; if(!m||m.over)return;
    const u=this.cur(); if(!u||u.side!==1)return;
    clearTimeout(S.botTimer);
    S.botTimer=setTimeout(()=>this.botTurn(),750);
  },
  botTurn(){
    const m=this.m,u=this.cur(); if(!u||u.side!==1||m.over)return;
    const foes=m.units.filter(o=>o.alive&&o.side===0);
    const allies=m.units.filter(o=>o.alive&&o.side===1);
    // curandeiro cura aliado ferido
    if(u.cls==='Curandeiro'&&u.cd===0){
      const hurt=allies.filter(a=>a.hp<a.maxHp*0.55).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
      if(hurt&&dist(u,hurt)<=u.range+1) return this.act({kind:'skill',targetId:hurt.uid});
    }
    if(u.hp<u.maxHp*0.3&&u.potion&&Math.random()<0.7) return this.act({kind:'potion'});
    const inRange=foes.filter(f=>dist(u,f)<=u.range)
      .sort((a,b)=>a.hp-b.hp)[0];
    if(u.cd2===0&&Math.random()<0.45){
      const sk=SKILL2[u.cls];
      if(sk.alvo==='self'&&(u.cls!=='Guardiao'||foes.some(f=>dist(u,f)===1)))
        return this.act({kind:'skill2'});
      if(sk.alvo==='inimigo'&&inRange) return this.act({kind:'skill2',targetId:inRange.uid});
      if(sk.alvo==='aliado'){
        const hurt=allies.filter(a=>a.hp<a.maxHp*0.7).sort((a,b)=>a.hp-b.hp)[0];
        if(hurt&&dist(u,hurt)<=u.range+1) return this.act({kind:'skill2',targetId:hurt.uid});
      }
    }
    if(inRange){
      if(u.cd===0&&u.cls!=='Guardiao'&&u.cls!=='Curandeiro'&&Math.random()<0.85)
        return this.act({kind:'skill',targetId:inRange.uid});
      return this.act({kind:'attack',targetId:inRange.uid});
    }
    // move em direção ao inimigo mais próximo (casa livre que mais aproxima)
    const target=foes.sort((a,b)=>dist(u,a)-dist(u,b))[0];
    let best=null,bestScore=1e9;
    for(let x=0;x<m.cols;x++)for(let y=0;y<m.rows;y++){
      if(Math.abs(x-u.x)+Math.abs(y-u.y)>u.move)continue;
      if(m.units.some(o=>o.alive&&o.x===x&&o.y===y))continue;
      const score=Math.abs(x-target.x)+Math.abs(y-target.y);
      if(score<bestScore){bestScore=score;best={x,y};}
    }
    if(best&&(best.x!==u.x||best.y!==u.y)){
      this.act({kind:'move',x:best.x,y:best.y});
      const u2=this.cur();
      if(u2&&u2.side===1){ const f2=m.units.filter(o=>o.alive&&o.side===0&&dist(u2,o)<=u2.range)
          .sort((a,b)=>a.hp-b.hp)[0];
        clearTimeout(S.botTimer);
        S.botTimer=setTimeout(()=>{
          if(f2) this.act({kind:(u2.cd===0&&u2.cls!=='Guardiao'&&u2.cls!=='Curandeiro')?'skill':'attack',targetId:f2.uid});
          else this.act({kind:Math.random()<0.4?'defend':'wait'});
        },650);
      }
      return;
    }
    this.act({kind:'wait'});
  }
};
function doAction(act){
  if(S.mode==='bot') Bot.act(act);
  else send({type:'action',action:act});
}

// ---------- Telas ----------
function teamReady(){ return S.team.length===S.size; }
function lobbyHTML(){
  const owned=ownedHeroes();
  const url=serverWsUrl();
  const sizes=Array.from({length:10},(_,i)=>i+1).map(n=>
    `<button class="pvp-size ${S.size===n?'on':''}" data-size="${n}">${n}x${n}</button>`).join('');
  const filtro=S.filtro||'todos';
  const lista=HEROES.filter(id=>filtro==='todos'||
    (filtro==='herois'&&(!CREATURES[id]||CREATURES[id].tipo==='heroi'))||(filtro==='premium'&&CREATURES[id]?.tipo==='premium')||
    (filtro==='fantasticas'&&CREATURES[id]?.tipo==='fantastica')||
    (filtro==='demoniacas'&&CREATURES[id]?.tipo==='demoniaca'));
  const heroes=[...lista].sort((a,b)=>(owned.has(b)-owned.has(a))||heroName(a).localeCompare(heroName(b)))
    .map(id=>{ const sel=S.team.indexOf(id);
      return `<button class="pvp-hero ${sel>=0?'sel':''}" data-hero="${id}" aria-pressed="${sel>=0}">
        <img loading="lazy" src="${heroImg(id)}" alt="${esc(heroName(id))}">
        <b>${sel>=0?'👑 ':''}${PREMIUM_CHARS[id]&&!premiumLiberado(id)?'🔒⭐ ':PREMIUM_CHARS[id]?'⭐ ':''}${esc(heroName(id))}${MYTHIC.includes(id)?' ✨':''}</b>
        <small>${CREATURES[id]&&CREATURES[id].tipo!=='heroi'?(CREATURES[id].tipo==='fantastica'?'✨ Fantástica':'😈 Demoníaca')+' · ':''}${heroClass(id)}${owned.has(id)?' · seu herói':''}</small></button>`; }).join('');
  return `<div class="pvp-card">
    <h3>1) Seu nome e modo de batalha</h3>
    <div class="pvp-row">
      <input id="pvp-nome" class="pvp-inp" maxlength="24" value="${esc(S.nome)}" placeholder="Seu nome de comandante" style="flex:1;min-width:180px">
      <span class="pvp-status">${S.connected?'<span class="pvp-ok">🟢 Servidor PvP conectado</span>':
        url?'<span class="pvp-warn">🟡 Conectando ao servidor…</span>':
        '<span class="pvp-warn">Offline · Treino disponível · Servidor não configurado</span>'}
      ${S.elo!=null?` · Elo <b>${S.elo}</b> ${esc(S.tier)}`:''}
      ${S.online!=null?` · ${S.online} online`:''}</span>
    </div>
    <div class="pvp-sizes" style="margin-top:12px">${sizes}</div>
    <p class="pvp-sub">De <b>1x1</b> (duelo rápido) até <b>10x10</b> (guerra total, 20 heróis no tabuleiro).
    PvP normalizado: <b>165 lutadores</b> (heróis, 12 criaturas fantásticas ✨, 12 demoníacas 😈 e 6 premium ⭐ Pix) no mesmo nível — vence a estratégia, não o bolso.</p>
  </div>
  <div class="pvp-card">
    <h3>2) Monte seu time — ${S.team.length}/${S.size} herói(s)</h3>
    <div class="pvp-row">
      <button class="pvp-btn sec" data-a="auto-team">🎲 Time aleatório</button>
      ${!url?`<button class="pvp-btn" data-a="bot" ${teamReady()?'':'disabled'}>Treinar contra o bot</button>`:''}
      <button class="pvp-btn sec" data-a="clear-team">Limpar</button>
      <span class="pvp-sub">${S.team.map(id=>esc(heroName(id))).join(' · ')||'Toque nos heróis abaixo.'}</span>
    </div>
    <div class="pvp-row">
      ${[['todos','Todos (165)'],['herois','🛡️ Heróis'],['fantasticas','✨ Fantásticas (12)'],['demoniacas','😈 Demoníacas (12)'],['premium','⭐ Premium Pix (6)']]
        .map(([k,label])=>`<button class="pvp-size ${(S.filtro||'todos')===k?'on':''}" data-filtro="${k}">${label}</button>`).join('')}
    </div>
    <div class="pvp-heroes">${heroes}</div>
  </div>

  <div class="pvp-card">
    <h3>⚙️ Equipamentos, itens e talento do time</h3>
    <p class="pvp-sub">Escolha <b>1 arma, 1 armadura e 1 relíquia</b> (valem para todo o time,
    no PvP e no PvE), <b>2 itens</b> para usar na batalha e <b>1 talento</b> de bônus.</p>
    ${[['arma','🗡️ Armas'],['armadura','🛡️ Armaduras'],['reliquia','👑 Relíquias']].map(([slot,label])=>`
      <p class="pvp-sub" style="margin-top:12px"><b>${label}</b></p>
      <div class="pvp-row">${Object.entries(EQUIPMENTS).filter(([,e])=>e.slot===slot)
        .map(([id,e])=>`<button class="pvp-size ${S.equip.includes(id)?'on':''}" data-equip="${id}"
          title="${esc(e.desc)}">${e.emoji} ${esc(e.nome)}<br><small>${esc(e.desc)}</small></button>`).join('')}</div>`).join('')}
    ${(()=>{ const inv=inventory();
      return inv.equipamentos.length?`<p class="pvp-sub" style="margin-top:12px"><b>🎁 Sua coleção de drops (${inv.equipamentos.length})</b> — raridade maior = bônus maior</p>
      <div class="pvp-row">${inv.equipamentos.map(id=>{ const parsed=parseEquipId(id);
        return `<button class="pvp-size ${S.equip.includes(id)?'on':''}" data-equip="${id}"
          style="border-color:${RARITIES[parsed.raridade].cor}"
          title="${esc(parsed.def.desc)} ×${RARITIES[parsed.raridade].mult}">
          ${parsed.def.emoji} ${esc(equipDisplayName(id))}<br>
          <small style="color:${RARITIES[parsed.raridade].cor}">${RARITIES[parsed.raridade].nome} · ${esc(parsed.def.desc)} ×${RARITIES[parsed.raridade].mult}</small></button>`;}).join('')}</div>`
      :'<p class="pvp-sub" style="margin-top:12px">🎁 Coleção de drops vazia — vença as Fases Finais: os bichos derrubam equipamentos de raridades <b>Comum ⚪, Incomum 🟢, Raro 🔵, Épico 🟣, Lendário 🟡 e Mítico 🔴</b> (chefão sempre dropa!).</p>'; })()}
    <p class="pvp-sub" style="margin-top:12px"><b>🎒 Itens da batalha (${S.itemsLoad.length}/2)</b> — 1 uso cada, sem gastar a vez${(()=>{const inv=inventory();const tot=Object.values(inv.itens).reduce((a,b)=>a+b,0);return tot?` · estoque dropado: ${tot} item(ns)`:'';})()}</p>
    <div class="pvp-row">${Object.entries(ITEMS).map(([id,e])=>
      `<button class="pvp-size ${S.itemsLoad.includes(id)?'on':''}" data-item="${id}"
        title="${esc(e.desc)}">${e.emoji} ${esc(e.nome)}<br><small>${esc(e.desc)}</small></button>`).join('')}</div>
    <p class="pvp-sub" style="margin-top:12px"><b>📚 Habilidade extra do time (120 grátis)</b>
    ${S.habExtra?`— escolhida: <b>${HAB_POR_ID[S.habExtra].emoji} ${esc(HAB_POR_ID[S.habExtra].nome)}</b>`:''}</p>
    <div class="pvp-row" style="max-height:180px;overflow:auto">
      ${HABILIDADES120.map(h=>`<button class="pvp-size ${S.habExtra===h.id?'on':''}" data-hab="${h.id}"
        title="${esc(h.desc)}">${h.emoji} ${esc(h.nome)}<br><small>${esc(h.desc)}</small></button>`).join('')}
    </div>
    <p class="pvp-sub" style="margin-top:12px"><b>🌟 Talento (bônus de habilidades)</b></p>
    <div class="pvp-row">${Object.entries(TALENTS).map(([id,e])=>
      `<button class="pvp-size ${S.talent===id?'on':''}" data-talent="${id}"
        title="${esc(e.desc)}">${e.emoji} ${esc(e.nome)}<br><small>${esc(e.desc)}</small></button>`).join('')}</div>
  </div>
  <div class="pvp-card">
    <h3>3) Entre na batalha</h3>
    <div class="pvp-row">
      <button class="pvp-btn" data-a="queue" ${teamReady()?'':'disabled'}>⚔️ Buscar partida ranqueada ${S.size}x${S.size}</button>
      <button class="pvp-btn sec" data-a="create-room" ${teamReady()?'':'disabled'}>🔑 Criar sala privada</button>
      <button class="pvp-btn sec" data-a="bot" ${teamReady()?'':'disabled'}>🤖 Treinar contra o bot</button>
      <button class="pvp-btn" data-a="expedicao">🐉 Fases Finais PvE (36)</button>
      <button class="pvp-btn sec" data-a="clan">🏰 Clãs e Guerra</button>
      <button class="pvp-btn" data-a="loja">💎 Loja Pix</button>
      ${S.clan?`<button class="pvp-btn danger" data-a="clanwar" ${teamReady()?'':'disabled'}>⚔️ Guerra dos Clãs ${S.size}x${S.size}</button>`:''}
      <button class="pvp-btn sec" data-a="ranking">🏆 Ranking</button>
    </div>
    <div class="pvp-row">
      <input id="pvp-code" class="pvp-inp" maxlength="6" placeholder="CÓDIGO DA SALA" style="text-transform:uppercase;width:180px">
      <button class="pvp-btn sec" data-a="join-room">Entrar na sala do amigo</button>
    </div>
    <p class="pvp-sub">Ranqueada vale <b>Elo</b> e entra no ranking. Sala privada é amistosa (sem Elo) —
    crie, envie o código e o amigo entra com o time dele no mesmo tamanho.</p>
    <details style="margin-top:10px">
      <summary style="cursor:pointer">⚙️ Endereço do servidor PvP (dono do jogo)</summary>
      <p class="pvp-sub">Se o jogo está no Netlify/itch.io, cole aqui o endereço do servidor
      (ex.: <code>https://sete-coroas-pvp.onrender.com</code>). Para valer para todos os jogadores,
      coloque o mesmo endereço em <code>pvpUrl</code> no arquivo <code>config.js</code>.</p>
      <div class="pvp-row">
        <input id="pvp-server" class="pvp-inp" style="flex:1;min-width:220px"
          placeholder="https://seu-servidor.onrender.com"
          value="${esc(localStorage.getItem('sc.pvp.serverUrl.v1')||CFG.pvpUrl||'')}">
        <button class="pvp-btn sec" data-a="save-server">Salvar e conectar</button>
      </div>
    </details>
  </div>`;
}
function battleHTML(){
  const st=S.state; if(!st) return '<div class="pvp-card">Carregando batalha…</div>';
  const turn=st.units.find(u=>u.uid===st.turnUid);
  const myTurn=turn&&turn.side===S.you&&S.screen==='battle';
  const secs=S.mode==='online'?Math.max(0,Math.ceil((st.deadline-Date.now())/1000)):null;
  const cells=[];
  for(let y=0;y<st.rows;y++)for(let x=0;x<st.cols;x++){
    const u=st.units.find(o=>o.alive&&o.x===x&&o.y===y);
    let cls='pvp-cell', data='';
    if(myTurn&&turn){
      if(!u&&!st.moved&&st.rootedUid!==turn.uid&&Math.abs(x-turn.x)+Math.abs(y-turn.y)<=turn.move){cls+=' reach';data=`data-cell="${x},${y}"`;}
      const itemMode=S.actionMode.startsWith('item:')?ITEMS[S.actionMode.slice(5)]:null;
      if(u&&S.actionMode==='skill3'&&SKILL3[turn.cls].alvo==='inimigo'&&u.side!==S.you&&dist(turn,u)<=turn.range+1)
        {cls+=' target';data=`data-target="${u.uid}"`;}
      if(u&&S.actionMode==='habextra'&&S.habExtra){
        const hab=HAB_POR_ID[S.habExtra];
        if(hab.alvo==='inimigo'&&u.side!==S.you&&dist(turn,u)<=turn.range+1){cls+=' target';data=`data-target="${u.uid}"`;}
        if(hab.alvo==='aliado'&&u.side===S.you&&dist(turn,u)<=turn.range+1){cls+=' healt';data=`data-target="${u.uid}"`;}
      }
      if(u&&u.side!==S.you&&dist(turn,u)<=turn.range&&(S.actionMode==='attack'||S.actionMode==='skill')&&
         !(S.actionMode==='skill'&&(turn.cls==='Curandeiro'||turn.cls==='Guardiao')))
        {cls+=' target';data=`data-target="${u.uid}"`;}
      if(u&&u.side===S.you&&S.actionMode==='skill'&&(turn.cls==='Curandeiro'||turn.cls==='Guardiao'))
        {cls+=' healt';data=`data-target="${u.uid}"`;}
      if(u&&S.actionMode==='skill2'){
        const sk=SKILL2[turn.cls];
        const rng=turn.range+(turn.cls==='Arqueiro'?1:0)+(turn.cls==='Curandeiro'?1:0);
        if(sk.alvo==='inimigo'&&u.side!==S.you&&dist(turn,u)<=rng){cls+=' target';data=`data-target="${u.uid}"`;}
        if(sk.alvo==='aliado'&&u.side===S.you&&dist(turn,u)<=rng){cls+=' healt';data=`data-target="${u.uid}"`;}
      }
      if(u&&itemMode&&dist(turn,u)<=4){
        if(itemMode.alvo==='inimigo'&&u.side!==S.you){cls+=' target';data=`data-target="${u.uid}"`;}
        if(itemMode.alvo==='aliado'&&u.side===S.you){cls+=' healt';data=`data-target="${u.uid}"`;}
      }
    }
    cells.push(`<div class="${cls}" ${data}>${u?unitHTML(u,turn):''}</div>`);
  }
  const aliveMine=st.units.filter(u=>u.side===S.you&&u.alive).length;
  const aliveFoe=st.units.filter(u=>u.side!==S.you&&u.alive).length;
  return `<div class="pvp-card">
    <div class="pvp-vs">
      <span class="who">👑 <b>${esc(S.nome)}</b> (${aliveMine} em pé)</span>
      <span class="pvp-timer ${secs!=null&&secs<=8?'low':''}" id="pvp-timer">${secs!=null?secs+'s':'🤖'}</span>
      <span class="who">⚔️ <b>${esc(S.opponent?.nome||'Oponente')}</b> (${aliveFoe} em pé)
        ${S.opponent?.elo!=null?`· Elo ${esc(String(S.opponent.elo))}`:''}</span>
    </div>
    <p class="pvp-sub" style="text-align:center">${S.ranked?'🏆 Partida ranqueada':'🤝 Amistosa'} ·
      ${st.size}x${st.size} · Rodada ${st.round}/30 ·
      ${S.screen==='end'?'Batalha encerrada':myTurn?`🟢 <b>Sua vez:</b> ${esc(turn.nome)} (${turn.cls}) — ${st.moved?'agora ataque, use habilidade ou defenda':'mova (casas verdes) e/ou ataque (inimigos vermelhos)'}`:
      `⏳ Vez de ${esc(turn?.nome||'…')} do oponente…`}</p>
    <div class="round-track ${st.round>12?'sudden':''}">
      <span>${st.round>12?`Morte súbita · +${(st.round-12)*18}% de dano`:st.round===12?'Morte súbita na próxima rodada':'Morte súbita a partir da rodada 13'}</span>
      <progress aria-label="Rodadas disputadas" value="${st.round}" max="30"></progress>
    </div>
    <div class="pvp-board" style="grid-template-columns:repeat(${st.cols},1fr)">${cells.join('')}</div>
    ${myTurn?`<div class="pvp-actions">
      <button class="pvp-btn ${S.actionMode==='attack'?'on':'sec'}" data-a="mode-attack">⚔️ Atacar</button>
      <button class="pvp-btn ${S.actionMode==='skill'?'on':'sec'}" data-a="mode-skill" ${turn.cd>0?'disabled':''}>
        ✨ ${esc(turn.skill)}${turn.cd>0?` (${turn.cd})`:''}</button>
      <button class="pvp-btn ${S.actionMode==='skill2'?'on':'sec'}" data-a="mode-skill2" ${turn.cd2>0?'disabled':''}
        title="${esc(SKILL2[turn.cls].desc)}">
        ${SKILL2[turn.cls].emoji} ${esc(turn.skill2||SKILL2[turn.cls].nome)}${turn.cd2>0?` (${turn.cd2})`:''}</button>
      <button class="pvp-btn ${S.actionMode==='skill3'?'on':'sec'}" data-a="mode-skill3"
        ${turn.cd3>0?'disabled':''} title="${esc(SKILL3[turn.cls].desc)}${habPremiumLiberada()?'':' (premium Pix)'}">
        ${habPremiumLiberada()?'🌟':'🔒🌟'} ${esc(turn.skill3||SKILL3[turn.cls].nome)}${turn.cd3>0?` (${turn.cd3})`:''}</button>
      ${S.habExtra?`<button class="pvp-btn ${S.actionMode==='habextra'?'on':'sec'}" data-a="mode-habextra"
        ${(st.habCd?.[S.you]||0)>0?'disabled':''} title="${esc(HAB_POR_ID[S.habExtra].desc)}">
        ${HAB_POR_ID[S.habExtra].emoji} ${esc(HAB_POR_ID[S.habExtra].nome)}${(st.habCd?.[S.you]||0)>0?` (${st.habCd[S.you]})`:''}</button>`:''}
      ${(st.items?.[S.you]||[]).map(id=>`<button class="pvp-btn ${S.actionMode==='item:'+id?'on':'sec'}"
        data-item-use="${id}" ${st.itemUsed?'disabled':''} title="${esc(ITEMS[id].desc)}">
        ${ITEMS[id].emoji} ${esc(ITEMS[id].nome)}</button>`).join('')}
      <button class="pvp-btn sec" data-a="potion" ${!turn.potion||turn.hp>=turn.maxHp?'disabled':''}>🧪 Poção</button>
      <button class="pvp-btn sec" data-a="defend">🛡️ Defender</button>
      <button class="pvp-btn sec" data-a="wait">⏳ Esperar</button>
    </div>
    <p class="pvp-sub" style="text-align:center">${S.actionMode.startsWith('item:')?'Toque no alvo do item (não gasta sua vez).':
      S.actionMode==='skill2'?esc(SKILL2[turn.cls].desc)+'. Toque no alvo destacado.':
      turn.cls==='Curandeiro'&&S.actionMode==='skill'?'Toque num aliado para curar.':
      turn.cls==='Guardiao'&&S.actionMode==='skill'?'Toque num aliado (ou em você) para dar escudo.':
      'Toque numa casa verde para mover; toque num inimigo vermelho para '+(S.actionMode==='skill'?'usar a habilidade.':'atacar.')}</p>`:''}
    <div class="pvp-row" style="justify-content:center">
      ${['👑','⚔️','😂','🔥','👏','😱','🤝','💀'].map(e=>
        `<button class="pvp-emote" data-emote="${e}" aria-label="Emote ${e}">${e}</button>`).join('')}
      ${S.screen==='battle'?'<button class="pvp-btn danger" data-a="surrender">🏳️ Desistir</button>':''}
    </div>
    <div class="pvp-log" id="pvp-log">${S.log.slice(-40).map(l=>`<div>${esc(l)}</div>`).join('')}</div>
  </div>`;
}
function unitHTML(u,turn){
  const pct=Math.max(0,Math.round(u.hp/u.maxHp*100));
  return `<div class="pvp-unit ${u.side===S.you?'mine':'foe'} ${turn&&u.uid===turn.uid?'turn':''}"
    title="${esc(u.nome)} (${u.cls}) — ${u.hp}/${u.maxHp} de vida${u.shield?`, escudo ${u.shield}`:''}">
    <img src="${heroImg(u.hero)}" alt="${esc(u.nome)}">
    <span class="tag">${esc(u.nome)} ${u.hp}</span>
    ${u.shield?`<span class="shield">🛡️${u.shield}</span>`:''}
    <span class="hp ${pct<=30?'low':''}"><i style="width:${pct}%"></i></span></div>`;
}
function endHTML(){
  const m=S.endInfo||{};
  const won=m.winner===S.you, draw=m.winner<0;
  return `<div class="pvp-card" style="text-align:center">
    <div class="pvp-big">${draw?'🤝 Empate!':won?'👑 VITÓRIA!':'💀 Derrota'}</div>
    <p class="pvp-sub">${esc(m.reason||'')} · ${S.size}x${S.size}${S.ranked?' · ranqueada':''}</p>
    ${S.mode==='online'&&S.ranked?`<p style="font-size:20px">Elo ${m.eloDelta>0?'+':''}${m.eloDelta||0}
      → <b>${m.elo}</b> ${esc(m.tier||'')}</p>`:''}
    ${m.expedicao&&won?`<p style="font-size:20px">${'⭐'.repeat(m.expedicao.stars)}
      Fase ${m.expedicao.fase}/36 vencida · +${m.expedicao.reward} coroas 👑</p>
      ${(m.expedicao.drops||[]).length?`<p style="font-size:18px">🎁 Drops: ${m.expedicao.drops.map(d=>
        `<b style="color:${d.raridade?RARITIES[d.raridade].cor:'#f3e9d2'}">${esc(d.nome)}</b>`).join(' · ')}</p>
        <p class="pvp-sub">Equipamentos dropados ficam na sua coleção e podem ser equipados no lobby (bônus maior conforme a raridade).</p>`:''}`:''}
    <div class="pvp-row" style="justify-content:center">
      <button class="pvp-btn" data-a="again-same">🔁 Jogar de novo (mesmo time)</button>
      <button class="pvp-btn sec" data-a="again-change">🛡️ Trocar guerreiros</button>
      ${S.mode==='online'?'<button class="pvp-btn sec" data-a="rematch">🤝 Revanche com o mesmo oponente</button>':
        m.expedicao?(m.expedicao.proxima&&won?
          `<button class="pvp-btn" data-fase="${m.expedicao.proxima}">▶️ Próxima fase (${m.expedicao.proxima})</button>`:'')+
          `<button class="pvp-btn sec" data-fase="${m.expedicao.fase}">🔁 Repetir fase</button>
           <button class="pvp-btn sec" data-a="expedicao">🐉 Mapa das fases</button>`:
        '<button class="pvp-btn" data-a="bot-again">🔁 Jogar de novo vs bot</button>'}
      <button class="pvp-btn sec" data-a="lobby">Voltar ao lobby</button>
      <button class="pvp-btn sec" data-a="ranking">🏆 Ranking</button>
    </div>
  </div>`+battleHTML();
}

function expedicaoHTML(){
  const prog=expProgress();
  const totalStars=Object.values(prog.estrelas).reduce((a,b)=>a+(+b||0),0);
  const mundos=[...new Set(FASES.map(f=>f.mundo))];
  return `<div class="pvp-card">
    <h3>🐉 Fases Finais do PvE — 36 fases novas</h3>
    <p class="pvp-sub">Depois da campanha, os portões se abrem: primeiro os guardiões,
    nas <b>últimas fases</b> despertam as <b>criaturas fantásticas</b> 🌈 e depois a
    <b>legião demoníaca</b> 🔥, até o chefão final <b>👑 Senhor do Abismo</b> num 10x10.
    Seu progresso: fase <b>${Math.min(36,prog.desbloqueada)}/36</b> · ⭐ ${totalStars}/108 ·
    👑 ${prog.coroas||0} coroas da expedição.</p>
    <p class="pvp-sub">Seu time atual: <b>${S.team.length}/${S.size}</b>
    (${S.team.map(id=>esc(heroName(id))).join(' · ')||'nenhum'}).
    Cada fase pede um tamanho de time — se faltar lutador, o jogo te leva para montar.</p>
    ${S.fasePendente?`<div class="pvp-row"><button class="pvp-btn" data-fase="${S.fasePendente}">
      ▶️ Entrar na Fase ${S.fasePendente} (${FASES[S.fasePendente-1].size}x${FASES[S.fasePendente-1].size})</button></div>`:''}
    ${mundos.map(mundo=>`<h3 style="margin-top:18px">${mundo}</h3>
      <div class="pvp-fases">${FASES.filter(f=>f.mundo===mundo).map(f=>{
        const locked=f.n>prog.desbloqueada, stars=prog.estrelas[f.n]||0;
        return `<button class="pvp-fase ${f.boss?'boss':''}" data-fase="${f.n}" ${locked?'disabled':''}>
          <b>${locked?'🔒':f.boss?'👑':'⚔️'} Fase ${f.n}</b>
          <small>${esc(f.nome)}</small>
          <small>${f.size}x${f.size} · ${f.foes.map(id=>CREATURES[id]?.emoji||'🛡️').join(' ')}</small>
          <small>${stars?'⭐'.repeat(stars):locked?'Vença a anterior':'Não vencida ainda'}</small>
        </button>`;}).join('')}</div>`).join('')}
    <div class="pvp-row"><button class="pvp-btn sec" data-a="lobby">Voltar ao lobby</button></div>
  </div>`;
}


function clanHTML(){
  const c=S.clan;
  return `<div class="pvp-card">
    <h3>🏰 Guerra dos Clãs</h3>
    ${c?`<p class="pvp-sub">Seu clã: <b>${esc(c.nome)} [${esc(c.tag)}]</b> · ${c.pontos} pontos ·
      ${c.vitorias} vitórias · ${c.totalMembros} membro(s)${c.lider?' · você é o líder 👑':''}</p>
      <p class="pvp-sub">Código de convite: <b style="color:#ffd977;font-size:20px">${esc(c.codigo)}</b>
      (envie para amigos entrarem) · Membros: ${c.membros.map(esc).join(', ')}</p>
      ${c.guerra?`<p class="pvp-sub" style="color:#ffb35a">⚔️ <b>EM GUERRA</b> contra
        ${esc(c.guerra.contra)} [${esc(c.guerra.contraTag)}] — placar
        <b>${c.guerra.placar[0]} x ${c.guerra.placar[1]}</b> (meta ${c.guerra.meta} vitórias, vale +100 pontos)</p>`
        :'<p class="pvp-sub">Sem guerra ativa. O líder pode declarar guerra a outro clã pela sigla.</p>'}
      <div class="pvp-row">
        <button class="pvp-btn danger" data-a="clanwar" ${teamReady()?'':'disabled'}>⚔️ Lutar na Guerra dos Clãs ${S.size}x${S.size}</button>
        <button class="pvp-btn sec" data-a="lobby">Montar time no lobby</button>
        <button class="pvp-btn sec" data-a="clan-leave">Sair do clã</button>
      </div>
      ${c.lider&&!c.guerra?`<div class="pvp-row">
        <input id="clan-war-tag" class="pvp-inp" maxlength="5" placeholder="SIGLA DO CLÃ INIMIGO" style="text-transform:uppercase">
        <button class="pvp-btn danger" data-a="clan-war-declare">⚔️ Declarar guerra (24h, meta 5 vitórias)</button>
      </div>`:''}`
    :`<p class="pvp-sub">Crie seu clã ou entre num existente. Vitórias ranqueadas contra outros
      clãs rendem pontos; na <b>Guerra dos Clãs</b>, o primeiro a vencer 5 batalhas em 24h ganha +100 pontos.</p>
      <div class="pvp-row">
        <input id="clan-nome" class="pvp-inp" maxlength="28" placeholder="Nome do clã" style="flex:1;min-width:160px">
        <input id="clan-tag" class="pvp-inp" maxlength="5" placeholder="SIGLA" style="text-transform:uppercase;width:110px">
        <button class="pvp-btn" data-a="clan-create">🏰 Criar clã</button>
      </div>
      <div class="pvp-row">
        <input id="clan-codigo" class="pvp-inp" maxlength="6" placeholder="CÓDIGO DO CLÃ" style="text-transform:uppercase">
        <button class="pvp-btn sec" data-a="clan-join">Entrar no clã</button>
      </div>`}
    <h3 style="margin-top:18px">🏆 Ranking de clãs</h3>
    ${(S.clanRanking||[]).length?`<table class="pvp-rank"><tr><th>#</th><th>Clã</th><th>Pontos</th><th>Vitórias</th><th>Membros</th></tr>
      ${S.clanRanking.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.nome)}</b> [${esc(r.tag)}]</td>
        <td>${r.pontos}</td><td>${r.vitorias}</td><td>${r.membros}</td></tr>`).join('')}</table>`
      :'<p class="pvp-sub">Nenhum clã ainda — crie o primeiro e faça história! 👑</p>'}
    <div class="pvp-row"><button class="pvp-btn sec" data-a="lobby">Voltar</button></div>
  </div>`;
}
function apiBase(){
  const url=serverWsUrl();
  if(url) return url.replace(/^ws/,'http').replace(/\/pvp$/,'');
  return /^https?:$/.test(location.protocol)?location.origin:'';
}
let categoria='Todos';
const grupos=['Todos','Heróis','Equipamentos','Coroas','Pacotes','Habilidades'];
function grupo(id){return grupos[/personage/.test(id)?1:id.startsWith('equip_')?2:id.startsWith('coroas_')?3:/^(habilidade|talentos)/.test(id)?5:4]}
async function carregarLoja(){
  try{
    if(!serverWsUrl())throw Error();
    const r=await fetch(apiBase()+'/api/loja',{cache:'no-store'});
    const catalogo=await r.json();if(!r.ok||!Array.isArray(catalogo.produtos))throw Error();S.loja=catalogo;
  }catch{ S.loja={pixAtivo:false,produtos:SHOP.map(({id,nome,emoji,preco,desc})=>({id,nome,emoji,preco,desc}))}; }
  render();
}
function lojaHTML(){
  const loja=S.loja;
  if(!loja) return '<div class="pvp-card">Carregando loja…</div>';
  const pix=S.pix;
  return `<div class="pvp-card">
    <p class="pvp-sub">${loja.pixAtivo?'<span class="pvp-ok">Pix disponível · Entrega após confirmação do pagamento.</span>':'<span class="pvp-warn">Catálogo para consulta · Pagamentos indisponíveis no momento.</span>'}</p>
    <div class="pvp-row">${grupos.map(g=>`<button class="compact" aria-pressed="${g===categoria}" data-grupo="${g}">${g}</button>`).join('')}</div>
    ${pix?`<div style="text-align:center;margin:16px 0">
      <p style="font-size:19px">Pague <b>R$ ${pix.preco.toFixed(2).replace('.',',')}</b> — ${esc(pix.nome)}</p>
      ${pix.qrBase64?`<img alt="QR Code Pix" style="width:min(280px,80vw);border-radius:16px;background:#fff;padding:10px"
        src="data:image/png;base64,${pix.qrBase64}">`:''}
      <div class="pvp-row" style="justify-content:center">
        <input id="pix-copia" class="pvp-inp" readonly value="${esc(pix.qrCode)}" style="flex:1;min-width:220px">
        <button class="pvp-btn" data-a="pix-copy">📋 Copiar código Pix</button>
      </div>
      <p class="pvp-sub" id="pix-status">⏳ Aguardando pagamento… a entrega acontece sozinha aqui na tela.</p>
    </div>`:''}
    <div class="pvp-fases catalogo">
      ${loja.produtos.filter(p=>categoria==='Todos'||grupo(p.id)===categoria).map(prod=>{
        const jaTem=temCompra(prod.id);
        return `<div class="pvp-fase ${prod.preco>=50?'boss':''}" style="cursor:default">
          <b>${esc(prod.emoji)} ${esc(prod.nome)}</b>
          <small>${esc(prod.desc)}</small>
          <small style="font-size:17px;color:#52e39a"><b>R$ ${prod.preco.toFixed(2).replace('.',',')}</b> no Pix</small>
          <button class="pvp-btn" style="margin-top:8px;width:100%" data-buy="${esc(prod.id)}"
            ${jaTem||!loja.pixAtivo||pix?'disabled':''}>${jaTem?'Já adquirido':!loja.pixAtivo?'Indisponível':pix?'Pix pendente':'Comprar no Pix'}</button>
        </div>`;}).join('')}
    </div>
    <p class="pvp-sub">Itens digitais para o modo PvP e expedições. Guarde o comprovante de pagamento.</p>
    <div class="pvp-row"><button class="pvp-btn sec" data-a="lobby">Voltar</button></div>
  </div>`;
}
async function comprarPix(produtoId){
  readLobbyInputs();
  const email=prompt('Seu e-mail (para o recibo do Mercado Pago):','');
  if(email===null) return;
  try{
    const r=await fetch(apiBase()+'/api/pix/criar',{method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({produtoId,token:playerToken(),nome:S.nome,email})});
    const data=await r.json();
    if(!data.ok){ alert(data.erro||'Não deu para gerar o Pix agora.'); return; }
    S.pix=data; render();
    const poll=setInterval(async()=>{
      try{
        const sr=await fetch(apiBase()+'/api/pix/status/'+data.paymentId);
        const st=await sr.json();
        if(st.status==='approved'){
          clearInterval(poll);
          aplicarEntregaLocal(st.produto,st.entrega);
          S.pix=null;
          alert('✅ Pagamento aprovado! Seu item premium foi entregue. Bom jogo, comandante! 👑');
          render();
        } else if(['rejected','cancelled','refunded'].includes(st.status)){
          clearInterval(poll); S.pix=null;
          alert('Pagamento não concluído ('+st.status+'). Nenhum valor foi entregue/cobrado por aqui.');
          render();
        }
      }catch{}
    },3000);
    setTimeout(()=>clearInterval(poll),15*60*1000);
  }catch(e){ alert('Servidor da loja indisponível agora. Tente de novo em instantes.'); }
}

function rankingHTML(){
  const rows=S.ranking||[];
  return `<div class="pvp-card"><h3>🏆 Ranking das Sete Coroas ${S.online!=null?`· ${S.online} online`:''}</h3>
  ${rows.length?`<table class="pvp-rank"><tr><th>#</th><th>Comandante</th><th>Elo</th><th>Vitórias</th><th>Patente</th></tr>
    ${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.nome)}</td><td><b>${r.elo}</b></td>
      <td>${r.v}V / ${r.d}D</td><td>${esc(r.tier)}</td></tr>`).join('')}</table>`
    :'<p class="pvp-sub">Ranking ainda vazio — vença a primeira ranqueada e seja a primeira lenda! 👑</p>'}
  <div class="pvp-row"><button class="pvp-btn sec" data-a="lobby">Voltar</button></div></div>`;
}
function render(){
  if(!root||root.hidden) return;
  let body='';
  if(S.screen==='lobby') body=lobbyHTML();
  else if(S.screen==='queue') body=`<div class="pvp-card" style="text-align:center">
    <div class="pvp-big">🔎</div><h3>Procurando oponente ${S.size}x${S.size}…</h3>
    <p class="pvp-sub">A fila aproxima jogadores de Elo parecido. Deixe esta tela aberta —
    assim que alguém entrar, a batalha começa sozinha.</p>
    <div class="pvp-row" style="justify-content:center">
      <button class="pvp-btn sec" data-a="cancel">Cancelar busca</button>
      <button class="pvp-btn sec" data-a="bot">🤖 Treinar enquanto espera</button>
    </div></div>`;
  else if(S.screen==='room') body=`<div class="pvp-card" style="text-align:center">
    <h3>Sala privada ${S.size}x${S.size} criada! Envie o código:</h3>
    <div class="pvp-code">${esc(S.roomCode)}</div>
    <p class="pvp-sub">Seu amigo abre o jogo, toca em ⚔️ PvP, escolhe ${S.size} herói(s),
    cola o código em “Entrar na sala do amigo” e a batalha começa. O código vale 10 minutos.</p>
    <div class="pvp-row" style="justify-content:center">
      <button class="pvp-btn" data-a="copy-code">📋 Copiar código</button>
      <button class="pvp-btn sec" data-a="share-code">📣 Compartilhar convite</button>
      <button class="pvp-btn sec" data-a="cancel">Fechar sala</button>
    </div></div>`;
  else if(S.screen==='battle') body=battleHTML();
  else if(S.screen==='end') body=endHTML();
  else if(S.screen==='ranking') body=rankingHTML();
  else if(S.screen==='expedicao') body=expedicaoHTML();
  else if(S.screen==='clan') body=clanHTML();
  else if(S.screen==='loja') body=lojaHTML();
  root.innerHTML=`<div class="pvp-wrap">
    <div class="pvp-top"><div><h2>${S.screen==='loja'?'Loja Pix · Sete Coroas':'⚔️ Sete Coroas — PvP Online'}</h2>
      <p class="pvp-sub">${S.screen==='loja'?'Equipamentos, personagens e recursos para suas expedições.':'Batalhas de 1×1 a 10×10 · 36 fases de expedição · Ranking por Elo'}</p></div>
      <button class="pvp-x" data-a="close" aria-label="Fechar PvP">✕</button></div>
    ${body}</div>`;
  const log=$('#pvp-log'); if(log) log.scrollTop=log.scrollHeight;
  wire();
  clearInterval(S.timerInt);
  if(S.screen==='battle'&&S.mode==='online'){
    S.timerInt=setInterval(()=>{
      const el=$('#pvp-timer'); if(!el||!S.state){clearInterval(S.timerInt);return;}
      const secs=Math.max(0,Math.ceil((S.state.deadline-Date.now())/1000));
      el.textContent=secs+'s'; el.classList.toggle('low',secs<=8);
    },500);
  }
}
function readLobbyInputs(){
  const nome=$('#pvp-nome');
  if(nome){ S.nome=nome.value.trim().slice(0,24)||'Comandante';
    localStorage.setItem('sc.pvp.nome.v1',S.nome); }
}
function wire(){
  root.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); S.size=+b.dataset.size; saveJSON('sc.pvp.size.v1',S.size);
    if(S.team.length>S.size) S.team=S.team.slice(0,S.size);
    saveJSON('sc.pvp.team.v1',S.team); render();
  });
  root.querySelectorAll('[data-filtro]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); S.filtro=b.dataset.filtro; render();
  });
  root.querySelectorAll('[data-fase]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); startFase(+b.dataset.fase);
  });
  root.querySelectorAll('[data-equip]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); const id=b.dataset.equip, slot=parseEquipId(id).def.slot;
    S.equip=S.equip.filter(x=>parseEquipId(x).def.slot!==slot&&x!==id);
    if(!b.classList.contains('on')) S.equip.push(id);
    saveJSON('sc.pvp.equip.v1',S.equip); render();
  });
  root.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); const id=b.dataset.item;
    if(S.itemsLoad.includes(id)) S.itemsLoad=S.itemsLoad.filter(x=>x!==id);
    else { if(S.itemsLoad.length>=2) S.itemsLoad.shift(); S.itemsLoad.push(id); }
    saveJSON('sc.pvp.itens.v1',S.itemsLoad); render();
  });
  root.querySelectorAll('[data-talent]').forEach(b=>b.onclick=()=>{
    readLobbyInputs(); const id=b.dataset.talent;
    S.talent=S.talent===id?null:id;
    if(S.talent) localStorage.setItem('sc.pvp.talento.v1',S.talent);
    else localStorage.removeItem('sc.pvp.talento.v1');
    render();
  });
  root.querySelectorAll('[data-item-use]').forEach(b=>b.onclick=()=>{
    S.actionMode='item:'+b.dataset.itemUse; render();
  });
  root.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{
    readLobbyInputs();
    const pr=S.presets[+b.dataset.preset]; if(!pr) return;
    S.size=pr.size; localStorage.setItem('sc.pvp.size.v1',String(S.size));
    S.team=pr.team.filter(id=>HEROES.includes(id)&&premiumLiberado(id)).slice(0,pr.size);
    saveJSON('sc.pvp.team.v1',S.team); render();
  });
  root.querySelectorAll('[data-preset-del]').forEach(b=>b.onclick=()=>{
    readLobbyInputs();
    S.presets.splice(+b.dataset.presetDel,1);
    saveJSON('sc.pvp.presets.v1',S.presets); render();
  });
  root.querySelectorAll('[data-hab]').forEach(b=>b.onclick=()=>{
    readLobbyInputs();
    S.habExtra=S.habExtra===b.dataset.hab?null:b.dataset.hab;
    if(S.habExtra) localStorage.setItem('sc.pvp.habextra.v1',S.habExtra);
    else localStorage.removeItem('sc.pvp.habextra.v1');
    render();
  });
  root.querySelectorAll('[data-grupo]').forEach(b=>b.onclick=()=>{categoria=b.dataset.grupo;render()});
  root.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>comprarPix(b.dataset.buy));
  root.querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{
    readLobbyInputs();
    const id=b.dataset.hero, i=S.team.indexOf(id);
    if(PREMIUM_CHARS[id]&&!premiumLiberado(id)){
      alert(`⭐ ${heroName(id)} é personagem premium (+${Math.round((PREMIUM_CHARS[id].mult-1)*100)}% de atributos).\nDesbloqueie na 💎 Loja Pix.`);
      S.screen='loja'; carregarLoja(); render(); return;
    }
    if(i>=0) S.team.splice(i,1);
    else if(S.team.length<S.size) S.team.push(id);
    else { S.team.shift(); S.team.push(id); }
    saveJSON('sc.pvp.team.v1',S.team); beep(520,0.06,'triangle',0.03); render();
  });
  root.querySelectorAll('[data-cell]').forEach(c=>c.onclick=()=>{
    const [x,y]=c.dataset.cell.split(',').map(Number);
    doAction({kind:'move',x,y,unitId:S.state.turnUid});
  });
  root.querySelectorAll('[data-target]').forEach(c=>c.onclick=()=>{
    if(S.actionMode.startsWith('item:'))
      doAction({kind:'item',itemId:S.actionMode.slice(5),targetId:c.dataset.target,unitId:S.state.turnUid});
    else if(S.actionMode==='skill2')
      doAction({kind:'skill2',targetId:c.dataset.target,unitId:S.state.turnUid});
    else if(S.actionMode==='skill3')
      doAction({kind:'skill3',targetId:c.dataset.target,unitId:S.state.turnUid});
    else if(S.actionMode==='habextra')
      doAction({kind:'habextra',targetId:c.dataset.target,unitId:S.state.turnUid});
    else
      doAction({kind:S.actionMode==='skill'?'skill':'attack',targetId:c.dataset.target,unitId:S.state.turnUid});
    S.actionMode='attack';
  });
  root.querySelectorAll('[data-emote]').forEach(b=>b.onclick=()=>{
    floatEmoji(b.dataset.emote);
    if(S.mode==='online') send({type:'emote',text:b.dataset.emote});
  });
  const act={
    close:()=>{ root.hidden=true; clearInterval(S.timerInt); },
    lobby:()=>{ S.screen='lobby'; S.mode=null; render(); },
    expedicao:()=>{ readLobbyInputs(); S.screen='expedicao'; render(); },
    'preset-save':()=>{ readLobbyInputs();
      if(!teamReady()){ alert('Monte o time completo primeiro.'); return; }
      const nome=($('#preset-nome')?.value||'').trim()||('Time '+(S.presets.length+1));
      S.presets=S.presets.filter(pr=>pr.nome!==nome);
      S.presets.push({nome,size:S.size,team:[...S.team]});
      saveJSON('sc.pvp.presets.v1',S.presets); render();
      alert('💾 Time "'+nome+'" salvo! Ele fica aqui para você usar quando quiser.');
    },
    'again-same':()=>{ const a=actions[S.lastMode]||actions.queue; a(); },
    'again-change':()=>{ S.screen='lobby'; render(); },
    clan:()=>{ readLobbyInputs(); S.screen='clan'; connect();
      if(S.connected) send({type:'clan_info'}); render(); },
    loja:()=>{ readLobbyInputs(); S.screen='loja'; carregarLoja(); render(); },
    'clan-create':()=>{ readLobbyInputs();
      if(!connect()){alert('Servidor PvP não configurado.');return;}
      const go=()=>send({type:'clan_create',nome:$('#clan-nome')?.value,tag:$('#clan-tag')?.value});
      if(S.connected)go(); else {const t=setInterval(()=>{if(S.connected){clearInterval(t);go();}},300);
        setTimeout(()=>clearInterval(t),8000);} },
    'clan-join':()=>{ readLobbyInputs();
      if(!connect()){alert('Servidor PvP não configurado.');return;}
      const go=()=>send({type:'clan_join',codigo:$('#clan-codigo')?.value});
      if(S.connected)go(); else {const t=setInterval(()=>{if(S.connected){clearInterval(t);go();}},300);
        setTimeout(()=>clearInterval(t),8000);} },
    'clan-leave':()=>{ if(confirm('Sair do clã?')) send({type:'clan_leave'}); },
    'clan-war-declare':()=>send({type:'clan_war',tag:$('#clan-war-tag')?.value}),
    clanwar:()=>{ readLobbyInputs(); S.lastMode='clanwar';
      if(!teamReady()){ S.screen='lobby'; render(); alert('Monte seu time primeiro.'); return; }
      if(!connect()){alert('Servidor PvP não configurado.');return;}
      const go=()=>send({type:'queue',size:S.size,team:S.team,nome:S.nome,equip:S.equip,
        items:S.itemsLoad,talent:S.talent,habExtra:S.habExtra,clanWar:true});
      if(S.connected)go(); else {const t=setInterval(()=>{if(S.connected){clearInterval(t);go();}},300);
        setTimeout(()=>clearInterval(t),8000);} },
    'pix-copy':async()=>{ try{ await navigator.clipboard.writeText($('#pix-copia')?.value||'');
      alert('Código Pix copiado! Cole no app do seu banco.'); }catch{} },
    'mode-skill3':()=>{
      if(!habPremiumLiberada()){ S.screen='loja'; carregarLoja(); render(); return; }
      const turn=S.state?.units.find(u=>u.uid===S.state.turnUid);
      if(turn&&SKILL3[turn.cls].alvo==='self'){ doAction({kind:'skill3',unitId:turn.uid}); S.actionMode='attack'; }
      else { S.actionMode='skill3'; render(); }
    },
    'mode-habextra':()=>{ S.actionMode='habextra'; render(); },
    'auto-team':()=>{ readLobbyInputs();
      S.team=[...HEROES].sort(()=>Math.random()-0.5).slice(0,S.size);
      saveJSON('sc.pvp.team.v1',S.team); render(); },
    'clear-team':()=>{ readLobbyInputs(); S.team=[]; saveJSON('sc.pvp.team.v1',S.team); render(); },
    queue:()=>{ readLobbyInputs(); S.lastMode='queue';
      if(!connect()){ toastLog(['⚠️ Configure o servidor PvP para jogar online — ou treine contra o bot.']);
        alert('Servidor PvP ainda não configurado.\n\nO dono do jogo precisa subir o servidor gratuito (guia no pacote) e colar o endereço em ⚙️ Endereço do servidor PvP, aqui nesta tela — ou em pvpUrl no config.js.\n\nEnquanto isso, o treino contra o bot funciona! 🤖');
        return; }
      const go=()=>send({type:'queue',size:S.size,team:S.team,nome:S.nome,equip:S.equip,items:S.itemsLoad,talent:S.talent,habExtra:S.habExtra});
      if(S.connected) go(); else { const t=setInterval(()=>{ if(S.connected){clearInterval(t);go();} },300);
        setTimeout(()=>clearInterval(t),8000); }
    },
    'create-room':()=>{ readLobbyInputs();
      if(!connect()){ alert('Servidor PvP ainda não configurado. Veja ⚙️ Endereço do servidor PvP nesta tela.'); return; }
      const go=()=>send({type:'create_room',size:S.size,team:S.team,nome:S.nome,equip:S.equip,items:S.itemsLoad,talent:S.talent,habExtra:S.habExtra});
      if(S.connected) go(); else { const t=setInterval(()=>{ if(S.connected){clearInterval(t);go();} },300);
        setTimeout(()=>clearInterval(t),8000); }
    },
    'join-room':()=>{ readLobbyInputs();
      const code=($('#pvp-code')?.value||'').trim().toUpperCase();
      if(code.length<4){ alert('Digite o código da sala do seu amigo.'); return; }
      if(!teamReady()){ alert(`Escolha ${S.size} herói(s) primeiro (a sala define o tamanho; se der erro, ajuste o modo para o tamanho da sala).`); return; }
      if(!connect()){ alert('Servidor PvP ainda não configurado. Veja ⚙️ Endereço do servidor PvP nesta tela.'); return; }
      const go=()=>send({type:'join_room',code,team:S.team,nome:S.nome,equip:S.equip,items:S.itemsLoad,talent:S.talent,habExtra:S.habExtra});
      if(S.connected) go(); else { const t=setInterval(()=>{ if(S.connected){clearInterval(t);go();} },300);
        setTimeout(()=>clearInterval(t),8000); }
    },
    bot:()=>{ readLobbyInputs(); S.lastMode='bot'; if(teamReady()) Bot.start([...S.team],S.size); render(); },
    'bot-again':()=>{ Bot.start([...S.team],S.size); render(); },
    cancel:()=>{ send({type:'cancel'}); S.screen='lobby'; render(); },
    ranking:()=>{ readLobbyInputs();
      if(connect()&&S.connected) send({type:'ranking'});
      else if(connect()){ const t=setInterval(()=>{ if(S.connected){clearInterval(t);send({type:'ranking'});} },300);
        setTimeout(()=>clearInterval(t),8000); }
      else { S.ranking=[]; S.screen='ranking'; render(); } },
    'copy-code':async()=>{ try{ await navigator.clipboard.writeText(S.roomCode);
        toastLog(['📋 Código copiado: '+S.roomCode]); }catch{ alert('Código da sala: '+S.roomCode); } render(); },
    'share-code':async()=>{
      const text=`⚔️ Te desafio no Sete Coroas 3D (${S.size}x${S.size})! Abra o jogo, toque em PvP e entre na sala com o código ${S.roomCode}`;
      const url=CFG.storeUrl||location.href.split(/[?#]/)[0];
      try{ if(navigator.share) await navigator.share({title:'Desafio Sete Coroas',text,url});
        else { await navigator.clipboard.writeText(text+' '+url); alert('Convite copiado! Cole onde quiser.'); } }
      catch{} },
    'save-server':()=>{ readLobbyInputs();
      const v=($('#pvp-server')?.value||'').trim().replace(/\/+$/,'');
      localStorage.setItem('sc.pvp.serverUrl.v1',v);
      if(S.ws){ try{S.ws.close();}catch{} S.ws=null; S.connected=false; }
      connect(); render(); },
    'mode-attack':()=>{ S.actionMode='attack'; render(); },
    'mode-skill':()=>{ S.actionMode='skill'; render(); },
    'mode-skill2':()=>{
      const turn=S.state?.units.find(u=>u.uid===S.state.turnUid);
      if(turn&&SKILL2[turn.cls].alvo==='self'){ doAction({kind:'skill2',unitId:turn.uid}); S.actionMode='attack'; }
      else { S.actionMode='skill2'; render(); }
    },
    potion:()=>doAction({kind:'potion',unitId:S.state.turnUid}),
    defend:()=>doAction({kind:'defend',unitId:S.state.turnUid}),
    wait:()=>doAction({kind:'wait',unitId:S.state.turnUid}),
    surrender:()=>{ if(!confirm('Desistir desta batalha?'))return;
      if(S.mode==='bot'){ Bot.finish(1,'desistência'); }
      else send({type:'surrender'}); },
    rematch:()=>send({type:'rematch'})
  };
  root.querySelectorAll('[data-a]').forEach(b=>{ if(act[b.dataset.a]) b.onclick=act[b.dataset.a]; });
}
function init(){
  const btn=document.createElement('button');
  btn.id='pvp-btn'; btn.type='button'; btn.textContent='⚔️ PvP Online';
  btn.setAttribute('aria-label','Abrir PvP online: batalhas 1x1 até 10x10 contra outros jogadores');
  document.body.appendChild(btn);
  root=document.createElement('div'); root.id='pvp-root'; root.hidden=true;
  document.body.appendChild(root);
  btn.onclick=()=>{ root.hidden=false; if(S.screen!=='battle'&&S.screen!=='end') S.screen='lobby';
    connect(); render(); };
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&root&&!root.hidden){ root.hidden=true; clearInterval(S.timerInt); }
  });
  window.addEventListener('sc:loja',()=>{
    if(['battle','queue','room'].includes(S.screen)){btn.click();return}
    root.hidden=false;root.scrollTop=0;S.screen='loja';categoria='Todos';connect();carregarLoja();render();
  });
  // convite por link ?sala=CODIGO&tamanho=N
  const q=new URLSearchParams(location.search);
  if(q.get('sala')){ root.hidden=false; connect(); render();
    setTimeout(()=>{ const inp=$('#pvp-code'); if(inp) inp.value=q.get('sala').toUpperCase(); },300); }
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
