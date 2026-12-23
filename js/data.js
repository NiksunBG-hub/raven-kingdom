// Данни на играта. Всеки текст е [български, английски].
(function(G){
const D={};
D.W=1672;D.H=940;
D.field=[[430,330],[470,250],[620,200],[760,190],[860,100],[990,100],[1080,200],[1250,230],[1330,290],[1400,320],[1500,430],[1420,480],[1370,560],[1290,640],[1180,690],[1080,770],[900,760],[760,780],[600,740],[480,650],[360,640],[400,560],[360,440]];
D.castle={x:505,y:400};D.fort={x:1345,y:415};
D.slots=[[650,270],[775,285],[640,500],[760,560],[480,590],[610,660],[905,290],[900,560]];
D.etowers=[[1175,300],[1165,560]];
D.res=['wood','food','stone','gold'];
D.resN={wood:['Дърво','Wood'],food:['Храна','Food'],stone:['Камък','Stone'],gold:['Злато','Gold']};
D.B={
 sawmill:{n:['Дъскорезница','Sawmill'],d:['Дава дърво','Produces wood'],c:{wood:50},hp:380,bt:6,make:{wood:2.1}},
 mill:{n:['Мелница','Mill'],d:['Дава храна','Produces food'],c:{wood:60},hp:380,bt:6,make:{food:2.4}},
 mine:{n:['Мина','Mine'],d:['Дава камък и злато','Produces stone and gold'],c:{wood:90},hp:460,bt:9,make:{stone:1.05,gold:1.15}},
 house:{n:['Село','Village'],d:['Повече войници и малко злато','More army space and a little gold'],c:{wood:70},hp:340,bt:6,make:{gold:.3},pop:8},
 barracks:{n:['Казарма','Barracks'],d:['Обучава войници','Trains soldiers'],c:{wood:90,stone:20},hp:620,bt:9},
 smith:{n:['Ковачница','Smithy'],d:['По-силни оръжия и брони за всички','Stronger weapons and armour for all'],c:{wood:100,stone:60},hp:460,bt:10},
 tower:{n:['Кула','Tower'],d:['Стреля по врагове наблизо','Shoots nearby enemies'],c:{wood:50,stone:70},hp:720,bt:9,dmg:17,rng:205,rate:1.05}
};
D.lvMul=[0,1,1.75,2.7];D.lvCost=[0,1,1.7,3];
D.U={
 sword:{n:['Мечоносец','Swordsman'],d:['Бие конницата','Beats cavalry'],c:{food:45,gold:8},hp:118,dmg:11,rate:1,rng:22,spd:44,tt:5,age:1,beat:'knight',bld:1.35,h:62,val:1},
 archer:{n:['Стрелец','Archer'],d:['Бие мечоносците','Beats swordsmen'],c:{food:28,wood:34},hp:64,dmg:10.5,rate:1.25,rng:150,spd:46,tt:5.5,age:1,beat:'sword',bld:.45,h:64,val:1},
 knight:{n:['Рицар','Knight'],d:['Бие стрелците','Beats archers'],c:{food:70,gold:45},hp:185,dmg:18,rate:1.25,rng:34,spd:82,tt:9,age:2,beat:'archer',bld:.8,h:86,val:2.1}
};
D.BEAT=1.65;
D.ages=[null,{n:['Епоха на заселниците','Age of Settlers']},
 {n:['Епоха на рицарите','Age of Knights'],c:{food:220,wood:120,gold:70},t:14,d:['Рицари, сгради до ниво 2 и нов указ','Knights, buildings up to level 2 and a new decree']},
 {n:['Епоха на короните','Age of Crowns'],c:{food:460,stone:200,gold:240},t:20,d:['Сгради до ниво 3, по-здрав замък и нов указ','Level 3 buildings, a tougher castle and a new decree']}];
D.R={c:{n:['Обикновена','Common'],col:'#b9c0c9',w:60},r:{n:['Рядка','Rare'],col:'#5fa8ff',w:28},e:{n:['Епична','Epic'],col:'#c98bff',w:10},l:{n:['Легендарна','Legendary'],col:'#ffc64a',w:2}};
// m: ключ -> множител (или добавка за pop, vamp, crit)
D.add={pop:1,vamp:1,crit:1};
D.decrees=[
 {id:'saws',r:'c',i:'wood',n:['Остри триони','Sharp saws'],d:['+35% дърво','+35% wood'],m:{wood:1.35}},
 {id:'harvest',r:'c',i:'food',n:['Щедра жътва','Bountiful harvest'],d:['+35% храна','+35% food'],m:{food:1.35}},
 {id:'veins',r:'c',i:'stone',n:['Богати жили','Rich veins'],d:['+30% камък и злато','+30% stone and gold'],m:{stone:1.3,gold:1.3}},
 {id:'masons',r:'c',i:'hammer',n:['Майстори зидари','Master masons'],d:['Строежите са с 40% по-бързи, сградите с 25% по-здрави','Build 40% faster, buildings 25% tougher'],m:{build:.6,bhp:1.25}},
 {id:'drill',r:'c',i:'helmet',n:['Бързо обучение','Swift drill'],d:['Войниците излизат с 30% по-бързо','Soldiers train 30% faster'],m:{train:.7}},
 {id:'camp',r:'c',i:'raven',n:['Голям лагер','Great camp'],d:['+8 места за войници','+8 army space'],m:{pop:8}},
 {id:'steel',r:'r',i:'swords',n:['Закалена стомана','Tempered steel'],d:['Мечоносците удрят с 30% по-силно','Swordsmen hit 30% harder'],m:{sword_dmg:1.3}},
 {id:'yew',r:'r',i:'bow',n:['Тисови лъкове','Yew longbows'],d:['Стрелците стигат с 25% по-далеч','Archers reach 25% further'],m:{archer_rng:1.25}},
 {id:'warhorse',r:'r',i:'horse',n:['Бойни коне','Warhorses'],d:['Рицарите имат +30% живот','Knights have +30% health'],m:{knight_hp:1.3}},
 {id:'levy',r:'r',i:'scroll',n:['Кралска повинност','Royal levy'],d:['Войниците струват с 20% по-малко','Soldiers cost 20% less'],m:{ucost:.8}},
 {id:'ballista',r:'r',i:'wall',n:['Тежки арбалети','Heavy crossbows'],d:['Кулите и замъкът стрелят с 50% по-силно','Towers and castle hit 50% harder'],m:{tower:1.5}},
 {id:'blood',r:'e',i:'raven',n:['Кръвта на гарвана','Raven blood'],d:['Войниците си връщат 15% от нанесените щети като живот','Soldiers heal for 15% of damage dealt'],m:{vamp:.15}},
 {id:'ram',r:'e',i:'hammer',n:['Рушители','Wallbreakers'],d:['+60% щети по сгради','+60% damage to buildings'],m:{siege:1.6}},
 {id:'legion',r:'e',i:'swords',n:['Желязна армия','Iron host'],d:['Цялата армия: +18% атака и живот','Whole army: +18% attack and health'],m:{atk:1.18,hp:1.18}},
 {id:'midas',r:'l',i:'gold',n:['Златна епоха','Golden age'],d:['+45% от всички ресурси','+45% of every resource'],m:{wood:1.45,food:1.45,stone:1.45,gold:1.45}},
 {id:'oath',r:'l',i:'crown',n:['Клетвата на краля',"The king's oath"],d:['Армия: +30% атака, +20% скорост и 15% шанс за двоен удар','Army: +30% attack, +20% speed and 15% chance to strike double'],m:{atk:1.3,spd:1.2,crit:.15}}
];
D.relics=[
 {id:'axe',r:'c',i:'wood',n:['Дядовата брадва',"Grandfather's axe"],k:{wood:[1.08,.04]},d:['дърво','wood']},
 {id:'loaf',r:'c',i:'food',n:['Топлата пита','The warm loaf'],k:{food:[1.08,.04]},d:['храна','food']},
 {id:'geode',r:'c',i:'stone',n:['Планинско сърце','Mountain heart'],k:{stone:[1.08,.04]},d:['камък','stone']},
 {id:'purse',r:'c',i:'gold',n:['Кесията на търговеца',"Merchant's purse"],k:{gold:[1.08,.04]},d:['злато','gold']},
 {id:'mallet',r:'c',i:'hammer',n:['Чукът на зидаря',"Mason's maul"],k:{bhp:[1.12,.06]},d:['здравина на сградите','building toughness']},
 {id:'whet',r:'r',i:'swords',n:['Близначните мечове','Twin blades'],k:{sword_dmg:[1.1,.04]},d:['атака на мечоносците','swordsman attack']},
 {id:'string',r:'r',i:'bow',n:['Тетивата на бурята','Stormstring'],k:{archer_dmg:[1.1,.04]},d:['атака на стрелците','archer attack']},
 {id:'bridle',r:'r',i:'horse',n:['Сребърната юзда','Silver bridle'],k:{knight_dmg:[1.1,.04]},d:['атака на рицарите','knight attack']},
 {id:'keep',r:'r',i:'wall',n:['Ключът на крепостта','Key of the keep'],k:{tower:[1.15,.06]},d:['атака на кулите и замъка','tower and castle attack']},
 {id:'chart',r:'r',i:'map',n:['Старата карта','The old chart'],k:{loot:[1.25,.12]},d:['ресурси от съкровищата','treasure loot']},
 {id:'visor',r:'e',i:'helmet',n:['Шлемът на героя',"Hero's helm"],k:{hp:[1.08,.03]},d:['живот на армията','army health']},
 {id:'banner',r:'e',i:'raven',n:['Знамето на гарвана','Raven banner'],k:{atk:[1.08,.03]},d:['атака на армията','army attack']},
 {id:'wolf',r:'e',i:'wolf',n:['Вълчият зъб','Wolf fang'],k:{siege:[1.18,.07]},d:['щети по сгради','damage to buildings']},
 {id:'crown',r:'l',i:'crown',n:['Изгубената корона','The lost crown'],k:{atk:[1.08,.03],hp:[1.08,.03],gold:[1.1,.05]},d:['атака, живот и злато','attack, health and gold']}
];
D.fates=[
 {id:'sun',i:'food',n:['Топло лято','Warm summer'],d:['+30% храна','+30% food'],m:{food:1.3}},
 {id:'route',i:'gold',n:['Търговски път','Trade route'],d:['+30% злато','+30% gold'],m:{gold:1.3}},
 {id:'forest',i:'wood',n:['Древна гора','Ancient forest'],d:['+30% дърво','+30% wood'],m:{wood:1.3}},
 {id:'brave',i:'helmet',n:['Смели сърца','Brave hearts'],d:['Армията ти има +12% живот','Your army has +12% health'],m:{hp:1.12}},
 {id:'moon',i:'swords',n:['Кървава луна','Blood moon'],d:['Всички удрят с 20% по-силно','Everyone hits 20% harder'],m:{atk:1.2},e:{atk:1.2},rw:1.15},
 {id:'fog',i:'bow',n:['Гъста мъгла','Thick fog'],d:['Всички стрелци стигат с 20% по-малко','All archers reach 20% less'],m:{archer_rng:.8},e:{archer_rng:.8},w:'fog',rw:1.1},
 {id:'pack',i:'wolf',n:['Вълча глутница','Wolf pack'],d:['Враговете са с 20% по-бързи, наградата е +30%','Enemies are 20% faster, reward +30%'],m:{},e:{spd:1.2},rw:1.3},
 {id:'walls',i:'wall',n:['Дебели стени','Thick walls'],d:['Крепостта е с 25% по-здрава, наградата е +30%','The fortress is 25% tougher, reward +30%'],m:{},e:{bhp:1.25},rw:1.3},
 {id:'treasure',i:'chest',n:['Заровени съкровища','Buried treasure'],d:['Два пъти повече съкровища по полето','Twice as many treasures on the field'],m:{chestT:.5}}
];
D.prov=[
 {n:['Гарваново гнездо',"Raven's Nest"],x:215,y:690,a:0},{n:['Старият мост','The Old Bridge'],x:235,y:430,a:0},{n:['Златна нива','Goldfield'],x:480,y:330,a:0},{n:['Мъглив брод','Misty Ford'],x:560,y:610,a:0},
 {n:['Бяла скала','White Cliff'],x:760,y:200,a:1},{n:['Кръстопътят','The Crossroads'],x:800,y:440,a:1},{n:['Студен извор','Cold Spring'],x:850,y:710,a:1},{n:['Зимна стража','Winter Watch'],x:1060,y:250,a:1},
 {n:['Червени борове','Red Pines'],x:1110,y:600,a:2},{n:['Вълча падина','Wolf Hollow'],x:1290,y:760,a:2},{n:['Пепелище','Ashfall'],x:1330,y:300,a:2},{n:['Тронът на вълка',"The Wolf's Throne"],x:1500,y:500,a:2}
];
D.links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10],[10,11]];
D.quests=[
 {id:'win',i:'crown',n:['Спечели битка','Win a battle'],g:1,p:40},{id:'kill',i:'swords',n:['Победи 80 врагове','Defeat 80 enemies'],g:80,p:35},
 {id:'chest',i:'chest',n:['Събери 6 съкровища от полето','Collect 6 field treasures'],g:6,p:30},{id:'train',i:'helmet',n:['Обучи 40 войници','Train 40 soldiers'],g:40,p:30},
 {id:'build',i:'hammer',n:['Построй или подобри 15 сгради','Build or upgrade 15 buildings'],g:15,p:30},{id:'power',i:'bow',n:['Използвай 6 умения','Use 6 powers'],g:6,p:25}
];
D.chestCost=100;
G.D=D;if(typeof module!=='undefined')module.exports=D;
})(typeof window!=='undefined'?window:globalThis);
