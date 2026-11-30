'use strict';
// Actual layout controller with DOM and storage simulated; no browser certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/gioco/runtime/189-eventactivationinspectorfix4.jsfrag'),'utf8');
const start=src.indexOf('const ShellLayout='),end=src.indexOf('function bind(){',start);assert(start>=0&&end>start);
const code=src.slice(start,end)+'this.layoutController=ShellLayout;';
const key='miociv-game-layout-v1';
function setup(width=1366,store={},blocked=false){
 const nodes={},classes=new Set(),writes=[];
 for(const id of ['leftPanel','rightPanel','toggleLeft','toggleRight','gameInfoRow','toggleGameInfo'])nodes[id]={attrs:{},setAttribute(k,v){this.attrs[k]=v;}};
 nodes.app={querySelector(){return {classList:{toggle(k,v){if(v)classes.add(k);else classes.delete(k);}}};}};
 const state={day:5,speed:3,pending:{occurrenceKey:'test'},regions:{r1:{wood:19}}};
 const g={innerWidth:width,$:id=>nodes[id],S:state,localStorage:{getItem(k){if(blocked)throw Error('denied');return store[k]??null;},setItem(k,v){if(blocked)throw Error('denied');writes.push(k);store[k]=v;}},console};
 vm.createContext(g);vm.runInContext(code,g);const l=g.layoutController;
 return {l,nodes,classes,writes,state,store};
}
let n=0;function check(name,fn){fn();console.log('PASS',++n,name);}
check('desktop defaults and four independent panel combinations',()=>{const {l,nodes,classes}=setup();l.init();assert.equal(classes.size,0);l.toggle('left');assert(classes.has('left-collapsed')&&!classes.has('right-collapsed'));l.toggle('right');assert.equal(classes.size,2);l.toggle('left');assert(!classes.has('left-collapsed')&&classes.has('right-collapsed'));l.toggle('right');assert.equal(classes.size,0);assert(!nodes.leftPanel.inert&&!nodes.rightPanel.inert);});
check('information collapse and accessible attributes',()=>{const {l,nodes}=setup();l.init();l.toggle('info');assert(nodes.gameInfoRow.hidden);assert.equal(nodes.toggleGameInfo.attrs['aria-expanded'],'false');assert.equal(nodes.toggleGameInfo.textContent,'▾');l.toggle('info');assert(!nodes.gameInfoRow.hidden);assert.equal(nodes.toggleGameInfo.attrs['aria-expanded'],'true');});
check('preference persists outside S and only on explicit interaction',()=>{const a=setup(),before=JSON.stringify(a.state);a.l.init();assert.deepEqual(a.writes,[]);a.l.toggle('left');a.l.toggle('info');assert.deepEqual(a.writes,[key,key]);assert.equal(JSON.stringify(a.state),before);const b=setup(1366,a.store);b.l.init();assert(b.nodes.leftPanel.inert&&b.nodes.gameInfoRow.hidden&&!b.nodes.rightPanel.inert);assert.deepEqual(b.writes,[]);});
check('contextual reveal re-enables accessibility without game mutation or storage write',()=>{const a=setup();a.l.init();a.l.toggle('left');const prior=JSON.stringify(a.store),before=JSON.stringify(a.state);a.l.reveal('left');assert(!a.classes.has('left-collapsed'));assert(!a.nodes.leftPanel.inert);assert.equal(a.nodes.toggleLeft.attrs['aria-expanded'],'true');assert.equal(JSON.stringify(a.store),prior);assert.equal(JSON.stringify(a.state),before);});
check('invalid, untrusted or blocked preferences fail safely',()=>{for(const store of [{[key]:'bad'},{[key]:'{"left":"true","right":1,"info":null}'},{[key]:'null'}]){const a=setup(1366,store);a.l.init();assert.equal(a.classes.size,0);assert(!a.nodes.gameInfoRow.hidden);}const b=setup(1366,{},true);b.l.init();b.l.toggle('left');assert(b.nodes.leftPanel.inert);});
check('legacy compact viewport keeps a single overlay panel and accessible controls',()=>{const a=setup(900);a.l.init();assert.equal(a.classes.size,2);a.l.toggle('left');assert(!a.nodes.leftPanel.inert&&a.nodes.rightPanel.inert);a.l.toggle('right');assert(a.nodes.leftPanel.inert&&!a.nodes.rightPanel.inert);});
console.log('PASS P01.5A',n,'gruppi VM');
