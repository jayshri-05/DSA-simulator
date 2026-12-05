const array = (values, marks = {}, pointers = {}) => ({type:'array', values, marks, pointers});
const windowView = (values, marks) => ({...array(values,marks),window:true});
const stack = (values, marks = {}) => ({type:'stack', values, marks});
const mark = (indices, state) => Object.fromEntries(indices.map(i => [i,state]));
const range = (start,end) => Array.from({length:Math.max(0,end-start+1)},(_,i)=>i+start);
const step = (line, title, explanation, vars, visual, result) => ({line,title,explanation,vars,visual,result});

export function* fixed({a,k}) {
  let sum=0,best=-Infinity,start=0;
  for(let i=0;i<a.length;i++){
    sum+=a[i];
    if(i>=k) sum-=a[i-k];
    const l=Math.max(0,i-k+1);
    const full=i>=k-1, improves=full&&sum>best;
    if(improves){best=sum;start=l;}
    yield step(full?'best':'add',full?'Evaluate the window':'Build the window',
      `Add ${a[i]}${i>=k?` and remove ${a[i-k]}`:''}. ${full?(improves?'Save the new maximum.':'Keep the previous maximum.'):'Extend until the window is full.'}`,
      {Left:l,Right:i,Sum:sum,Best:best===-Infinity?'—':best},windowView(a,mark(range(l,i),'active')));
  }
  yield step('end','Maximum window found',`The maximum sum is ${best}. Return the best window total.`,{Start:start,Best:best},windowView(a,mark(range(start,start+k-1),'done')),best);
}
export function* binary({a,t}) {
  let l=0,r=a.length-1;
  while(l<=r){
    const m=l+Math.floor((r-l)/2), vars={Left:l,Middle:m,Right:r,Target:t};
    const pointers={}; for(const [i,name] of [[l,'Left'],[m,'Mid'],[r,'Right']]) pointers[i]=[pointers[i],name].filter(Boolean).join('\n');
    const vis=array(a,{...mark(range(0,l-1),'reject'),...mark(range(r+1,a.length-1),'reject'),...mark(range(l,r),'active'),[m]:a[m]===t?'done':'compare'},pointers);
    if(a[m]===t){yield step('found','Target found',`The middle value equals ${t}. Return index ${m}.`,vars,vis,m);return;}
    const smaller=a[m]<t;
    yield step(smaller?'low':'high','Compare the middle',`${a[m]} is ${smaller?'less':'greater'} than ${t}. Search only the ${smaller?'right':'left'} half next.`,vars,vis);
    if(smaller) l=m+1;else r=m-1;
  }
  yield step('end','Target absent','The search range is empty. Return −1.',{Left:l,Right:r},array(a,mark(range(0,a.length-1),'reject')),-1);
}
export function* prefix({a,l,r}) {
  const p=[0];
  for(let i=0;i<a.length;i++){
    p.push(p[i]+a[i]);
    yield step('build','Extend the prefix sums',`Add ${a[i]} to prefix[${i}] to build prefix[${i+1}]. Then continue to the next value.`,{Index:i,Value:a[i],Prefix:p[i+1]}, {type:'dp',values:p,active:i+1,label:'Prefix sum'});
  }
  const answer=p[r+1]-p[l];
  yield step('end','Range sum found',`Subtract prefix[${l}] from prefix[${r+1}] to exclude the values before the requested range.`,{Left:l,Right:r,Sum:answer},{type:'dp',values:p,active:r+1,label:'Prefix sum'},answer);
}
export function* hash({a,t}) {
  const map=new Map();
  for(let i=0;i<a.length;i++){
    const need=t-a[i], vars={Index:i,Value:a[i],Complement:need,Map:Object.fromEntries(map)};
    if(map.has(need)){
      const j=map.get(need);
      yield step('found','Complement found',`The map already contains ${need} at index ${j}. Return both indices.`,vars,array(a,mark([i,j],'done')),[j,i]);return;
    }
    map.set(a[i],i);
    yield step('store','Remember the current value',`The map has no ${need}. Store ${a[i]} at index ${i} and check the next value.`,{...vars,Map:Object.fromEntries(map)},array(a,{...mark(range(0,i-1),'done'),[i]:'active'}));
  }
  yield step('end','No pair found','All values were checked. No stored complement formed a pair.',{Target:t},array(a,mark(range(0,a.length-1),'reject')),null);
}
export function* brackets({s}) {
  const pending=[], pairs={')':'(',']':'[','}':'{'};
  for(const [i,ch] of [...s].entries()){
    if(!(ch in pairs)){
      pending.push(ch);
      yield step('push','Push an opening bracket',`Save ${ch} on top. A closing bracket must match the most recent opening bracket next.`,{Index:i,Bracket:ch,Depth:pending.length},stack(pending,{[pending.length-1]:'active'}));
    }else if(pending.at(-1)!==pairs[ch]){
      yield step('reject','Bracket mismatch',`${ch} requires ${pairs[ch]} on top. Return false because the matching opener is missing.`,{Index:i,Bracket:ch,Top:pending.at(-1)??'Empty'},stack([...pending,ch],{[pending.length]:'reject'}),false);return;
    }else{
      pending.pop();
      yield step('pop','Close a matching pair',`${ch} matches the top opener. Pop it and continue scanning.`,{Index:i,Bracket:ch,Depth:pending.length},stack(pending));
    }
  }
  yield step('end',pending.length?'Unclosed brackets remain':'All brackets matched',pending.length?'The stack still has opening brackets. Return false.':'The stack is empty. Return true.',{Depth:pending.length},stack(pending,mark(range(0,pending.length-1),'reject')),!pending.length);
}
export function* traversal({g,start},depthFirst) {
  const frontier=[start], seen=new Set(), order=[];
  let head=0;
  while(head<frontier.length){
    const node=depthFirst?frontier.pop():frontier[head++];
    if(seen.has(node)) continue;
    seen.add(node);order.push(node);
    const neighbors=g.adj[node].filter(n=>!seen.has(n));
    frontier.push(...(depthFirst?neighbors.toReversed():neighbors));
    yield step('visit','Visit a node',`Visit ${node} and add its unvisited neighbors to the ${depthFirst?'stack':'queue'}. Next, take the ${depthFirst?'most recent':'earliest'} pending node.`,
      {Node:node,[depthFirst?'Stack':'Queue']:frontier.slice(head),Visited:order},{type:'graph',...g,marks:{...mark(order,'done'),[node]:'active'}});
  }
  yield step('end','Traversal complete','The frontier is empty. Return all nodes reachable from the start in visit order.',{Visited:order},{type:'graph',...g,marks:mark(order,'done')},order);
}
export function* factorial({n}) {
  const calls=[];
  function* visit(k){
    calls.push(`factorial(${k})`);
    if(k<=1){
      yield step('base','Base case reached','Return 1 to the caller. This stops the recursion.',{n:k,Return:1},stack(calls,{[calls.length-1]:'done'}));
      calls.pop();return 1;
    }
    yield step('call','Call the smaller subproblem',`To compute ${k}!, first compute ${k-1}! and then multiply by ${k}.`,{n:k,'Next n':k-1},stack(calls,{[calls.length-1]:'active'}));
    const value=k*(yield* visit(k-1));
    yield step('call','Return to the caller',`Multiply the returned value by ${k} to get ${value}. Pop the completed call.`,{n:k,Return:value},stack(calls,{[calls.length-1]:'done'}));
    calls.pop();return value;
  }
  const value=yield* visit(n);
  yield step('end','Factorial computed',`The original call returned ${value}.`,{Result:value},stack(calls),value);
}
export function* subsets({a}) {
  const result=[], path=[];
  function* visit(i){
    if(i===a.length){
      result.push([...path]);
      yield step('save','Save a subset','Every position has been decided. Copy this subset and return to the most recent choice.',{Position:i,Subset:path,Count:result.length},stack(path));return;
    }
    path.push(a[i]);
    yield step('include','Include the current element',`Choose ${a[i]}, then recurse to the next position.`,{Position:i,Subset:path,Count:result.length},stack(path,{[path.length-1]:'active'}));
    yield* visit(i+1);
    path.pop();
    yield step('exclude','Undo and explore the other branch',`Remove ${a[i]}, then recurse with that position excluded.`,{Position:i,Subset:path,Count:result.length},stack(path));
    yield* visit(i+1);
  }
  yield* visit(0);
  yield step('end','All subsets generated','Both branches of every position were explored. Return the collected subsets.',{Subsets:result},stack([]),result);
}
export function* activity({a}) {
  const sorted=a.toSorted((x,y)=>x[1]-y[1]), values=sorted.map(([s,e])=>`[${s}, ${e})`);
  const chosen=[], marks={};
  let end=-Infinity;
  for(const [i,[s,e]] of sorted.entries()){
    const accept=s>=end, previous=end;
    if(accept){chosen.push([s,e]);end=e;}
    marks[i]=accept?'done':'reject';
    yield step(accept?'keep':'scan',accept?'Accept the activity':'Skip the overlap',
      accept?`This activity fits and has the earliest finish among remaining options. Set the new cutoff to ${e}.`:`Its start ${s} is before the cutoff ${previous}. Continue to the next activity.`,
      {Start:s,Finish:e,Cutoff:end===-Infinity?'—':end,Selected:chosen.length},array(values,marks,{[i]:'Current'}));
  }
  yield step('end','Schedule complete','Return the compatible activities selected in earliest-finish order.',{Selected:chosen},array(values,marks),chosen);
}


