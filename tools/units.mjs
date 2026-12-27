import {Sim} from '../js/sim.js';import {arrange,rng} from '../js/gen.js';import {UNITS} from '../js/data.js';
const base=['spear','sword','archer','shield','naft'],lv={};for(const k in UNITS)lv[k]=5;
const mk=(k,i)=>{const d=[...base.filter(x=>x!==k),k];while(d.length<6)d.push('horse');return{name:'',deck:d,lv,hero:{id:'malik',lv:5},doctrine:'qalb',plan:arrange(d,'qalb',18,rng(i)),fort:5,ai:.8}};
const o=[];for(const k in UNITS){let s=0;for(let i=0;i<24;i++){const f=i%2,a=mk(k,i+3),b=mk('sword',i+50);const g=new Sim({seed:i+1,sides:f?[b,a]:[a,b]});while(!g.over){g.step();g.ev.length=0}s+=g.over.w===f?1:g.over.w<0?.5:0}o.push([k,(s/24).toFixed(2)])}
console.log(o.sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(' | '));
