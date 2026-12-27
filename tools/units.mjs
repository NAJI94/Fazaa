// يضبط قوة كل وحدة وبطل: يقاتل خطًا نصفه منها ضد خط خليط بنفس الثمن، ويعدّل المعامل حتى يتعادلا
import {Sim} from '../js/sim.js';import {layout} from '../js/gen.js';import {UNITS,HEROES,PRESETDECK,TUNE} from '../js/data.js';
const mix=['sword','archer','spear','shield','horse','camel','falcon'],fill=(l,b,o)=>{let i=0,c=0;while(1){const k=l[i++%l.length];if(c+UNITS[k].cost>b+.5)break;c+=UNITS[k].cost;o.push({id:k,lv:4})}return o};
const mk=(k,h)=>({name:'',deck:PRESETDECK,lv:{},heroes:h?[{id:h,lv:4,post:HEROES[h].rg>3?3:1}]:[],shells:[],doctrine:'hilal',plan:layout(k?fill(mix,60-Math.floor(24/UNITS[k].cost)*UNITS[k].cost,fill([k],24,[])):fill(mix,60,[]),'hilal'),fort:1,gain:0,auto:1});
const val=(g,s)=>{let v=0;for(const e of g.E)if(!e.dead&&e.s===s){if(e.line)v+=UNITS[e.k].cost/UNITS[e.k].n*(.3+.7*e.hp/e.max);else if(e.fort)v+=(e.k==='keep'?22:14)*e.hp/e.max}return v};
const score=(a,b,N)=>{let s=0;for(let i=0;i<N;i++){const f=i%2,g=new Sim({seed:i*7+1,sides:f?[b(),a()]:[a(),b()],time:75});while(!g.over){g.step();g.ev.length=0}s+=(val(g,f)-val(g,1-f))/50}return s/N};
const N=+process.argv[2]||4,R=+process.argv[3]||9;
for(let r=0;r<R;r++){let w=0;const st=.42*(1-r/R*.6);for(const k in UNITS){if(k==='sword'){TUNE[k]=TUNE[k]||1;continue}const v=score(()=>mk(k),()=>mk(),N);w=Math.max(w,Math.abs(v));TUNE[k]=Math.max(.35,Math.min(2.6,(TUNE[k]||1)*(1-st*Math.max(-.8,Math.min(.8,v)))))}
 if(r>1)for(const k in HEROES){if(k==='malik'){TUNE[k]=1;continue}const v=score(()=>mk(0,k),()=>mk(0,'malik'),N);TUNE[k]=Math.max(.5,Math.min(2,(TUNE[k]||1)*(1-st*1.2*Math.max(-.8,Math.min(.8,v)))))}console.error(r,w.toFixed(2))}
console.log('export const TUNE = { '+Object.entries(TUNE).map(([k,v])=>k+': '+v.toFixed(2)).join(', ')+' };');
