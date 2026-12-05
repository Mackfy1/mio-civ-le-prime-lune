#!/usr/bin/env node
'use strict';
// Audit only. Source-location index and conservative nominal call graph.
// Not a general JavaScript control-flow or points-to proof.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const acorn=require('internal/deps/acorn/acorn/dist/acorn');
const root=path.resolve('ModularizzazioneFase5');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const groups={shell:[],game:[],atlas:[]};
for(const name of manifest.parts){
  if(/\/_(prefix|suffix)\.htmlpart$/.test(name))continue;
  const group=name.startsWith('src/gioco/')?'game':name.startsWith('src/atlante/')?'atlas':'shell';
  let data=fs.readFileSync(path.join(root,name),'utf8'),pieces=[{file:name,data}];
  for(const [marker,dep] of Object.entries(manifest.embedded_sources?.[name]||{})){
    let source=fs.readFileSync(path.join(root,dep),'utf8');
    const classic=manifest.embedded_classic_exports?.[marker];
    if(classic){assert.equal(source.split('export '+classic).length,2);source=source.replace('export '+classic,classic);}
    const hits=pieces.filter(p=>p.data.includes(marker));assert.equal(hits.length,1);
    pieces=pieces.flatMap(p=>{if(!p.data.includes(marker))return [p];const parts=p.data.split(marker);assert.equal(parts.length,2);
      return [{file:p.file,data:parts[0],offset:p.offset||0},{file:dep,data:source,offset:0},{file:p.file,data:parts[1],offset:(p.offset||0)+parts[0].length+marker.length}];});
  }
  groups[group].push(...pieces);
}
const F=[],R=[],A=[],C=[],T=[],W=[],U=[],SCRIPTS=[];
let nextId=0;
const functionTypes=new Set(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression']);
function nameOf(n){
  if(!n)return null;
  if(n.type==='Identifier'||n.type==='PrivateIdentifier')return n.name;
  if(n.type==='ThisExpression')return 'this';
  if(n.type==='Literal'&&typeof n.value==='string')return n.value;
  if(n.type==='ChainExpression')return nameOf(n.expression);
  if(n.type==='MemberExpression'){
    const a=nameOf(n.object),b=(!n.computed||n.property.type==='Literal')?nameOf(n.property):null;
    return a&&b?a+'.'+b:null;
  }
  return null;
}
function children(n){
  const out=[];
  for(const [k,v] of Object.entries(n)){
    if(k==='loc'||k==='range'||k==='start'||k==='end'||k==='type')continue;
    if(v&&typeof v==='object'&&typeof v.type==='string')out.push([k,v]);
    else if(Array.isArray(v))for(const x of v)if(x&&typeof x.type==='string')out.push([k,x]);
  }
  return out;
}
const isState=n=>n==='S'||n?.startsWith('S.')||n==='ui.decisionChainActive';
const guarded=n=>/^(?:PauseCoordinator\.(?:mandatory|allowedCommand|blocked)|canSave|importAllowed|GameInitialization\.importAllowed|Operations\.(?:assertOwner|shouldStop|requireIdle)|SaveManager\.(?:status|assertRestoreFence)|ordinaryAdvanceBlock)$/.test(n||'');
const sink=n=>/^(?:Operations\.(?:sync|async|storage)|PersistenceFlow\.(?:sync|run)|(?:SaveManager|MioCivSaveManager)\.(?:commit.*|retry.*|transact.*|recover.*)|(?:ordinarySaveFlow|saveAsync|save|tickAsync|advanceAsync|resolveEventAsync|acknowledgeDiscoveryAsync)|(?:EventLab|UnifiedEventDispatcher)\.(?:commit.*|resolve.*)|MioCivPortableV4\.transactAsync|localStorage\.(?:setItem|removeItem|clear))$/.test(n||'');
for(const [group,pieces] of Object.entries(groups)){
  let text='',segments=[];
  for(const p of pieces){const start=text.length;text+=p.data;segments.push({start,end:text.length,...p});}
  const locate=pos=>{
    const p=segments.find(x=>x.start<=pos&&pos<x.end);
    if(!p)return {file:'<unmapped>',line:0};
    const original=fs.readFileSync(path.join(root,p.file),'utf8');
    return {file:p.file,line:1+(original.slice(0,(p.offset||0)+pos-p.start).match(/\n/g)||[]).length};
  };
  const expression=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  for(const match of text.matchAll(expression)){
    if(/\btype\s*=\s*['"]?(?:application\/json|application\/ld\+json)/i.test(match[1]))continue;
    const source=match[2],base=match.index+match[0].indexOf('>')+1;
    const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});
    const scriptId=group+':'+(SCRIPTS.filter(s=>s.group===group).length+1);
    SCRIPTS.push({id:scriptId,group,...locate(base),bytes:Buffer.byteLength(source)});
    const at=n=>locate(base+n.start);
    const snippet=n=>source.slice(n.start,n.end).replace(/\s+/g,' ').slice(0,240);
    const objectName=(object,anc)=>{
      const p=anc.at(-1),q=anc.at(-2);
      if(p?.type==='VariableDeclarator'&&p.init===object)return nameOf(p.id);
      if(p?.type==='AssignmentExpression'&&p.right===object)return nameOf(p.left);
      if(p?.type==='Property'&&p.value===object){const a=objectName(q,anc.slice(0,-2)),b=nameOf(p.key);return a&&b?a+'.'+b:null;}
      return null;
    };
    const owners=new WeakMap();
    function visit(n,anc=[],owner=null){
      const p=anc.at(-1),q=anc.at(-2);
      if(functionTypes.has(n.type)){
        let name=n.id?.name||null;
        if(!name&&p?.type==='VariableDeclarator'&&p.init===n)name=nameOf(p.id);
        if(!name&&p?.type==='AssignmentExpression'&&p.right===n)name=nameOf(p.left);
        if(!name&&p?.type==='Property'&&p.value===n){const a=objectName(q,anc.slice(0,-2)),b=nameOf(p.key);name=a&&b?a+'.'+b:b?'?property.'+b:null;}
        const fn={id:++nextId,group,script:scriptId,name:name||null,...at(n),parent:owner?.id??null,calls:[],writes:[],guards:[],nested:[]};
        if(owner)owner.nested.push(fn.id);F.push(fn);owners.set(n,fn);owner=fn;
      }
      if(n.type==='CallExpression'||n.type==='NewExpression'){
        let callee=nameOf(n.callee);
        if(callee?.startsWith('this.')&&owner?.name?.includes('.')&&!owner.name.startsWith('?'))callee=owner.name.split('.').slice(0,-1).join('.')+callee.slice(4);
        const row={...at(n),group,script:scriptId,owner:owner?.id??null,callee,kind:n.type,guard:guarded(callee),sink:sink(callee),snippet:snippet(n)};
        if(owner){owner.calls.push(C.length);if(row.guard)owner.guards.push(C.length);} C.push(row);
        if(!callee)U.push({type:'dynamic-callee',...row});
        if(/(?:\.addEventListener|\.listen|\.run|\.then|\.catch|\.finally)$/.test(callee||'')||/^(?:setTimeout|setInterval|requestAnimationFrame)$/.test(callee||'')){
          const selector=n.arguments.slice(0,2).map(x=>x.type==='Literal'?String(x.value):snippet(x));
          if(/(?:\.addEventListener|OrdinaryCommands\.(?:listen|run))$/.test(callee||'')||/^(?:setTimeout|setInterval|requestAnimationFrame)$/.test(callee||'')){
            R.push({kind:'registration',...row,selector,callbacks:n.arguments.filter(x=>functionTypes.has(x.type)).map(x=>({offset:x.start,...at(x)})),callbackNames:n.arguments.filter(x=>!functionTypes.has(x.type)&&['Identifier','MemberExpression'].includes(x.type)).map(nameOf)});
          }
        }
        if(/(?:\.closest|\.matches|\.querySelector|\.querySelectorAll)$/.test(callee||'')&&n.arguments[0]?.type==='Literal')T.push({kind:'selector',...at(n),group,owner:owner?.id??null,value:n.arguments[0].value});
      }
      if(n.type==='AssignmentExpression'||n.type==='UpdateExpression'){
        const left=n.type==='AssignmentExpression'?n.left:n.argument,nn=nameOf(left);
        if(isState(nn)||(!nn&&snippet(left).startsWith('S['))){
          const row={...at(n),group,owner:owner?.id??null,target:nn||snippet(left),operator:n.operator,snippet:snippet(n)};
          W.push(row);if(owner)owner.writes.push(W.length-1);
        }
        if(nn&&/(?:^|\.)on(?:click|change|input|keydown|submit|load|message|pointerdown|pointerup|wheel|contextmenu)$/i.test(nn)||left?.type==='MemberExpression'&&/^on(?:click|change|input|keydown|submit|load|message|pointerdown|pointerup|wheel|contextmenu)$/i.test(nameOf(left.property)||'')){
          R.push({kind:'handler-assignment',...at(n),group,owner:owner?.id??null,target:nn||snippet(left),callbackNames:n.right&&!functionTypes.has(n.right.type)?[nameOf(n.right)].filter(Boolean):[],callbacks:n.right&&functionTypes.has(n.right.type)?[{offset:n.right.start,...at(n.right)}]:[]});
        }
        const rhs=nameOf(n.right);
        if(nn&&rhs&&n.operator==='=')A.push({group,...at(n),from:nn,to:rhs,owner:owner?.id??null});
      }
      if(n.type==='VariableDeclarator'){const a=nameOf(n.id),b=nameOf(n.init);if(a&&b&&n.init.type!=='Literal')A.push({group,...at(n),from:a,to:b,owner:owner?.id??null});}
      if(n.type==='IfStatement'||n.type==='ConditionalExpression'){
        const raw=snippet(n.test);
        if(/(?:S\??\.pending|decisionChainActive|canSave\(|PauseCoordinator\.|Operations\.status\(|SaveManager\.status\()/.test(raw)&&owner)owner.guards.push({condition:raw,...at(n)});
      }
      if(n.type==='TemplateElement'||n.type==='Literal'&&typeof n.value==='string'){
        const value=n.type==='TemplateElement'?n.value.raw:n.value;
        for(const m of String(value).matchAll(/\b(?:data-[a-z][a-z0-9-]*|on(?:click|change|input|keydown|submit))(?=\s*=)/gi))T.push({kind:'template',...at(n),group,owner:owner?.id??null,value:m[0]});
      }
      for(const [,child] of children(n))visit(child,[...anc,n],owner);
    }
    visit(ast);
    // Link registration callback offsets only within this script; named calls below stay conservative.
    const defs=F.filter(f=>f.script===scriptId);
    for(const row of R.filter(x=>x.script===scriptId||!x.script&&x.group===group&&x.callbacks?.length)){
      if(row.script===scriptId)row.callbackIds=row.callbacks.map(cb=>defs.filter(f=>f.file===cb.file&&f.line===cb.line).map(f=>f.id));
    }
  }
}
assert.equal(SCRIPTS.length,11,'Unexpected executable script count');
assert(SCRIPTS.every(s=>s.file!=='<unmapped>'));
const byName=new Map(),alias=new Map(),byId=new Map(F.map(f=>[f.id,f]));
for(const f of F)if(f.name&&!f.name.startsWith('?')){const k=f.group+'|'+f.name;byName.set(k,[...(byName.get(k)||[]),f.id]);}
for(const a of A){const k=a.group+'|'+a.from;alias.set(k,[...(alias.get(k)||[]),a.to]);}
function targets(group,callee){
  if(!callee)return {kind:'dynamic',ids:[]};
  const direct=byName.get(group+'|'+callee)||[];
  const aliasNames=[...new Set(alias.get(group+'|'+callee)||[])];
  const aliased=[...new Set(aliasNames.flatMap(n=>byName.get(group+'|'+n)||[]))];
  const ids=[...new Set([...direct,...aliased])];
  return {kind:ids.length===1?'nominal-single':ids.length>1?'ambiguous':aliasNames.length?'alias-unresolved':'external-or-dynamic',ids,aliases:aliasNames};
}
for(const c of C)c.targets=targets(c.group,c.callee);
for(const row of R){
  const idset=new Set();
  for(const cb of row.callbacks||[])for(const f of F)if(f.group===row.group&&f.file===cb.file&&f.line===cb.line)idset.add(f.id);
  for(const n of row.callbackNames||[])for(const id of targets(row.group,n).ids)idset.add(id);
  const stack=[...idset],seen=new Set(),guards=[],sinks=[],writes=[],unresolved=[];
  while(stack.length&&seen.size<500){
    const id=stack.pop();if(seen.has(id))continue;seen.add(id);
    const f=byId.get(id);if(!f)continue;
    guards.push(...f.guards.map(g=>typeof g==='number'?{callee:C[g].callee,file:C[g].file,line:C[g].line}:g));
    writes.push(...f.writes.map(i=>W[i]));
    for(const nested of f.nested)stack.push(nested); // Structural containment, not proof of execution.
    for(const i of f.calls){const c=C[i];if(c.sink)sinks.push({callee:c.callee,file:c.file,line:c.line});
      if(c.targets.kind==='nominal-single')stack.push(...c.targets.ids);
      else if(c.targets.kind==='ambiguous'||c.targets.kind==='dynamic'||c.targets.kind==='alias-unresolved')unresolved.push({callee:c.callee,kind:c.targets.kind,file:c.file,line:c.line});
    }
  }
  row.graph={roots:[...idset],visited:[...seen],truncated:stack.length>0,guards,sinks,writes,unresolved};
}
const chain=W.filter(w=>w.target==='ui.decisionChainActive');
const summary={scripts:SCRIPTS.length,functions:F.length,calls:C.length,registrations:R.length,aliases:A.length,selectorsAndTemplates:T.length,stateWriteCandidates:W.length,chainWrites:chain,rootsWithoutCandidate:R.filter(r=>!r.graph.roots.length).length,ambiguousOrDynamicCalls:C.filter(c=>['ambiguous','dynamic','alias-unresolved'].includes(c.targets.kind)).length,graphsTruncated:R.filter(r=>r.graph.truncated).length,acorn:acorn.version};
const report={schema:1,scope:'nominal candidate graph; aliases and dynamic dispatch not semantically resolved; containment not runtime reachability; all ambiguous/unresolved preserved',summary,scripts:SCRIPTS,functions:F,calls:C,registrations:R,aliases:A,selectorsAndTemplates:T,stateWriteCandidates:W};
fs.writeFileSync(process.argv[2],JSON.stringify(report));
console.log('FINAL_AUDIT_STATIC '+JSON.stringify(summary));
