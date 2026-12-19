'use strict';
const assert=require('node:assert/strict');
const T=require('./targets.js'),E=require('./engine.js'),sample=require('./demo.js');
const small=()=>({version:1,title:'Threshold',days:2,limit:1,
 vendors:[{name:'Quay',enabled:true,days:1,min:500,fee:2000,free:5000},
 {name:'Mill',enabled:true,days:2,min:0,fee:0,free:0}],
 lines:[{name:'Flour',unit:'kg',qty:10000,quotes:[[10000,7200],[10000,6000]]}]});
{
 const x=small(),q=T.prepare(x,0,0);
 assert.deepEqual(q.ranges(500),[[500,3500],[5000,5500]]);
 assert.deepEqual(q.at(5000),{total:5000,saving:1000,uses:true});
 assert.deepEqual(q.at(4900),{total:6000,saving:0,uses:false});
 assert.equal(q.at(499).uses,false);assert.equal(q.at(500).total,2500);
 assert.equal(q.at(3500).saving,500);assert.equal(q.at(3501).saving,499);
 assert.equal(q.at(5500).saving,500);assert.equal(q.at(5501).saving,499);
 assert.equal(q.at(7200).saving,0);assert.equal(q.maxSaving,3500);
 assert.deepEqual(q.ranges(3500),[[500,500]]);assert.deepEqual(q.ranges(3501),[]);
 assert.throws(()=>q.ranges(0));assert.throws(()=>q.at(0));assert.throws(()=>q.at(7201));
 assert.throws(()=>T.prepare(x,1,0));assert.throws(()=>T.prepare(x,0,-1));
 x.vendors[0].enabled=false;assert.equal(T.prepare(x,0,0),null);
 x.vendors[0].enabled=true;x.days=0;assert.equal(T.prepare(x,0,0),null);
 x.days=2;x.lines[0].quotes[0]=null;assert.equal(T.prepare(x,0,0),null);
}
{
 const x=small();x.vendors.pop();x.lines[0].quotes.pop();
 const q=T.prepare(x,0,0);
 assert.equal(q.at(499),null);assert.equal(q.at(4999).total,6999);
 x.lines[0].quotes[0][1]=5000;
 const y=T.prepare(x,0,0);assert.equal(y.at(4999).saving,-1999);
 assert.deepEqual(y.ranges(1),[[500,2999]]);
 x.vendors[0].min=0;x.vendors[0].free=0;x.vendors[0].fee=0;
 x.lines[0].quotes[0][1]=1;assert.deepEqual(T.prepare(x,0,0).ranges(1),[]);
}
{
 const x=sample(),q=T.prepare(x,3,1);
 assert.deepEqual(q.ranges(2000),[[1,1105]]);
 assert.equal(q.at(1105).saving,2015);assert.equal(q.at(1106).saving,1990);
 assert.deepEqual(T.prepare(x,2,0).ranges(2000),[[1,35],[125,204]]);
 assert.deepEqual(T.prepare(x,7,0).ranges(2000),[[1,231],[530,625]]);
 const wide=small();wide.vendors[0].min=0;wide.vendors[0].free=0;
 wide.vendors[0].fee=0;wide.lines[0].quotes=[[1,500000],[1,490000]];
 wide.lines[0].qty=1000000;
 assert.deepEqual(T.prepare(wide,0,0).ranges(1),[[1,489999]]);
}
// Independent oracle. Enumerate every supplier assignment, using a fresh
// calculation of packs, freight, minima and lead times for every tested price.
function exact(x,which,vendor,price){
 const subtotal=x.vendors.map(()=>0);let best=Infinity;
 function walk(i){
  if(i===x.lines.length){
   let sum=0,count=0;
   for(let j=0;j<subtotal.length;j++){
    if(!subtotal[j])continue;
    const v=x.vendors[j];if(subtotal[j]<v.min)return;
    if(++count>x.limit)return;
    sum+=subtotal[j];
    if(!v.free||subtotal[j]<v.free)sum+=v.fee;
   }
   if(sum<best)best=sum;return;
  }
  for(let j=0;j<subtotal.length;j++){
   const v=x.vendors[j],line=x.lines[i],offer=line.quotes[j];
   if(!v.enabled||v.days>x.days||!offer)continue;
   const cents=i===which&&j===vendor?price:offer[1];
   const amount=Math.floor((line.qty+offer[0]-1)/offer[0])*cents;
   subtotal[j]+=amount;walk(i+1);subtotal[j]-=amount;
  }
 }
 walk(0);return best;
}
let seed=930149;
function r(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
let tested=0,surfaces=0,missing=0,wins=0,breaks=0;
for(let q=0;q<950;q++){
 const m=1+r(4),n=1+r(5),i=r(n),j=r(m);
 const x={version:1,title:'Fuzz',days:r(4)+1,limit:1+r(m),
 vendors:Array.from({length:m},(_,k)=>({name:'V'+k,min:r(4)?r(105):0,fee:r(65),free:r(5)?1+r(155):0,days:r(5),enabled:r(12)!==0})),
 lines:Array.from({length:n},(_,k)=>({name:'I'+k,qty:1+r(21000),unit:'kg',quotes:Array.from({length:m},()=>r(7)?[500+r(15000),1+r(56)]:null)}))};
 if(q%3){x.vendors[j].days=1;x.vendors[j].enabled=true;x.lines[i].quotes[j]=[500+r(15000),1+r(61)]}
 const original=JSON.stringify(x),base=exact(x,-1,-1,0),target=T.prepare(x,i,j);
 if(!x.lines[i].quotes[j]||!isFinite(base)||x.vendors[j].days>x.days||!x.vendors[j].enabled){
  assert.equal(target,null);missing++;continue
 }
 assert.equal(target.base,base);
 const raw=x.lines[i].quotes[j][1],margin=1+r(50),saves=target.ranges(margin);
 const all=target.ranges(1);
 assert(saves.every(([a,b],k)=>a>=1&&b>=a&&b<raw&&(!k||saves[k-1][1]+1<a)));
 let max=0;
 for(let p=1;p<=raw;p++){
  let best=exact(x,i,j,p),saving=base-best;
  assert.equal(target.at(p)?.total??Infinity,best);
  assert.equal(all.some(([a,b])=>p>=a&&p<=b),saving>=1);
  assert.equal(saves.some(([a,b])=>p>=a&&p<=b),saving>=margin);
  max=Math.max(max,saving);tested++;
 }
 assert.equal(target.maxSaving,max);
 if(max){assert.equal(target.at(target.bestPrice).saving,max);wins++}
 if(saves.length>1||all.length>1)breaks++;
 assert.equal(JSON.stringify(x),original);surfaces++;
}
console.log(JSON.stringify({baskets:surfaces+missing,available:surfaces,ineligible:missing,winning:wins,gaps:breaks,pricesCompared:tested}));
console.log('PASS | repricing, every cent, no mutation, equality, no plan, free freight and disconnected intervals');
