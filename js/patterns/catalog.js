import * as run from './algorithms.js';
import {queue,binaryTree,avl} from './structures.js';
const integer = (raw,label,min=-1000000,max=1000000) => {
  if(!/^[+-]?\d+$/.test(raw.trim()) || +raw<min || +raw>max) throw Error(`${label} must be an integer from ${min} to ${max}.`);
  return +raw;
};
const list = (raw,limit=24) => {
  if(!raw.trim()) return [];
  const parts=raw.split(',');
  if(parts.length>limit) throw Error(`Enter at most ${limit} numbers.`);
  return parts.map((part,i)=>integer(part,`Value ${i+1}`));
};
const sorted = raw => {
  const a=list(raw);
  if(a.some((v,i)=>i>0&&a[i-1]>v)) throw Error('Enter the values in nondecreasing order.');
  return a;
};
const rand=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
const values=()=>Array.from({length:rand(5,9)},()=>rand(-9,15));
const A=['a','Array · comma-separated'], T=['t','Target'];
const text=(raw,limit)=>{if([...raw].length>limit) throw Error(`Enter at most ${limit} characters.`);return raw;};
const pairInput = (fn) => raw => ({a:fn(raw.a),t:integer(raw.t,'Target',-2000000,2000000)});
function graph(raw){
  const nodes=raw.nodes.trim().split(/\s*,\s*/);
  if(nodes.length>12||nodes.some(n=>! /^[A-Za-z0-9]{1,4}$/.test(n)) || new Set(nodes).size!==nodes.length) throw Error('Enter 1–12 unique node labels of 1–4 letters or digits.');
  const start=raw.start.trim();
  if(!nodes.includes(start)) throw Error('The start node must be in the node list.');
  const adj=Object.fromEntries(nodes.map(n=>[n,[]])),edges=[];
  for(const edge of raw.edges.trim()?raw.edges.split(','):[]){
    const [a,b,...extra]=edge.trim().split(/\s*-\s*/);
    if(extra.length || !nodes.includes(a) || !nodes.includes(b) || a===b) throw Error('Use edges like A-B between two different listed nodes.');
    if(!adj[a].includes(b)){adj[a].push(b);adj[b].push(a);edges.push([a,b]);}
  }
  return {g:{nodes,edges,adj},start};
}
const graphFields=[['nodes','Nodes'],['edges','Undirected edges'],['start','Start node']];
const graphExample=['A, B, C, D, E, F','A-B, A-C, B-D, B-E, C-F','A'];
const graphRandom=()=>['A, B, C, D, E, F',['A-B','A-C','B-D','B-E','C-F','D-F','E-F','A-F'].filter(()=>Math.random()<.65).join(', '),'ABCDEF'[rand(0,5)]];
const pairedRandom=sort=>{
  const a=values();
  if(sort)a.sort((x,y)=>x-y);
  return [a.join(', '),sort?a[rand(0,a.length-1)]:a[1]+a[3]];
};
const chars=(alphabet,n)=>Array.from({length:n},()=>alphabet[rand(0,alphabet.length-1)]).join('');
const item=(id,group,name,task,problem,fields,defaults,parse,random,trace,learning)=>({id,group,name,task,problem,fields,defaults,parse,random,trace,learning});
function queueInput({ops}){
  const entries=ops.trim()?ops.split(','):[];
  if(entries.length>30)throw Error('Enter at most 30 queue operations.');
  return {ops:entries.map((entry,i)=>{
    const match=entry.trim().toLowerCase().match(/^(enqueue|dequeue|peek)(?:\s+([+-]?\d+))?$/);
    if(!match||(match[1]==='enqueue')!==Boolean(match[2])) throw Error('Operation '+(i+1)+' must be enqueue followed by an integer, dequeue, or peek.');
    return {type:match[1],value:match[2]===undefined?undefined:integer(match[2],'Enqueued value')};
  })};
}
function treeInput({nodes}){
  const parts=nodes.trim()?nodes.split(','):[];
  if(parts.length>31)throw Error('Enter at most 31 level-order positions.');
  const values=parts.map((part,i)=>part.trim().toLowerCase()==='null'?null:integer(part,'Node '+i));
  if(values.some((value,i)=>i>0&&value!==null&&values[Math.floor((i-1)/2)]===null)) throw Error('A nonempty node cannot have a null parent. Keep null placeholders for skipped positions.');
  return {values};
}
export const patterns=[
item('fixed','Arrays & strings','Sliding Window','Maximum Sum Subarray','Find the largest sum among contiguous subarrays of the given length.',[A,['k','Window size']],['2, 1, 5, 1, 3, 2','3'],raw=>{const a=list(raw.a);if(!a.length)throw Error('A fixed window requires a nonempty array.');return {a,k:integer(raw.k,'Window size',1,a.length)};},()=>[values().join(', '),rand(1,5)],run.fixed,[
'Use a fixed window when every candidate is a contiguous segment of the same size.','Recomputing every window costs O(nk). Maintaining a rolling sum costs O(n).','O(n)','O(1)',['Maximum Average Subarray I','Maximum Number of Vowels in a Substring','Repeated DNA Sequences']]),
item('binary','Arrays & strings','Binary Search','Search a Sorted Array','Find a target index in a sorted array, or return −1 if it is absent.',[A,T],['-5, -1, 0, 4, 8, 12, 19','8'],pairInput(sorted),()=>pairedRandom(true),run.binary,[
'Use binary search when the search space is ordered and one comparison can discard half.','Scanning uses O(n) comparisons. Halving the candidate range uses O(log n).','O(log n)','O(1)',['Search Insert Position','Find First and Last Position','Search in Rotated Sorted Array']]),
item('prefix','Arrays & strings','Prefix Sum','Range Sum Queries','Precompute cumulative sums and answer a zero-based inclusive range query.',[A,['l','Left index'],['r','Right index']],['3, -2, 4, 1, -5, 6','1','4'],raw=>{const a=list(raw.a);if(!a.length)throw Error('A range query requires a nonempty array.');const l=integer(raw.l,'Left index',0,a.length-1);return {a,l,r:integer(raw.r,'Right index',l,a.length-1)};},()=>[values().join(', '),1,4],run.prefix,[
'Use prefix sums to answer repeated sum queries on a static array.','Summing each range costs up to O(n) per query. After one O(n) pass, each query costs O(1).','O(n) build · O(1) query','O(n)',['Range Sum Query 2D','Subarray Sum Equals K','Find Pivot Index']]),
item('hash','Arrays & strings','Hash Map','Two Sum','Find two distinct indices whose values add up to the target in an unsorted array.',[A,T],['2, 7, 11, 15','9'],pairInput(list),()=>pairedRandom(false),run.hash,[
'Use a hash map for fast lookups of information seen earlier.','Trying every pair costs O(n²). A map brings expected time down to O(n).','O(n) expected','O(n)',['Contains Duplicate II','Subarray Sum Equals K','Group Anagrams']]),
item('brackets','Stacks & queues','Stack','Valid Parentheses','Check whether every closing bracket matches the most recent unmatched opening bracket.',[['s','Bracket string']],['{[()]}'],raw=>{const s=text(raw.s,40);if([...s].some(c=>!'()[]{}'.includes(c)))throw Error('Use only the six bracket characters: (), [], {}.');return {s};},()=>[Math.random()<.5?chars('()[]{}',8):['()[]{}','({[]})','[([])]{}'][rand(0,2)]],run.brackets,[
'Use a stack for nested structures where the most recent item must close first.','Repeatedly deleting adjacent matches can cost O(n²). A stack checks the string in one pass.','O(n)','O(n)',['Min Stack','Decode String','Simplify Path']]),
item('queue','Stacks & queues','Queue','FIFO Operations','Enqueue, dequeue, and peek to see how a first-in, first-out queue behaves.',[['ops','Operations · enqueue 4, dequeue, peek']],['enqueue 4, enqueue 7, peek, dequeue, enqueue 2, dequeue'],queueInput,()=>[values().slice(0,5).map((v,i)=>'enqueue '+v+(i%2?', peek, dequeue':'')).join(', ')],queue,[
'Use a queue when work must be processed in arrival order.','Removing the first item from an array can shift every remaining item. A queue with a head index or deque avoids those shifts.','O(1) amortized per operation','O(n)',['Number of Recent Calls','Design Circular Queue','Rotting Oranges']]),
item('tree','Trees','Binary Tree','Inorder Traversal','Visit the left subtree, then the node, then the right subtree. Enter nodes in level order and use null for empty positions.',[['nodes','Level-order nodes · use null for gaps']],['8, 3, 10, 1, 6, null, 14'],treeInput,()=>[values().slice(0,7).join(', ')],binaryTree,[
'Use inorder traversal when the left subtree should be processed before its parent, as in sorted traversal of a binary search tree.','Rescanning the tree to find each next node repeats work. An inorder walk visits every node once.','O(n)','O(h) call stack',['Binary Tree Preorder Traversal','Validate Binary Search Tree','Kth Smallest Element in a BST']]),
item('avl','Trees','AVL Tree','Balanced Insertion','Insert keys into a self-balancing binary search tree and watch single and double rotations restore balance.',[['a','Insertion order · comma-separated']],['30, 10, 20, 40, 50, 25'],raw=>({a:list(raw.a,16)}),()=>[values().slice(0,7).join(', ')],avl,[
'Use an AVL tree for ordered data when search, insertion, and deletion need logarithmic worst-case time.','An unbalanced search tree can become a chain and take O(n) per insertion. AVL rotations keep the height logarithmic.','O(log n) per insertion','O(log n) call stack',['Balanced Binary Tree','Insert into a Binary Search Tree','Convert Sorted Array to BST']]),
...[[false,'bfs','Breadth-First Search','queue','Explore a graph in increasing distance from the start.','Searching paths independently repeats work. A visited set processes each vertex once.',['Rotting Oranges','Shortest Path in Binary Matrix','Word Ladder']],[true,'dfs','Depth-First Search','stack','Explore deep branches and connected components.','Enumerating all paths can be exponential. A visited set avoids revisiting vertices.',['Number of Islands','Clone Graph','Keys and Rooms']]].map(([depth,id,name,structure,use,brute,practice])=>item(id,'Graphs',name,'Graph Traversal',`Visit all nodes reachable from the start using a ${structure}.`,graphFields,graphExample,graph,graphRandom,input=>run.traversal(input,depth),[use,brute,'O(V + E)','O(V + E)',practice])),
item('factorial','Problem solving','Recursion','Factorial','Compute n! by calling the same function with a smaller integer.',[['n','Nonnegative integer']],['5'],raw=>({n:integer(raw.n,'n',0,18)}),()=>[rand(3,10)],run.factorial,[
'Use recursion when a problem can be expressed in terms of a smaller instance of itself.','Both recursion and an iterative product take O(n) time. Iteration saves the O(n) call stack.','O(n)','O(n)',['Power of Two','Reverse Linked List recursively','Pow(x, n)']]),
item('subsets','Problem solving','Backtracking','Generate Subsets','Generate all subsets by choosing whether to include each array position.',[A],['1, 2, 3'],raw=>({a:list(raw.a,8)}),()=>[values().slice(0,4).join(', ')],run.subsets,[
'Use backtracking when you need to explore a tree of choices and undo each choice before trying another.','Bit masks also enumerate 2ⁿ subsets. Backtracking reuses one path and can prune constrained variants.','O(n · 2ⁿ)','O(n) excluding output',['Combinations','Combination Sum','Subsets II']]),
item('activity','Problem solving','Greedy','Activity Selection','Select the maximum number of non-overlapping activities, touching endpoints allowed.',[['a','Intervals · start:end, …']],['1:4, 3:5, 0:6, 5:7, 8:9, 5:9'],raw=>{const items=raw.a.trim()?raw.a.split(','):[];if(items.length>24)throw Error('Enter at most 24 activities.');return {a:items.map((item,i)=>{const [s,e,...rest]=item.split(':');if(e===undefined||rest.length)throw Error(`Activity ${i+1} must use start:end.`);const start=integer(s,'Start'),end=integer(e,'Finish');if(start>=end)throw Error('Every finish must be after its start.');return [start,end];})};},()=>[values().map(v=>`${v}:${v+rand(1,8)}`).join(', ')],run.activity,[
'Use earliest-finish greedy selection to maximize the count of compatible, unweighted intervals.','Trying every subset is exponential. Sorting followed by a greedy scan gives an optimal schedule.','O(n log n)','O(n) sorted copy and sorting',['Non-overlapping Intervals','Maximum Length of Pair Chain','Minimum Number of Arrows']])
];


