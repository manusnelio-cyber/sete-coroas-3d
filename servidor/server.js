// ============================================================
// SETE COROAS 3D — Servidor ONLINE + PvP (etapa final)
// Zero dependências: só Node.js 18+. Um comando sobe tudo:
//   node server.js
// Serve o jogo (pasta public/) + PvP em tempo real (WebSocket)
// + fila ranqueada 1x1..10x10 + sala privada por código
// + Elo/ranking persistente + reconexão + revanche.
// O servidor é AUTORITATIVO: o cliente só envia intenções;
// dano, turno, alcance e vitória são calculados aqui (anti-cheat).
// ============================================================
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = process.env.PUBLIC_DIR ||
  (fs.existsSync(path.join(__dirname,'public','index.html'))
    ? path.join(__dirname,'public')
    : path.join(__dirname,'..','jogo')); // pacote completo: jogo/ ao lado de servidor/
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const TURN_SECONDS = 35;
const RECONNECT_SECONDS = 60;
const MAX_ROUNDS = 30;

// ---------- Heróis (mesma lista do jogo; PvP normalizado) ----------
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
const MYTHIC_CLASS = { dragao_rubro:'Mago', dragao_imperial:'Mago', lobisomem:'Assassino',
  quimera:'Mago', fenix:'Curandeiro', kitsune:'Mago', fenrir:'Guardiao', simurgh:'Curandeiro',
  minotauro:'Guardiao', esfinge:'Mago' };
const CLASSES = ['Guerreiro','Guardiao','Assassino','Arqueiro','Mago','Curandeiro'];
const CLASS_STATS = {
  Guardiao:  { hp:360, atk:34, def:19, spd:8,  range:1, move:3, skill:'Escudo Real' },
  Guerreiro: { hp:300, atk:45, def:13, spd:10, range:1, move:3, skill:'Golpe Brutal' },
  Assassino: { hp:240, atk:53, def:9,  spd:16, range:1, move:4, skill:'Execução' },
  Arqueiro:  { hp:245, atk:47, def:10, spd:13, range:3, move:3, skill:'Tiro Perfurante' },
  Mago:      { hp:230, atk:56, def:8,  spd:11, range:3, move:3, skill:'Bola de Fogo' },
  Curandeiro:{ hp:255, atk:36, def:11, spd:12, range:3, move:3, skill:'Cura Maior' }
};
function hashStr(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return h>>>0; }
function heroClass(id){ return CREATURES[id]?.cls || MYTHIC_CLASS[id] || CLASSES[hashStr(id)%CLASSES.length]; }
function heroName(id){ return CREATURES[id]?.nome || NAMES[id] || (id.charAt(0).toUpperCase()+id.slice(1)); }
function makeUnit(heroId, side, idx, cols, rows, size){
  const cls = heroClass(heroId), base = CLASS_STATS[cls], h = hashStr(heroId);
  const v = 0.94 + (h % 13) / 100; // variação ±6% fixa por herói (justo e previsível)
  const perCol = Math.ceil(size/2);
  const col = idx % 2, rowIdx = Math.floor(idx/2);
  const y = Math.min(rows-1, Math.round((rowIdx+0.5)*rows/perCol - 0.5));
  const x = side===0 ? col : cols-1-col;
  const pMult=PREMIUM_CHARS[heroId]?.mult||1;
  const maxHp = Math.round(base.hp*v*pMult);
  return { uid:'u'+side+'_'+idx, side, hero:heroId, nome:heroName(heroId), cls,
    x, y, hp:maxHp, maxHp, atk:Math.round(base.atk*v*pMult*(1+Math.max(0,size-3)*0.13)), def:base.def, spd:base.spd+(h%3),
    range:base.range, move:base.move, skill:CREATURES[heroId]?.skill || base.skill, skill2:SKILL2[cls].nome, skill3:SKILL3[cls].nome, cd:0, cd2:0, cd3:0, crit:0.15, potionPct:0.35, cdMax:3, shield:0,
    defending:false, potion:true, alive:true };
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

function boardFor(size){
  if(size<=2) return {cols:7, rows:5};
  if(size<=4) return {cols:8, rows:6};
  if(size<=6) return {cols:9, rows:7};
  if(size<=8) return {cols:10, rows:8};
  return {cols:12, rows:10};
}
const tierOf = elo => elo>=2000?'👑 Coroa Lendária':elo>=1750?'💎 Diamante':elo>=1550?'🥇 Ouro':
  elo>=1400?'🥈 Prata':elo>=1250?'🥉 Bronze':'⚔️ Recruta';

// ---------- Persistência (Elo/ranking) ----------
let DB = { players:{}, matches:[], clans:{} };
try{ if(fs.existsSync(DATA_FILE)) DB = JSON.parse(fs.readFileSync(DATA_FILE,'utf8')); }catch(e){ console.error('data.json ilegível, começando vazio'); }
DB.players=DB.players||{}; DB.matches=DB.matches||[]; DB.clans=DB.clans||{};
let saveTimer=null;
function saveDB(){ clearTimeout(saveTimer); saveTimer=setTimeout(()=>{
  try{ fs.writeFileSync(DATA_FILE, JSON.stringify(DB)); }catch(e){ console.error('salvar DB:',e.message); }
},400); }
const tokenHash = t => crypto.createHash('sha256').update(String(t)).digest('hex');
function playerRecord(token, nome){
  const k = tokenHash(token);
  if(!DB.players[k]) DB.players[k] = { nome:nome||'Comandante', elo:1200, v:0, d:0, ultimo:Date.now() };
  const p = DB.players[k];
  if(nome) p.nome = nome;
  p.ultimo = Date.now();
  return { key:k, rec:p };
}
function rankingRows(){
  return Object.values(DB.players)
    .sort((a,b)=>b.elo-a.elo || b.v-a.v).slice(0,50)
    .map(p=>({ nome:p.nome, elo:p.elo, v:p.v, d:p.d, tier:tierOf(p.elo) }));
}


// ---------- Guerra dos Clãs ----------
function clanOf(token){
  const rec=DB.players[tokenHash(token)];
  return rec?.clanId ? DB.clans[rec.clanId]||null : null;
}
function clanPublic(clan, myToken){
  if(!clan) return null;
  const guerra=clan.guerra&&clan.guerra.ate>Date.now()?{
    contra:DB.clans[clan.guerra.contra]?.nome||'?', contraTag:DB.clans[clan.guerra.contra]?.tag||'?',
    placar:clan.guerra.placar, meta:clan.guerra.meta, ate:clan.guerra.ate}:null;
  return { id:clan.id, nome:clan.nome, tag:clan.tag, pontos:clan.pontos||0,
    vitorias:clan.vitorias||0, membros:Object.values(clan.membros||{}),
    totalMembros:Object.keys(clan.membros||{}).length,
    lider:clan.lider===tokenHash(myToken||''), codigo:clan.codigo, guerra };
}
function clanRanking(){
  return Object.values(DB.clans)
    .sort((a,b)=>(b.pontos||0)-(a.pontos||0)||(b.vitorias||0)-(a.vitorias||0))
    .slice(0,50).map(c=>({nome:c.nome,tag:c.tag,pontos:c.pontos||0,
      vitorias:c.vitorias||0,membros:Object.keys(c.membros||{}).length}));
}
function clanWarPoints(m, winner){
  // Pontos de clã em partida ranqueada entre clãs diferentes.
  if(!m.ranked||winner<0) return null;
  const cA=clanOf(m.players[0].token), cB=clanOf(m.players[1].token);
  if(!cA||!cB||cA.id===cB.id) return null;
  const winClan=winner===0?cA:cB, loseClan=winner===0?cB:cA;
  let pts=m.clanWar?20:10, guerraMsg=null;
  const now=Date.now();
  const warActive=cA.guerra&&cA.guerra.contra===cB.id&&cA.guerra.ate>now;
  if(warActive){
    pts=25;
    cA.guerra.placar[winner]++; cB.guerra.placar[1-winner]++;
    guerraMsg=`⚔️ Guerra dos Clãs: ${cA.nome} ${cA.guerra.placar[0]} x ${cA.guerra.placar[1]} ${cB.nome} (meta ${cA.guerra.meta})`;
    if(cA.guerra.placar[winner]>=cA.guerra.meta){
      winClan.pontos=(winClan.pontos||0)+100;
      guerraMsg+=` — 🏆 ${winClan.nome} VENCEU A GUERRA e ganhou +100 pontos!`;
      cA.guerra=null; cB.guerra=null;
    }
  }
  winClan.pontos=(winClan.pontos||0)+pts;
  winClan.vitorias=(winClan.vitorias||0)+1;
  saveDB();
  return { clan:winClan.nome, tag:winClan.tag, pontos:pts, total:winClan.pontos, guerraMsg };
}

// ---------- WebSocket (RFC 6455, sem dependências) ----------
const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
function wsAccept(req, socket){
  const key = req.headers['sec-websocket-key'];
  if(!key){ socket.destroy(); return null; }
  const accept = crypto.createHash('sha1').update(key+WS_GUID).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n' +
    'Sec-WebSocket-Accept: '+accept+'\r\n\r\n');
  socket.setNoDelay(true);
  return new WSConn(socket);
}
class WSConn{
  constructor(socket){
    this.socket=socket; this.buf=Buffer.alloc(0); this.frags=[]; this.alive=true;
    this.onmessage=null; this.onclose=null; this.msgCount=0; this.msgWindow=Date.now();
    socket.on('data', d=>this.feed(d));
    socket.on('close', ()=>this.emitClose());
    socket.on('error', ()=>this.emitClose());
  }
  emitClose(){ if(!this.alive) return; this.alive=false; if(this.onclose) this.onclose(); }
  feed(d){
    this.buf = Buffer.concat([this.buf, d]);
    while(true){
      if(this.buf.length<2) return;
      const b0=this.buf[0], b1=this.buf[1];
      const fin=!!(b0&0x80), op=b0&0x0f, masked=!!(b1&0x80);
      let len=b1&0x7f, off=2;
      if(len===126){ if(this.buf.length<4) return; len=this.buf.readUInt16BE(2); off=4; }
      else if(len===127){ if(this.buf.length<10) return; const big=this.buf.readBigUInt64BE(2);
        if(big>1048576n){ this.close(); return; } len=Number(big); off=10; }
      if(len>1048576){ this.close(); return; }
      let mask=null;
      if(masked){ if(this.buf.length<off+4) return; mask=this.buf.slice(off,off+4); off+=4; }
      if(this.buf.length<off+len) return;
      let payload=this.buf.slice(off,off+len);
      this.buf=this.buf.slice(off+len);
      if(mask){ payload=Buffer.from(payload); for(let i=0;i<payload.length;i++) payload[i]^=mask[i%4]; }
      if(op===8){ this.sendFrame(8,Buffer.alloc(0)); this.socket.end(); this.emitClose(); return; }
      if(op===9){ this.sendFrame(10,payload); continue; }
      if(op===10){ this.lastPong=Date.now(); continue; }
      if(op===1||op===0){
        this.frags.push(payload);
        if(fin){
          const text=Buffer.concat(this.frags).toString('utf8'); this.frags=[];
          const now=Date.now();
          if(now-this.msgWindow>10000){ this.msgWindow=now; this.msgCount=0; }
          if(++this.msgCount>300){ this.close(); return; } // anti-spam
          if(this.onmessage) { try{ this.onmessage(text); }catch(e){ console.error(e); } }
        }
      }
    }
  }
  sendFrame(op, payload){
    if(!this.alive) return;
    const len=payload.length; let head;
    if(len<126){ head=Buffer.from([0x80|op, len]); }
    else if(len<65536){ head=Buffer.alloc(4); head[0]=0x80|op; head[1]=126; head.writeUInt16BE(len,2); }
    else { head=Buffer.alloc(10); head[0]=0x80|op; head[1]=127; head.writeBigUInt64BE(BigInt(len),2); }
    try{ this.socket.write(Buffer.concat([head,payload])); }catch(e){ this.emitClose(); }
  }
  send(obj){ this.sendFrame(1, Buffer.from(JSON.stringify(obj),'utf8')); }
  ping(){ this.sendFrame(9, Buffer.alloc(0)); }
  close(){ try{ this.sendFrame(8,Buffer.alloc(0)); this.socket.end(); }catch(e){} this.emitClose(); }
}

// ---------- Estado do servidor ----------
const clients = new Set();       // sessões conectadas
const queues = new Map();        // size -> [sessão]
const rooms = new Map();         // code -> {host, size, createdAt}
const matches = new Map();       // matchId -> partida
let matchSeq = 0;

function sanitizeName(n){ return String(n||'Comandante').replace(/[<>&"']/g,'').trim().slice(0,24) || 'Comandante'; }
function validTeam(team, size, rec){
  return Array.isArray(team) && team.length===size &&
    new Set(team).size===size && team.every(id=>HEROES.includes(id)) &&
    team.every(id=>!PREMIUM_CHARS[id]||temPremium(rec,id));
}
function publicState(m){
  return { matchId:m.id, size:m.size, cols:m.cols, rows:m.rows, round:m.round,
    turnUid:m.order[m.turnIdx]||null, moved:m.moved, deadline:m.deadline,
    items:m.items, itemUsed:!!m.itemUsed, rootedUid:m.rootedUid||null, habCd:m.habCd, habExtra:m.habExtra,
    units:m.units.map(u=>({...u})) };
}
function broadcastState(m, log){
  const st = publicState(m);
  m.players.forEach((p,i)=>{ if(p.session && p.session.conn.alive)
    p.session.conn.send({ type:'state', state:st, log:log||[] }); });
}
function startMatch(sA, sB, size, ranked, clanWar){
  const {cols, rows} = boardFor(size);
  const id = 'm'+(++matchSeq)+'_'+crypto.randomBytes(3).toString('hex');
  const mk = (s,side)=>({ session:s, side, nome:s.nome, team:s.team, token:s.token,
    equip:s.equip||[], items:s.itemsLoad||[], talent:s.talent||null, habPremium:temHabilidadePremium(s.rec), habExtra:s.habExtra||null,
    elo:s.rec.elo, connected:true, rematch:false, graceTimer:null });
  const m = { id, size, cols, rows, ranked:!!ranked, clanWar:!!clanWar, round:1, turnIdx:0, order:[], moved:false,
    deadline:Date.now()+TURN_SECONDS*1000, timer:null, over:false, log:[],
    players:[mk(sA,0), mk(sB,1)],
    items:[[...(sA.itemsLoad||[])],[...(sB.itemsLoad||[])]], itemUsed:false, rootedUid:null, habCd:[0,0], habExtra:[sA.habExtra||null,sB.habExtra||null],
    units:[...sA.team.map((h,i)=>applyTalent(applyEquip(makeUnit(h,0,i,cols,rows,size),sA.equip),sA.talent)),
           ...sB.team.map((h,i)=>applyTalent(applyEquip(makeUnit(h,1,i,cols,rows,size),sB.equip),sB.talent))] };
  matches.set(id,m);
  m.players.forEach(p=>{ p.session.match=m; p.session.side=p.side; p.session.queued=false; });
  newRound(m, true);
  m.players.forEach((p,i)=>{
    const opp=m.players[1-i];
    p.session.conn.send({ type:'match_start', matchId:id, you:i, size, ranked:m.ranked,
      opponent:{ nome:opp.nome, elo:opp.elo, tier:tierOf(opp.elo) },
      state:publicState(m),
      log:[`⚔️ ${m.players[0].nome} × ${m.players[1].nome} — ${size}x${size}. Que vença a melhor estratégia!`] });
  });
  armTurnTimer(m);
  return m;
}
function newRound(m, first){
  if(!first){ m.round++; m.habCd=m.habCd.map(c=>Math.max(0,c-1)); }
  m.order = m.units.filter(u=>u.alive)
    .sort((a,b)=>b.spd-a.spd || Math.random()-0.5).map(u=>u.uid);
  m.turnIdx = 0; m.moved = false;
  beginActivation(m);
}
function currentUnit(m){
  while(m.turnIdx < m.order.length){
    const u = m.units.find(x=>x.uid===m.order[m.turnIdx]);
    if(u && u.alive) return u;
    m.turnIdx++;
  }
  return null;
}
function beginActivation(m){
  const u = currentUnit(m);
  if(!u) return;
  u.defending = false;
  if(u.cd>0) u.cd--; if(u.cd2>0) u.cd2--; if(u.cd3>0) u.cd3--;
  m.moved = false; m.itemUsed = false;
  m.rootedUid = u.rooted ? u.uid : null; u.rooted = false;
  m.deadline = Date.now()+TURN_SECONDS*1000;
}
function armTurnTimer(m){
  clearTimeout(m.timer);
  if(m.over) return;
  m.timer = setTimeout(()=>{
    if(m.over) return;
    const u = currentUnit(m);
    advance(m, [u?`⏰ ${u.nome} demorou demais e perdeu a vez.`:'— Nova rodada —']);
  }, TURN_SECONDS*1000+250);
}
function advance(m, log){
  if(checkEnd(m, log)) return;
  m.turnIdx++;
  while(m.turnIdx < m.order.length &&
        !m.units.find(x=>x.uid===m.order[m.turnIdx])?.alive) m.turnIdx++;
  if(m.turnIdx >= m.order.length){
    if(m.round >= MAX_ROUNDS){ endByHp(m, log); return; }
    newRound(m);
    log.push(`— Rodada ${m.round} —`);
  } else beginActivation(m);
  broadcastState(m, log);
  armTurnTimer(m);
}
function sideAlive(m, side){ return m.units.some(u=>u.side===side && u.alive); }
function checkEnd(m, log){
  const a=sideAlive(m,0), b=sideAlive(m,1);
  if(a && b) return false;
  finishMatch(m, a?0:(b?1:-1), 'eliminação', log);
  return true;
}
function endByHp(m, log){
  const pct = s=>{ const us=m.units.filter(u=>u.side===s);
    return us.reduce((t,u)=>t+Math.max(0,u.hp),0)/us.reduce((t,u)=>t+u.maxHp,0); };
  const pa=pct(0), pb=pct(1);
  finishMatch(m, pa===pb?-1:(pa>pb?0:1), 'limite de rodadas (mais vida restante)', log);
}
function finishMatch(m, winner, reason, log){
  if(m.over) return;
  m.over = true; clearTimeout(m.timer);
  const [p0,p1] = m.players;
  let deltas=[0,0];
  if(m.ranked && winner>=0){
    const exp0 = 1/(1+Math.pow(10,(p1.elo-p0.elo)/400));
    const d0 = Math.round(32*((winner===0?1:0)-exp0));
    deltas=[d0,-d0];
    m.players.forEach((p,i)=>{
      const {rec} = playerRecord(p.token, p.nome);
      rec.elo = Math.max(100, rec.elo + deltas[i]);
      if(i===winner) rec.v++; else rec.d++;
      p.elo = rec.elo; if(p.session) p.session.rec = rec;
    });
    saveDB();
  }
  const clanPts=clanWarPoints(m,winner);
  if(clanPts?.guerraMsg) (log=log||[]).push(clanPts.guerraMsg);
  DB.matches.push({ em:Date.now(), size:m.size, ranked:m.ranked, winner,
    nomes:[p0.nome,p1.nome], reason });
  if(DB.matches.length>500) DB.matches = DB.matches.slice(-500);
  saveDB();
  const st = publicState(m);
  m.players.forEach((p,i)=>{
    if(p.session && p.session.conn.alive) p.session.conn.send({
      type:'match_end', matchId:m.id, winner, reason, state:st, log:log||[],
      eloDelta:deltas[i], elo:p.elo, tier:tierOf(p.elo), clanPts });
  });
  // mantém a partida 3 min para revanche/reconexão tardia
  setTimeout(()=>{ matches.delete(m.id);
    m.players.forEach(p=>{ if(p.session && p.session.match===m) p.session.match=null; });
  }, 180000);
}
function dealDamage(m, attacker, target, mult, log, opts={}){
  const variance = 0.9 + Math.random()*0.2;
  const crit = !opts.noCrit && Math.random()<(attacker.crit||0.15);
  const defEff = opts.ignoreDef ? 0 : target.def*(target.defending?2.2:1);
  if(opts.skill) mult*=1+(attacker.skillDmgPct||0);
  if(m.round>12) mult*=1+(m.round-12)*0.18; // morte súbita: sem empate infinito
  let dmg = Math.round(attacker.atk*mult*variance*(crit?1.5:1)*100/(100+defEff));
  dmg = Math.max(1,dmg);
  let absorbed=0;
  if(target.shield>0){ absorbed=Math.min(target.shield,dmg); target.shield-=absorbed; dmg-=absorbed; }
  target.hp -= dmg;
  log.push(`${crit?'💥 CRÍTICO! ':''}${attacker.nome} causou ${dmg+absorbed} de dano em ${target.nome}` +
    (absorbed?` (${absorbed} absorvido pelo escudo)`:'') + (target.hp<=0?` — ${target.nome} caiu! ☠️`:''));
  if(target.hp<=0){
    if(target.revive){ target.revive=false; target.hp=Math.round(target.maxHp*0.3);
      log.push(`🔥 ${target.nome} renasceu das cinzas com ${target.hp} de vida (Coração de Fênix)!`); }
    else { target.hp=0; target.alive=false; }
  }
  return dmg+absorbed;
}
const dist = (a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);

function applyAction(session, act){
  const m = session.match;
  if(!m || m.over) return session.conn.send({type:'error',msg:'Nenhuma partida ativa.'});
  const u = currentUnit(m);
  if(!u || u.side!==session.side)
    return session.conn.send({type:'error',msg:'Não é a sua vez.'});
  if(act.unitId && act.unitId!==u.uid)
    return session.conn.send({type:'error',msg:'Unidade fora de turno.'});
  const log=[];
  const target = act.targetId ? m.units.find(x=>x.uid===act.targetId) : null;

  if(act.kind==='move'){
    if(m.moved) return session.conn.send({type:'error',msg:'Já se moveu nesta ativação.'});
    if(m.rootedUid===u.uid) return session.conn.send({type:'error',msg:'❄️ Congelado pela Nevasca: não pode se mover nesta vez.'});
    const x=+act.x, y=+act.y;
    if(!(x>=0&&x<m.cols&&y>=0&&y<m.rows)) return session.conn.send({type:'error',msg:'Casa fora do tabuleiro.'});
    if(Math.abs(x-u.x)+Math.abs(y-u.y)>u.move) return session.conn.send({type:'error',msg:'Longe demais para mover.'});
    if(m.units.some(o=>o.alive&&o.x===x&&o.y===y)) return session.conn.send({type:'error',msg:'Casa ocupada.'});
    u.x=x; u.y=y; m.moved=true;
    log.push(`👣 ${u.nome} avançou.`);
    broadcastState(m, log); armTurnTimer(m); return;
  }
  if(act.kind==='attack' || act.kind==='skill'){
    const isSkill = act.kind==='skill';
    if(isSkill && u.cd>0) return session.conn.send({type:'error',msg:`Habilidade recarregando (${u.cd}).`});
    if(u.cls==='Curandeiro' && isSkill){
      if(!target || !target.alive || target.side!==u.side)
        return session.conn.send({type:'error',msg:'Escolha um aliado para curar.'});
      if(dist(u,target)>u.range+1) return session.conn.send({type:'error',msg:'Aliado fora de alcance.'});
      const heal=Math.round((120+u.atk*0.6)*(1+(u.healPct||0)));
      target.hp=Math.min(target.maxHp,target.hp+heal);
      target.shield+=30; u.cd=u.cdMax||3;
      log.push(`✨ ${u.nome} usou Cura Maior em ${target.nome}: +${heal} de vida e +30 de escudo.`);
      return advance(m, log);
    }
    if(u.cls==='Guardiao' && isSkill){
      const t = (target && target.alive && target.side===u.side) ? target : u;
      if(dist(u,t)>2) return session.conn.send({type:'error',msg:'Aliado fora de alcance.'});
      t.shield+=90; u.cd=u.cdMax||3;
      log.push(`🛡️ ${u.nome} usou Escudo Real em ${t.nome}: +90 de escudo.`);
      return advance(m, log);
    }
    if(!target || !target.alive || target.side===u.side)
      return session.conn.send({type:'error',msg:'Escolha um inimigo válido.'});
    if(dist(u,target)>u.range) return session.conn.send({type:'error',msg:'Inimigo fora de alcance. Mova-se antes.'});
    if(isSkill){
      u.cd=u.cdMax||3;
      if(u.cls==='Guerreiro'){ log.push(`⚔️ ${u.nome} usou Golpe Brutal!`); dealDamage(m,u,target,1.65,log,{skill:true}); }
      else if(u.cls==='Assassino'){ const mult=target.hp<target.maxHp*0.5?1.9:1.35;
        log.push(`🗡️ ${u.nome} usou Execução!`); dealDamage(m,u,target,mult,log,{skill:true}); }
      else if(u.cls==='Arqueiro'){ log.push(`🏹 ${u.nome} usou Tiro Perfurante!`);
        dealDamage(m,u,target,1.45,log,{ignoreDef:true,skill:true}); }
      else if(u.cls==='Mago'){ log.push(`🔥 ${u.nome} usou Bola de Fogo!`);
        dealDamage(m,u,target,1.5,log,{skill:true});
        m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
          .forEach(o=>dealDamage(m,u,o,0.6,log,{noCrit:true,skill:true})); }
      else dealDamage(m,u,target,1.5,log,{skill:true});
    } else {
      dealDamage(m,u,target,1,log);
    }
    return advance(m, log);
  }

  if(act.kind==='item'){
    const item=ITEMS[act.itemId];
    const inv=m.items[session.side];
    if(!item||!inv.includes(act.itemId))
      return session.conn.send({type:'error',msg:'Item não está na sua mochila.'});
    if(m.itemUsed) return session.conn.send({type:'error',msg:'Só 1 item por ativação.'});
    if(!target||!target.alive) return session.conn.send({type:'error',msg:'Escolha um alvo válido.'});
    if(item.alvo==='inimigo'&&target.side===u.side)
      return session.conn.send({type:'error',msg:'Este item é para um inimigo.'});
    if(item.alvo==='aliado'&&target.side!==u.side)
      return session.conn.send({type:'error',msg:'Este item é para um aliado.'});
    if(dist(u,target)>4) return session.conn.send({type:'error',msg:'Alvo longe demais para o item (alcance 4).'});
    inv.splice(inv.indexOf(act.itemId),1); m.itemUsed=true;
    const baseDmg=(item.valor||60)+m.size*2;
    if(item.efeito&&!['bomba_fogo','pergaminho_raio','elixir_vida','cristal_escudo','eter','tonico_guerra'].includes(act.itemId)){
      log.push(`${item.emoji} ${u.nome} usou ${item.nome} em ${target.nome}!`);
      if(item.efeito==='dano') dealDamage(m,{...u,atk:baseDmg,crit:0},target,1,log,{noCrit:true});
      else if(item.efeito==='dano_area'){
        dealDamage(m,{...u,atk:baseDmg,crit:0},target,1,log,{noCrit:true});
        m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
          .forEach(o=>dealDamage(m,{...u,atk:baseDmg,crit:0},o,0.6,log,{noCrit:true}));
      } else if(item.efeito==='cura'){
        const heal=Math.round(item.valor*(1+(u.healPct||0)));
        target.hp=Math.min(target.maxHp,target.hp+heal);
        log.push(`✨ ${target.nome} recuperou ${heal} de vida.`);
      } else if(item.efeito==='escudo'){ target.shield+=item.valor;
        log.push(`🛡️ ${target.nome} ganhou ${item.valor} de escudo.`);
      } else if(item.efeito==='buff'){ target.atk=Math.round(target.atk*(1+item.valor/100));
        log.push(`🔥 ${target.nome} ganhou +${item.valor}% de ataque!`);
      } else if(item.efeito==='eter'){ target.cd=0; target.cd2=0; target.cd3=0; }
      if(checkEnd(m,log)) return;
      broadcastState(m,log); armTurnTimer(m); return;
    }
    if(act.itemId==='bomba_fogo'){
      log.push(`💣 ${u.nome} lançou Bomba de Fogo em ${target.nome}!`);
      const fake={...u,atk:baseDmg,crit:0};
      dealDamage(m,fake,target,1,log,{noCrit:true});
      m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
        .forEach(o=>dealDamage(m,fake,o,0.6,log,{noCrit:true}));
    } else if(act.itemId==='pergaminho_raio'){
      log.push(`⚡ ${u.nome} leu o Pergaminho de Raio em ${target.nome}!`);
      dealDamage(m,{...u,atk:baseDmg+30,crit:0},target,1,log,{noCrit:true,ignoreDef:true});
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
    if(checkEnd(m,log)) return;
    broadcastState(m,log); armTurnTimer(m); return;
  }
  if(act.kind==='skill2'){
    if(u.cd2>0) return session.conn.send({type:'error',msg:`2ª habilidade recarregando (${u.cd2}).`});
    const sk=SKILL2[u.cls];
    const useCd=()=>{ u.cd2=(u.cdMax||3)+1; };
    if(sk.alvo==='self'){
      useCd();
      if(u.cls==='Guardiao'){
        log.push(`🌋 ${u.nome} usou Terremoto!`);
        const foes=m.units.filter(o=>o.alive&&o.side!==u.side&&dist(o,u)===1);
        if(!foes.length) log.push('…mas não havia inimigo ao redor.');
        foes.forEach(o=>dealDamage(m,u,o,0.85,log,{skill:true}));
      } else { // Guerreiro
        u.atk=Math.round(u.atk*1.2);
        log.push(`📣 ${u.nome} usou Grito de Guerra: +20% de ataque!`);
      }
      return advance(m,log);
    }
    if(!target||!target.alive) return session.conn.send({type:'error',msg:'Escolha um alvo válido.'});
    if(sk.alvo==='inimigo'&&target.side===u.side)
      return session.conn.send({type:'error',msg:'Escolha um inimigo.'});
    if(sk.alvo==='aliado'&&target.side!==u.side)
      return session.conn.send({type:'error',msg:'Escolha um aliado.'});
    const range=u.range+(u.cls==='Arqueiro'?1:0)+(u.cls==='Curandeiro'?1:0);
    if(dist(u,target)>range) return session.conn.send({type:'error',msg:'Alvo fora de alcance.'});
    useCd();
    if(u.cls==='Assassino'){
      log.push(`🩸 ${u.nome} usou Sangramento em ${target.nome}!`);
      dealDamage(m,u,target,1.3,log,{skill:true});
      if(target.alive){ target.def=Math.max(0,target.def-4);
        log.push(`🩸 ${target.nome} perdeu 4 de defesa permanentemente.`); }
    } else if(u.cls==='Arqueiro'){
      log.push(`🌧️ ${u.nome} usou Chuva de Flechas!`);
      dealDamage(m,u,target,0.85,log,{skill:true});
      m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
        .forEach(o=>dealDamage(m,u,o,0.55,log,{noCrit:true,skill:true}));
    } else if(u.cls==='Mago'){
      log.push(`❄️ ${u.nome} usou Nevasca em ${target.nome}!`);
      dealDamage(m,u,target,1.05,log,{skill:true});
      if(target.alive){ target.rooted=true;
        log.push(`❄️ ${target.nome} congelou: não se move na próxima vez.`); }
    } else if(u.cls==='Curandeiro'){
      const heal=Math.round(60*(1+(u.healPct||0)));
      target.hp=Math.min(target.maxHp,target.hp+heal); target.shield+=60; target.rooted=false;
      log.push(`🕊️ ${u.nome} abençoou ${target.nome}: +${heal} de vida e +60 de escudo.`);
    }
    return advance(m,log);
  }

  if(act.kind==='skill3'){
    const player=m.players[session.side];
    if(!player.habPremium)
      return session.conn.send({type:'error',msg:'🌟 Habilidade premium: desbloqueie na Loja Pix.'});
    if(u.cd3>0) return session.conn.send({type:'error',msg:`Habilidade premium recarregando (${u.cd3}).`});
    const sk=SKILL3[u.cls];
    const useCd=()=>{u.cd3=5;};
    if(sk.alvo==='self'){
      useCd();
      if(u.cls==='Guardiao'){
        m.units.filter(o=>o.alive&&o.side===u.side).forEach(o=>o.shield+=150);
        log.push(`🏰 ${u.nome} usou Muralha das Sete Coroas: +150 de escudo em todo o time!`);
      } else { // Curandeiro
        m.units.filter(o=>o.alive&&o.side===u.side).forEach(o=>{
          o.hp=Math.min(o.maxHp,o.hp+Math.round(200*(1+(u.healPct||0))));});
        log.push(`🌟 ${u.nome} usou Ressurreição: +200 de vida em todo o time!`);
      }
      return advance(m,log);
    }
    if(!target||!target.alive||target.side===u.side)
      return session.conn.send({type:'error',msg:'Escolha um inimigo.'});
    if(dist(u,target)>u.range+1) return session.conn.send({type:'error',msg:'Inimigo fora de alcance.'});
    useCd();
    if(u.cls==='Guerreiro'){
      log.push(`🔥 ${u.nome} usou Fúria Lendária em ${target.nome}!`);
      dealDamage(m,u,target,2.4,log,{skill:true});
    } else if(u.cls==='Assassino'){
      log.push(`💀 ${u.nome} usou Morte Silenciosa em ${target.nome}!`);
      dealDamage(m,{...u,crit:1},target,2.2,log,{skill:true});
    } else if(u.cls==='Arqueiro'){
      log.push(`🌠 ${u.nome} usou Chuva de Mil Flechas!`);
      m.units.filter(o=>o.alive&&o.side!==u.side)
        .forEach(o=>dealDamage(m,u,o,o===target?1.1:0.7,log,{skill:true}));
    } else if(u.cls==='Mago'){
      log.push(`☄️ ${u.nome} invocou um Meteoro sobre ${target.nome}!`);
      dealDamage(m,u,target,2.0,log,{skill:true});
      m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
        .forEach(o=>dealDamage(m,u,o,1.0,log,{noCrit:true,skill:true}));
    }
    return advance(m,log);
  }

  if(act.kind==='habextra'){
    const hab=HAB_POR_ID[m.habExtra[session.side]];
    if(!hab) return session.conn.send({type:'error',msg:'Escolha uma habilidade extra no lobby (120 grátis).'});
    if(m.habCd[session.side]>0)
      return session.conn.send({type:'error',msg:`Habilidade extra recarregando (${m.habCd[session.side]} rodada(s)).`});
    if(!target||!target.alive) return session.conn.send({type:'error',msg:'Escolha um alvo válido.'});
    if(hab.alvo==='inimigo'&&target.side===u.side)
      return session.conn.send({type:'error',msg:'Esta habilidade é para um inimigo.'});
    if(hab.alvo==='aliado'&&target.side!==u.side)
      return session.conn.send({type:'error',msg:'Esta habilidade é para um aliado.'});
    if(dist(u,target)>u.range+1) return session.conn.send({type:'error',msg:'Alvo fora de alcance.'});
    m.habCd[session.side]=3;
    log.push(`${hab.emoji} ${u.nome} usou ${hab.nome}!`);
    if(hab.efeito==='dano') dealDamage(m,u,target,hab.valor,log,{skill:true});
    else if(hab.efeito==='dano_area'){
      dealDamage(m,u,target,hab.valor,log,{skill:true});
      m.units.filter(o=>o.alive&&o.side!==u.side&&o!==target&&dist(o,target)===1)
        .forEach(o=>dealDamage(m,u,o,hab.valor*0.55,log,{noCrit:true,skill:true}));
    } else if(hab.efeito==='cura'){
      const heal=Math.round(hab.valor*(1+(u.healPct||0)));
      target.hp=Math.min(target.maxHp,target.hp+heal);
      log.push(`✨ ${target.nome} recuperou ${heal} de vida.`);
    } else if(hab.efeito==='escudo'){
      target.shield+=hab.valor;
      log.push(`🛡️ ${target.nome} ganhou ${hab.valor} de escudo.`);
    } else if(hab.efeito==='buff'){
      target.atk=Math.round(target.atk*(1+hab.valor/100));
      log.push(`🔥 ${target.nome} ganhou +${hab.valor}% de ataque!`);
    }
    return advance(m,log);
  }
  if(act.kind==='potion'){
    if(!u.potion) return session.conn.send({type:'error',msg:'Poção já usada.'});
    if(u.hp>=u.maxHp) return session.conn.send({type:'error',msg:'Vida já está cheia.'});
    u.potion=false; const heal=Math.round(u.maxHp*(u.potionPct||0.35));
    u.hp=Math.min(u.maxHp,u.hp+heal);
    log.push(`🧪 ${u.nome} usou a poção: +${heal} de vida.`);
    return advance(m, log);
  }
  if(act.kind==='defend'){ u.defending=true; log.push(`🛡️ ${u.nome} entrou em defesa.`); return advance(m, log); }
  if(act.kind==='wait'){ log.push(`⏳ ${u.nome} esperou.`); return advance(m, log); }
  session.conn.send({type:'error',msg:'Ação desconhecida.'});
}

// ---------- Fila / salas ----------
function tryMatchmake(key){
  const size=parseInt(key,10), clanWar=String(key).endsWith('c');
  const q = queues.get(key)||[];
  // remove desconectados
  for(let i=q.length-1;i>=0;i--) if(!q[i].conn.alive) q.splice(i,1);
  while(q.length>=2){
    const a=q[0];
    let bestIdx=1, bestDiff=Infinity;
    const waitS=(Date.now()-a.queuedAt)/1000;
    const windowElo = 150 + waitS*25; // janela de Elo abre com o tempo
    const aClan=clanOf(a.token);
    for(let i=1;i<q.length;i++){
      if(clanWar){ const c=clanOf(q[i].token);
        if(!aClan||!c||c.id===aClan.id) continue; }
      const diff=Math.abs(q[i].rec.elo-a.rec.elo);
      if(diff<bestDiff){ bestDiff=diff; bestIdx=i; }
    }
    if(bestIdx===1&&clanWar){ const c=clanOf(q[1]?.token);
      if(!aClan||!c||c.id===aClan.id) break; }
    if(bestDiff>windowElo && waitS<20) break;
    const b=q.splice(bestIdx,1)[0]; q.shift();
    startMatch(a,b,size,true,clanWar);
  }
  queues.set(key,q);
}
setInterval(()=>{ for(const size of queues.keys()) tryMatchmake(size); },2000);
setInterval(()=>{ // limpa salas velhas
  const now=Date.now();
  for(const [code,r] of rooms) if(now-r.createdAt>10*60*1000 || !r.host.conn.alive) rooms.delete(code);
},30000);
setInterval(()=>{ for(const s of clients) if(s.conn.alive) s.conn.ping(); },30000);

function leaveQueue(session){
  for(const [size,q] of queues){
    const i=q.indexOf(session); if(i>=0) q.splice(i,1);
  }
  session.queued=false;
}
function onlineCount(){ let n=0; for(const s of clients) if(s.conn.alive) n++; return n; }

// ---------- Sessões ----------
function handleMessage(session, raw){
  let msg; try{ msg=JSON.parse(raw); }catch(e){ return; }
  const send=o=>session.conn.send(o);
  switch(msg.type){
    case 'hello': {
      session.token = String(msg.token||'').slice(0,200);
      if(session.token.length<12) session.token = 'sc_'+crypto.randomBytes(16).toString('hex');
      session.nome = sanitizeName(msg.nome);
      const {rec} = playerRecord(session.token, session.nome);
      session.rec = rec;
      send({ type:'welcome', nome:session.nome, elo:rec.elo, tier:tierOf(rec.elo),
        v:rec.v, d:rec.d, online:onlineCount(),
        clan:clanPublic(clanOf(session.token),session.token),
        compras:rec.compras||[] });
      // reconexão em partida ativa
      for(const m of matches.values()){
        if(m.over) continue;
        const p=m.players.find(pl=>pl.token===session.token);
        if(p && !p.connected){
          clearTimeout(p.graceTimer); p.connected=true; p.session=session;
          session.match=m; session.side=p.side;
          const opp=m.players[1-p.side];
          send({ type:'match_start', matchId:m.id, you:p.side, size:m.size, ranked:m.ranked,
            opponent:{ nome:opp.nome, elo:opp.elo, tier:tierOf(opp.elo) },
            state:publicState(m), log:['🔌 Você reconectou à partida!'] });
          if(opp.session) opp.session.conn.send({type:'opponent_back'});
          armTurnTimer(m);
          break;
        }
      }
      break;
    }
    case 'queue': {
      if(!session.rec) return send({type:'error',msg:'Conecte primeiro.'});
      const size=+msg.size;
      if(!(size>=1&&size<=10)) return send({type:'error',msg:'Modo deve ser de 1x1 a 10x10.'});
      session.nome=sanitizeName(msg.nome||session.nome);
      if(!validTeam(msg.team,size,session.rec)) return send({type:'error',msg:`Escolha ${size} herói(s) diferente(s).`});
      if(!validEquip(msg.equip||[])||!validItems(msg.items||[])||(msg.talent&&!TALENTS[msg.talent]))
        return send({type:'error',msg:'Equipamentos/itens/talento inválidos.'});
      if(msg.clanWar&&!clanOf(session.token))
        return send({type:'error',msg:'Entre num clã primeiro para lutar na Guerra dos Clãs.'});
      leaveQueue(session);
      session.team=msg.team; session.equip=msg.equip||[]; session.itemsLoad=msg.items||[];
      session.talent=msg.talent||null; session.habExtra=HAB_POR_ID[msg.habExtra]?msg.habExtra:null; session.queued=true; session.queuedAt=Date.now();
      const qkey=msg.clanWar?size+'c':String(size);
      if(!queues.has(qkey)) queues.set(qkey,[]);
      queues.get(qkey).push(session);
      send({ type:'queued', size, clanWar:!!msg.clanWar, online:onlineCount(),
        naFila:queues.get(qkey).length });
      tryMatchmake(qkey);
      break;
    }
    case 'create_room': {
      if(!session.rec) return send({type:'error',msg:'Conecte primeiro.'});
      const size=+msg.size;
      if(!(size>=1&&size<=10)) return send({type:'error',msg:'Modo deve ser de 1x1 a 10x10.'});
      session.nome=sanitizeName(msg.nome||session.nome);
      if(!validTeam(msg.team,size,session.rec)) return send({type:'error',msg:`Escolha ${size} herói(s) diferente(s).`});
      if(!validEquip(msg.equip||[])||!validItems(msg.items||[])||(msg.talent&&!TALENTS[msg.talent]))
        return send({type:'error',msg:'Equipamentos/itens/talento inválidos.'});
      leaveQueue(session);
      session.team=msg.team; session.equip=msg.equip||[]; session.itemsLoad=msg.items||[];
      session.talent=msg.talent||null; session.habExtra=HAB_POR_ID[msg.habExtra]?msg.habExtra:null;
      let code; do{ code=crypto.randomBytes(3).toString('hex').toUpperCase(); }while(rooms.has(code));
      rooms.set(code,{ host:session, size, createdAt:Date.now() });
      session.roomCode=code;
      send({ type:'room', code, size });
      break;
    }
    case 'join_room': {
      if(!session.rec) return send({type:'error',msg:'Conecte primeiro.'});
      const code=String(msg.code||'').trim().toUpperCase();
      const room=rooms.get(code);
      if(!room || !room.host.conn.alive){ rooms.delete(code);
        return send({type:'error',msg:'Sala não encontrada ou expirada. Confira o código.'}); }
      if(room.host===session) return send({type:'error',msg:'Você já está nesta sala. Envie o código para o amigo.'});
      session.nome=sanitizeName(msg.nome||session.nome);
      if(!validTeam(msg.team,room.size,session.rec))
        return send({type:'error',msg:`Esta sala é ${room.size}x${room.size}: escolha ${room.size} herói(s).`});
      if(!validEquip(msg.equip||[])||!validItems(msg.items||[])||(msg.talent&&!TALENTS[msg.talent]))
        return send({type:'error',msg:'Equipamentos/itens/talento inválidos.'});
      leaveQueue(session);
      session.team=msg.team; session.equip=msg.equip||[]; session.itemsLoad=msg.items||[];
      session.talent=msg.talent||null; session.habExtra=HAB_POR_ID[msg.habExtra]?msg.habExtra:null;
      rooms.delete(code);
      startMatch(room.host, session, room.size, false); // sala privada não vale Elo
      break;
    }
    case 'cancel': {
      leaveQueue(session);
      if(session.roomCode){ rooms.delete(session.roomCode); session.roomCode=null; }
      send({ type:'cancelled' });
      break;
    }
    case 'action': applyAction(session, msg.action||{}); break;
    case 'surrender': {
      const m=session.match;
      if(m && !m.over) finishMatch(m, 1-session.side, 'desistência',
        [`🏳️ ${session.nome} desistiu.`]);
      break;
    }
    case 'rematch': {
      const m=session.match;
      if(!m || !m.over) break;
      const p=m.players[session.side]; p.rematch=true;
      const opp=m.players[1-session.side];
      if(opp.rematch && opp.session && opp.session.conn.alive){
        const sA=opp.session, sB=session; // troca os lados
        m.players.forEach(pl=>{ if(pl.session) pl.session.match=null; });
        startMatch(sA,sB,m.size,m.ranked);
      } else if(opp.session && opp.session.conn.alive){
        opp.session.conn.send({ type:'rematch_offer' });
        send({ type:'rematch_wait' });
      }
      break;
    }
    case 'emote': {
      const m=session.match; if(!m) break;
      const allowed=['👑','⚔️','😂','🔥','👏','😱','🤝','💀'];
      const text=allowed.includes(msg.text)?msg.text:'👑';
      const now=Date.now();
      if(now-(session.lastEmote||0)<1500) break;
      session.lastEmote=now;
      m.players.forEach(p=>{ if(p.session&&p.session.conn.alive)
        p.session.conn.send({type:'emote', from:session.nome, text}); });
      break;
    }

    case 'clan_info': {
      send({ type:'clan_info', clan:clanPublic(clanOf(session.token),session.token),
        ranking:clanRanking() });
      break;
    }
    case 'clan_create': {
      if(!session.rec) return send({type:'error',msg:'Conecte primeiro.'});
      if(clanOf(session.token)) return send({type:'error',msg:'Você já está num clã. Saia dele primeiro.'});
      const nome=sanitizeName(msg.nome).slice(0,28);
      const tag=String(msg.tag||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase().slice(0,5);
      if(nome.length<3||tag.length<2) return send({type:'error',msg:'Nome do clã (3+ letras) e sigla (2-5 letras) obrigatórios.'});
      if(Object.values(DB.clans).some(c=>c.tag===tag))
        return send({type:'error',msg:'Já existe um clã com essa sigla. Escolha outra.'});
      const id='clan_'+crypto.randomBytes(6).toString('hex');
      const codigo=crypto.randomBytes(3).toString('hex').toUpperCase();
      DB.clans[id]={ id, nome, tag, codigo, lider:tokenHash(session.token),
        membros:{[tokenHash(session.token)]:session.nome}, pontos:0, vitorias:0,
        guerra:null, criadoEm:Date.now() };
      session.rec.clanId=id; saveDB();
      send({ type:'clan_info', clan:clanPublic(DB.clans[id],session.token), ranking:clanRanking(),
        aviso:`🏰 Clã ${nome} [${tag}] criado! Código de convite: ${codigo}` });
      break;
    }
    case 'clan_join': {
      if(!session.rec) return send({type:'error',msg:'Conecte primeiro.'});
      if(clanOf(session.token)) return send({type:'error',msg:'Você já está num clã. Saia dele primeiro.'});
      const codigo=String(msg.codigo||'').trim().toUpperCase();
      const clan=Object.values(DB.clans).find(c=>c.codigo===codigo);
      if(!clan) return send({type:'error',msg:'Código de clã não encontrado.'});
      if(Object.keys(clan.membros).length>=50) return send({type:'error',msg:'Clã lotado (50 membros).'});
      clan.membros[tokenHash(session.token)]=session.nome;
      session.rec.clanId=clan.id; saveDB();
      send({ type:'clan_info', clan:clanPublic(clan,session.token), ranking:clanRanking(),
        aviso:`🏰 Você entrou no clã ${clan.nome} [${clan.tag}]!` });
      break;
    }
    case 'clan_leave': {
      const clan=clanOf(session.token);
      if(!clan) return send({type:'error',msg:'Você não está num clã.'});
      delete clan.membros[tokenHash(session.token)];
      session.rec.clanId=null;
      if(Object.keys(clan.membros).length===0) delete DB.clans[clan.id];
      else if(clan.lider===tokenHash(session.token))
        clan.lider=Object.keys(clan.membros)[0];
      saveDB();
      send({ type:'clan_info', clan:null, ranking:clanRanking(), aviso:'Você saiu do clã.' });
      break;
    }
    case 'clan_war': {
      const clan=clanOf(session.token);
      if(!clan) return send({type:'error',msg:'Entre num clã primeiro.'});
      if(clan.lider!==tokenHash(session.token))
        return send({type:'error',msg:'Só o líder do clã pode declarar guerra.'});
      const tag=String(msg.tag||'').replace(/[^A-Za-z0-9]/g,'').toUpperCase();
      const alvo=Object.values(DB.clans).find(c=>c.tag===tag);
      if(!alvo||alvo.id===clan.id) return send({type:'error',msg:'Clã alvo não encontrado (confira a sigla).'});
      if(clan.guerra&&clan.guerra.ate>Date.now())
        return send({type:'error',msg:'Seu clã já está em guerra.'});
      if(alvo.guerra&&alvo.guerra.ate>Date.now())
        return send({type:'error',msg:'Esse clã já está em guerra com outro.'});
      const ate=Date.now()+24*3600*1000, meta=5;
      clan.guerra={contra:alvo.id,placar:[0,0],meta,ate};
      alvo.guerra={contra:clan.id,placar:[0,0],meta,ate};
      saveDB();
      send({ type:'clan_info', clan:clanPublic(clan,session.token), ranking:clanRanking(),
        aviso:`⚔️ GUERRA DECLARADA: ${clan.nome} x ${alvo.nome}! Primeiro clã a vencer ${meta} batalhas ranqueadas entre membros em 24h ganha +100 pontos.` });
      break;
    }
    case 'ranking': send({ type:'ranking', rows:rankingRows(), online:onlineCount() }); break;
    case 'ping': send({ type:'pong', online:onlineCount() }); break;
  }
}
function handleClose(session){
  clients.delete(session);
  leaveQueue(session);
  if(session.roomCode) rooms.delete(session.roomCode);
  const m=session.match;
  if(m && !m.over){
    const p=m.players[session.side];
    if(p && p.session===session){
      p.connected=false;
      const opp=m.players[1-session.side];
      if(opp.session && opp.session.conn.alive)
        opp.session.conn.send({ type:'opponent_left', segundos:RECONNECT_SECONDS });
      clearTimeout(m.timer); // pausa o relógio enquanto reconecta
      p.graceTimer=setTimeout(()=>{
        if(!m.over) finishMatch(m, 1-session.side, 'oponente desconectou',
          [`🔌 ${session.nome} não voltou e perdeu por desconexão.`]);
      }, RECONNECT_SECONDS*1000);
    }
  }
}


// ---------- Loja Pix (Mercado Pago) ----------
// O dinheiro cai na conta Mercado Pago DO DONO (MP_ACCESS_TOKEN no servidor/Render).
// Sem token configurado, a loja mostra "aguardando configuração" e nada é cobrado.
// Preço e entrega são definidos AQUI no servidor (cliente não altera valor).
const MP_TOKEN = process.env.MP_ACCESS_TOKEN || '';
const MP_BASE = process.env.MP_API_BASE || 'https://api.mercadopago.com';
DB.pagamentos = DB.pagamentos || {};
function entregaDoProduto(produtoId){
  const prod=SHOP.find(x=>x.id===produtoId);
  return prod?prod.entrega:null;
}
function aplicarCompra(rec, produtoId){
  rec.compras=rec.compras||[];
  if(rec.compras.some(c=>c.produto===produtoId&&c.entregue)) return false;
  rec.compras.push({produto:produtoId,em:Date.now(),entregue:true,
    entrega:entregaDoProduto(produtoId)});
  return true;
}
function temPremium(rec, heroId){
  return (rec?.compras||[]).some(c=>c.entregue&&
    (c.entrega?.personagem===heroId||c.entrega?.personagensTodos));
}
function temHabilidadePremium(rec){
  return (rec?.compras||[]).some(c=>c.entregue&&c.entrega?.habilidadePremium);
}
async function mpFetch(pathname, opts={}){
  const r=await fetch(MP_BASE+pathname,{...opts,headers:{
    'Content-Type':'application/json',Authorization:'Bearer '+MP_TOKEN,
    ...(opts.headers||{})}});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error('Mercado Pago HTTP '+r.status+': '+(data.message||'erro'));
  return data;
}
async function confirmarPagamento(paymentId){
  // Nunca confia no corpo do webhook: confere o pagamento na API do Mercado Pago.
  const pag=DB.pagamentos[paymentId];
  if(!pag) return {ok:false,erro:'pagamento desconhecido'};
  if(pag.status==='approved') return {ok:true,status:'approved',produto:pag.produto,entrega:entregaDoProduto(pag.produto)};
  const data=await mpFetch('/v1/payments/'+paymentId);
  pag.status=data.status;
  if(data.status==='approved'&&!pag.entregue){
    const rec=DB.players[pag.playerKey];
    if(rec){ aplicarCompra(rec,pag.produto); pag.entregue=true; saveDB(); }
  }
  saveDB();
  return {ok:true,status:pag.status,produto:pag.produto,
    entrega:pag.status==='approved'?entregaDoProduto(pag.produto):null};
}
function readBody(req){
  return new Promise((resolve,reject)=>{
    let body=''; req.on('data',c=>{body+=c; if(body.length>100000) req.destroy();});
    req.on('end',()=>{ try{resolve(body?JSON.parse(body):{});}catch{resolve({});} });
    req.on('error',reject);
  });
}

// ---------- HTTP (jogo + API) ----------
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4',
  '.glb':'model/gltf-binary','.svg':'image/svg+xml','.ico':'image/x-icon','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://x');
  if(url.pathname==='/health'){
    res.writeHead(200,{'Content-Type':'application/json'});
    return res.end(JSON.stringify({ok:true,jogo:'Sete Coroas 3D',online:onlineCount(),
      partidas:[...matches.values()].filter(m=>!m.over).length,
      catalogo:{lutadores:HEROES.length,equipamentos:Object.keys(EQUIPMENTS).length,
        itens:Object.keys(ITEMS).length,talentos:Object.keys(TALENTS).length,
        habilidadesGratis:HABILIDADES120.length,produtosPix:SHOP.length}}));
  }
  if(url.pathname==='/api/ranking'){
    res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});
    return res.end(JSON.stringify({ranking:rankingRows(),online:onlineCount()}));
  }
  if(url.pathname==='/api/loja'){
    res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});
    return res.end(JSON.stringify({pixAtivo:!!MP_TOKEN,
      produtos:SHOP.map(({id,nome,emoji,preco,desc})=>({id,nome,emoji,preco,desc}))}));
  }
  if(url.pathname==='/api/pix/criar'&&req.method==='POST'){
    res.setHeader('Access-Control-Allow-Origin','*');
    if(!MP_TOKEN){ res.writeHead(503,{'Content-Type':'application/json'});
      return res.end(JSON.stringify({ok:false,erro:'Loja Pix aguardando configuração do dono (MP_ACCESS_TOKEN no servidor).'})); }
    readBody(req).then(async body=>{
      try{
        const prod=SHOP.find(x=>x.id===body.produtoId);
        const token=String(body.token||'');
        if(!prod||token.length<12) throw new Error('produto ou jogador inválido');
        const {key,rec}=playerRecord(token,body.nome);
        if((rec.compras||[]).some(c=>c.produto===prod.id&&c.entregue))
          throw new Error('Você já tem este produto.');
        const email=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email||'')?body.email:'jogador@setecoroas.game';
        const data=await mpFetch('/v1/payments',{method:'POST',
          headers:{'X-Idempotency-Key':crypto.randomUUID()},
          body:JSON.stringify({
            transaction_amount:prod.preco,
            description:'Sete Coroas 3D — '+prod.nome,
            payment_method_id:'pix',
            payer:{email},
            external_reference:prod.id
          })});
        DB.pagamentos[data.id]={playerKey:key,produto:prod.id,preco:prod.preco,
          status:data.status,entregue:false,em:Date.now()};
        saveDB();
        const tx=data.point_of_interaction?.transaction_data||{};
        res.writeHead(200,{'Content-Type':'application/json'});
        res.end(JSON.stringify({ok:true,paymentId:data.id,status:data.status,
          qrCode:tx.qr_code||'',qrBase64:tx.qr_code_base64||'',preco:prod.preco,nome:prod.nome}));
      }catch(e){ res.writeHead(400,{'Content-Type':'application/json'});
        res.end(JSON.stringify({ok:false,erro:e.message})); }
    });
    return;
  }
  if(url.pathname.startsWith('/api/pix/status/')){
    res.setHeader('Access-Control-Allow-Origin','*');
    const id=url.pathname.split('/').pop();
    confirmarPagamento(id).then(r=>{
      res.writeHead(r.ok?200:404,{'Content-Type':'application/json'});
      res.end(JSON.stringify(r));
    }).catch(e=>{ res.writeHead(500,{'Content-Type':'application/json'});
      res.end(JSON.stringify({ok:false,erro:e.message})); });
    return;
  }
  if(url.pathname==='/api/pix/webhook'&&req.method==='POST'){
    readBody(req).then(async body=>{
      const id=body?.data?.id||url.searchParams.get('data.id');
      if(id) await confirmarPagamento(String(id)).catch(()=>{});
      res.writeHead(200,{'Content-Type':'application/json'});
      res.end(JSON.stringify({ok:true}));
    });
    return;
  }
  let rel=decodeURIComponent(url.pathname);
  if(rel==='/') rel='/index.html';
  const file=path.normalize(path.join(PUBLIC_DIR,rel));
  if(!file.startsWith(PUBLIC_DIR)){ res.writeHead(403); return res.end('403'); }
  fs.stat(file,(err,st)=>{
    if(err||!st.isFile()){ res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});
      return res.end('Não encontrado'); }
    // Habilite o WebSocket local somente quando o próprio servidor entrega o jogo.
    if(rel==='/config.js') return fs.readFile(file,'utf8',(error,config)=>{
      if(error){res.writeHead(500);return res.end();}
      res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache'});
      res.end(config+'\nwindow.SC_CONFIG.pvpSameOrigin=true;\n');
    });
    const ext=path.extname(file).toLowerCase();
    res.writeHead(200,{ 'Content-Type':MIME[ext]||'application/octet-stream',
      'Cache-Control': ['.html','.js','.css','.json'].includes(ext)?'no-cache':'public, max-age=86400' });
    fs.createReadStream(file).pipe(res);
  });
});
server.on('upgrade',(req,socket)=>{
  const url=new URL(req.url,'http://x');
  if(url.pathname!=='/pvp'){ socket.destroy(); return; }
  const conn=wsAccept(req,socket);
  if(!conn) return;
  const session={ conn, nome:'Comandante', token:null, rec:null, team:null,
    match:null, side:null, queued:false, roomCode:null };
  clients.add(session);
  conn.onmessage=text=>handleMessage(session,text);
  conn.onclose=()=>handleClose(session);
});
server.listen(PORT,HOST,()=>{
  console.log(`👑 Sete Coroas 3D ONLINE rodando em http://localhost:${PORT}`);
  console.log('   Jogo + PvP 1x1..10x10 + ranking no mesmo endereço. Ctrl+C para parar.');
});
