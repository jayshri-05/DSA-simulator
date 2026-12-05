const frame=(line,title,explanation,vars,visual,result)=>({line,title,explanation,vars,visual,result});

export function* queue({ops}) {
  const items=[];
  let head=0;
  for(const [index,{type,value}] of ops.entries()){
    let message, observed='—', rejected=false;
    if(type==='enqueue'){
      items.push(value);
      message=`Add ${value} at the rear. Earlier items keep their places.`;
    }else if(head===items.length){
      rejected=true;
      message='The queue is empty. This operation has no item to return.';
    }else{
      observed=items[head];
      if(type==='dequeue')head++;
      message=type==='dequeue'?`Remove ${observed} from the front. The next item becomes the front.`:`Read ${observed} from the front. The queue stays in the same order.`;
    }
    yield frame(rejected?'empty':type,rejected?'Queue is empty':type[0].toUpperCase()+type.slice(1),message,
      {Operation:index+1,Size:items.length-head,Returned:observed},
      {type:'queue',values:items.slice(head),active:type==='enqueue'?items.length-head-1:0});
  }
  const result=items.slice(head);
  yield frame('end','Queue operations complete','Return the remaining items from front to rear.',{Queue:result,Size:result.length},{type:'queue',values:result},result);
}

export function* binaryTree({values}) {
  const build=i=>values[i]==null?null:{id:i,value:values[i],left:build(2*i+1),right:build(2*i+2)};
  const root=build(0),visited=[],order=[];
  function* walk(node){
    if(!node)return;
    yield frame('left','Explore the left subtree',`Visit the left subtree of ${node.value} first, then return here.`,{Node:node.value,Order:order},{type:'tree',root,active:node.id,visited});
    yield* walk(node.left);
    order.push(node.value);
    visited.push(node.id);
    yield frame('visit','Visit the node',`The left subtree is complete. Append ${node.value} to the traversal order.`,{Node:node.value,Order:order},{type:'tree',root,active:node.id,visited});
    yield frame('right','Explore the right subtree',`Continue with the right subtree of ${node.value}, then return to its parent.`,{Node:node.value,Order:order},{type:'tree',root,active:node.id,visited});
    yield* walk(node.right);
  }
  yield* walk(root);
  yield frame('end','Traversal complete','Every reachable node has been visited in left–node–right order.',{Order:order},{type:'tree',root,visited},order);
}

const height=node=>node?.height??0;
const refresh=node=>{node.height=1+Math.max(height(node.left),height(node.right));};
const balance=node=>height(node.left)-height(node.right);
function rotateRight(node){
  const pivot=node.left;
  node.left=pivot.right;
  pivot.right=node;
  refresh(node);refresh(pivot);
  return pivot;
}
function rotateLeft(node){
  const pivot=node.right;
  node.right=pivot.left;
  pivot.left=node;
  refresh(node);refresh(pivot);
  return pivot;
}

export function* avl({a}){
  const tree={root:null};
  let key;
  const view=active=>({type:'tree',root:tree.root,active,showBalance:true,visited:[]});
  function* insert(parent,side){
    let node=parent[side];
    if(!node){
      parent[side]={id:key,value:key,height:1,left:null,right:null};
      yield frame('insert','Insert a leaf',`Place ${key} here. Check subtree heights on the way back to the root.`,{Key:key},view(key));
      return true;
    }
    if(key===node.value){
      yield frame('duplicate','Skip a duplicate',`${key} already appears in this tree. Continue with the next input value.`,{Key:key},view(key));return false;
    }
    const branch=key<node.value?'left':'right';
    yield frame('descend','Follow the search order',`${key} is ${branch==='left'?'less':'greater'} than ${node.value}. Continue ${branch}.`,{Key:key,Node:node.value},view(node.id));
    if(!(yield* insert(node,branch)))return false;
    refresh(node);
    const factor=balance(node);
    const vars={Key:key,Node:node.value,Balance:factor};
    yield frame('check','Check the balance factor',`Left height minus right height is ${factor}. ${Math.abs(factor)>1?'Rotate to restore balance.':'Continue checking ancestors.'}`,vars,view(node.id));
    if(factor>1||factor< -1){
      const leftHeavy=factor>1;
      const child=leftHeavy?'left':'right';
      if((leftHeavy&&balance(node.left)<0)||(!leftHeavy&&balance(node.right)>0)){
        node[child]=(leftHeavy?rotateLeft:rotateRight)(node[child]);
        yield frame(leftHeavy?'inner':'innerRight','Rotate the child',`Rotate the ${child} child ${child} to turn the double rotation into a single rotation.`,vars,view(node[child].id));
      }
      parent[side]=(leftHeavy?rotateRight:rotateLeft)(node);
      yield frame('rotate','Rotate the subtree root',`Rotate ${node.value} ${leftHeavy?'right':'left'}. The new subtree root is ${parent[side].value}.`,{...vars,'New root':parent[side].value},view(parent[side].id));
    }
    return true;
  }
  for(key of a)yield* insert(tree,'root');
  yield frame('end','AVL tree complete','Every node has a balance factor between −1 and 1.',{Root:tree.root?.value??'—'},view(),tree.root);
}
