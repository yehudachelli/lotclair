/* Lotclair – all money in cents, all quantities in thousandths.
   Each item goes to one vendor. No speculative purchases to reach thresholds. */
const LotEngine = (()=>{
'use strict';
const int=(v,max,lo=0)=>Number.isSafeInteger(v)&&v>=lo&&v<=max;
const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=72&&!/[\u0000-\u001f]/.test(v);
const maxMoney=1000000000;
function validate(x){
 const ok=(v,s)=>{if(!v)throw Error(s)};
 ok(x&&x.version===1&&Array.isArray(x.lines)&&Array.isArray(x.vendors),'format');
 ok(x.lines.length>=1&&x.lines.length<=12&&x.vendors.length>=1&&x.vendors.length<=5,'size');
 ok(label(x.title)&&int(x.days,365)&&int(x.limit,x.vendors.length,1),'settings');
 const names=new Set();
 for(const v of x.vendors){
  ok(v&&label(v.name)&&!names.has(v.name.trim().toLowerCase()),'vendor');
  names.add(v.name.trim().toLowerCase());
  ok(int(v.min,maxMoney)&&int(v.fee,maxMoney)&&int(v.free,maxMoney)&&int(v.days,365)&&typeof v.enabled==='boolean','terms');
 }
 const items=new Set();
 for(const row of x.lines){
  ok(row&&label(row.name)&&!items.has(row.name.trim().toLowerCase())&&int(row.qty,1000000000,1)&&['kg','L','pc'].includes(row.unit),'item');
  items.add(row.name.trim().toLowerCase());
  ok(row.unit!=='pc'||row.qty%1000===0,'whole');
  ok(Array.isArray(row.quotes)&&row.quotes.length===x.vendors.length,'columns');
  for(const offer of row.quotes)if(offer!==null){
   ok(Array.isArray(offer)&&offer.length===2&&int(offer[0],1000000000,1)&&int(offer[1],maxMoney,1),'quote');
   ok(row.unit!=='pc'||offer[0]%1000===0,'whole');
   ok(Math.ceil(row.qty/offer[0])*offer[1]<=500000000000,'overflow');
  }
 }
 return x;
}
function cost(row,j){
 const q=row.quotes[j];if(!q)return null;
 const count=Math.ceil(row.qty/q[0]);
 return {count,pack:q[0],price:q[1],ordered:count*q[0],extra:count*q[0]-row.qty,cents:count*q[1]};
}
function ship(v,goods){return goods===0||v.free>0&&goods>=v.free?0:v.fee}
function solve(x,disabled=-1){
 validate(x);
 const n=x.lines.length,N=1<<n,full=N-1,m=x.vendors.length;
 const avail=x.vendors.map((v,j)=>v.enabled&&j!==disabled&&v.days<=x.days);
 const missing=x.lines.map((r,i)=>avail.some((a,j)=>a&&r.quotes[j])?-1:i).filter(i=>i!==-1);
 const rows=x.lines.map(r=>x.vendors.map((_,j)=>cost(r,j)));
 const expense=x.vendors.map((v,j)=>{
  const amounts=new Float64Array(N);
  if(!avail[j]){amounts.fill(Infinity,1);return amounts}
  for(let mask=1;mask<N;mask++){
   const bit=mask&-mask,i=31-Math.clz32(bit);
   amounts[mask]=amounts[mask^bit]+(rows[i][j]?.cents??Infinity);
  }
  for(let mask=1;mask<N;mask++){
   const g=amounts[mask];amounts[mask]=g<v.min?Infinity:g+ship(v,g);
  }
  return amounts;
 });
 // dp[k][S] covers exactly the subset S with exactly k processed vendors.
 // Each transition reserves a disjoint non-empty submask for the new vendor.
 const layer=()=>Array.from({length:m+1},()=>new Float64Array(N).fill(Infinity));
 let dp=layer();dp[0][0]=0;const back=[];
 for(let j=0;j<m;j++){
  const next=dp.map(v=>v.slice()),pick=Array.from({length:m+1},()=>new Uint16Array(N));
  if(avail[j]){
   const table=expense[j];
   for(let mask=1;mask<N;mask++){
    for(let sub=mask;sub;sub=(sub-1)&mask){
     const fee=table[sub];if(fee===Infinity)continue;
     const rest=mask^sub;
     if(!rest){if(fee<next[1][mask]){next[1][mask]=fee;pick[1][mask]=sub}continue}
     for(let k=2;k<=j+1;k++){
      const v=dp[k-1][rest]+fee;
      if(v<next[k][mask]){next[k][mask]=v;pick[k][mask]=sub}
     }
    }
   }
  }
  dp=next;back.push(pick);
 }
 function plan(k){
  if(!Number.isFinite(dp[k][full]))return null;
  const total=dp[k][full],orders=[],items=new Array(n);
  let mask=full,b=k;
  for(let j=m-1;j>=0;j--){
   const sub=back[j][b][mask];if(!sub)continue;
   let goods=0;const lines=[];
   for(let i=0;i<n;i++)if(sub&(1<<i)){
    const detail={i,j,...rows[i][j]};items[i]=detail;lines.push(detail);goods+=detail.cents;
   }
   orders.push({j,goods,fee:ship(x.vendors[j],goods),lines});mask^=sub;b--;
  }
  const freight=orders.reduce((z,o)=>z+o.fee,0);
  if(mask||b||orders.reduce((z,o)=>z+o.goods,0)+freight!==total)throw Error('invariant');
  return {total,goods:total-freight,freight,orders:orders.reverse(),items,k};
 }
 const byCount=x.vendors.map((_,j)=>plan(j+1));
 const choose=limit=>byCount.slice(0,limit).reduce((best,p)=>p&&(!best||p.total<best.total)?p:best,null);
 return {best:choose(x.limit),unlimited:choose(m),single:byCount[0],byCount,missing,avail,rows,solo:expense.map(e=>isFinite(e[full])?e[full]:null)};
}
return {validate,solve,cost,ship};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=LotEngine;
