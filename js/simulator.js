export function snapshots(pattern,input) {
  return Array.from(pattern.trace(input), state=>structuredClone(state));
}

export class Simulator {
  constructor(render) {
    this.render=render;
    this.frames=[];
    this.index=0;
    this.speed=1;
    this.timer=null;
  }
  get playing(){return this.timer!==null;}
  get last(){return this.index===this.frames.length-1;}
  load(frames){this.stop();this.frames=frames;this.index=0;this.update();}
  stop(){clearTimeout(this.timer);this.timer=null;}
  update(){if(this.frames.length)this.render(this.frames[this.index],this.frames[this.index-1]);}
  move(delta){
    this.stop();
    this.index=Math.max(0,Math.min(this.frames.length-1,this.index+delta));
    this.update();
  }
  reset(){this.move(-this.index);}
  toggle(){
    if(this.playing){this.stop();this.update();return;}
    if(this.last)this.index=0;
    this.schedule();
  }
  setSpeed(speed){
    this.speed=speed;
    if(this.playing){this.stop();this.schedule();}
  }
  schedule(){
    if(!this.last){
      this.timer=setTimeout(()=>{
        this.timer=null;
        this.index++;
        this.schedule();
      },1050/this.speed);
    }
    this.update();
  }
}
