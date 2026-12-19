'use strict';
const {solve,validate,ship,cost}=require('./engine.js');
const sample=require('./demo.js');
const assert=require('node:assert/strict');
function brute(x){
 let best=Array(x.vendors.length).fill(Infinity);
 const stack=x.vendors.map(()=>0);
 function visit(i){
  if(i===x.lines.length){
   let total=0,k=0;
   for(const [j,g] of stack.entries()){
    if(g===0)continue;const v=x.vendors[j];if(g<v.min)return;
    total+=g+(v.free!==0&&g>=v.free?0:v.fee);k++;
   }
   best[k-1]=Math.min(best[k-1],total);return
  }
  const l=x.lines[i];
  for(const [j,v] of x.vendors.entries()){
    if(!v.enabled||v.days>x.days||!l.quotes[j])continue;
    const [size,price]=l.quotes[j];
    const amt=Math.floor((l.qty+size-1)/size)*price;stack[j]+=amt;visit(i+1);stack[j]-=amt;
  }
 }
 visit(0);return best;
}
let seed=18693;
function rand(n){seed=(1664525*seed+1013904223)>>>0;return seed%n}
function verify(x){
 const got=solve(x),oracle=brute(x);
 assert.deepEqual(got.byCount.map(p=>p?.total??Infinity),oracle);
 assert.equal(got.best?.total??Infinity,Math.min(...oracle.slice(0,x.limit)));
 if(got.best){
  const lines=got.best.orders.flatMap(o=>o.lines);
  assert.equal(lines.length,x.lines.length);assert.equal(new Set(lines.map(l=>l.i)).size,lines.length);
  for(const l of lines){assert(l.ordered>=x.lines[l.i].qty);assert(l.extra>=0&&l.extra<l.pack)}
 }
}
const base=sample();
verify(base);
assert.equal(ship({free:0,fee:330},2000),330);
assert.equal(ship({free:2000,fee:330},2000),0);
assert.equal(ship({free:2000,fee:330},1999),330);
assert.equal(cost({qty:3000,quotes:[[1500,230]]},0).cents,460);
assert.equal(cost({qty:3001,quotes:[[1500,230]]},0).cents,690);
assert.equal(solve({...base,days:0}).best,null);
assert.throws(()=>validate({...base,limit:0}));
assert.throws(()=>validate({...base,lines:base.lines.concat(base.lines[0])}));
const bad=sample();bad.lines.at(-1).qty=51;assert.throws(()=>validate(bad));
for(let rep=0;rep<1400;rep++){
 const x=sample(),m=1+rand(4);x.vendors.length=m;x.lines.length=1+rand(7);x.days=2+rand(4);x.limit=1+rand(m);
 for(const v of x.vendors){v.enabled=rand(8)>0;v.min=rand(45000);v.fee=rand(3000);v.free=rand(60000);}
 for(const l of x.lines){l.quotes=x.vendors.map(()=>rand(7)===0?null:[(1+rand(20))*500,1+rand(5600)])}
 verify(x)
}
for (const [days,want] of [[1,271125],[2,265590],[3,242515],[4,242515]])assert.equal(solve({...sample(),days}).best.total,want);
const max=sample();max.days=6;max.vendors.push({...max.vendors[0],name:'Extra'});max.lines=max.lines.concat(max.lines.slice(0,4).map(o=>({...o,name:'a'+o.name})));max.lines=max.lines.map(o=>({...o,quotes:o.quotes.concat([o.quotes[0]])}));console.time('max 12x5');assert(solve(max).best);console.timeEnd('max 12x5');
console.log('PASS | 1400 random cases + sample, counted against exhaustive search');
