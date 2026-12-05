import assert from 'node:assert/strict';
import {test} from 'node:test';
import {patterns} from '../js/patterns/catalog.js';
import {source} from '../js/patterns/source.js';
import {Simulator,snapshots} from '../js/simulator.js';

const expected=[9,4,-2,[0,1],true,[2],[1,3,6,8,10,14],30,
  ['A','B','C','D','E','F'],['A','B','D','E','C','F'],120,
  [[1,2,3],[1,2],[1,3],[1],[2,3],[2],[3],[]],[[1,4],[5,7],[8,9]]];
const run=(pattern,values)=>snapshots(pattern,pattern.parse(Object.fromEntries(pattern.fields.map(([key],i)=>[key,String(values[i])]))));
for(const [i,pattern] of patterns.entries()){
  test(pattern.name,()=>{
    const frames=run(pattern,pattern.defaults);
    const result=frames.at(-1).result;
    assert.deepEqual(pattern.id==='avl'?result.value:result,expected[i]);
    for(const lang of ['Python','Java','C++','JavaScript']){
      const lines=source(pattern.id,lang);
      for(const {line} of frames) assert.ok(lines.some(([key])=>key===line),`Missing ${lang} highlight for ${line}`);
    }
    for(let attempt=0;attempt<25;attempt++) {
      const random=run(pattern,pattern.random());
      assert.ok(random.length>0);
      assert.ok('result' in random.at(-1));
    }
  });
}

const get=id=>patterns.find(p=>p.id===id);
const result=(id,...values)=>run(get(id),values).at(-1).result;
test('edge cases and validation',()=>{


  assert.deepEqual(result('hash','3, 3','6'),[0,1]);
  assert.equal(result('fixed','-3,-2,-5','2'),-5);


  assert.equal(result('binary','','1'),-1);
  assert.equal(result('prefix','-5','0','0'),-5);
  assert.equal(result('brackets','([)]'),false);
  assert.equal(result('brackets',''),true);



  assert.deepEqual(result('bfs','A,B,C','B-C','A'),['A']);
  assert.equal(result('factorial','0'),1);
  assert.deepEqual(result('subsets',''),[[]]);

  assert.deepEqual(result('activity','-2:0,0:1,0:3'),[[-2,0],[0,1]]);

  assert.throws(()=>result('binary','2,1','3'),/nondecreasing/);
  assert.throws(()=>result('fixed','5','2'),/Window size/);
  assert.throws(()=>result('prefix','3,2','0','2'),/Right index/);
  assert.throws(()=>result('brackets','a'),/bracket/);
  assert.throws(()=>result('bfs','A,B','A-C','A'),/listed nodes/);
  assert.throws(()=>result('activity','2:1'),/finish/);
});

test('snapshots preserve previous visual and variable state',()=>{
  const frames=run(get('subsets'),['1,2']);
  assert.deepEqual(frames[0].vars.Subset,[1]);
  assert.deepEqual(frames[1].visual.values,[1,2]);
  const windows=run(get('prefix'),['1,2,3',0,2]);
  assert.deepEqual(windows[0].visual.values,[0,1]);
});

test('controls step, rewind, reset, pause, replay, and stop at the final step',async t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const rendered=[];
  const player=new Simulator((frame,previous)=>rendered.push([frame,previous]));
  const frames=run(get('binary'),get('binary').defaults);
  player.load(frames);
  player.move(1);player.move(-1);
  assert.equal(rendered.at(-1)[0],frames[0]);
  player.toggle();
  assert.equal(player.playing,true);
  t.mock.timers.tick(1050);
  assert.equal(player.index,1);
  player.toggle();
  t.mock.timers.tick(2100);
  assert.equal(player.index,1);
  player.setSpeed(2);
  player.toggle();
  t.mock.timers.tick(525);
  assert.equal(player.last,true);
  assert.equal(player.playing,false);
  player.toggle();
  assert.equal(player.index,0);
  player.reset();
  assert.equal(player.playing,false);
  assert.equal(player.index,0);
});

test('queue returns values in FIFO order and handles empty operations',()=>{
  const frames=run(get('queue'),['dequeue, enqueue -2, enqueue 9, peek, dequeue']);
  assert.deepEqual(frames.map(frame=>frame.line),['empty','enqueue','enqueue','peek','dequeue','end']);
  assert.equal(frames[3].vars.Returned,-2);
  assert.equal(frames[4].vars.Returned,-2);
  assert.deepEqual(frames[2].visual.values,[-2,9]);
  assert.deepEqual(frames.at(-1).result,[9]);
  assert.throws(()=>result('queue','enqueue'),/Operation 1/);
});
test('binary tree traverses a sparse tree with repeated values',()=>{
  assert.deepEqual(result('tree','4, null, 2, null, null, 4'),[4,4,2]);
  assert.deepEqual(result('tree',''),[]);
  assert.throws(()=>result('tree','null, 9'),/null parent/);
});
test('AVL handles LL, RR, LR and RL rotations and preserves earlier frames',()=>{
  for(const [input,inner] of [['30,20,10',null],['10,20,30',null],['30,10,20','inner'],['10,30,20','innerRight']]){
    const pattern=get('avl');
    const frames=run(pattern,[input+',20']);
    const root=frames.at(-1).result;
    assert.equal(root.value,20);
    assert.deepEqual([root.left.value,root.right.value],[10,30]);
    assert.equal(frames[0].visual.root.value,Number(input.split(',')[0]));
    assert.equal(frames[0].visual.root.left,null);
    assert.equal(frames[0].visual.root.right,null);
    assert.ok(frames.some(frame=>frame.line==='duplicate'));
    assert.deepEqual(frames.filter(frame=>frame.line.startsWith('inner')).map(frame=>frame.line),inner?[inner]:[]);
    for(const language of ['Python','Java','C++','JavaScript']){
      const lines=source('avl',language);
      assert.ok(frames.every(frame=>lines.some(([key])=>key===frame.line)));
    }
  }
  assert.equal(result('avl',''),null);
});
test('random AVL insertions keep height, order, and balance invariants',()=>{
  function check(node,min,max){
    if(!node)return 0;
    assert.ok(node.value>min&&node.value<max);
    const left=check(node.left,min,node.value);
    const right=check(node.right,node.value,max);
    assert.ok(Math.abs(left-right)<=1);
    assert.equal(node.height,1+Math.max(left,right));
    return node.height;
  }
  for(let i=0;i<80;i++){
    const a=Array.from({length:16},(_,j)=>((j*37+i*19)^(j*i))%31-15);
    check(result('avl',a.join(',')),-Infinity,Infinity);
  }
});
