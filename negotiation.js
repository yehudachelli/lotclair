// Find the largest revised unit price that meets a saving on the complete order.
// Prices remain hypothetical until the user chooses to apply one.
function negotiate(start){
 if(!res.best)return;
 const i0=Number.isInteger(start)?start:(example&&x.lines[3]?3:0);
 const options=(entries,index)=>entries.map(([k,label])=>'<option value="'+k+'"'+(k===index?' selected':'')+'>'+e(label)+'</option>').join('');
 modal(T('Quel prix négocier ?','What price should I ask for?'),
  '<div class="neg stack"><p class="fine">'+T('Modifiez le prix d’un colis et observez le coût de tout le panier, livraison comprise.','Change one pack price and check the delivered cost of the entire basket.')+'</p>'+
  '<div class="neg-grid"><label class="field">'+T('Article','Item')+'<select id="target-item">'+options(x.lines.map((l,k)=>[k,l.name]),i0)+'</select></label>'+
  '<label class="field">'+T('Offre à négocier','Quote to negotiate')+'<select id="target-vendor"></select></label>'+
  '<label class="field">'+T('Économie visée (€)','Savings goal (€)')+'<input id="target-goal" inputmode="decimal" maxlength="15" value="'+(example?'20':fr?'0,01':'0.01')+'" autocomplete="off"></label></div>'+
  '<div id="target-facts" class="fine"></div><div id="target-advice" aria-live="polite"></div>'+
  '<div class="neg-try"><label class="field">'+T('Prix à tester par colis (€)','Test pack price (€)')+'<input id="target-test" inputmode="decimal" maxlength="14" autocomplete="off"></label>'+
  '<div id="target-check" role="status"></div></div>'+
  '<details><summary>'+T('Une remise peut-elle faire perdre de l’argent ?','Can a lower price ever cost more?')+'</summary><p class="fine">'+T('Oui. Exemple distinct avec un colis, 20 € de port et la livraison offerte dès 50 €. Un prix de 50 € donne un total de 50 €. À 49 €, le total remonte à 69 €. Une commande sous le minimum du fournisseur est exclue. Le calcul réévalue aussi les autres offres.','Yes. Consider one pack with €20 delivery, waived from €50. A €50 pack costs €50 delivered. A €49 pack costs €69 delivered. Baskets below a supplier’s minimum are excluded. Other bids are checked again too.')+'</p></details>'+
  '<div class="space neg-foot"><span class="fine">'+T('Simulation locale. Aucun envoi.','Local simulation. Nothing is sent.')+'</span>'+b('applyTarget',T('Appliquer à la grille','Apply to matrix'),'btn','','id="target-apply" disabled')+'</div></div>');
 const line=$('#target-item'),supplierField=$('#target-vendor'),goal=$('#target-goal'),price=$('#target-test'),check=$('#target-check'),advice=$('#target-advice'),apply=$('#target-apply');
 let query=null,target=0;
 const val=c=>fr?(c/100).toFixed(2).replace('.',','):(c/100).toFixed(2);
 function checkPrice(){
  apply.disabled=true;check.innerHTML='';price.removeAttribute('aria-invalid');
  if(!query||!target)return;
  let cents;
  try{cents=decimal(price.value);if(cents<1||cents>query.current)throw Error('price')}
  catch{price.setAttribute('aria-invalid','true');check.innerHTML='<span class="bad fine">'+T('Indiquez un prix entre 0,01 € et ','Enter a price from €0.01 to ')+money(query.current)+'.</span>';return}
  const plan=query.at(cents);
  if(!plan){check.innerHTML='<span class="bad">'+T('Aucun panier réalisable à ce prix.','No feasible basket at this price.')+'</span>';return}
  const win=plan.saving>=target;
  const result=!plan.uses?T('Une autre offre reste retenue.','Another quote is still preferred.'):
   plan.saving<0?T('Surcoût de ','Extra cost of ')+money(-plan.saving):T('Économie de ','Saving of ')+money(plan.saving);
  check.innerHTML='<strong>'+money(plan.total)+'</strong><span class="fine">'+T(' livré',' delivered')+'</span><div class="'+(win?'positive':'fine')+'">'+result+'</div><small>'+
   (win?T('Objectif atteint','Goal met'):T('Objectif non atteint','Below target'))+'</small>';
  apply.disabled=cents>=query.current;
 }
 function refresh(){
  target=0;price.disabled=true;apply.disabled=true;check.innerHTML='';goal.removeAttribute('aria-invalid');
  try{target=decimal(goal.value);if(target<1||target>6005000000000)throw Error('saving')}
  catch{target=0;goal.setAttribute('aria-invalid','true');advice.innerHTML='<div class="bad fine">'+T('Indiquez une économie positive, au centime près.','Enter a positive savings goal, with at most two decimals.')+'</div>';return}
  if(!query){advice.innerHTML='<p class="tip">'+T('Aucune offre admissible.','No eligible quote.')+'</p>';return}
  const intervals=query.ranges(target);
  const highest=intervals.at(-1)?.[1];
  let text='';
  if(highest){
   text='<div class="neg-answer"><div class="neg-heading"><div><span>'+T('Prix maximal par colis','Highest qualifying pack price')+'</span><strong>'+money(highest)+'</strong></div><div class="neg-delta">'+T('Remise minimale','Minimum discount')+'<b>'+money(query.current-highest)+T(' par colis',' per pack')+'</b></div></div>';
   text+='<div class="range-ruler" aria-hidden="true">'+intervals.map(([lo,hi])=>'<i style="left:'+((lo-1)*100/query.current)+'%;width:'+((hi-lo+1)*100/query.current)+'%"></i>').join('')+'</div>';
   text+='<div class="range-bounds"><span>'+money(1)+'</span><span>'+money(query.current)+'</span></div></div>';
   text+='<div class="neg-ranges"><span class="fine">'+T('Prix compatibles','Qualifying prices')+'</span>'+intervals.map(([lo,hi])=>'<button type="button" data-price="'+hi+'">'+(lo===hi?money(lo):money(lo)+' – '+money(hi))+'</button>').join('')+'</div>';
   if(intervals.length>1||intervals[0][0]>1)text+='<p class="fine neg-note">'+T('Attention aux seuils de commande et de livraison. Certains prix inférieurs au plafond ne conviennent pas.','Watch the order and freight thresholds. Some lower prices miss the target.')+'</p>';
  }else{
   text='<div class="tip"><b>'+T('Objectif hors de portée avec cette offre.','This quote alone cannot meet that goal.')+'</b><br>'+
    (query.maxSaving>0?T('Meilleure économie possible ici, ','Best possible saving here is ')+money(query.maxSaving)+T(' pour un prix de ',' at ')+money(query.bestPrice)+T(' par colis.',' per pack.'):T('Essayez une autre offre ou revoyez les conditions.','Try another quote or review the terms.'))+'</div>';
  }
  advice.innerHTML=text;
  price.value=val(highest??(query.maxSaving>0?query.bestPrice:query.current));
  price.disabled=false;checkPrice();
 }
 function compute(){
  const i=Number(line.value),j=Number(supplierField.value),v=x.vendors[j];
  query=LotTargets.prepare(x,i,j);
  $('#target-facts').textContent=query?T('Panier actuel ','Current basket ')+money(query.base)+' · '+query.count+' × '+qty(x.lines[i].quotes[j][0])+' '+u(x.lines[i])+T(' à ',' at ')+money(query.current)+T(' le colis',' per pack'):'';
  refresh();
 }
 function choose(){
  const i=Number(line.value),selected=res.best.items[i].j;
  const eligible=x.vendors.flatMap((v,j)=>res.avail[j]&&x.lines[i].quotes[j]?[[j,v.name+(selected===j?T(' · retenu',' · selected'):'')]]:[]);
  const initial=example&&i===3&&eligible.some(o=>o[0]===1)?1:selected;
  supplierField.innerHTML=options(eligible,initial);compute();
 }
 advice.onclick=ev=>{const btn=ev.target.closest('button[data-price]');if(!btn)return;price.value=val(Number(btn.dataset.price));checkPrice();price.focus();price.select()};
 line.onchange=choose;supplierField.onchange=compute;goal.oninput=refresh;price.oninput=checkPrice;
 apply.onclick=()=>{
  if(!query||apply.disabled)return;
  const i=Number(line.value),j=Number(supplierField.value),p=decimal(price.value);
  if(p>=query.current||p<1||!query.at(p))return;
  update(d=>d.lines[i].quotes[j][1]=p,false);
  tip(T('Prix simulé appliqué. Annuler rétablit l’offre initiale.','Test price applied. Undo restores the original quote.'));
 };
 choose();
}
