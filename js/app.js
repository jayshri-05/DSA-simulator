import {patterns} from './patterns/catalog.js';
import {source} from './patterns/source.js';
import {Simulator,snapshots} from './simulator.js';
import {element,visualization} from './visualizer.js';

const $=id=>document.getElementById(id);
const saved=(key)=>{try{return localStorage.getItem(key);}catch{return null;}};
const save=(key,value)=>{try{localStorage.setItem(key,value);}catch{/* Storage can be disabled. */}};
const fill=(id,value)=>{$(id).textContent=value;};
const format=value=>typeof value==='string'?value:JSON.stringify(value);
let selected=patterns[0], renderedLine, codeRows=[], markedRow;
const simulator=new Simulator(render);
const language=$('language');
if([...language.options].some(option=>option.value===saved('dsa-language')))language.value=saved('dsa-language');
language.addEventListener('change',()=>{save('dsa-language',language.value);renderCode();});
function setTheme(theme){
  document.documentElement.dataset.theme=theme;
  fill('theme',theme==='dark'?'☀  Light mode':'☾  Dark mode');
  save('dsa-theme',theme);
}
setTheme(saved('dsa-theme')==='light'?'light':'dark');
$('theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));

function renderNavigation(){
  const query=$('search').value.trim().toLowerCase(), nav=$('patterns');
  nav.replaceChildren();
  let group;
  for(const pattern of patterns){
    if(![pattern.group,pattern.name,pattern.task].join(' ').toLowerCase().includes(query))continue;
    if(group!==pattern.group){
      group=pattern.group;
      nav.append(element('h3','group',group));
    }
    const button=element('button','',pattern.name);
    button.type='button';
    button.dataset.pattern=pattern.id;
    button.setAttribute('aria-current',String(pattern===selected));
    button.addEventListener('click',()=>select(pattern,true));
    nav.append(button);
  }
  if(!nav.children.length)nav.append(element('p','empty','No matching patterns.'));
}
function select(pattern,focus=false){
  selected=pattern;
  renderNavigation();
  if(focus)$('patterns').querySelector(`[data-pattern="${pattern.id}"]`)?.focus({preventScroll:true});
  fill('category',pattern.group);
  fill('title',`${pattern.name} · ${pattern.task}`);
  fill('problem',pattern.problem);
  const [use,brute,time,space,practice]=pattern.learning;
  for(const [id,value] of Object.entries({use,brute,time,space})) fill(id,value);
  $('practice').replaceChildren(...practice.map(title=>element('li','',title)));
  $('fields').replaceChildren(...pattern.fields.map(([name,label],i)=>{
    const field=element('label','',label),input=element('input');
    input.name=name;input.value=pattern.defaults[i];input.autocomplete='off';
    field.append(input);return field;
  }));
  renderedLine=null;
  renderCode();
  apply();
}
function renderCode(){
  const code=$('code');
  markedRow=null;
  codeRows=source(selected.id,language.value).map(([key,line],i)=>{
    const row=element('div','line');
    const number=element('span','',String(i+1));number.setAttribute('aria-hidden','true');
    row.append(number,element('code','',line));
    return {key,row};
  });
  code.replaceChildren(...codeRows.map(({row})=>row));
  highlight();
}
function highlight(){
  const row=codeRows.find(entry=>entry.key===renderedLine)?.row;
  if(row===markedRow)return;
  markedRow?.classList.remove('current');
  markedRow?.removeAttribute('aria-current');
  markedRow=row;
  if(!row)return;
  row.classList.add('current');row.setAttribute('aria-current','step');
  const code=$('code');
  const y=row.getBoundingClientRect().top-code.getBoundingClientRect().top;
  if(y<0||y+row.offsetHeight>code.clientHeight)code.scrollTop+=y-code.clientHeight/2;
}
function render(frame,previous){
  const {index,frames}=simulator, percentage=Math.round(100*(index+1)/frames.length);
  fill('counter',`Step ${index+1} / ${frames.length}`);
  fill('percentage',`${percentage}%`);
  $('progress').max=frames.length;$('progress').value=index+1;
  const container=$('visual');
  const scroll=container.scrollLeft;
  container.replaceChildren(visualization(frame.visual));container.scrollLeft=scroll;
  $('variables').replaceChildren(...Object.entries(frame.vars).map(([name,value])=>{
    const card=element('div','variable',name);card.append(element('strong','',format(value)));return card;
  }));
  fill('step-title',frame.title);fill('explanation',frame.explanation);
  const changes=Object.keys(frame.vars).filter(name=>!previous||format(previous.vars[name])!==format(frame.vars[name]));
  fill('changed',changes.length?`${previous?'Changed':'Tracking'} · ${changes.join(', ')}`:'Tracked values are unchanged.');
  fill('play',simulator.playing?'Pause':simulator.last&&frames.length>1?'Replay':'Play');
  $('play').disabled=frames.length<2;
  $('prev').disabled=index===0;$('next').disabled=simulator.last;$('reset').disabled=index===0&&!simulator.playing;
  renderedLine=frame.line;highlight();
}
function apply(){
  try{
    const raw=Object.fromEntries(new FormData($('form')));
    const frames=snapshots(selected,selected.parse(raw));
    $('visual').scrollLeft=0;
    fill('error','');simulator.load(frames);
  }catch(error){
    simulator.stop();simulator.update();
    fill('error',error.message);
  }
}
$('form').addEventListener('submit',event=>{event.preventDefault();apply();});
$('random').addEventListener('click',()=>{
  const random=selected.random();
  selected.fields.forEach(([name],index)=>{$('form').elements.namedItem(name).value=random[index];});
  apply();
});
$('search').addEventListener('input',renderNavigation);
$('play').addEventListener('click',()=>simulator.toggle());
$('prev').addEventListener('click',()=>simulator.move(-1));
$('next').addEventListener('click',()=>simulator.move(1));
$('reset').addEventListener('click',()=>simulator.reset());
$('speed').addEventListener('change',event=>simulator.setSpeed(Number(event.target.value)));
select(selected);
