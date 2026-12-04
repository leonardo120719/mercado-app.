(function(){
"use strict";
var DB_NAME="PulpitoBibleModules",DB_VERSION=3;
var canonical="genesis|exodus|leviticus|numbers|deuteronomy|joshua|judges|ruth|1-samuel|2-samuel|1-kings|2-kings|1-chronicles|2-chronicles|ezra|nehemiah|esther|job|psalms|proverbs|ecclesiastes|song-of-solomon|isaiah|jeremiah|lamentations|ezekiel|daniel|hosea|joel|amos|obadiah|jonah|micah|nahum|habakkuk|zephaniah|haggai|zechariah|malachi|matthew|mark|luke|john|acts|romans|1-corinthians|2-corinthians|galatians|ephesians|philippians|colossians|1-thessalonians|2-thessalonians|1-timothy|2-timothy|titus|philemon|hebrews|james|1-peter|2-peter|1-john|2-john|3-john|jude|revelation".split("|");
var myBibleIds=[10,20,30,40,50,60,70,80,90,100,110,120,130,140,150,160,190,220,230,240,250,260,290,300,310,330,340,350,360,370,380,390,400,410,420,430,440,450,460,470,480,490,500,510,520,530,540,550,560,570,580,590,600,610,620,630,640,650,660,670,680,690,700,710,720,730];
var idToBook={};myBibleIds.forEach(function(id,i){idToBook[id]=canonical[i];});
var modules=[], dbPromise=null, busy=false, lastStatus="", notify=function(){},onUpdated=function(){};
var requested=[
 {code:"NVI",name:"Nova Versão Internacional",holder:"Biblica",status:"Protegida por direitos autorais"},
 {code:"NTLH",name:"Nova Tradução na Linguagem de Hoje",holder:"Sociedade Bíblica do Brasil",status:"Protegida por direitos autorais"},
 {code:"NAA",name:"Nova Almeida Atualizada",holder:"Sociedade Bíblica do Brasil",status:"Protegida por direitos autorais"},
 {code:"ACF",name:"Almeida Corrigida Fiel",holder:"Sociedade Bíblica Trinitariana",status:"Protegida por direitos autorais"},
 {code:"KJV 1611",name:"King James Version, edição de 1611",holder:"Regras variam conforme o país e a edição",status:"Importar arquivo cuja distribuição seja permitida"}
];
function clean(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function simplifyText(s){return String(s==null?"":s).replace(/<br\s*\/?>/gi,"\n").replace(/<\/(?:p|div|h[1-6]|li)>/gi,"\n").replace(/<[^>]*>/g,"").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/\n{3,}/g,"\n\n").trim();}
function dbOpen(){if(dbPromise)return dbPromise;dbPromise=new Promise(function(resolve,reject){if(!window.indexedDB)return reject(Error("Este navegador não disponibiliza IndexedDB"));var r=indexedDB.open(DB_NAME,DB_VERSION);r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains("modules"))d.createObjectStore("modules",{keyPath:"id"});if(!d.objectStoreNames.contains("chapters"))d.createObjectStore("chapters",{keyPath:"key"}).createIndex("moduleId","moduleId",{unique:false});if(!d.objectStoreNames.contains("commentaries"))d.createObjectStore("commentaries",{keyPath:"key"}).createIndex("moduleId","moduleId",{unique:false});if(!d.objectStoreNames.contains("lexicon"))d.createObjectStore("lexicon",{keyPath:"key"}).createIndex("moduleId","moduleId",{unique:false});if(!d.objectStoreNames.contains("commentaryEntries")){var es=d.createObjectStore("commentaryEntries",{keyPath:"key"});es.createIndex("moduleId","moduleId",{unique:false});es.createIndex("passage",["moduleId","book","chapter"],{unique:false});}};r.onsuccess=function(){resolve(r.result);};r.onerror=function(){reject(r.error||Error("Não foi possível abrir a biblioteca local"));};});return dbPromise;}
function request(req){return new Promise(function(resolve,reject){req.onsuccess=function(){resolve(req.result);};req.onerror=function(){reject(req.error);};});}
async function loadCatalog(){var db=await dbOpen();modules=await request(db.transaction("modules","readonly").objectStore("modules").getAll());modules.sort(function(a,b){return (a.name||"").localeCompare(b.name||"");});return modules;}
function ready(){return loadCatalog();}
function installed(){return modules.slice();}
function moduleName(version){var id=String(version||"").slice(6);var m=modules.find(function(x){return x.id===id;});return m?m.name:"Módulo não encontrado";}
function bibleOptions(selected){return modules.filter(function(m){return m.type==="bible";}).map(function(m){var value="local:"+m.id;return '<option value="'+clean(value)+'"'+(selected===value?" selected":"")+'>'+clean(m.abbreviation||m.name)+" — "+clean(m.name)+"</option>";}).join("");}
function getModuleByVersion(version){return modules.find(function(m){return "local:"+m.id===version&&m.type==="bible";});}
async function getChapter(version,book,chapter){await dbOpen();var m=getModuleByVersion(version);if(!m)throw Error("Módulo de Bíblia não instalado neste dispositivo");var key=m.id+"/"+book+"/"+chapter;var db=await dbOpen();var row=await request(db.transaction("chapters","readonly").objectStore("chapters").get(key));if(!row||!row.verses||!row.verses.length)throw Error("Este módulo não contém "+book+" "+chapter);return {verses:row.verses,copyright:"Módulo instalado localmente · "+m.name+" · "+(m.license||"Licença não informada no arquivo")+". Verifique as condições de uso da edição.",version:m.abbreviation||m.name};}


/* Commentary-to-verse matching shared by coverage badges and the opened text.
   Empty verse ranges describe a chapter note; a lone starting verse describes
   that one verse, avoiding indicators on unrelated verses. */
function commentaryCovers(e,chapter,verse){
 var first=Number(e.fromChapter)||0,last=Number(e.toChapter)||first,chap=Number(chapter);
 if(first&&chap<first)return false;
 if(last&&chap>last)return false;
 if(!verse)return true;
 var from=Number(e.fromVerse)||0,to=Number(e.toVerse)||0,n=Number(verse);
 if(first===chap&&from&&n<from)return false;
 if(last===chap){
  if(to&&n>to)return false;
  if(!to&&from&&first===last&&n>from)return false;
 }
 return true;
}
function forEachIndexedCommentary(db,moduleId,book,chapter,visitor,maxMatches){
 return new Promise(function(resolve,reject){
  var count=0,tx=db.transaction("commentaryEntries","readonly");
  var index=tx.objectStore("commentaryEntries").index("passage");
  var request=index.openCursor(IDBKeyRange.only([moduleId,book,Number(chapter)]));
  request.onerror=function(){reject(request.error||Error("Não foi possível consultar comentários"));};
  tx.onabort=function(){reject(tx.error||Error("Consulta interrompida"));};
  request.onsuccess=function(){
   var cursor=request.result;
   if(!cursor){resolve(count);return;}
   if(visitor(cursor.value))count++;
   if(maxMatches&&count>=maxMatches){resolve(count);return;}
   cursor.continue();
  };
 });
}
async function getCommentaries(book,chapter,verse,moduleId){
 var db=await dbOpen(),chap=Number(chapter),active=modules.filter(function(m){return m.type==="commentary"&&(!moduleId||m.id===moduleId);});
 var found=await Promise.all(active.map(async function(m){
  var results=[];
  function accept(e){if(!commentaryCovers(e,chap,verse))return false;
   results.push({moduleId:m.id,moduleName:m.name,text:e.text,marker:e.marker,fromChapter:e.fromChapter,fromVerse:e.fromVerse});
   return true;
  }
  if(m.storage==="entries-v1"){
   await forEachIndexedCommentary(db,m.id,book,chap,accept,45);
  }else{
   var row=await request(db.transaction("commentaries","readonly").objectStore("commentaries").get(m.id+"/"+book));
   var list=row&&row.entries||[];
   for(var i=0;i<list.length&&results.length<45;i++)accept(list[i]);
  }
  return results;
 }));
 return found.flat().slice(0,100);
}
/* Single indexed scan per installed commentary module for the visible chapter.
   Indicators appear only where a real module entry covers the verse. */
async function getCommentaryCoverage(book,chapter,verseNumbers){
 var nums=Array.from(new Set((verseNumbers||[]).map(Number).filter(function(v){return Number.isInteger(v)&&v>0&&v<=200;})));
 var coverage=Object.create(null);
 nums.forEach(function(v){coverage[v]=[];});
 if(!nums.length)return coverage;
 var chosen=modules.filter(function(m){return m.type==="commentary";});
 if(!chosen.length)return coverage;
 var db=await dbOpen();
 await Promise.all(chosen.map(async function(m){
  var count=Object.create(null);
  nums.forEach(function(v){count[v]=0;});
  function countEntry(e){
   var any=false;
   nums.forEach(function(v){if(commentaryCovers(e,chapter,v)){count[v]++;any=true;}});
   return any;
  }
  if(m.storage==="entries-v1"){
   await forEachIndexedCommentary(db,m.id,book,chapter,countEntry,0);
  }else{
   var row=await request(db.transaction("commentaries","readonly").objectStore("commentaries").get(m.id+"/"+book));
   (row&&row.entries||[]).forEach(countEntry);
  }
  nums.forEach(function(v){if(count[v])coverage[v].push({moduleId:m.id,moduleName:m.name,count:count[v]});});
 }));
 return coverage;
}
function renderVerse(raw,book,showStrong){var source=String(raw||"");var pattern=/<s>([0-9]{1,5})<\/s>/gi,position=0,output="",match;
 function chunk(str){return clean(str.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n").replace(/<[^>]*>/g,"").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&"));}
 while((match=pattern.exec(source))!==null){output+=chunk(source.slice(position,match.index));var prefix=canonical.indexOf(book)<39?"H":"G";var code=prefix+Number(match[1]);if(showStrong){output+='<button type="button" class="strong-badge" data-strong="'+code+'" aria-label="Abrir dicionário Strong '+code+'" title="Clique uma vez para abrir o significado Strong '+code+'">'+code+'</button>';}position=match.index+match[0].length;}
 output+=chunk(source.slice(position));return output;}
function filenameSlug(s){return String(s||"modulo").replace(/\.[^.]+$/,"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,58)||"modulo";}
function recordSet(result){return (result||[]).flatMap(function(r){return r.values.map(function(values){var o={};r.columns.forEach(function(c,i){o[c.toLowerCase()]=values[i];});return o;});});}
function getInfo(db){if(!recordSet(db.exec("SELECT name FROM sqlite_master WHERE type='table' AND lower(name)='info'")).length)return {};try{var rows=recordSet(db.exec("SELECT * FROM info")),obj={};rows.forEach(function(r){obj[String(r.name||r.key||"").toLowerCase()]=String(r.value||"");});return obj;}catch(e){return {};}}
function ensureBook(x){if(typeof x==="number"||/^\d+$/.test(String(x)))return idToBook[Number(x)]||canonical[Number(x)-1]||null;var name=String(x||"").toLowerCase().trim();var found=canonical.find(function(slug){return slug===name;});return found||null;}
function normalizeBible(rows){var groups=new Map();var count=0;rows.forEach(function(r){var book=ensureBook(r.book||r.book_slug||r.book_number||r.bookid||r.book_id),ch=Number(r.chapter||r.chapter_number),v=Number(r.verse||r.number);if(!book||!Number.isInteger(ch)||ch<1||ch>200||!Number.isInteger(v)||v<1||v>200)return;var content=String(r.text??r.content??"").slice(0,15000);var key=book+"/"+ch;if(!groups.has(key))groups.set(key,{book:book,chapter:ch,verses:[]});groups.get(key).verses.push({number:v,text:content});count++;});groups.forEach(function(row){row.verses.sort(function(a,b){return a.number-b.number;});});if(!count)throw Error("Não encontrei versículos reconhecíveis no módulo.");return {groups:Array.from(groups.values()),count:count};}
function normalizeCommentaries(rows,exegesis){var groups=new Map(),count=0;rows.forEach(function(r){var book=ensureBook(r.book||r.book_slug||r.book_number||r.book_id);if(!book)return;var cf=Number(r.chapter_number_from??r.chapter??r.chapter_from??0);var vf=Number(r.verse_number_from??r.verse??r.verse_from??0);var ct=Number(r.chapter_number_to??r.chapter_to??cf);var vt=Number(r.verse_number_to??r.verse_to??0);var txt=simplifyText(r.text??r.commentary??r.content??r.definition).slice(0,30000);if(!txt||!Number.isInteger(cf)||cf<0||cf>200)return;var entry={fromChapter:cf,fromVerse:vf,toChapter:ct||cf,toVerse:vt,marker:String(r.marker||r.reference||""),text:txt,author:String(r.author||r.commentator||"").slice(0,180),work:String(r.work||r.title||"").slice(0,240),reference:String(r.reference||r.page||r.section||"").slice(0,180),area:String(r.area||r.category||r.subject||"").slice(0,100),keywords:Array.isArray(r.keywords)?r.keywords.map(String).slice(0,30):String(r.keywords||"").split(/[;,|]/).map(function(x){return x.trim();}).filter(Boolean).slice(0,30)};if(!groups.has(book))groups.set(book,{book:book,entries:[]});groups.get(book).entries.push(entry);count++;});if(!count)throw Error("Não encontrei fontes vinculadas a livros bíblicos. Informe book e content/text em cada registro.");return {groups:Array.from(groups.values()),count:count};}

function dictTopic(x){var s=String(x==null?"":x).trim(),m=/^([GH])0*(\d{1,5})$/i.exec(s);return m?m[1].toUpperCase()+Number(m[2]):s.toLocaleLowerCase("pt-BR");}
function normalizeDictionary(rows){
 var entries=new Map();
 rows.forEach(function(r){
  var original=String(r.topic??r.word??r.keyword??"").trim(),topic=dictTopic(original);
  var definition=simplifyText(r.definition??r.text??r.content??"").slice(0,30000);
  if(!topic||!definition||topic.length>130)return;
  if(entries.has(topic)&&entries.get(topic).definition!==definition)definition=(entries.get(topic).definition+"\n\n"+definition).slice(0,32000);
  entries.set(topic,{topic:topic,original:original,definition:definition});
 });
 if(!entries.size)throw Error("A tabela dictionary não contém verbetes válidos.");
 return {groups:Array.from(entries.values()),count:entries.size};
}
/* Verse-driven lookup: retrieve every installed exegesis entry explicitly
   linked to the selected verse. Never use words from the verse as search terms. */
async function getExegesisSources(book,chapter,verse){
 var db=await dbOpen(),active=modules.filter(function(m){return m.type==="exegesis";}),found=[];
 var chap=Number(chapter),ver=Number(verse);
 await Promise.all(active.map(async function(m){
  var matches=[],tx=db.transaction("commentaryEntries","readonly");
  var req=tx.objectStore("commentaryEntries").index("moduleId").openCursor(IDBKeyRange.only(m.id));
  await new Promise(function(resolve,reject){
   req.onerror=function(){reject(req.error||Error("Falha ao pesquisar módulo exegético"));};
   req.onsuccess=function(){
    var c=req.result;if(!c){resolve();return;}
    var e=c.value,hasVerseRange=Number(e.fromVerse)>0||Number(e.toVerse)>0;
    if(e.book===book&&hasVerseRange&&commentaryCovers(e,chap,ver)){
     matches.push({moduleId:m.id,moduleName:m.name,author:e.author||m.name,work:e.work||m.name,reference:e.reference||e.marker||"",area:e.area||"Fonte exegética",keywords:e.keywords||[],content:e.content||e.text||"",fromChapter:e.fromChapter,toChapter:e.toChapter,fromVerse:e.fromVerse,toVerse:e.toVerse});
    }
    c.continue();
   };
  });
  found=found.concat(matches);
 }));
 return found;
}
async function getDictionaryEntry(term,moduleId){
 var topic=dictTopic(term);if(!topic)return [];
 var db=await dbOpen(),selected=modules.filter(function(m){return m.type==="dictionary"&&(!moduleId||m.id===moduleId);});
 var entries=await Promise.all(selected.map(async function(m){
  var row=await request(db.transaction("lexicon","readonly").objectStore("lexicon").get(m.id+"/"+topic));
  return row?{topic:row.original||row.topic,definition:row.definition,moduleId:m.id,moduleName:m.name,license:m.license}:null;
 }));
 return entries.filter(Boolean);
}


/* Large MyBible commentary importer: rows are written in small transactions
   to an IndexedDB passage index. The whole 30k-row result is never materialized
   into a JS array. Older modules continue using the legacy store. */
function importStatus(text){
 lastStatus=text;
 var area=document.getElementById("module-status");
 if(area)area.textContent=text;
}
function makeLargeModuleMeta(info,filename){
 var now=Date.now(),name=String(info.name||info.description||filename).slice(0,130);
 return {id:"ext-"+filenameSlug(filename).slice(0,35)+"-c-"+now.toString(36)+"-"+Math.floor(Math.random()*1679616).toString(36),
  type:"commentary",name:name,abbreviation:String(info.abbreviation||filename.split(".")[0]).slice(0,30),
  language:String(info.language||"pt").slice(0,60),license:String(info.license||info.copyright||"não informada").slice(0,400),
  description:String(info.detailed_info||"").slice(0,400),format:"MyBible SQLite3 (por capítulo)",
  storage:"entries-v1",count:0,file:filename,installedAt:now};
}
function streamedCommentaryRows(row){
 var book=ensureBook(row.book??row.book_slug??row.book_number??row.book_id);
 if(!book)return [];
 var first=Number(row.chapter_number_from??row.chapter??row.chapter_from??0);
 var last=Number(row.chapter_number_to??row.chapter_to??first)||first;
 if(!Number.isInteger(first)||first<1||first>200||!Number.isInteger(last)||last<first||last>200)return [];
 var fv=Number(row.verse_number_from??row.verse??row.verse_from??0)||0;
 var lv=Number(row.verse_number_to??row.verse_to??0)||0;
 var content=simplifyText(row.text??row.commentary??row.content);
 if(!content)return [];
 var list=[];
 for(var ch=first;ch<=last;ch++)list.push({
  book:book,chapter:ch,fromChapter:first,toChapter:last,fromVerse:fv,toVerse:lv,
  marker:String(row.marker||"").slice(0,200),author:String(row.author||row.commentator||"").slice(0,180),work:String(row.work||row.title||"").slice(0,240),reference:String(row.reference||row.page||row.section||"").slice(0,180),text:content
 });
 return list;
}
async function writeCommentaryBatch(batch){
 if(!batch.length)return;
 var db=await dbOpen(),tx=db.transaction("commentaryEntries","readwrite"),store=tx.objectStore("commentaryEntries");
 var done=new Promise(function(resolve,reject){
  tx.oncomplete=resolve;tx.onabort=function(){reject(tx.error||Error("Armazenamento interrompido"));};
  tx.onerror=function(){reject(tx.error||Error("Não foi possível salvar comentários no aparelho"));};
 });
 batch.forEach(function(entry){store.put(entry);});
 await done;
}
async function publishImportedCommentary(meta){
 var db=await dbOpen(),tx=db.transaction("modules","readwrite");
 var completed=new Promise(function(resolve,reject){tx.oncomplete=resolve;tx.onabort=function(){reject(tx.error);};tx.onerror=function(){reject(tx.error);};});
 tx.objectStore("modules").put(meta);
 await completed;
 await loadCatalog();onUpdated();
 return Object.assign({alreadySaved:true},meta);
}
async function cleanFailedCommentary(id){
 try{
  var db=await dbOpen();
  var tx=db.transaction("commentaryEntries","readwrite");
  await new Promise(function(resolve,reject){
   var source=tx.objectStore("commentaryEntries").index("moduleId"),req=source.openCursor(IDBKeyRange.only(id));
   req.onsuccess=function(){var cursor=req.result;if(cursor){cursor.delete();cursor.continue();}};
   req.onerror=function(){reject(req.error);};
   tx.oncomplete=resolve;tx.onabort=function(){reject(tx.error||Error("Falha na limpeza"));};
  });
 }catch(error){console.warn("Não foi possível limpar comentários parciais",error);}
}
async function streamCommentaryIterator(iterate,filename,info){
 var meta=makeLargeModuleMeta(info,filename),batch=[],count=0,number=0;
 try{
  for await(var row of iterate){
   number++;
   var converted=streamedCommentaryRows(row);
   for(var entry of converted){
    entry.moduleId=meta.id;
    entry.key=meta.id+"/"+entry.book+"/"+entry.chapter+"/"+number;
    batch.push(entry);
   }
   if(batch.length>=100){
    await writeCommentaryBatch(batch);batch=[];
    if(number%500<100){
     importStatus("Importando "+meta.name+": "+number.toLocaleString("pt-BR")+" comentários processados…");
     await new Promise(function(resolve){setTimeout(resolve,0);});
    }
   }
   if(converted.length)count++;
   if(number>250000)throw Error("Quantidade de comentários maior que o limite de segurança (250 mil).");
  }
  if(batch.length)await writeCommentaryBatch(batch);
  if(!count)throw Error("Não encontrei comentários compatíveis neste módulo.");
  meta.count=count;
  return await publishImportedCommentary(meta);
 }catch(e){
  await cleanFailedCommentary(meta.id);
  throw e;
 }
}
async function streamSqliteCommentaries(sqlite,filename,info){
 var statement=sqlite.prepare("SELECT * FROM commentaries");
 async function* read(){
  try{while(statement.step())yield statement.getAsObject();}
  finally{statement.free();}
 }
 return streamCommentaryIterator(read(),filename,info);
}
async function streamPackedComments(entries,meta,filename){
 async function* read(){
  for(var i=0;i<entries.length;i++){
   if(!/^chapters\/[a-z0-9-]+\/[0-9]{1,3}\.json$/i.test(entries[i].name))throw Error("Pacote de capítulos contém nome inválido");
   var raw=await entries[i].async("string"),rows=JSON.parse(raw);
   if(!Array.isArray(rows))throw Error("Capítulo não contém lista JSON");
   for(var row of rows)yield row;
   if(i%10===0)await new Promise(function(resolve){setTimeout(resolve,0);});
  }
 }
 return streamCommentaryIterator(read(),filename,meta);
}

async function parseSQLite(buffer,filename){
 if(!window.initSqlJs)throw Error("O leitor SQLite não carregou. Verifique a conexão com a internet e tente novamente.");
 var SQL=await window.initSqlJs({locateFile:function(f){return "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/"+f;}});
 var db;
 try{
  db=new SQL.Database(new Uint8Array(buffer));
  var tables=recordSet(db.exec("SELECT name FROM sqlite_master WHERE type='table'")).map(function(r){return String(r.name).toLowerCase();});
  var type=tables.includes("verses")?"bible":tables.includes("commentaries")?"commentary":tables.includes("dictionary")?"dictionary":null;
  if(!type)throw Error(tables.includes("words")?"Arquivo com apenas formas de palavras (words), sem verbetes de dicionário. Instale o léxico principal.":"SQLite sem verses, commentaries ou dictionary. Tabelas: "+(tables.join(", ")||"nenhuma")+".");
  var info=getInfo(db);
  if(type==="commentary")return await streamSqliteCommentaries(db,filename,info);
  var rows=recordSet(db.exec("SELECT * FROM "+(type==="bible"?"verses":"dictionary")));
  var normalized=type==="bible"?normalizeBible(rows):normalizeDictionary(rows);
  return {type:type,name:info.description||info.name||filename.replace(/\.((?:commentaries\.)?sqlite3|sqlite|db)$/i,""),abbreviation:filename.split(".")[0].slice(0,30),language:info.language||"não informada",license:info.license||info.copyright||"não informada",description:info.detailed_info||"",format:"MyBible SQLite3",groups:normalized.groups,count:normalized.count};
 }finally{if(db)db.close();}
}
function pickJson(json,filename){
 var meta=json.module||json.metadata||json;
 var kind=String(meta.type||json.type||"").toLowerCase();
 var bible=Array.isArray(json.verses)?json.verses:Array.isArray(json.data)?json.data:null;
 var comments=Array.isArray(json.commentaries)?json.commentaries:Array.isArray(json.comments)?json.comments:null;
 var dictionary=Array.isArray(json.dictionary)?json.dictionary:Array.isArray(json.entries)?json.entries:null;
 var exegesis=Array.isArray(json.exegesis)?json.exegesis:Array.isArray(json.sources)?json.sources:null;
 if(!kind)kind=bible?"bible":comments?"commentary":dictionary?"dictionary":exegesis?"exegesis":"";
 if(kind==="comments")kind="commentary";
 var rows=kind==="bible"?bible:kind==="commentary"?comments:kind==="exegesis"?exegesis:dictionary;
 if(!Array.isArray(rows))throw Error("O JSON não contém versículos, comentários ou verbetes.");
 var normalized=kind==="bible"?normalizeBible(rows):(kind==="commentary"||kind==="exegesis")?normalizeCommentaries(rows,kind==="exegesis"):kind==="dictionary"?normalizeDictionary(rows):null;
 if(!normalized)throw Error("Tipo de módulo não reconhecido: "+kind);
 return {type:kind,name:meta.name||meta.title||filename,abbreviation:meta.abbreviation||meta.abbr||filename.replace(/\.[^.]+$/,""),language:meta.language||"pt-BR",license:meta.license||"não informada",description:meta.description||"",format:"Púlpito JSON",groups:normalized.groups,count:normalized.count};
}
async function parseZip(file){
 if(!window.JSZip)throw Error("O leitor ZIP não carregou. Verifique a conexão e tente novamente.");
 var zip=await JSZip.loadAsync(file,{checkCRC32:false}),entries=Object.values(zip.files).filter(function(e){return !e.dir&&!/(^|\/)(__MACOSX|\.DS_Store)/i.test(e.name);});

 var manifest=entries.find(function(e){return /(?:^|\/)(?:module|manifest)\.json$/i.test(e.name);});
 var metadata=null;
 if(manifest){
  if((manifest._data&&manifest._data.uncompressedSize||0)>1024*1024)throw Error("Manifesto do ZIP muito grande.");
  try{metadata=JSON.parse(await manifest.async("string"));}catch(e){throw Error("O arquivo module.json/manifest.json está inválido.");}
 }
 var isPacked=metadata&&metadata.type==="commentary"&&metadata.format==="pulpito-commentary-chapters-v1";
 if(entries.length>(isPacked?2500:30))throw Error("O ZIP contém arquivos demais para este formato.");
 var total=entries.reduce(function(sum,e){return sum+(e._data&&e._data.uncompressedSize||0);},0);
 if(total>210*1024*1024)throw Error("O ZIP ultrapassa o limite de 210 MB descompactados.");
 if(isPacked){
  var chunks=entries.filter(function(e){return /^chapters\/[a-z0-9-]+\/[0-9]{1,3}\.json$/i.test(e.name);});
  if(!chunks.length)throw Error("Pacote de comentários sem capítulos JSON.");
  return [await streamPackedComments(chunks,metadata,file.name)];
 }
 var sqlite=entries.filter(function(e){return /\.(sqlite3?|db)$/i.test(e.name);});
 if(sqlite.length){
  var all=[];
  for(var e of sqlite){
   var size=e._data&&e._data.uncompressedSize||0;
   if(size>160*1024*1024)throw Error("Este SQLite ultrapassa 160 MB. Divida o módulo para importação.");
   importStatus("Preparando "+e.name.split("/").pop()+" ("+Math.ceil(size/1024/1024)+" MB descompactados)…");
   var bin=await e.async("uint8array");
   try{all.push(await parseSQLite(bin,e.name.split("/").pop()));}finally{bin=null;}
  }
  return all;
 }
 if(manifest){
  var meta=metadata;var kind=meta.type||meta.module&&meta.module.type;var body=entries.find(function(e){return kind==="commentary"?/(?:commentaries|comments)\.json$/i.test(e.name):kind==="dictionary"?/(?:dictionary|entries)\.json$/i.test(e.name):/verses\.json$/i.test(e.name);});
  if(!body)throw Error("O ZIP tem módulo de descrição, mas não os dados .json.");
  var records=JSON.parse(await body.async("string"));
  if(!Array.isArray(records))throw Error("O arquivo de dados deve conter uma lista JSON.");
  return [pickJson(Object.assign({},meta,kind==="commentary"?{commentaries:records}:kind==="exegesis"?{exegesis:records}:kind==="dictionary"?{dictionary:records}:{verses:records}),file.name)];
 }
 var first=entries.find(function(e){return /\.json$/i.test(e.name);});
 if(!first)throw Error("ZIP incompatível. Use SQLite3 do MyBible ou pacote ZIP/JSON válido do Púlpito Bible.");
 return [pickJson(JSON.parse(await first.async("string")),file.name)];
}
async function parseFile(file){
 var name=file.name.toLowerCase();
 if(name.endsWith(".zip")){
  if(file.size>70*1024*1024)throw Error("O ZIP excede 70 MB compactados.");
  return parseZip(file);
 }
 if(/\.(sqlite3?|db)$/.test(name)){
  if(file.size>160*1024*1024)throw Error("O SQLite excede 160 MB.");
  return [await parseSQLite(await file.arrayBuffer(),file.name)];
 }
 if(name.endsWith(".json")){
  if(file.size>70*1024*1024)throw Error("O arquivo JSON excede 70 MB.");
  return [pickJson(JSON.parse(await file.text()),file.name)];
 }
 throw Error("Formato incompatível. Escolha um ZIP, SQLite3 ou JSON.");
}
async function deleteRelated(store,id){
 return new Promise(function(resolve,reject){var idx=store.index("moduleId"),range=IDBKeyRange.only(id),req=idx.openCursor();req.onsuccess=function(){var cur=req.result;if(cur){cur.delete();cur.continue();}else resolve();};req.onerror=function(){reject(req.error);};});
}
async function relatedKeys(store,id){var db=await dbOpen();return request(db.transaction(store,"readonly").objectStore(store).index("moduleId").getAllKeys(IDBKeyRange.only(id)));}
async function saveModule(parsed,filename){
 if(parsed.alreadySaved)return parsed;
 var id="ext-"+filenameSlug(filename)+"-"+(parsed.type==="bible"?"b":parsed.type==="dictionary"?"d":parsed.type==="exegesis"?"x":"c");var db=await dbOpen();
 var meta={id:id,type:parsed.type,name:String(parsed.name||filename).slice(0,130),abbreviation:String(parsed.abbreviation||"EXT").slice(0,30),language:String(parsed.language||"").slice(0,60),license:String(parsed.license||"não informada").slice(0,400),description:String(parsed.description||"").slice(0,400),format:parsed.format,count:parsed.count,file:filename,installedAt:Date.now()};
 var collection=parsed.type==="bible"?"chapters":parsed.type==="dictionary"?"lexicon":parsed.type==="exegesis"?"commentaryEntries":"commentaries";
 var oldKeys=await relatedKeys(collection,id),tx=db.transaction(["modules",collection],"readwrite");
 var done=new Promise(function(resolve,reject){tx.oncomplete=resolve;tx.onerror=function(){reject(tx.error||Error("Falha ao gravar módulo"));};tx.onabort=function(){reject(tx.error||Error("Importação cancelada"));};});
 var store=tx.objectStore(collection);oldKeys.forEach(function(key){store.delete(key);});
 parsed.groups.forEach(function(group,gi){if(parsed.type==="exegesis"){group.entries.forEach(function(e,ei){var ch=Number(e.fromChapter)||0;var key=id+"/"+group.book+"/"+ch+"/"+gi+"/"+ei;store.put({key:key,moduleId:id,book:group.book,chapter:ch,fromChapter:e.fromChapter,toChapter:e.toChapter,fromVerse:e.fromVerse,toVerse:e.toVerse,author:e.author||parsed.name,work:e.work||parsed.name,reference:e.reference||e.marker||"",area:e.area||parsed.description||"Fonte exegética",keywords:e.keywords||[],content:e.text});});}else if(parsed.type==="dictionary"){var key=id+"/"+group.topic;store.put(Object.assign({key:key,moduleId:id},group));}else{var key=id+"/"+group.book+(parsed.type==="bible"?"/"+group.chapter:"");store.put(Object.assign({key:key,moduleId:id},group));}});
 tx.objectStore("modules").put(meta);
 await done;await loadCatalog();onUpdated();return meta;
}
async function importFiles(files){
 if(busy)return;
 var permission=document.getElementById("module-rights");
 if(!permission||!permission.checked){notify("Confirme que os arquivos foram obtidos legalmente.");return;}
 busy=true;var status=document.getElementById("module-status");
 lastStatus="Importando arquivo(s)…";if(status)status.textContent=lastStatus;
 var ok=[],problems=[];
 for(var file of files){try{var parsed=await parseFile(file);for(var item of parsed){var meta=await saveModule(item,file.name+(parsed.length>1?"-"+item.abbreviation:""));ok.push(meta.name+" ("+meta.count+" itens)");}}catch(e){problems.push(file.name+": "+(e.message||String(e)));}}
 busy=false;
 lastStatus=(ok.length?"Instalados: "+ok.join("; ")+". ":"")+(problems.length?"Não instalados: "+problems.join("; "):"");if(status)status.textContent=lastStatus;
 if(ok.length)notify(ok.length+" módulo(s) instalado(s).");if(problems.length)notify("Alguns módulos não puderam ser importados.");
 renderPage();
}
async function removeModule(id){
 var m=modules.find(function(m){return m.id===id;});if(!m)return;
 if(!confirm("Excluir o módulo '"+m.name+"' deste navegador? Suas notas pessoais não serão apagadas."))return;
 var db=await dbOpen();var ckeys=await relatedKeys("chapters",id),nkeys=await relatedKeys("commentaries",id),dkeys=await relatedKeys("lexicon",id),ekeys=await relatedKeys("commentaryEntries",id);
 var tx=db.transaction(["modules","chapters","commentaries","lexicon","commentaryEntries"],"readwrite");
 var done=new Promise(function(resolve,reject){tx.oncomplete=resolve;tx.onerror=function(){reject(tx.error);};});
 tx.objectStore("modules").delete(id);ckeys.forEach(function(key){tx.objectStore("chapters").delete(key);});
 nkeys.forEach(function(key){tx.objectStore("commentaries").delete(key);});dkeys.forEach(function(key){tx.objectStore("lexicon").delete(key);});ekeys.forEach(function(key){tx.objectStore("commentaryEntries").delete(key);});
 await done;await loadCatalog();onUpdated();notify("Módulo removido.");renderPage();
}
function getUiMarkup(){
 return '<div class="content module-library">'+
 '<div class="eyebrow">PÚLPITO BIBLE / MÓDULOS EXTERNOS</div><h1 class="page-title">Biblioteca de módulos</h1><p class="subtitle">Instale Bíblias, comentários e dicionários Strong armazenados em ZIP ou SQLite3. Os arquivos ficam neste aparelho e os comentários acompanham a passagem escolhida.</p>'+
 '<div class="grid-2"><section class="card card-pad"><div class="panel-heading"><h2 class="section-heading">Instalar arquivos</h2><span class="chip greenish">Local • sem envio para servidor</span></div>'+
 '<label class="module-upload"><span class="module-upload-icon">⇧</span><strong>Escolher arquivos ZIP, SQLite3 ou JSON</strong><span>Importe módulos de Bíblia, comentário e dicionário Strong do MyBible ou Púlpito Bible.</span><input id="module-file" type="file" multiple accept=".zip,.sqlite3,.sqlite,.db,.json"></label>'+
 '<label class="module-rights"><input id="module-rights" type="checkbox"> <span>Declaro que tenho permissão de utilizar os arquivos e que não vou redistribuir conteúdo protegido sem autorização.</span></label>'+
 '<p class="feature-note">Aceita ZIP contendo *.SQLite3, arquivos SQLite3 avulsos e ZIP/JSON estruturado para Púlpito Bible. Para o Champlin: ZIP de ~38 MB contendo SQLite3 de 124 MB, agora aceito. Módulos grandes são instalados por capítulo e podem exigir espaço e memória do aparelho. Limite: 70 MB por ZIP e 160 MB por SQLite3.</p>'+
 '<button class="btn" id="module-sample" type="button">↓ Baixar pacote de exemplo</button><p id="module-status" class="module-status" role="status" aria-live="polite">'+clean(lastStatus)+'</p></section>'+
 '<section class="card card-pad"><div class="panel-heading"><h2 class="section-heading">Meus módulos instalados</h2><span class="chip goldish">'+modules.length+' módulo(s)</span></div>'+
 (modules.length?modules.map(function(m){return '<div class="module-installed"><div><span class="chip">'+(m.type==="bible"?"BÍBLIA":m.type==="dictionary"?"DICIONÁRIO":m.type==="exegesis"?"EXEGESE":"COMENTÁRIO")+'</span><h3>'+clean(m.name)+'</h3><p class="tiny muted">'+clean(m.abbreviation)+" · "+clean(m.language)+" · "+m.count+' itens</p><p class="tiny muted">'+clean(m.format)+" · "+clean(m.license)+'</p></div><div class="row">'+(m.type==="bible"?'<button class="btn slim" data-module-activate="'+clean(m.id)+'">Ler agora</button>':"")+'<button class="btn slim" data-module-remove="'+clean(m.id)+'">Remover</button></div></div>';}).join(""):'<div class="empty">Nenhum módulo externo instalado ainda.</div>')+'</section></div>'+
 '<section class="card card-pad" style="margin-top:18px"><div class="panel-heading"><h2 class="section-heading">Consultar dicionário Strong</h2><span class="chip greenish">Léxicos instalados</span></div><div class="search-bar"><input id="dictionary-query" class="field" placeholder="Ex.: H7563 ou G3306"><button id="dictionary-search" class="btn primary" type="button">Consultar</button></div><div id="dictionary-results" class="feature-note" role="status" aria-live="polite">Após instalar um léxico, consulte aqui ou toque no número Strong dentro da Bíblia.</div></section><section class="card card-pad" style="margin-top:18px"><div class="panel-heading"><h2 class="section-heading">Traduções desejadas</h2><span class="chip">Disponíveis via importação autorizada</span></div>'+
 '<div class="module-catalog">'+requested.map(function(t){var found=modules.find(function(m){return m.type==="bible"&&((m.abbreviation||"").toUpperCase()===t.code||(m.name||"").toLowerCase()===t.name.toLowerCase());});return '<div class="module-catalog-item"><div><strong>'+clean(t.code)+' · '+clean(t.name)+'</strong><p>'+clean(t.holder)+' · '+clean(t.status)+'</p></div><span class="chip '+(found?"greenish":"")+'">'+(found?"Instalado":"Não incluído")+'</span></div>';}).join("")+'</div>'+
 '<p class="feature-note">NVI, NTLH, NAA e ACF não são fornecidas nem baixadas automaticamente pelo aplicativo. A King James de 1611 também exige verificação dos direitos aplicáveis à edição e ao território. A instalação depende de arquivo compatível obtido com autorização.</p></section>'+
 '<section class="card card-pad" style="margin-top:18px"><h2 class="section-heading">Como instalar</h2><p class="feature-note">1. Obtenha legalmente o módulo e salve o arquivo ZIP ou SQLite3 no dispositivo. 2. Toque em “Escolher arquivos” e selecione o documento no aplicativo Arquivos. 3. Confirme o direito de utilização e a importação será iniciada. 4. Ative uma Bíblia instalada pelo botão “Ler agora” ou pelo seletor de traduções. 5. Ative Comentários no leitor e toque no número Strong para consultar os dicionários instalados.</p><p class="feature-note">Os dados são armazenados em IndexedDB no navegador. Eles não são sincronizados entre aparelhos; limpar os dados do site pode apagá-los. Exporte ou mantenha cópia original dos seus ZIPs.</p></section></div>';
}

async function searchDictionaryUi(){
 var field=document.getElementById("dictionary-query"),box=document.getElementById("dictionary-results");
 if(!box||!field)return;
 var q=String(field.value||"").trim();
 if(!q){box.textContent="Informe a palavra ou código Strong.";return;}
 box.textContent="Consultando dicionários instalados…";
 try{
  var res=await getDictionaryEntry(q);
  box.innerHTML=res.length?res.map(function(row){return '<article class="module-comment"><strong>'+clean(row.moduleName)+'</strong><small>'+clean(row.topic)+'</small><p>'+clean(row.definition)+'</p></article>';}).join(""):'<p class="feature-note">Nenhuma entrada encontrada nos dicionários instalados.</p>';
 }catch(err){box.textContent=err.message||"Erro na pesquisa";}
}

function renderPage(){var root=document.getElementById("app-main");if(root)root.innerHTML=getUiMarkup();}
async function downloadSample(){
 if(!window.JSZip){notify("Biblioteca ZIP indisponível");return;}
 var zip=new JSZip();
 zip.file("module.json",JSON.stringify({type:"commentary",name:"Comentário demonstrativo Púlpito Bible",abbreviation:"EX-COM",language:"pt-BR",license:"CC0 – conteúdo demonstrativo",description:"Exemplo de estrutura; não é comentário exegético profissional."},null,2));
 zip.file("comments.json",JSON.stringify([{book:"john",chapter:15,verse:4,text:"Exemplo de anotação: observe o verbo 'permanecer' e leia João 15:1–8 antes de elaborar uma aplicação."},{book:"psalms",chapter:73,verse:3,text:"Exemplo de anotação: observe a tensão entre a prosperidade dos ímpios e a mudança de perspectiva em Salmos 73:17."}],null,2));
 var blob=await zip.generateAsync({type:"blob"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="pulpito-bible-modulo-exemplo.zip";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},2500);
}
document.addEventListener("change",function(e){if(e.target&&e.target.id==="module-file"){var files=Array.from(e.target.files||[]);if(files.length)importFiles(files);}});
document.addEventListener("click",function(e){
 var act=e.target&&e.target.closest&&e.target.closest("[data-module-remove],[data-module-activate],#module-sample,#dictionary-search");
 if(!act)return;
 if(act.id==="module-sample"){downloadSample();return;}if(act.id==="dictionary-search"){searchDictionaryUi();return;}
 if(act.dataset.moduleRemove){removeModule(act.dataset.moduleRemove);return;}
 if(act.dataset.moduleActivate){var m=modules.find(function(x){return x.id===act.dataset.moduleActivate;});if(m){onUpdated("local:"+m.id);notify("Tradução "+m.name+" selecionada.");}return;}
});
window.PBModules={ready:ready,getInstalled:installed,renderPage:renderPage,bibleOptions:bibleOptions,getChapter:getChapter,getCommentaries:getCommentaries,getCommentaryCoverage:getCommentaryCoverage,getDictionaryEntry:getDictionaryEntry,getExegesisSources:getExegesisSources,renderVerse:renderVerse,getModuleByVersion:getModuleByVersion,moduleName:moduleName,init:function(config){notify=config.notify||notify;onUpdated=config.onUpdated||onUpdated;return ready();}};
})();