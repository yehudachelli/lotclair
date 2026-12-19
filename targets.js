/* Lotclair. A discount can turn free freight back into paid freight
   or put a supplier below its minimum. All computations use integer cents.
   Return all strictly reduced prices which meet an overall savings target. */
const LotTargets = (() => {
'use strict';
const E=typeof module!=='undefined'&&module.exports?require('./engine.js'):LotEngine;
function merge(pairs){
 pairs.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const out=[];
 for(const [lo,hi] of pairs){
  const prev=out.at(-1);
  if(prev && lo<=prev[1]+1)prev[1]=Math.max(prev[1],hi);
  else out.push([lo,hi]);
 }
 return out;
}
function prepare(x,i,j){
 E.validate(x);
 if(!Number.isInteger(i)||!x.lines[i]||!Number.isInteger(j)||!x.vendors[j])throw Error('indices');
 const v=x.vendors[j],offer=E.cost(x.lines[i],j),base=E.solve(x).best;
 if(!offer||!v.enabled||v.days>x.days||!base)return null;
 const other=x.lines.filter((_,k)=>k!==i), size=1<<other.length,full=size-1;
 // Pack charges for each subset. Exclude the negotiated line throughout.
 function amounts(k){
  const unit=other.map(row=>E.cost(row,k)?.cents??Infinity);
  const sums=new Float64Array(size);
  for(let m=1;m<size;m++){
   const low=m&-m;
   sums[m]=sums[m^low]+unit[31-Math.clz32(low)];
  }
  return sums;
 }
 // Reserve one slot for the vendor receiving the negotiated line.
 const cap=x.limit-1;
 let dp=Array.from({length:cap+1},()=>new Float64Array(size).fill(Infinity));
 dp[0][0]=0;
 let processed=0;
 for(let k=0;cap && k<x.vendors.length;k++){
  const seller=x.vendors[k];
  if(k===j||!seller.enabled||seller.days>x.days)continue;
  const totals=amounts(k);
  for(let s=1;s<size;s++){
   const g=totals[s];totals[s]=g<seller.min?Infinity:g+E.ship(seller,g);
  }
  // Iterate counts down so this vendor cannot be used twice.
  for(let c=Math.min(cap,++processed);c>=1;c--){
   const layer=dp[c],prior=dp[c-1];
   if(c===1){for(let mask=1;mask<size;mask++)layer[mask]=Math.min(layer[mask],totals[mask]);continue}
   for(let mask=1;mask<size;mask++){
    for(let sub=(mask-1)&mask;sub;sub=(sub-1)&mask){
     const value=totals[sub]+prior[mask^sub];
     if(value<layer[mask])layer[mask]=value;
    }
   }
  }
 }
 const same=amounts(j),segments=[];
 for(let mask=0;mask<size;mask++){
  const g=same[mask];if(!Number.isFinite(g))continue;
  let rest=Infinity;
  for(const layer of dp)rest=Math.min(rest,layer[full^mask]);
  if(!Number.isFinite(rest))continue;
  const lo=Math.max(1,Math.ceil((v.min-g)/offer.count)),hi=offer.price-1;
  if(lo>hi)continue;
  const free=v.free?Math.ceil((v.free-g)/offer.count):hi+1;
  if(lo<free)segments.push([lo,Math.min(free-1,hi),g+rest+v.fee]);
  if(free<=hi)segments.push([Math.max(lo,free),hi,g+rest]);
 }
 // On one segment, delivered cost is fixed + caseCount * newCasePrice.
 function ranges(saving=1){
  if(!Number.isSafeInteger(saving)||saving<1)throw Error('saving');
  if(saving>=base.total)return [];
  const wins=[];
  for(const [lo,hi,fixed] of segments){
   const last=Math.min(hi,Math.floor((base.total-saving-fixed)/offer.count));
   if(last>=lo)wins.push([lo,last]);
  }
  return merge(wins);
 }
 function at(price){
  if(!Number.isSafeInteger(price)||price<1||price>offer.price)throw Error('price');
  let total=Infinity,feeScale=price*offer.count;
  for(const [a,b,fixed] of segments)if(a<=price&&price<=b)total=Math.min(total,fixed+feeScale);
  // Other plans might tie with the original one, but may also have been
  // using this quote. Only make claims about the full total after a re-solve.
  if(total<base.total)return {total,saving:base.total-total,uses:true};
  const next=structuredClone(x);next.lines[i].quotes[j][1]=price;
  const result=E.solve(next).best;
  return result?{total:result.total,saving:base.total-result.total,uses:result.items[i].j===j}:null;
 }
 let bestPrice=null,minimum=Infinity;
 for(const [start,,fixed] of segments){
  const delivered=fixed+offer.count*start;
  if(delivered<minimum||delivered===minimum&&start>bestPrice){minimum=delivered;bestPrice=start}
 }
 return {current:offer.price,count:offer.count,base:base.total,bestPrice,
   maxSaving:Math.max(0,base.total-minimum),ranges,at};
}
return {prepare};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LotTargets;
