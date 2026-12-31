// Silhueta esmaltada, ferragens e reflexos em uma grade de 64 unidades.
(() => {
 const art = [
 [/gema|cristal/, 'M5 24 17 10H47L59 24 32 55Z','M5 24H59M17 10 22 24 32 55 42 24 47 10M22 24 32 10 42 24','M10 22 18 13 20 22Z','#38d5ff'],
 [/fragment/, 'M24 45 20 22 34 4 41 22 32 54Z M39 52 44 31 57 23 53 44Z M18 50 7 40 6 26 18 32Z','M34 5 30 23 32 53M20 22 30 23 41 22','M23 21 31 11 28 22Z','#b083ff'],
 [/(?:^|[^a-z])ouro|moeda/, 'M9 23H43V47Q27 58 9 47Z','M9 23C9 12 43 12 43 23S9 34 9 23ZM9 33Q22 42 42 33M9 40Q22 49 42 40M46 28A13 13 0 1 0 46 54A13 13 0 1 0 46 28','M46 33 51 41 46 49 41 41Z','#ffb325'],
 [/energia/, 'M34 5H51L36 26H51L17 59 27 35H13Z','M34 6 27 29 36 26','M15 33 32 11 25 31Z','#faae30'],
 [/pocao|pocoes|elixir|eter(?:es)?\b|cura|frasco/, 'M24 13H40V24Q62 40 43 55H21Q2 40 24 24Z','M21 11H43V18H21ZM15 35Q24 29 32 35T49 35M26 5H38V11H26Z','M29 36H35V41H40V47H35V52H29V47H24V41H29Z','#ff4667'],
 [/selo|destaque|broche|trevo/, 'M20 32 12 57 26 51 32 59 38 51 52 57 44 32Z','M32 6 40 11 49 14 51 25 48 35 39 41 26 42 16 35 13 24 17 13Z','M32 12 35 21 45 21 37 27 40 36 32 30 24 36 27 27 19 21 29 21Z'],
 [/reparo|martelo|sino.final/, 'M11 49 37 19 45 26 19 56Z','M16 15 27 4 58 32 47 44 40 37 42 33 27 19 23 22ZM9 49 14 44 24 54 19 59Z','M21 14 27 8 54 33 28 14Z'],
 [/foice/, 'M12 53 44 9 49 13 17 58Z','M8 27Q20 2 48 14L55 25Q30 11 8 27Z','M12 22Q25 6 46 15Q26 11 12 22Z'],
 [/machado|racha.montes/, 'M10 51 45 8 51 13 17 57Z','M16 6Q36 23 48 17L58 39Q36 39 19 26ZM7 50 13 45 22 53 18 59Z','M19 11Q31 28 54 35L46 34 22 25Z'],
 [/arco|cip[oó]/, 'M7 14Q45 4 50 18Q60 32 50 57L46 38 38 24 23 17Z','M7 14 50 57M11 54 53 10M41 12 55 8 51 22 48 15Z','M32 14 44 14 51 30 41 19Z'],
 [/estandarte/, 'M16 12Q28 3 46 13L57 10 52 23 57 36Q42 42 32 34L16 34Z','M12 57V7H16V57ZM15 5 20 11 14 16 8 11Z','M35 12 39 22 47 23 38 26 35 33 31 25 23 22 32 21Z'],
 [/lanca|tridente/, 'M8 53 43 18 47 22 13 58Z','M30 21 57 6 46 34 38 26ZM25 25 28 22 43 37 40 40Z','M37 22 54 10 41 25Z'],
 [/cajado|cetro|vara |bastao/, 'M8 52 37 20 44 25 14 57Z M34 16 43 5 57 8 59 20 49 29Z','M29 10Q24 35 54 35L49 40Q24 41 23 16ZM9 49 16 56 11 60 5 55Z','M39 15 44 8 54 11 45 13 43 21Z'],
 [/alaude|instrumento/, 'M26 25Q10 21 8 40Q10 60 31 55Q44 50 39 35L56 11 49 6Z','M22 33A7 7 0 1 0 23 47A7 7 0 1 0 22 33M46 6 58 15 54 19 43 10Z','M14 46 49 10 17 49Z'],
 [/punhal|adaga|presa|duas.luas/, 'M19 33Q42 26 55 7Q55 30 30 44Z','M11 48 21 36 28 43 16 55ZM12 28 18 28 37 47 36 53Z','M29 37Q45 27 52 15Q46 32 31 41Z'],
 [/espada|juramento|lamina|sabre|montante/, 'M17 35 44 8 57 6 55 20 29 47Z','M7 52 20 39 26 45 13 58ZM10 28 16 27 38 49 37 55ZM15 39 24 35 29 43 21 48Z','M21 35 53 10 45 12Z'],
 [/escudo|egide|rodela|broquel/, 'M9 15 32 6 55 15 52 37 44 49 32 58 20 49 12 37Z','M15 19 32 12 49 19 46 36 32 50 18 36Z','M32 15 36 27 46 29 36 32 32 46 28 32 18 29 28 27Z'],
 [/manto|veste|casaca|tecido|tunica/, 'M20 11 32 5 44 11 56 49 38 55 32 44 26 55 8 49Z','M20 12 32 26 44 12 39 28 44 52 37 54 32 38 26 54 20 52 25 28Z','M32 18 38 25 32 32 26 25Z'],
 [/couro|placas|armadura|malha|couraca|gibao|peitoral/, 'M9 20 18 8 25 9 32 17 39 9 46 8 55 20 46 30 45 51 32 57 19 51 18 30Z','M5 21 9 11 20 6 23 17 14 26ZM59 21 55 11 44 6 41 17 50 26ZM18 40 32 45 46 40 45 47 32 52 19 47Z','M32 20 38 29 32 41 26 29Z'],
 [/livro|tomo|grimorio|codice|manual|preset|build/, 'M11 13 46 5 54 47 19 57 11 52Z','M11 13 19 12 26 49 19 57ZM19 57 25 49 54 41 54 48Z','M34 12 39 23 47 25 40 29 37 40 33 30 24 27 32 23Z'],
 [/anel|sinete|alianca/, 'M16 17 24 7H40L48 17 32 32Z','M21 22A19 19 0 1 0 43 22L38 27A13 13 0 1 1 26 27Z','M21 16 26 10H32L27 16 32 28Z'],
 [/amuleto|talisma|olho|colar|pingente|pena|acess/, 'M32 22 49 38 32 59 15 38Z','M8 6Q12 24 32 26Q52 24 56 6M32 16 38 23 32 30 26 23Z','M32 31 40 39 32 51 24 39Z'],
 [/pergaminho|licenca|passe|anuncio|nome|redistribuir/, 'M15 10H52L43 53H9Z','M12 17Q6 6 17 6H53Q61 6 56 17ZM6 45H43Q51 55 40 56H10Q3 56 6 45Z','M21 24H45V27H21ZM19 31H38V34H19ZM18 38H31V41H18Z'],
 [/moldura|conselho|coroa|arsenal/, 'M7 17 21 29 32 9 43 29 57 17 49 49H15Z','M14 42H50V50H14ZM7 11 12 16 7 21 2 16ZM57 11 62 16 57 21 52 16Z','M32 21 39 32 32 40 25 32Z','#bc77fc'],
 [/bomba|explos/, 'M31 17A20 20 0 1 0 32 17Z','M24 13H39V20H24ZM32 13Q34 3 47 10','M48 4 51 10 59 12 51 15 48 23 45 14 40 10 46 9Z','#ff6529'],
 [/.*/, 'M7 27Q7 12 20 12H44Q57 12 57 27V52H7Z','M7 26H57V32H7ZM13 13H19V52H13ZM45 13H51V52H45ZM25 26H39V41H25Z','M32 28 36 33 32 38 28 33Z','#c16a33']
 ];
 let seq=0;
 window.iconeItem = item => {
   const key=[item.nome,item.unico,item.dar?.unico,item.base?.nome,item.base?.id,item.arma,item.tipo,item.id].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   const [,shape,trim,light,fixed]=art.slice(0,-1).find(([test])=>test.test(key)) || art.find(([test])=>test.test(item.slot==='arma'?'espada':item.slot||''));
   const colors=['#63bde9','#b4cada','#63de98','#63acff','#c285ff','#ffba58'];
   const shade=/eter(?:es)?\b|gelo|geada|vidro/.test(key)?'#44caff':/brasa|rubra|sangue|cinza/.test(key)?'#ff6749':/cipo|trevo|acido/.test(key)?'#5be39a':fixed||colors[item.tier]||colors[Array.from(key).reduce((n,x)=>n+x.charCodeAt(0),0)%6];
   const id='equip'+(++seq);
   return `<svg class="sc-item" aria-hidden="true" viewBox="0 0 64 64" style="--jewel:${shade}"><defs><linearGradient id="${id}" x2=".75" y2="1"><stop stop-color="#fff"/><stop offset=".42" stop-color="${shade}"/><stop offset="1" stop-color="#211535"/></linearGradient><linearGradient id="${id}g" x2=".3" y2="1"><stop stop-color="#fff4b1"/><stop offset=".48" stop-color="#ffc65a"/><stop offset="1" stop-color="#9c4a1c"/></linearGradient></defs><g stroke-linejoin="round"><path d="${shape}" fill="url(#${id})" stroke="#ffe1a4" stroke-width="1.6"/><path d="${trim}" fill="url(#${id}g)" stroke="#ffe3a1" stroke-width="1.4"/><path d="${light}" fill="#fff9d9"/></g></svg>`;
 };
})();
