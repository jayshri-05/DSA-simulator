export function element(tag,className='',value){
  const node=document.createElement(tag);
  if(className) node.className=className;
  if(value!==undefined) node.textContent=value;
  return node;
}
const empty=label=>element('p','empty',label);
const cell=(value,state)=>element('div',`cell ${state??''}`,value===''?'␣':value);
function slots(model,list=false,emptyLabel){
  if(!model.values.length)return empty(emptyLabel??(list?'Empty list':'Empty array or text'));
  const row=element('div',list?'list':model.window?'array window':'array');
  model.values.forEach((value,i)=>{
    const slot=element('div','slot');
    slot.append(element('div','index',i),cell(value,model.marks[i]));
    const pointer=element('div','pointer');
    if(model.pointers[i]) pointer.append(element('b','','↑'),document.createTextNode(model.pointers[i]));
    slot.append(pointer);
    if(list&&i>0)row.append(element('span','arrow','→'));
    row.append(slot);
  });
  if(!list)return row;
  row.append(element('span','arrow', model.cycle<0?'→ null':`↪ [${model.cycle}]`));
  return row;
}
function table(model){
  const t=element('table','dp');
  const header=t.createTHead().insertRow(),row=t.createTBody().insertRow();
  header.append(element('th','','Index'));
  row.append(element('th','',model.label));
  model.values.forEach((value,i)=>{
    header.append(element('th','',i));
    row.append(element('td',i===model.active?'active':value!==null?'done':'',value??'—'));
  });
  return t;
}
function svg(tag,attrs){
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  Object.entries(attrs).forEach(([name,value])=>node.setAttribute(name,value));
  return node;
}
function graph(model){
  const canvas=svg('svg',{viewBox:'0 0 420 232',class:'graph',role:'img','aria-label':model.nodes.map(n=>`${n}: ${model.marks[n]??'unprocessed'}`).join(', ')});
  const points=new Map(model.nodes.map((n,i)=>{
    const angle=i/model.nodes.length*2*Math.PI-Math.PI/2;
    return [n,model.nodes.length===1?[210,116]:[210+158*Math.cos(angle),116+88*Math.sin(angle)]];
  }));
  for(const [a,b] of model.edges){
    const [x1,y1]=points.get(a),[x2,y2]=points.get(b);
    canvas.append(svg('line',{x1,y1,x2,y2}));
  }
  for(const n of model.nodes){
    const [x,y]=points.get(n),group=svg('g',{class:model.marks[n]??''});
    const label=svg('text',{x,y});label.textContent=n;
    group.append(svg('circle',{cx:x,cy:y,r:18}),label);
    canvas.append(group);
  }
  return canvas;
}
function tree(model){
  if(!model.root)return empty('Tree is empty');
  const nodes=[],edges=[];
  function locate(node,depth){
    if(!node)return null;
    const left=locate(node.left,depth+1);
    const point={node,depth,x:45+nodes.length*67,y:35+depth*(model.showBalance?76:65)};
    nodes.push(point);
    const right=locate(node.right,depth+1);
    for(const child of [left,right])if(child)edges.push([point,child]);
    point.height=1+Math.max(left?.height??0,right?.height??0);
    point.balance=(left?.height??0)-(right?.height??0);
    return point;
  }
  locate(model.root,0);
  const width=Math.max(180,nodes.at(-1).x+45),height=Math.max(...nodes.map(p=>p.y))+44;
  const canvas=svg('svg',{viewBox:`0 0 ${width} ${height}`,width,height,class:'graph tree',role:'img','aria-label':'Tree rooted at '+model.root.value});
  for(const [a,b] of edges)canvas.append(svg('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y}));
  for(const {node,x,y,balance} of nodes){
    const state=node.id===model.active?(Math.abs(balance)>1&&model.showBalance?'compare':'active'):model.visited.includes(node.id)?'done':'';
    const group=svg('g',{class:state});
    const label=svg('text',{x,y});label.textContent=node.value;
    group.append(svg('circle',{cx:x,cy:y,r:22}),label);
    if(model.showBalance){
      const metric=svg('text',{x,y:y+33,class:'balance'});metric.textContent='BF '+balance;
      group.append(metric);
    }
    canvas.append(group);
  }
  return canvas;
}
function queue(model){
  const {values,active}=model;
  return slots({values,marks:{[active]:'active'},pointers:values.length===1?{0:'Front / rear'}:{0:'Front',[values.length-1]:'Rear'}},false,'Queue is empty');
}
export function visualization(model){
  switch(model.type){
    case 'tree':return tree(model);
    case 'queue':return queue(model);
    case 'array':return slots(model);
    case 'dp':return table(model);
    case 'graph':return graph(model);
    case 'stack': {
      if(!model.values.length)return empty('Stack is empty');
      const column=element('div','stack');
      model.values.forEach((value,i)=>column.append(cell(value,model.marks[i])));
      return column;
    }
  }
}


