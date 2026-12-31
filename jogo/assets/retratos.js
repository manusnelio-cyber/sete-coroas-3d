// Retratos locais em camadas. A mesma arte acompanha cada unidade no elenco e no combate.
(()=>{
const original=new Set('ari bruna dede helena ines orlando'.split(' '));
const cache=new Map();
const palettes=['89f4db 207d81 102843','ffae93 b34037 33132b','d9baff 714aa7 211a47','b8e3ff 4978a6 13243c','ffe093 b27031 3b2031','c4ee95 438456 102e30','ffaeca a34365 351833'];
const gold='url(#gold)',metal='url(#metal)',dark='#10152b',light='#fff6d3';
const path=(d,c=dark,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const both=p=>p+`<g transform="translate(160 0) scale(-1 1)">${p}</g>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2=".42" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const roles={Guardiao:'bruna otavio iris ravina nara bento solange ivo',Lanceiro:'helena rurik zafira tomas kira almir yara',Assassino:'sombra lila caim vesper dara nil rasga',Arqueiro:'ari marta joca deba ruivo cecilia italo',Mago:'orlando nieve anselmo mirna beto celia vasco teresa',Curandeiro:'ines ivan zena rui ana elcio fabia',Bardo:'aurelio nina galo sara dede luna'};
const byId=Object.fromEntries(Object.entries(roles).flatMap(([k,v])=>v.split(' ').map(id=>[id,k])));
function portrait(id,cls,tipo){
 if(original.has(id))return `portraits/${id}.webp`;
 const key=[id,cls,tipo].join(':');if(cache.has(key))return cache.get(key);
 cls=byId[id]||cls||'Guerreiro';let h=7;for(const ch of id)h=(Math.imul(h,131)+ch.charCodeAt(0))>>>0;
 const evil=tipo==='demoniaca'||/demonio|abismo/.test(id),royal=tipo==='premium'||/rei_|rainha|real|supremo|imperial/.test(id);
 const hues={arvore_ancia:5,dragao_cristal:3,dragao_rubro:1,pegaso_branco:3,unicornio_celeste:2,grifo_dourado:4,golem_jade:0,basilisco_real:5,fenix:1,fenrir:3,kraken_profundo:0,hidra_ancestral:5};
 const [shine,tone,shade]=palettes[hues[id]??(evil?[1,2,6,3][h%4]:royal?4:h%7)].split(' ').map(s=>'#'+s);
 const [skin,shadow]=['ffd6ad b5684c','e7a371 884633','ab6846 593141','874737 402335','f4c19d 995447'][h%5].split(' ').map(s=>'#'+s);
 const [hair,glint]=['301f32 8a5260','a53d24 f99142','263349 647b9c','c17b37 ffe99e','8999ac f7fbff','452553 af73cc'][(h>>>6)%6].split(' ').map(s=>'#'+s);
 const jewel=path('M80 119l12 13-12 17-12-17Z',gold,dark,2)+path('M80 124l7 8-7 10-7-10Z',tone)+path('M80 124l-7 8 7 3Z',shine);
 const horns=both(path('M53 55Q12 60 13 8Q24 40 58 30L65 52Z',gold,dark,3)+path('M18 26Q30 49 52 44L52 52Q28 52 18 26',shade));
 const wings=both(path('M55 62Q20 58 3 21L8 57 19 66 6 60 19 84 38 91 21 88 44 106Z',metal,dark,2));
 const crown=path('M42 52L31 17 59 34 80 5 101 34 129 17 118 52 80 62Z',gold,dark,2)+path('M80 16L93 37 80 53 67 37Z',shade)+path('M80 21L88 37 80 47 72 37Z',shine);
 let art=both(path('M80 102L39 92 42 107 9 121-7 160H80Z',metal,dark,3)+path('M9 122L47 110 28 123 66 157 0 150Z',shade)+path('M16 119L45 106 79 133 79 139 44 113Z',gold)+path('M0 136L20 126 43 152 18 142Z',tone));
 const beast=/dragao|fenrir|kitsune|lobisomem|quimera|cerbero|grifo|fenix|simurgh|unicornio|pegaso|hidra|basilisco|leviata|minotauro|gargula/.test(id);
 if(beast){
  const bird=/fenix|simurgh|grifo/.test(id),horse=/unicornio|pegaso/.test(id),wolf=/fenrir|kitsune|lobisomem|cerbero/.test(id);
  art+=bird||horse?wings:horns;
  art+=both(path('M80 21L53 35 27 13 31 56 14 49 29 78 15 83 40 100 29 112 63 127 80 122Z',metal,dark,3)+path('M32 24L38 51 52 44Z',shade)+path('M80 44L59 73 30 60 43 83 66 95 80 116Z',shade)+path('M43 68L68 76 61 81 53 80Z',light)+path('M41 94L57 86 76 101 76 110 54 99 55 111Z',shine));
  art+=path('M80 15L98 45 85 79 80 88 75 79 62 45Z',metal)+path('M80 23L88 47 80 67 72 47Z',gold);
  art+=bird?path('M80 74L101 94 80 129 59 94Z',gold,dark,2)+path('M80 78L80 121 65 94Z',light):path('M80 79L105 103 97 124 80 133 63 124 55 103Z',horse||wolf?'#f9e2cb':metal,dark,2)+path('M65 105L80 102 95 105 87 115 80 117 73 115Z',dark)+both(path('M59 107L70 118 67 129Z',light));
  if(horse)art=wings+path('M101 135L118 95 121 59 110 13 87 32 50 24 37 53 54 82 30 127 78 160 150 160 126 114Z',metal,dark,3)+path('M88 39L58 11 61 45 46 74 22 97 25 116 47 124 83 101 97 84 87 116 65 147 94 135 114 89 104 48Z','#fff4e4',dark,3)+path('M48 114L92 77 76 102Z',tone)+path('M49 74L74 61 65 74Z',dark)+dot(59,70,2,light)+path('M30 103L41 99 33 108Z',dark)+path('M52 48Q68 23 91 29L117 11 106 34Q141 39 154 88L122 65 135 109 95 48 73 57 78 42Z',metal,dark,2)+(id==='unicornio_celeste'?path('M12 4L66 47 55 61Z',gold,dark,2):'');
  if(id==='hidra_ancestral')art+=both(path('M24 125L7 100 7 57 28 72 40 98 26 92 19 100 47 131Z',metal,dark,2)+dot(23,83,4,light));
  if(id==='minotauro')art+=both(path('M48 66Q0 59 8 3Q21 41 55 36Z',gold,dark,3))+path('M49 89H111L100 124 80 130 60 124Z','#ae6756',dark,2)+both(dot(69,107,5,dark))+path('M70 114Q80 145 90 114','none','#ffe6a1',5);
  if(/dragao|hidra|basilisco|leviata/.test(id))art+=both(path('M34 82L4 58 18 104 41 114Z',tone,dark,2)+path('M58 95L68 116 72 97Z',light))+path('M70 113L80 121 90 113 80 138Z',gold);
 }else if(/kraken|aranha/.test(id)){
  art+=both(path('M68 73Q-4 19 19 9Q18 39 58 39M58 78Q1 28 1 95Q15 60 52 95M62 100Q1 76 15 133Q28 97 59 120',metal,dark,3));
  art+=path('M80 17Q143 34 112 95L80 130 48 95Q17 34 80 17',metal,dark,3)+both(dot(63,71,14,dark)+dot(63,71,7,light)+dot(52,50,5,light)+path('M54 93L76 97 69 123Z',gold));
 }else{
  const helm=/Guardiao|Guerreiro|Lanceiro/.test(cls)||evil||/golem|arvore/.test(id);
  const hood=/Assassino|Arqueiro|Curandeiro/.test(cls);
  if( evil||/tita/.test(id))art+=horns;else if(/fada|arcanjo|sereia/.test(id))art+=wings;
  art+=path('M80 15Q31 12 34 78L23 115 52 101 80 119 108 101 137 115 126 78Q129 12 80 15',hair,dark,3);
  art+=path('M80 30L118 50 112 90 103 104 86 117 74 117 57 104 48 90 42 50Z','url(#skin)',dark,2);
  art+=path('M80 32L80 75 74 90 85 90 81 94 87 100 80 116 105 100 110 84 97 81 94 74 114 68 112 48Z',shadow);
  art+=both(path('M49 67L58 64 75 71 74 76 56 70Z',hair)+path('M55 73L73 77 66 81 61 80Z',light)+dot(65,77,3,dark)+path('M54 84L68 85 59 90Z',shadow));
  art+=path('M70 100Q80 97 90 100L80 103Z',dark);
  if(helm){
   art+=path('M37 77L40 36Q80 -4 120 36L123 77 110 65 80 73 50 65Z',metal,dark,2)+both(path('M80 66L39 52 36 63 80 74Z',gold)+path('M39 56L50 64 56 97 74 115 43 103Z',metal,dark,2)+path('M44 72L48 96 61 106 49 98Z',shine));
   if(h%2||evil)art+=path('M48 85L80 94 112 85 107 106 80 125 53 106Z',shade,dark,2)+both(path('M58 94L66 98 72 114Z',tone));
   art+=path('M80 6L93 48 84 75 80 92 76 75 67 48Z',gold,dark,2)+path('M80 25L86 47 80 59 74 47Z',tone);
   if(h%3===1)art+=wings;
  }else{
   art+=path(['M41 80Q20 27 71 20L105 7 99 20 126 17 114 32 129 58 115 81 102 48 94 64 85 48 49 63Z','M34 102Q13 9 83 17 120 10 119 69L95 42Q88 60 60 70L72 56 46 75Z','M35 80Q23 15 81 15 137 14 122 90L104 52 80 39 51 65 67 44Z'][h%3],hair,dark,2)+path('M39 58Q42 20 85 24L65 32 78 30Z',glint);
   if(hood)art+=both(path('M80 7Q33 19 28 62L17 109 47 95 50 64 80 38Z',metal,dark,2)+path('M80 32L44 60 35 93 48 96 51 64 80 42Z',gold));
   if(cls==='Assassino')art+=path('M47 82L80 89 113 82 103 108 80 123 57 108Z',shade,dark,2)+path('M54 87L83 96 109 86 80 92Z',shine);
   if(cls==='Mago'&&!royal)art+=path('M18 63L44 43 71 3 116 9 96 15 118 44 148 63 80 48Z',metal,dark,3)+path('M41 46L78 32 119 45 81 41Z',gold);
   if(cls==='Bardo')art+=both(dot(45,89,6,gold)+path('M45 91L51 103 45 113 39 103Z',shine));
  }
  if(royal)art+=crown;
  if(id==='arvore_ancia')art+=both(path('M80 46L66 22 49 1 53 26 23 7 31 35 4 28 17 56 47 71Z',metal,dark,2)+path('M80 78L54 44 24 35 49 52 53 75 32 65 61 105 80 140Z','#764738',dark,2)+path('M48 69L73 78 63 84Z',light));
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs>${grad('metal',shine,tone,shade)+grad('gold','#fff5c2','#ecb969','#975328')+grad('skin','#ffe2bd',skin,shadow)+grad('bg',shade,tone,dark)}</defs><rect width="160" height="160" fill="url(#bg)"/>${dot(80,76,62,shade)}<circle cx="80" cy="76" r="65" stroke="${shine}" stroke-opacity=".65" fill="none"/>${art+jewel}</svg>`;
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);cache.set(key,url);return url;
}
window.scRetrato=portrait;
function enhance(img){const match=img.getAttribute('src')?.match(/(?:^|\/)portraits\/(\w+)\.webp$/);if(match&&!original.has(match[1]))img.src=portrait(match[1])}
new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')enhance(r.target);else for(const n of r.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='IMG')enhance(n);else n.querySelectorAll('img[src*="portraits/"]').forEach(enhance)}}}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
})();
