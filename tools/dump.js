// 把 story.js 與 game.js 的文字資料輸出成 JSON，給 novel.py 使用
const fs=require('fs'),vm=require('vm'),r=__dirname+'/../';
const g=fs.readFileSync(r+'game.js','utf8');const pick=(n)=>g.match(new RegExp('const '+n+'=(\\{.*?\\});'))[1];
const parse=g.slice(g.indexOf('function parse('),g.indexOf('/* 畫面 */'));
vm.runInThisContext(fs.readFileSync(r+'story.js','utf8')+parse+`;globalThis.O={people:PEOPLE,gifts:GIFTS,invite:INVITE,ends:${pick('ENDS')},thanks:${pick('THANKS')},scenes:Object.fromEntries(Object.entries(STORY).map(([k,v])=>[k,parse(v)]))}`);
console.log(JSON.stringify(O));
