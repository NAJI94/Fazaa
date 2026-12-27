import {Sim,cleanSide,linePower} from '../js/sim.js'; import {stage,bot,raider,bestLine,rng} from '../js/gen.js'; import {UNITS,PRESETDECK,slotsAt,UNLOCK,RARE,lvOfCards} from '../js/data.js';
const run=c=>{const s=new Sim(c);let max=0;while(!s.over&&s.tick<9000){s.step();max=Math.max(max,s.E.length);s.ev.length=0}return [s,max]};const pct=process.argv[2]||'all';
let w=[0,0,0],len=0,forts=0,mx=0,N=40,t0=Date.now(),fk=0;for(let i=0;i<N;i++){const a=cleanSide(raider(i*3+1,16),5),b=cleanSide(raider(i*7+2,16),5);for(const z of[a,b]){z.ai=.8;z.gain=1}const[s,m]=run({seed:i+1,sides:[a,b],fair:1});w[s.over.w+1]++;len+=s.tick/20;forts+=s.S[0].forts+s.S[1].forts;mx=Math.max(mx,m)}
console.log('live draw/0/1',w,'sec',(len/N).toFixed(0),'forts',forts/N,'maxE',mx,'ms',(Date.now()-t0)/N|0);
// لاعب نموذجي: بطاقاته من جوائز المراحل فقط ومعها المهام
const cards={spear:4,sword:3,archer:4,shield:2,horse:2,saluqi:3},own=Object.keys(cards),lv={},r=rng(5),out=[],pw=[];let total=0;
for(let n=1;n<=30;n++){const st=stage(n);for(const k of own)lv[k]=Math.min(10,lvOfCards(cards[k]));const deck=[...own].sort((a,b)=>lv[b]-lv[a]).slice(0,6),plan=bestLine(cards,slotsAt(n),'qalb').map(c=>({...c,lv:lvOfCards(c.n)}));let win=0;for(let i=0;i<6;i++){const p=cleanSide({deck,lv,heroes:[{id:'malik',lv:Math.min(10,1+Math.floor(n/6)),post:1},{id:'zarqa',lv:Math.min(10,1+Math.floor(n/6)),post:3}],shells:n<2?[{k:'rock',site:1}]:[{k:'rock',site:1},{k:'oil',site:2}],doctrine:'qalb',plan,fort:Math.min(10,1+Math.floor(n/5))});p.ai=.7;const[s]=run({seed:n*50+i,sides:[p,st.side],siege:1,weather:st.weather});if(s.over.w===0)win++}out.push(win);pw.push((linePower(plan)/linePower(st.side.plan)).toFixed(1));
for(const c of UNLOCK[n]||[])if(c[0]==='u'){own.push(c.slice(2));cards[c.slice(2)]=2}
for(let i=0;i<st.reward.c+6;i++){let k;do k=own[Math.floor(r()*own.length)];while(r()<[0,0,.35,.6][RARE(k)]);cards[k]++;total++}}
console.log('campaign /6',out.join(' '));console.log('power ratio',pw.join(' '),'cards',total);
let aw=0;for(let i=0;i<30;i++){const p=i+1;const[s]=run({seed:i,sides:[raider(i+900,p),bot(i+70,p)],siege:1});if(s.over.w===0)aw++}console.log('arena attack',aw/30);
const c=()=>({seed:77,sides:[raider(5,20),raider(9,20)]});const A=new Sim(c()),B=new Sim(c());for(let i=0;i<2500;i++){A.step();B.step()}console.log('det',A.sum()===B.sum());
