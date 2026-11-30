const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const refs=require('./scripture-references.js');
const format=s=>refs.find(s).map(refs.format);
const section=(title,...blocks)=>({title,blocks:blocks.map(text=>typeof text==='string'?{text}:text)});
test('full names, accents, compact abbreviations, English and numbered books',()=>{
 for(const [input,want] of [['Lc15,11-32','Lucas 15:11–32'],['Lucas, capítulo 15, versículos 11–32','Lucas 15:11–32'],['Lucas XV:11-32','Lucas 15:11–32'],['II Timóteo 3:16','2 Timóteo 3:16'],['1ª João 2:1','1 João 2:1'],['Luke.15.11','Lucas 15:11'],['Salmos CXIX:105','Salmos 119:105'],['Song of Solomon 2:1','Cânticos 2:1']])assert.deepEqual(format(input),[want],input);
 assert.deepEqual(format('Jó 1:1 e Jo 1:1'),['Jó 1:1','João 1:1']);
});
test('verse lists and parallel citations do not turn a comma into a cross-chapter range',()=>{
 assert.deepEqual(format('Mateus 13:1–9,18–23; Marcos 4:1–20; Lucas 8:4–15'),['Mateus 13:1–9','Mateus 13:18–23','Marcos 4:1–20','Lucas 8:4–15']);
 assert.deepEqual(format('Jo 3:16; 4:1-3'),['João 3:16','João 4:1–3']);
 assert.deepEqual(format('João 3:16–4:3'),['João 3:16–4:3']);
 assert.deepEqual(format('Lucas 15–16'),['Lucas 15:1–16:31']);
});
test('contextual references need a known book/chapter; ordinary paragraph numbers are ignored',()=>{
 const options={context:{book:'luke',chapter:15}};
 assert.deepEqual(refs.find('vv. 17–24 e v. 25',options).map(refs.format),['Lucas 15:17–24','Lucas 15:25']);
 assert.deepEqual(refs.find('15:11–32',options).map(refs.format),['Lucas 15:11–32']);
 assert.deepEqual(refs.find('11–16',{...options,heading:true}).map(refs.format),['Lucas 15:11–16']);
 assert.deepEqual(refs.find('11–16',options),[]);assert.deepEqual(refs.find('v. 17'),[]);assert.deepEqual(format('2026, página 15, 32 pessoas'),[]);
});
test('canonical chapter and verse bounds reject invented references and recognize single-chapter books',()=>{
 for(const s of ['Lucas 15:33','Lucas 25:1','João 3:99','Judas 40','Mateus 13:23-1'])assert.equal(refs.find(s).length,0,s);
 assert.deepEqual(format('Judas 5–7'),['Judas 1:5–7']);assert.deepEqual(format('Jd 1'),['Judas 1:1']);
 assert.equal(refs.books.length,66);assert.equal(refs.books.reduce((n,b)=>n+b.verses.length,0),1189);
});
test('heading scope refines to a verse without duplicating a whole section; citations of support are labeled',()=>{
 const result=refs.analyze([section('Lucas 15:11–32','O pai acolhe o filho.','Em Lucas 15:20 vemos o acolhimento. Compare João 3:16.',{heading:true,text:'vv. 25–32'},'O filho mais velho protesta.')]);
 assert.equal(result.report.linkedBlocks,3);assert.equal(result.report.unlinkedBlocks,0);
 assert.ok(result.rows.some(r=>r.book==='luke'&&r.verse===20&&r.verse_to===20));
 assert.ok(result.rows.some(r=>r.book==='john'&&r.text.includes('Compare João')&&r.marker.includes('citação no parágrafo')));
 assert.ok(result.rows.some(r=>r.book==='luke'&&r.verse===25&&r.verse_to===32));
 assert.ok(!result.rows.some(r=>r.verse===11&&r.text.includes('Compare João')));
});
test('an isolated inline citation does not attach unrelated subsequent paragraphs or another section',()=>{
 const result=refs.analyze([section('Introdução','Veja João 3:16.','Nesse versículo encontramos esperança.','Agora uma informação editorial.'),section('Prefácio','Outro assunto, sem referência.')]);
 assert.equal(result.report.linkedBlocks,2);assert.equal(result.report.unlinkedBlocks,2);assert.equal(refs.analyze([section('Introdução','Veja João 3:16.')],{support:false}).rows.length,0);assert.equal(refs.analyze([section('Introdução','Lucas 15:11–32, 17')]).rows.length,1);assert.ok(!result.rows.some(r=>r.text.includes('informação editorial')));
});
test('an invalid reference heading clears the old scope instead of attaching text to the wrong passage',()=>{
 const r=refs.analyze([section('João 3:16','Primeiro texto.',{heading:true,text:'Lucas 15:99'},'Este texto não deve ir para João.')]);assert.equal(r.report.linkedBlocks,1);assert.equal(r.report.unlinkedBlocks,1);
});
test('the main passage preserves book chapter headings and thematic suggestions require opt-in',()=>{
 const sections=[section('Capítulo 1',{heading:true,text:'Capítulo 1'},'O pai recebeu o filho.')];
 assert.equal(refs.analyze(sections).rows.length,0);
 const result=refs.analyze(sections,{fallback:'Lucas 15:11–32',title:'Deus Pródigo'});assert.equal(result.report.linkedBlocks,1);assert.equal(result.rows[0].book,'luke');assert.equal(result.rows[0].chapter,15);assert.equal(result.rows[0].verse,11);assert.equal(result.rows[0].verse_to,32);
 const parables=[section('O filho pródigo','Um estudo sobre o pai.'),section('O bom samaritano','Uma explicação da misericórdia.')];
 assert.equal(refs.analyze(parables).rows.length,0);const linked=refs.analyze(parables,{themes:true});assert.deepEqual(linked.rows.map(r=>[r.chapter,r.verse,r.verse_to]),[[15,11,32],[10,25,37]]);
 assert.equal(refs.suggestion('Deus Pródigo'),'Lucas 15:11–32');
});
test('long commentary chunks preserve every body character within the storage limit',()=>{
 const text=('Uma explicação sobre a parábola. ').repeat(2000);const r=refs.analyze([section('Lucas 15:11–32',text)],{title:'Livro'});assert.ok(r.rows.length>1);assert.ok(r.rows.every(x=>x.text.length<20000));assert.equal(r.rows.map(x=>x.text.split('\n\n').slice(1).join('\n\n')).join(''),text.trim());
});
