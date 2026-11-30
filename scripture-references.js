(function(global){
"use strict";
/* Passage data is embedded below at build time; no network or AI key is required. */
var BOOKS=[{"slug":"genesis","name":"Gênesis","aliases":["Gn","Gen"],"verses":[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26]},{"slug":"exodus","name":"Êxodo","aliases":["Ex","Êx","Exod"],"verses":[22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38]},{"slug":"leviticus","name":"Levítico","aliases":["Lv","Lev"],"verses":[17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34]},{"slug":"numbers","name":"Números","aliases":["Nm","Num"],"verses":[54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13]},{"slug":"deuteronomy","name":"Deuteronômio","aliases":["Dt","Deut"],"verses":[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12]},{"slug":"joshua","name":"Josué","aliases":["Js","Jos","Josh"],"verses":[18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33]},{"slug":"judges","name":"Juízes","aliases":["Jz","Juiz","Judg"],"verses":[36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25]},{"slug":"ruth","name":"Rute","aliases":["Rt","Rth"],"verses":[22,23,18,22]},{"slug":"1-samuel","name":"1 Samuel","aliases":["1Sm","1Sam"],"verses":[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13]},{"slug":"2-samuel","name":"2 Samuel","aliases":["2Sm","2Sam"],"verses":[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25]},{"slug":"1-kings","name":"1 Reis","aliases":["1Rs","1Re","1Ki"],"verses":[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53]},{"slug":"2-kings","name":"2 Reis","aliases":["2Rs","2Re","2Ki"],"verses":[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30]},{"slug":"1-chronicles","name":"1 Crônicas","aliases":["1Cr","1Chr"],"verses":[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30]},{"slug":"2-chronicles","name":"2 Crônicas","aliases":["2Cr","2Chr"],"verses":[17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23]},{"slug":"ezra","name":"Esdras","aliases":["Ed","Esd","Ezr"],"verses":[11,70,13,24,17,22,28,36,15,44]},{"slug":"nehemiah","name":"Neemias","aliases":["Ne","Nee","Neh"],"verses":[11,20,32,23,19,19,73,18,38,39,36,47,31]},{"slug":"esther","name":"Ester","aliases":["Et","Est","Esth"],"verses":[22,23,15,17,14,14,10,17,32,3]},{"slug":"job","name":"Jó","aliases":["Jó","Job"],"verses":[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17]},{"slug":"psalms","name":"Salmos","aliases":["Sl","Sal","Salmo","Ps","Psa"],"verses":[6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6]},{"slug":"proverbs","name":"Provérbios","aliases":["Pv","Pr","Prov"],"verses":[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31]},{"slug":"ecclesiastes","name":"Eclesiastes","aliases":["Ec","Ecl","Eccl"],"verses":[18,26,22,16,20,12,29,17,18,20,10,14]},{"slug":"song-of-solomon","name":"Cânticos","aliases":["Ct","Cant","Cantares","Cântico dos Cânticos","Cântico de Salomão","Song of Solomon","Song of Songs"],"verses":[17,17,11,16,16,13,13,14]},{"slug":"isaiah","name":"Isaías","aliases":["Is","Isa"],"verses":[31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24]},{"slug":"jeremiah","name":"Jeremias","aliases":["Jr","Jer"],"verses":[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34]},{"slug":"lamentations","name":"Lamentações","aliases":["Lm","Lam"],"verses":[22,22,66,22,22]},{"slug":"ezekiel","name":"Ezequiel","aliases":["Ez","Eze","Ezk","Ezek"],"verses":[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35]},{"slug":"daniel","name":"Daniel","aliases":["Dn","Dan"],"verses":[21,49,30,37,31,28,28,27,27,21,45,13]},{"slug":"hosea","name":"Oseias","aliases":["Os","Hos"],"verses":[11,23,5,19,15,11,16,14,17,15,12,14,16,9]},{"slug":"joel","name":"Joel","aliases":["Jl","Jl","Joel"],"verses":[20,32,21]},{"slug":"amos","name":"Amós","aliases":["Am","Amos"],"verses":[15,16,15,13,27,14,17,14,15]},{"slug":"obadiah","name":"Obadias","aliases":["Ob","Obad"],"verses":[21]},{"slug":"jonah","name":"Jonas","aliases":["Jn","Jon"],"verses":[17,10,10,11]},{"slug":"micah","name":"Miqueias","aliases":["Mq","Mi","Mic"],"verses":[16,13,12,13,15,16,20]},{"slug":"nahum","name":"Naum","aliases":["Na","Nah"],"verses":[15,13,19]},{"slug":"habakkuk","name":"Habacuque","aliases":["Hc","Hab"],"verses":[17,20,19]},{"slug":"zephaniah","name":"Sofonias","aliases":["Sf","Sof","Zeph"],"verses":[18,15,20]},{"slug":"haggai","name":"Ageu","aliases":["Ag","Hag"],"verses":[15,23]},{"slug":"zechariah","name":"Zacarias","aliases":["Zc","Zac","Zech"],"verses":[21,13,10,14,11,15,14,23,17,12,17,14,9,21]},{"slug":"malachi","name":"Malaquias","aliases":["Ml","Mal"],"verses":[14,17,18,6]},{"slug":"matthew","name":"Mateus","aliases":["Mt","Mat","Matt"],"verses":[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20]},{"slug":"mark","name":"Marcos","aliases":["Mc","Mar","Mr","Mk"],"verses":[45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20]},{"slug":"luke","name":"Lucas","aliases":["Lc","Luc","Lk"],"verses":[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53]},{"slug":"john","name":"João","aliases":["Jo","Joao","Jhn"],"verses":[51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25]},{"slug":"acts","name":"Atos","aliases":["At","Act","Acts"],"verses":[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31]},{"slug":"romans","name":"Romanos","aliases":["Rm","Rom","Ro"],"verses":[32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27]},{"slug":"1-corinthians","name":"1 Coríntios","aliases":["1Co","1Cor"],"verses":[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24]},{"slug":"2-corinthians","name":"2 Coríntios","aliases":["2Co","2Cor"],"verses":[24,17,18,18,21,18,16,24,15,18,33,21,14]},{"slug":"galatians","name":"Gálatas","aliases":["Gl","Gal"],"verses":[24,21,29,31,26,18]},{"slug":"ephesians","name":"Efésios","aliases":["Ef","Eph"],"verses":[23,22,21,32,33,24]},{"slug":"philippians","name":"Filipenses","aliases":["Fp","Fl","Phil"],"verses":[30,30,21,23]},{"slug":"colossians","name":"Colossenses","aliases":["Cl","Col"],"verses":[29,23,25,18]},{"slug":"1-thessalonians","name":"1 Tessalonicenses","aliases":["1Ts","1Tess","1Thess"],"verses":[10,20,13,18,28]},{"slug":"2-thessalonians","name":"2 Tessalonicenses","aliases":["2Ts","2Tess","2Thess"],"verses":[12,17,18]},{"slug":"1-timothy","name":"1 Timóteo","aliases":["1Tm","1Tim"],"verses":[20,15,16,16,25,21]},{"slug":"2-timothy","name":"2 Timóteo","aliases":["2Tm","2Tim"],"verses":[18,26,17,22]},{"slug":"titus","name":"Tito","aliases":["Tt","Tit"],"verses":[16,15,15]},{"slug":"philemon","name":"Filemom","aliases":["Fm","Phm"],"verses":[25]},{"slug":"hebrews","name":"Hebreus","aliases":["Hb","Heb"],"verses":[14,18,19,16,14,20,28,13,28,39,40,29,25]},{"slug":"james","name":"Tiago","aliases":["Tg","Ti","Jas"],"verses":[27,26,18,17,20]},{"slug":"1-peter","name":"1 Pedro","aliases":["1Pe","1Pet"],"verses":[25,25,22,19,14]},{"slug":"2-peter","name":"2 Pedro","aliases":["2Pe","2Pet"],"verses":[21,22,18]},{"slug":"1-john","name":"1 João","aliases":["1Jo","1John"],"verses":[10,29,24,21,21]},{"slug":"2-john","name":"2 João","aliases":["2Jo","2John"],"verses":[13]},{"slug":"3-john","name":"3 João","aliases":["3Jo","3John"],"verses":[14]},{"slug":"jude","name":"Judas","aliases":["Jd","Jud","Jude"],"verses":[25]},{"slug":"revelation","name":"Apocalipse","aliases":["Ap","Rev"],"verses":[20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21]}];
var aliases=new Map(),bySlug=new Map(),cache=new Map();
function fold(s){return String(s||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[ºª]/g,"").replace(/[‐‑‒–—−]/g,"-").replace(/\u00a0/g," ");}
function aliasKey(s){return fold(s).replace(/[.\s-]+/g,"");}
function escape(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
BOOKS.forEach(function(b){
 bySlug.set(b.slug,b);var names=[b.name,b.slug.replace(/-/g," ")].concat(b.aliases);
 names.slice().forEach(function(n){var m=/^([123])\s*(.+)$/.exec(n);if(m){var roman=["","I","II","III"][+m[1]];names.push(roman+" "+m[2],m[1]+". "+m[2],m[1]+"ª "+m[2]);}});
 names.forEach(function(n){var k=aliasKey(n);if(k!=="jo"||b.slug!=="job")aliases.set(k,b);});
});
function resolveBook(s){if(bySlug.has(s))return bySlug.get(s);if(/^jó$/i.test(String(s||"").trim()))return bySlug.get("job");return aliases.get(aliasKey(s))||null;}
var aliasPattern=Array.from(aliases.keys()).sort(function(a,b){return b.length-a.length;}).map(function(k){return k.split("").map(escape).join("[.\\s]*").replace(/^([123])/,"$1[ºª]?");}).join("|");
var fullPattern=new RegExp("(?<![\\p{L}\\p{N}])("+aliasPattern+")[,.\\s]*(?:cap(?:itulo)?s?\\.?\\s*)?(\\d{1,3}|[ivxlcdm]{1,8})(?![\\p{L}\\p{N}])","giu");
function mapped(s){var value="",map=[],offset=0;for(var ch of String(s||"")){var f=fold(ch);for(var i=0;i<f.length;i++){value+=f[i];map.push(offset);}offset+=ch.length;}map.push(offset);return {value:value,map:map};}
function roman(s){if(/^\d+$/.test(s))return +s;var vals={i:1,v:5,x:10,l:50,c:100,d:500,m:1000},n=0;for(var i=0;i<s.length;i++)n+=(vals[s[i]]||0)<(vals[s[i+1]]||0)?-vals[s[i]]:vals[s[i]]||0;var rest=n,out="";[[1000,"m"],[900,"cm"],[500,"d"],[400,"cd"],[100,"c"],[90,"xc"],[50,"l"],[40,"xl"],[10,"x"],[9,"ix"],[5,"v"],[4,"iv"],[1,"i"]].forEach(function(p){while(rest>=p[0]){out+=p[1];rest-=p[0];}});return out===s?n:0;}
function valid(r){var b=bySlug.get(r.book);return !!(b&&Number.isInteger(r.chapter)&&Number.isInteger(r.endChapter)&&r.chapter>=1&&r.endChapter>=r.chapter&&r.endChapter<=b.verses.length&&r.verse>=1&&r.verse<=b.verses[r.chapter-1]&&r.endVerse>=1&&r.endVerse<=b.verses[r.endChapter-1]&&(r.endChapter>r.chapter||r.endVerse>=r.verse));}
function make(b,ch,v,ec,ev,method,start,end){var r={book:b.slug,name:b.name,chapter:ch,verse:v,endChapter:ec,endVerse:ev,method:method,start:start,end:end};return valid(r)?r:null;}
function expression(s,start,after,b,ch,method,verseOnly){
 var at=after,v=verseOnly?ch:0,c=verseOnly?1:ch,ec=c,ev=0,isVerse=!!verseOnly;
 var next=/^\s*(?:(?:[:.,/]\s*)?(?:versiculos?|vv?)\.?\s+|[:.,/])\s*(\d{1,3})(?!\d)/.exec(s.slice(at));
 if(!verseOnly&&next){v=+next[1];isVerse=true;at+=next[0].length;}
 if(!isVerse&&b.verses.length===1&&!/\bcap(?:itulo)?s?\.?\s/.test(s.slice(start,after))){v=c;c=1;ec=1;isVerse=true;}
 var range=/^\s*(?:-|\ba\b|\bate\b)\s*(?:(\d{1,3})\s*[:./]\s*)?(\d{1,3})(?!\d)/.exec(s.slice(at));
 if(range){at+=range[0].length;if(isVerse){ec=range[1]?+range[1]:c;ev=+range[2];}else if(b.verses.length===1){v=c;c=1;ec=1;ev=+range[2];isVerse=true;}else ec=+range[2];}
 if(!isVerse){v=1;ev=b.verses[ec-1]||0;}else ev=ev||v;
 var out=[],first=make(b,c,v,ec,ev,method,start,at);if(first)out.push(first);
 var activeChapter=ec,activeVerse=isVerse;
 for(var i=0;i<100;i++){
  var more=/^\s*([,;]|\be\b)\s*(?:(\d{1,3})\s*[:.]\s*)?(\d{1,3})(?![\p{L}\p{N}])/u.exec(s.slice(at));if(!more)break;
  var a=at;at+=more[0].length;
  var cc=more[2]?+more[2]:activeChapter,vv=+more[3],ee=cc,endv=vv,vm=activeVerse||!!more[2];
  var tail=/^\s*(?:-|\ba\b|\bate\b)\s*(?:(\d{1,3})\s*[:./]\s*)?(\d{1,3})(?!\d)/.exec(s.slice(at));
  if(!vm){cc=vv;ee=cc;vv=1;endv=b.verses[cc-1]||0;}
  if(tail){at+=tail[0].length;if(vm){ee=tail[1]?+tail[1]:cc;endv=+tail[2];}else{ee=+tail[2];endv=b.verses[ee-1]||0;}}
  var ref=make(b,cc,vv,ee,endv,method,a,at);if(ref)out.push(ref);activeChapter=ee;activeVerse=vm;
 }
 return {refs:out,end:at};
}
function find(text,options){
 options=options||{};var raw=String(text||""),m=mapped(raw),s=m.value,out=[],blocked=[],match;
 var re=new RegExp(fullPattern.source,fullPattern.flags);
 while((match=re.exec(s))){
  var original=raw.slice(m.map[match.index],m.map[match.index+match[1].length]),b=resolveBook(original)||resolveBook(match[1]);if(!b)continue;
  var method=/^[ivxlcdm]+$/.test(match[2])?"capítulo romano":aliasKey(match[1])===aliasKey(b.name)?"referência completa":"abreviação";
  var parsed=expression(s,match.index,re.lastIndex,b,roman(match[2]),method,false);blocked.push([match.index,parsed.end]);out.push.apply(out,parsed.refs);re.lastIndex=Math.max(re.lastIndex,parsed.end);
 }
 var base=options.context,baseBook=base&&resolveBook(base.book||base.name);
 function contextAt(i){var before=out.filter(function(r){return r.start<i;}).sort(function(a,b){return b.start-a.start;})[0];return before?{b:bySlug.get(before.book),chapter:before.endChapter}:baseBook?{b:baseBook,chapter:Number(base.chapter)}:null;}
 var relative=/(?<![\p{L}\p{N}])(?:(cap(?:itulo)?s?\.?)\s*(\d{1,3}|[ivxlcdm]{1,8})|(vv?\.?|versiculos?)\s*(\d{1,3})|(\d{1,3})\s*[:.]\s*(\d{1,3}))(?![\p{L}\p{N}])/giu;
 while((match=relative.exec(s))){
  if(blocked.some(function(p){return match.index>=p[0]&&match.index<p[1];}))continue;
  var ctx=contextAt(match.index);if(!ctx)continue;
  var after=relative.lastIndex,ref,parsed;
  if(match[1]&&options.allowChapterLabel===false)continue;
  if(match[1])parsed=expression(s,match.index,after,ctx.b,roman(match[2]),"capítulo no contexto",false);
  else {
   var ch=match[5]?+match[5]:ctx.chapter,v=+(match[4]||match[6]);
   var tail=/^\s*(?:-|\ba\b|\bate\b)\s*(?:(\d{1,3})\s*[:.]\s*)?(\d{1,3})(?!\d)/.exec(s.slice(after)),ec=tail&&tail[1]?+tail[1]:ch,ev=tail?+tail[2]:v;
   if(tail)after+=tail[0].length;
   ref=make(ctx.b,ch,v,ec,ev,match[3]?"versículo no contexto":"capítulo e versículo no contexto",match.index,after);parsed={refs:ref?[ref]:[],end:after};
  }
  blocked.push([match.index,parsed.end]);out.push.apply(out,parsed.refs);relative.lastIndex=parsed.end;
 }
 if(options.heading&&baseBook&&!out.length){var bare=/^\s*(\d{1,3})(?:\s*(-|a|ate)\s*(\d{1,3}))?\s*$/.exec(s);if(bare){var r=make(baseBook,+base.chapter,+bare[1],+base.chapter,+(bare[3]||bare[1]),"intervalo no título",0,s.length);if(r)out.push(r);}}
 return out.sort(function(a,b){return a.start-b.start;}).map(function(r){var start=m.map[r.start],end=m.map[r.end];return Object.assign({},r,{start:start,end:end,label:raw.slice(start,end)});});
}
function key(r){return [r.book,r.chapter,r.verse,r.endChapter,r.endVerse].join("/");}
function unique(rows){var seen=new Set();return rows.filter(function(r){var k=key(r);if(seen.has(k))return false;seen.add(k);return true;});}
function format(r){var s=(bySlug.get(r.book)||{}).name+" "+r.chapter+":"+r.verse;return s+(r.endChapter!==r.chapter?"–"+r.endChapter+":"+r.endVerse:r.endVerse!==r.verse?"–"+r.endVerse:"");}
function inside(a,b){return a.book===b.book&&(a.chapter>b.chapter||a.chapter===b.chapter&&a.verse>=b.verse)&&(a.endChapter<b.endChapter||a.endChapter===b.endChapter&&a.endVerse<=b.endVerse);}
function suggestion(title){var s=fold(title);if(/(?:filho|deus)\s+prodigo|pai\s+misericordioso/.test(s))return "Lucas 15:11–32";if(/bom\s+samaritano/.test(s))return "Lucas 10:25–37";if(/parabola\s+do\s+semeador/.test(s))return "Mateus 13:1–23; Marcos 4:1–20; Lucas 8:4–15";return "";}
function analyze(sections,options){
 options=options||{};var fallback=options.fallback?find(options.fallback):[],rows=[],methods={},linked=0,unlinked=0,total=0,examples=[],previousScope=[];
 for(var si=0;si<sections.length;si++){
  var section=sections[si],title=String(section.title||"Seção "+(si+1)),parents=[],last=null,group=null;
  (section.contextTitles||[]).forEach(function(t){var found=find(t,{context:parents[0],heading:true,allowChapterLabel:false});if(found.length)parents=found;});
  var scope=find(title,{context:parents[0]||previousScope[0]||fallback[0],heading:true,allowChapterLabel:false});
  if(!scope.length&&parents.length)scope=parents.slice();
  if(!scope.length&&options.themes){scope=find(suggestion(title));scope.forEach(function(r){r.method="sugestão confirmada do título";});}
  if(!scope.length)scope=fallback.slice();
  function flush(){if(!group)return;var body=group.text.join("\n\n"),prefix=(options.title?options.title.slice(0,180)+" · ":"")+title.slice(0,220)+"\n\n";
   for(var offset=0;offset<body.length;){var end=Math.min(body.length,offset+17000);if(end<body.length){var cut=body.lastIndexOf(" ",end);if(cut>offset+8000)end=cut+1;}var text=prefix+body.slice(offset,end);offset=end;group.targets.forEach(function(item){var r=item.ref;rows.push({book:r.book,chapter:r.chapter,verse:r.verse,chapter_to:r.endChapter,verse_to:r.endVerse,text:text,marker:title+" · "+item.kind+" · "+r.method});});}group=null;}
  for(var bi=0;bi<section.blocks.length;bi++){
   var block=section.blocks[bi],text=String(block.text||"").trim();if(!text)continue;
   var context=scope[0]||last,found=find(text,{context:context,heading:!!block.heading,allowChapterLabel:false});
   if(block.heading){if(found.length){flush();scope=found;last=found[found.length-1];}else if(new RegExp(fullPattern.source,fullPattern.flags).test(fold(text))||/^(?:vv?\.?\s*\d|versiculos?\s*\d|\d+\s*[-:])/.test(fold(text))){flush();scope=[];last=null;}continue;}
   total++;var targets=[];
   scope.forEach(function(r){if(!found.some(function(f){return inside(f,r);}))targets.push({ref:r,kind:fallback.some(function(f){return key(f)===key(r);})?"passagem informada":"título da seção"});});
   found.forEach(function(r){var main=scope.some(function(s){return inside(r,s);});if(main||options.support!==false)targets.push({ref:r,kind:main?"trecho específico":"citação no parágrafo"});});
   if(!targets.length&&last&&/^(?:neste|nesse|este|esse|deste|desse)\s+(?:vers[ií]culo|texto|trecho|relato|epis[oó]dio|passagem)\b/i.test(text))targets=[{ref:last,kind:"continuação do contexto"}];
   var seen=new Set();targets=targets.filter(function(t){var k=key(t.ref);if(seen.has(k))return false;seen.add(k);return true;});
   targets=targets.filter(function(t,i){return !targets.some(function(other,j){return i!==j&&other.kind===t.kind&&key(other.ref)!==key(t.ref)&&inside(t.ref,other.ref);});});
   if(found.length)last=found[found.length-1];
   if(!targets.length){flush();unlinked++;continue;}linked++;
   targets.forEach(function(t){methods[t.ref.method]=(methods[t.ref.method]||0)+1;});
   var signature=targets.map(function(t){return key(t.ref)+t.kind;}).join("|");if(!group||group.signature!==signature){flush();group={signature:signature,targets:targets,text:[]};}group.text.push(text);
   if(examples.length<80)examples.push({section:title,text:text.slice(0,280),targets:targets.map(function(t){return {reference:format(t.ref),kind:t.kind,method:t.ref.method};})});
  }
  flush();previousScope=scope.length?scope.slice():last?[last]:[];
 }
 return {rows:rows,report:{blocks:total,linkedBlocks:linked,unlinkedBlocks:unlinked,links:rows.length,methods:methods,examples:examples,fallback:fallback.map(format)}};
}
var api={books:BOOKS,resolveBook:resolveBook,find:find,format:format,valid:valid,analyze:analyze,suggestion:suggestion,unique:unique};
global.PBScriptureRefs=api;if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
