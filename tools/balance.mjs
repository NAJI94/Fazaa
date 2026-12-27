import {Sim} from '../js/sim.js'; import {stage,bot,raider,arrange,rng} from '../js/gen.js'; import {UNITS,PRESETDECK,CAP_ATT} from '../js/data.js';
const run=c=>{const s=new Sim(c);let max=0;while(!s.over&&s.tick<9000){s.step();max=Math.max(max,s.E.length);s.ev.length=0}return [s,max]};
const dk=n=>n<7?PRESETDECK:n<16?['falcon','sword','archer','shield','naft','spear']:['falcon','archer','naft','shield','daryah','camel'];const t0=Date.now();let N=0;
// live mirror
let w=[0,0,0],len=0,forts=0,mx=0;for(let i=0;i<80;i++){const a=raider(i*3+1,.5),b=raider(i*7+2,.5);const lv={};for(const k in UNITS)lv[k]=5;for(const z of[a,b]){z.lv=lv;z.hero.lv=5;z.fort=5;z.ai=.8;z.gain=1}const[s,m]=run({seed:i+1,sides:[a,b]});w[s.over.w+1]++;len+=s.tick/20;forts+=s.S[0].forts+s.S[1].forts;mx=Math.max(mx,m);N++}
console.log('live draws/0/1',w,'avg s',len/80,'forts',forts/80,'maxE',mx);
// campaign: player ai at level curve
const out=[];for(let n=1;n<=30;n++){let win=0;const st=stage(n),pl=Math.min(10,1+Math.floor(n*.27)),lv={};for(const k in UNITS)lv[k]=pl;for(let i=0;i<8;i++){const p={name:'x',deck:dk(n),lv,hero:{id:n>14?'zenobia':'malik',lv:pl},doctrine:'qalb',plan:arrange(dk(n),'qalb',CAP_ATT,rng(i+9)),fort:pl,ai:.7};const[s]=run({seed:n*50+i,sides:[p,st.side],siege:1,weather:st.weather});N++;if(s.over.w===0)win++}out.push(win)}
console.log('campaign wins/8',out.join(' '));
// arena at equal power
let aw=0;for(let i=0;i<60;i++){const p=(i%10)/10;const[s]=run({seed:i,sides:[raider(i+900,p),bot(i+70,p)],siege:1});if(s.over.w===0)aw++;N++}console.log('arena attack win',aw/60);
// unit strength: opening of 12 cap of the unit vs swords
const row=[];for(const k in UNITS){let sc=0;for(let i=0;i<6;i++){const mk=u=>({name:'',deck:PRESETDECK,lv:{},hero:null,doctrine:'hilal',plan:Array.from({length:Math.floor(15/UNITS[u].cost)},(_,j)=>({id:u,c:(j*2+i)%7,r:j%3,rank:1})),fort:1,gain:0});const c={seed:i+5,sides:[mk(k),mk(i%2?'sword':'archer')],time:90};const[s]=run(c);sc+=s.over.w===0?1:s.over.w===-1?.5:0;N++}row.push(k+':'+sc)}
console.log(row.join(' '));
console.log('ms/battle',(Date.now()-t0)/N);
// determinism
const c=()=>({seed:77,sides:[raider(5,.6),raider(9,.6)]});const A=new Sim(c()),B=new Sim(c());for(let i=0;i<2000;i++){A.step();B.step()}console.log('det',A.sum()===B.sum());
