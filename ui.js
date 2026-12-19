(()=>{
'use strict';
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('#dialog');
const e=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[t]);
let fr=!['#en','#cent-en'].includes(location.hash), x=sample(fr?'fr':'en'),example=true,view='plan',res,history=[],savetoast,focusBefore;
const T=(a,b)=>fr?a:b,locale=()=>fr?'fr-FR':'en-IE';
const money=c=>c==null?'—':(c/100).toLocaleString(locale(),{style:'currency',currency:'EUR',minimumFractionDigits:2});
const num=n=>n.toLocaleString(locale(),{maximumFractionDigits:3}),qty=n=>num(n/1000);
const u=r=>r.unit==='pc'?T('u.','pcs'):r.unit;
const day=n=>n===0?T('Le jour même','Same day'):n+' '+T(n===1?'jour':'jours',n===1?'day':'days');
const palette=['#f1bb71','#bced7b','#75cfcc','#c3b3ff','#ff9e8f'];
const mark=j=>'<span class="mark" style="background:'+palette[j]+'"></span>';
const vendor=j=>'<span class="vendor">'+mark(j)+e(x.vendors[j].name)+'</span>';
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+({
 folder:'M3 7V4h7l3 3h8v13H3z M3 10h18',edit:'M14 5l5 5M4 20l5-1L21 7l-4-4L5 15z',print:'M6 8V3h12v5 M6 17H3V8h18v9h-3 M6 14h12v7H6z M17 11h1',plus:'M12 5v14M5 12h14',close:'M6 6l12 12M6 18L18 6',clock:'M12 7v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',undo:'M3 10h11a6 6 0 0 1 0 12H8 M9 4l-6 6 6 6',copy:'M8 8h12v13H8z M4 16V3h12',save:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',info:'M12 11v5M12 7v1M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',settings:'M3 7h6m4 0h8M3 17h11m4 0h3M9 5h4v4H9zM14 15h4v4h-4z',check:'M4 12l5 5L20 6',minus:'M5 12h14'
})[n]+'"/></svg>';
const b=(act,label,cls='',ic='',extra='')=>'<button type="button" data-act="'+act+'" class="'+cls+'" '+extra+'>'+(ic?icon(ic):'')+label+'</button>';
const ib=(a,i,t,cls='plain')=>b(a,'',cls,i,'aria-label="'+e(t)+'" title="'+e(t)+'"');
const head=(t,p='')=>'<div><h2>'+t+'</h2>'+(p?'<p class="sub">'+p+'</p>':'')+'</div>';
const logo='<div class="logo"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#103e39"/><path d="M8 10h9v13l14-8v9L17 32l-9-5z" fill="#c3ef7d"/><path d="m21 7 10 5-10 6z" fill="#76cfcb"/></svg>Lotclair</div>';
const name=(s,i)=>s==='v'?e(x.vendors[i].name):e(x.lines[i].name);
const textTotal=(v)=>v==null?T('Impossible','No plan'):money(v);
const nav=()=>'<header><div class="nav">'+logo+'<nav class="tabs">'+[['plan',T('Plan d’achat','Order plan')],['quotes',T('Grille des prix','Price matrix')],['vendors',T('Fournisseurs','Suppliers')]].map(([id,t])=>b('tab:'+id,t,view===id?'selected':'','',view===id?'aria-current="page"':'')).join('')+'</nav><div class="actions">'+b('language',fr?'EN':'FR','plain','',fr?'aria-label="English"':'aria-label="Français"')+b('files','<span class="smallhide">'+T('Dossier','File')+'</span>','','folder','aria-label="'+T('Dossier','File')+'"')+b('print',T('Imprimer','Print'),'btn','print',res.best?'':'disabled')+'</div></div></header>';
const setView=()=>{
 document.documentElement.lang=fr?'fr':'en';document.title='Lotclair · '+T('Plan d’achat','Order plan');
 res=LotEngine.solve(x);
 const currentTitle=view==='plan'?T('Plan d’achat','Order plan'):view==='quotes'?T('Grille des prix','Price matrix'):T('Fournisseurs','Suppliers');
 app.innerHTML=nav()+'<main><div class="space heading"><div><div class="eyebrow">'+currentTitle+' &nbsp; / &nbsp; '+x.lines.length+' '+T('articles','items')+' · '+x.vendors.length+' '+T('fournisseurs','suppliers')+'</div><div class="flex"><h1>'+e(x.title)+'</h1>'+ib('title','edit',T('Renommer','Rename'))+'</div></div><div class="actions">'+(example?'<span class="badge demo">'+T('Exemple fictif','Sample data')+'</span>':'')+(history.length?ib('undo','undo',T('Annuler la modification','Undo change')):'')+b('paste',T('Coller des offres','Paste quotes'),'','copy')+b('addItem',T('Ajouter un article','Add item'),'btn','plus',x.lines.length>=12?'disabled':'')+'</div></div>'+
 (view==='plan'?dashboard():view==='quotes'?matrix():catalogue())+
 '<footer class="under"><span>'+T('Calcul local · Prix HT en euros · Aucun envoi de commande','Local calculation · EUR before tax · No orders placed')+'</span><span>'+T('Enregistrez le dossier avant de fermer.','Save your file before closing.')+'</span></footer></main><div class="report">'+printReport()+'</div>';
};
function constraints(){
 return '<section class="box constraints"><div class="space"><h2>'+T('Vos contraintes','Your constraints')+'</h2>'+ib('method','info',T('Méthode de calcul','Calculation method'))+'</div>'+
 '<div class="line"><label for="dayLimit">'+T('Délai maximal','Delivery within')+'</label><div class="step">'+ib('less','minus',T('Réduire le délai','One day less'))+'<input id="dayLimit" type="number" aria-label="'+T('Délai en jours','Lead time in days')+'" min="0" max="365" step="1" value="'+x.days+'"><span class="fine">'+T('j','d')+'</span>'+ib('more','plus',T('Allonger le délai','One day more'))+'</div></div>'+
 '<div class="line"><span>'+T('Fournisseurs max.','Max. suppliers')+'</span><div class="seg">'+x.vendors.map((v,i)=>b('cap:'+(i+1),i+1,x.limit===i+1?'on':'','','aria-pressed="'+(x.limit===i+1)+'"')).join('')+'</div></div>'+
 '<div class="helper">'+res.avail.filter(Boolean).length+' / '+x.vendors.length+' '+T('actifs dans le délai.','active within the deadline.')+' '+T('Colis entiers uniquement.','Whole packs only.')+'</div></section>';
}
function hero(){
 const a=res.best,solo=res.single;
 if(!a){
  let suggested=res.unlimited?T('Autorisez davantage de fournisseurs.','Allow more suppliers.'):res.missing.length?T('Sans offre admissible pour ','No eligible bid for ')+res.missing.map(i=>name('l',i)).join(', ')+'.':T('Vérifiez les minimums de commande.','Check minimum order values.');
  return '<section class="box card empty"><h2>'+T('Aucun panier réalisable','No feasible order')+'</h2><p>'+suggested+'</p><div class="actions">'+b('tab:vendors',T('Voir les conditions','Review terms'))+b('tab:quotes',T('Revoir les offres','Review quotes'))+'</div></section>';
 }
 const saving=solo?solo.total-a.total:0;
 let compare=solo?'<div class="bigLabel">'+T('Économie sur le panier','Basket savings')+'</div><div class="saving">'+money(saving)+' <span class="percent">'+(saving/solo.total*100).toFixed(1).replace('.',fr?',':'.')+' %</span></div><div class="fine">'+T('Meilleure offre unique','Best single supplier')+'<br>'+name('v',solo.orders[0].j)+' · '+money(solo.total)+'</div>':'<div class="bigLabel">'+T('Panier partagé','Split order')+'</div><div class="saving">'+a.k+' '+T('fournisseurs','suppliers')+'</div><div class="fine">'+T('Aucun fournisseur ne peut livrer seul tout le panier.','No single supplier can cover this order.')+'</div>';
 return '<section class="card box"><div class="metric"><div><div class="bigLabel">'+T('Coût livré minimal · HT','Lowest delivered cost · ex tax')+'</div><div class="money">'+money(a.total)+'</div><div class="fine">'+T('Dont ','Includes ')+money(a.freight)+T(' de livraison',' shipping')+'</div></div><div class="savCol">'+compare+'</div></div><div><div class="strip" aria-hidden="true">'+a.orders.map(o=>'<span style="background:'+palette[o.j]+';flex:'+(o.goods+o.fee)+'"></span>').join('')+'</div><div class="legend">'+a.orders.map(o=>'<span>'+vendor(o.j)+'<b>'+money(o.goods+o.fee)+'</b></span>').join('')+'</div></div></section>';
}
const table=(thead,content,cls='')=>'<div class="tablewrap"><table class="'+cls+'"><thead><tr>'+thead.map(h=>'<th scope="col" class="'+(h[0]==='#'?'num':h[0]==='~'?'hid':'')+'">'+h.replace(/^[#~]/,'')+'</th>').join('')+'</tr></thead><tbody>'+content+'</tbody></table></div>';
function planTable(){
 const a=res.best;if(!a)return matrix();
 const rows=a.items.map(z=>{const r=x.lines[z.i];return '<tr><td>'+b('why:'+z.i,name('l',z.i),'rowbtn')+'<small>'+T('Besoin ','Need ')+qty(r.qty)+' '+u(r)+'</small></td><td>'+vendor(z.j)+'</td><td class="hid">'+z.count+' × '+qty(z.pack)+' '+u(r)+(z.extra?'<small>+ '+qty(z.extra)+' '+u(r)+'</small>':'')+'</td><td class="num"><strong>'+money(z.cents)+'</strong></td><td class="num">'+ib('item:'+z.i,'edit',T('Modifier ','Edit ')+r.name)+'</td></tr>'}).join('');
 return '<section class="box tablebox"><div class="space">'+head(T('Répartition par article','Item assignments'))+'<div class="plan-actions">'+b('negotiate',T('Négocier','Price target'),'offer-link')+b('orders',T('Bons par fournisseur','Order sheets'),'','copy')+'</div>'+'</div>'+table([T('Article','Item'),T('Fournisseur','Supplier'),'~'+T('Colis à acheter','Packs to buy'),'#'+T('Montant','Cost'),''],rows,'planTable')+'<div class="tail">'+T('Cliquez sur un article pour comparer les offres et vérifier le choix.','Select an item to compare quotes and inspect the decision.')+'</div></section>';
}
function risks(){
 return '<section class="box">'+head(T('Si un fournisseur se retire','If a supplier drops out'),T('Désactivez-le pour recalculer le panier.','Switch it off to recalculate the order.'))+'<div class="vendorlist">'+x.vendors.map((v,j)=>{
  const chosen=res.best?.orders.some(o=>o.j===j);
  const alt=chosen?LotEngine.solve(x,j).best:null;
  const impact=!v.enabled?T('En pause','Paused'):!res.avail[j]?T('Hors délai','Too late'):!res.best?T('Disponible','Available'):!chosen?T('En réserve','Standby'):!alt?T('Indispensable','No substitute'):alt.total===res.best.total?T('Sans surcoût','No extra cost'):'+ '+money(alt.total-res.best.total);
  return '<div class="vendorrow"><div>'+vendor(j)+'<div class="fine">'+day(v.days)+' · '+impact+'</div></div>'+b('toggle:'+j,'','switch','','role="switch" aria-checked="'+v.enabled+'" aria-label="'+e(v.name)+'"')+'</div>'
 }).join('')+'</div></section>';
}
function insights(){
 const a=res.best;
 const other=x.days>0&&a?LotEngine.solve({...x,days:x.days-1}).best:null;
 const diff=!a?'':x.days===0?T('Le délai est déjà au minimum.','Same-day delivery selected.'):!other?T('Un jour de moins rend le panier impossible.','One day sooner leaves no feasible plan.'):other.total===a.total?T('Un jour plus tôt au même prix.','One day sooner costs the same.'):T('Un jour de moins coûte ','One day sooner costs ')+money(other.total-a.total)+T(' de plus.',' extra.');
 return '<section class="box stack">'+head(T('Coût par scénario','Scenario costs'),T('Nombre exact de fournisseurs','Exact supplier count'))+'<div>'+res.byCount.map((p,i)=>'<div class="choice"><span>'+(i+1)+' '+T(i?'fournisseurs':'fournisseur',i?'suppliers':'supplier')+(i>=x.limit?' · '+T('hors limite','above cap'):'')+'</span><strong class="'+(p&&p===a?'positive':'')+'">'+textTotal(p?.total)+'</strong></div>').join('')+'</div>'+(diff?'<div class="tip">'+diff+'</div>':'')+'</section>';
}
function dashboard(){return '<div class="grid">'+hero()+constraints()+'</div><div class="grid lower">'+planTable()+'<div class="side">'+risks()+insights()+'</div></div>'}
function matrix(){
 return '<section class="box tablebox"><div class="space">'+head(T('Prix proposés par colis','Quoted price per pack'),T('La cellule verte correspond à l’attribution du plan. Un tiret indique une offre absente.','Green marks the selected quote. A dash indicates no quote.'))+'</div>'+table([T('Article','Item'),...x.vendors.map((v,j)=>vendor(j))],x.lines.map((r,i)=>'<tr><td>'+b('item:'+i,name('l',i),'rowbtn')+'<small>'+qty(r.qty)+' '+u(r)+'</small></td>'+r.quotes.map((q,j)=>'<td class="'+(res.best?.items[i].j===j?'selectedCell':'')+'">'+b('item:'+i,q?money(q[1]):'—','rowbtn')+(q?'<small>'+qty(q[0])+' '+u(r)+' · '+money(Math.round(q[1]*1000/q[0]))+' / '+u(r)+'</small>':'')+'</td>').join('')+'</tr>').join(''),'tabular')+'<div class="tail">'+T('Cliquez sur un prix pour modifier le conditionnement et le tarif.','Select a price to edit pack sizes and prices.')+'</div></section>'
}
function catalogue(){
 return '<section class="stack"><div class="space">'+head(T('Conditions de commande','Ordering terms'))+b('addVendor',T('Ajouter','Add supplier'),'btn','plus',x.vendors.length>=5?'disabled':'')+'</div><div class="split">'+x.vendors.map((v,j)=>'<div class="box"><div class="space"><h2>'+vendor(j)+'</h2>'+ib('vendor:'+j,'edit',T('Modifier ','Edit ')+v.name)+'</div><div class="vendorlist">'+[
 [T('Délai','Lead time'),day(v.days)],[T('Minimum HT','Order minimum'),money(v.min)],[T('Livraison','Delivery fee'),money(v.fee)],[T('Franco à partir de','Free shipping from'),v.free?money(v.free):'—'],[T('Total si fournisseur unique','Single supplier total'),textTotal(res.solo[j])]
 ].map(([k,n])=>'<div class="choice"><span>'+k+'</span><b>'+n+'</b></div>').join('')+'</div><div class="space sep"><span class="fine">'+(!v.enabled?T('Désactivé','Paused'):res.avail[j]?T('Actif','Active'):T('Hors délai','Too late'))+'</span>'+b('toggle:'+j,'','switch','','role="switch" aria-checked="'+v.enabled+'" aria-label="'+e(v.name)+'"')+'</div></div>').join('')+'</div></section>'
}

const failText=k=>({
 format:T('Format non reconnu. Utilisez un dossier Lotclair au format JSON.','Unknown format. Choose a Lotclair JSON file.'),
 size:T('Limites de 1 à 12 articles et de 1 à 5 fournisseurs.','Use 1–12 items and 1–5 suppliers.'),
 settings:T('Vérifiez le titre et le délai de 0 à 365 jours.','Check the title and the 0–365 day lead time.'),
 vendor:T('Le nom du fournisseur doit être renseigné et unique.','Give each supplier a unique name.'),
 terms:T('Vérifiez les frais, le minimum et le délai fournisseur.','Check the shipping charges, minimum and lead time.'),
 item:T('Indiquez des articles distincts et des quantités positives.','Use unique items and positive quantities.'),
 whole:T('Utilisez des nombres entiers pour les pièces.','Use whole numbers for pieces.'),
 quote:T('Indiquez la taille du colis et son prix positif, ou laissez les deux vides.','Set both pack size and positive price, or leave both blank.'),
 number:T('Valeur non valide. Pas de séparateur de milliers. Deux décimales pour les prix, trois pour les quantités.','Invalid value. No thousands separators. Two decimal places for prices, three for quantities.'),
 paste:T('Vérifiez le nombre de colonnes, les unités et les montants.','Check the column count, units and amounts.'),
 overflow:T('Ces montants dépassent la limite du calcul.','These amounts exceed the calculation limit.')
})[k]||T('Impossible de lire ces données.','Could not read these values.');
function tip(s){const t=$('#toast');t.textContent=s;clearTimeout(savetoast);savetoast=setTimeout(()=>t.textContent='',3800)}
function decimal(raw,d=2){
 let s=String(raw).trim().replace(',','.');
 const reg=d===0?/^\d+$/:d===2?/^\d+(?:\.\d{1,2})?$/:/^\d+(?:\.\d{1,3})?$/;
 if(!reg.test(s))throw Error('number');
 const [a,z='']=s.split('.');const n=Number(a+z.padEnd(d,'0'));
 if(!Number.isSafeInteger(n))throw Error('number');return n
}
const validQuote=(v,p)=>!v.trim()&&!p.trim()?null:[decimal(v,3),decimal(p)];
function close(){dlg.close();dlg.innerHTML='';if(focusBefore?.isConnected)focusBefore.focus()}
function change(next,flag=example){
 LotEngine.validate(next);history.push([x,example]);if(history.length>24)history.shift();
 x=next;example=flag;if(dlg.open)close();setView()
}
function update(f,flag=example){const next=structuredClone(x);f(next);change(next,flag)}
function modal(title,body){
 if(!dlg.open)focusBefore=document.activeElement;
 dlg.innerHTML='<div class="space dialog-top"><h2 id="modal-title">'+title+'</h2>'+ib('close','close',T('Fermer','Close'))+'</div>'+body;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
const field=(label,key,value='',text=false)=>'<label class="field">'+label+'<input name="'+key+'" '+(text?'maxlength="72"':'inputmode="decimal"')+' value="'+e(value)+'" autocomplete="off" required></label>';
function edit(title,body,go,remove=''){
 modal(title,'<form id="edit"><div class="bad fine" id="error" role="alert"></div>'+body+'<div class="modalfoot sep">'+(remove?b(remove,T('Supprimer','Remove'),'plain bad'):'')+b('close',T('Annuler','Cancel'))+'<button class="btn" type="submit">'+T('Appliquer','Apply')+'</button></div></form>');
 $('#edit').onsubmit=ev=>{ev.preventDefault();const data=new FormData(ev.currentTarget);try{go(k=>String(data.get(k)||'').trim())}catch(err){$('#error').textContent=failText(err.message);dlg.scrollTop=0}}
}
function item(i){
 const row=x.lines[i]||{name:'',qty:1000,unit:'kg',quotes:x.vendors.map(()=>null)};
 edit(i<x.lines.length?T('Modifier l’article','Edit item'):T('Nouvel article','New item'),
 field(T('Désignation','Name'),'n',row.name,true)+'<div class="pair">'+field(T('Besoin','Required quantity'),'q',row.qty/1000)+'<label class="field">'+T('Unité','Unit')+'<select name="u">'+['kg','L','pc'].map(u=>'<option '+(row.unit===u?'selected':'')+'>'+u+'</option>').join('')+'</select></label></div>'+
 '<div><div class="qrow fine"><b>'+T('Fournisseur','Supplier')+'</b><b>'+T('Qté / colis','Qty / pack')+'</b><b>'+T('€ HT / colis','€ / pack')+'</b></div>'+
 x.vendors.map((v,j)=>'<div class="qrow">'+vendor(j)+['size','price'].map((k,t)=>'<input inputmode="decimal" aria-label="'+e(v.name)+' '+(t?T('prix','price'):T('quantité','quantity'))+'" name="'+k+j+'" placeholder="—" value="'+(row.quotes[j]?row.quotes[j][t]/(t?100:1000):'')+'">').join('')+'</div>').join('')+'</div><p class="fine">'+T('Aucune offre ? Laissez les deux cases vides. Utilisez la même unité pour tous les colis.','No offer? Leave both cells blank. Use the same unit for every pack.')+'</p>',
 g=>update(d=>{d.lines[i]={name:g('n'),qty:decimal(g('q'),3),unit:g('u'),quotes:d.vendors.map((_,j)=>validQuote(g('size'+j),g('price'+j))) }},false),
 x.lines.length>1&&i<x.lines.length?'removeItem:'+i:'')
}
function supplier(j){
 const v=x.vendors[j]||{name:'',min:0,fee:0,free:0,days:1,enabled:true};
 edit(T('Conditions du fournisseur','Supplier terms'),field(T('Nom','Name'),'name',v.name,true)+'<div class="pair">'+field(T('Délai en jours','Lead time, days'),'days',v.days)+field(T('Minimum HT (€)','Minimum, ex tax (€)'),'min',v.min/100)+field(T('Port forfaitaire (€)','Freight fee (€)'),'fee',v.fee/100)+field(T('Seuil de franco (€)','Free shipping from (€)'),'free',v.free/100)+'</div><p class="fine">'+T('Franco à zéro = pas de seuil. Pour la livraison gratuite, mettez les frais de port à zéro.','Zero means no threshold. For free delivery set freight to zero.')+'</p>',
 g=>update(d=>{if(j===d.vendors.length)d.lines.forEach(l=>l.quotes.push(null));d.vendors[j]={name:g('name'),days:decimal(g('days'),0),min:decimal(g('min')),fee:decimal(g('fee')),free:decimal(g('free')),enabled:v.enabled}},false),j<x.vendors.length&&x.vendors.length>1?'removeVendor:'+j:'')
}
/* LOTCLAIR_NEGOTIATION */
function explain(i){
 const r=x.lines[i],baseline=res.best;
 let rows=x.vendors.map((v,j)=>{
  let q=res.rows[i][j],p=null;
  if(q&&res.avail[j]){const forced=structuredClone(x);forced.lines[i].quotes=r.quotes.map((v,k)=>k===j?v:null);p=LotEngine.solve(forced).best}
  const desc=!q?T('Offre absente','No quote'):!v.enabled?T('Désactivé','Paused'):v.days>x.days?T('Hors délai','Late'):!p?T('Impossible','Infeasible'):p.total===baseline.total?T('Optimal','Optimal'):'+ '+money(p.total-baseline.total);
  return '<tr><td>'+vendor(j)+(q?'<small>'+q.count+' × '+qty(q.pack)+' '+u(r)+'</small>':'')+'</td><td class="num">'+money(q?.cents)+'</td><td class="num">'+money(p?.total)+'<small>'+desc+'</small></td></tr>'
 }).join('');
 modal(name('l',i),'<div class="stack"><p>'+T('Besoin de ','Required ')+qty(r.qty)+' '+u(r)+'. '+T('Chaque ligne ci-dessous impose cet article à un fournisseur, puis recalcule tous les autres achats.','Each row assigns the item to one supplier, then reoptimizes all remaining items.')+'</p>'+table([T('Fournisseur','Supplier'),'#'+T('Article','Item'),'#'+T('Panier livré','Delivered total')],rows)+'<p class="tip">'+T('Le prix du colis, l’arrondi des quantités, le minimum de commande et le port influencent ensemble le résultat.','Pack prices, quantity rounding, order minimums and freight all affect the result.')+'</p>'+'<div class="plan-actions">'+b('negotiate:'+i,T('Négocier cet article','Find a price target'),'offer-link')+b('item:'+i,T('Modifier les offres','Edit quotes'),'btn','edit')+'</div>'+'</div>')
}
function orderText(){
 if(!res.best)return '';
 return x.title+' · '+T('Brouillon HT','Draft, ex tax')+'\n'+res.best.orders.map(o=>{
  let v=x.vendors[o.j];
  return '\n'+v.name+' · '+day(v.days)+'\n'+o.lines.map(l=>{const r=x.lines[l.i];return r.name+' | '+l.count+' × '+qty(l.pack)+' '+u(r)+' | '+money(l.price)+' / '+T('colis','pack')+' | '+money(l.cents)}).join('\n')+'\n'+T('Port ','Shipping ')+money(o.fee)+' · '+T('Sous-total ','Subtotal ')+money(o.goods+o.fee)
 }).join('\n')+'\n\n'+T('Total livré HT ','Delivered total before tax ')+money(res.best.total)
}
function printReport(){
 if(!res.best)return '';
 return '<div class="reporttop">'+logo+'<strong>'+T('Préparation de commande · HT','Draft order · ex tax')+'</strong></div><h1 class="sep">'+e(x.title)+'</h1><p>'+(example?T('Données fictives · ','Sample data · '):'')+T('Délai maximal ','Lead time limit ')+day(x.days)+' · '+res.best.k+' '+T('fournisseur(s)','supplier(s)')+' · '+new Date().toLocaleDateString(locale())+'</p>'+
 res.best.orders.map(o=>'<article><h2>'+vendor(o.j)+' · '+day(x.vendors[o.j].days)+'</h2>'+
 table([T('Désignation','Item'),T('Besoin','Need'),T('Colis','Packs'),T('Prix / colis','Pack price'),'#'+T('Montant','Amount')],o.lines.map(l=>{const r=x.lines[l.i];return '<tr><td>'+name('l',l.i)+'</td><td>'+qty(r.qty)+' '+u(r)+'</td><td>'+l.count+' × '+qty(l.pack)+' '+u(r)+'</td><td>'+money(l.price)+'</td><td class="num">'+money(l.cents)+'</td></tr>'}).join(''))+
 '<p>'+T('Port ','Shipping ')+money(o.fee)+' · <strong>'+money(o.goods+o.fee)+'</strong></p></article>').join('')+
 '<h2 class="sep">'+T('Total livré HT ','Total delivered, ex tax ')+money(res.best.total)+'</h2><p>'+T('Contrôler les références, le prix et la disponibilité avant tout achat. Document de travail sans valeur de commande.','Confirm references, availability and prices before purchasing. Planning document only.')+'</p>';
}
function files(){
 modal(T('Dossier de travail','Working file'),'<div class="stack"><p class="fine">'+T('Le calcul reste sur votre appareil. Enregistrez un fichier JSON pour retrouver vos données à la prochaine ouverture.','Calculations stay on this device. Save a JSON file to reopen your data later.')+'</p>'+b('save',T('Enregistrer le dossier JSON','Save JSON file'),'btn','save')+b('open',T('Ouvrir un dossier JSON','Open JSON file'),'','folder')+b('blank',T('Démarrer un panier vide','Start a new basket'))+b('reset',T('Recharger l’exemple fictif','Load sample data'))+'<p class="fine">'+T('Les modifications sont annulables pendant la session. Fermer l’onglet efface les données non enregistrées.','You can undo edits during this session. Closing the tab discards unsaved changes.')+'</p></div>')
}
function paste(){
 const cols=[T('Article','Item'),T('Unité','Unit'),T('Besoin','Need'),...x.vendors.flatMap(v=>[v.name+' '+T('taille','size'),v.name+' '+T('prix','price')])];
 const sampleRow=[T('Farine','Flour'),'kg','32',...x.vendors.flatMap((v,j)=>['5',String(6+j)+',25'])];
 edit(T('Coller depuis un tableur','Paste from a spreadsheet'),'<p>'+T('Remplacez la grille en collant 1 à 12 lignes sans en-tête. Séparez les colonnes par des tabulations ou des points-virgules. Les fournisseurs et leurs conditions sont conservés.','Replace the matrix with 1–12 rows without headers. Use tabs or semicolons. This keeps supplier names and terms.')+'</p><p class="tip">'+e(cols.join(' ; '))+'</p><p class="fine">'+T('Unités admises : kg, L, pc. Pour chaque fournisseur, indiquez quantité par colis puis prix du colis HT, ou deux cellules vides.','Units are kg, L, pc. For each supplier enter pack quantity then pack price before tax, or leave both empty.')+'</p><textarea aria-label="'+T('Données','Data')+'" name="data" required rows="6" placeholder="'+e(sampleRow.join(';'))+'"></textarea>',g=>update(d=>{
  const lines=g('data').split(/\r?\n/).filter(l=>l.trim()).map(l=>{const a=l.split(l.includes('\t')?'\t':';').map(t=>t.trim());
   if(a.length>cols.length||a.length<5)throw Error('paste');while(a.length<cols.length)a.push('');
   return {name:a[0],unit:a[1],qty:decimal(a[2],3),quotes:d.vendors.map((v,j)=>validQuote(a[3+j*2],a[4+j*2]))}});
  d.lines=lines;d.title=T('Consultation importée','Imported quotes')
 },false))
}


function method(){
 modal(T('Méthode de calcul','Calculation method'),'<div class="stack">'+[
 T('Chaque article va à un seul fournisseur actif dans le délai. Chaque quantité est arrondie au colis supérieur. Aucun colis supplémentaire n’est acheté pour atteindre un seuil.','Each item goes to one active supplier within the deadline. Quantities round up to full packs. The solver never buys extra packs to reach a threshold.'),
 T('Le minimum et le franco s’appliquent aux marchandises HT de chaque fournisseur. Les frais de port s’ajoutent une seule fois par commande. Le total est calculé en centimes.','Order minimums and free shipping apply to each supplier’s goods before tax. Freight is added once per order. The calculation uses whole cents.'),
 T('Le moteur compare les répartitions admissibles et retient le coût livré le plus bas. À coût égal, il privilégie le moins de fournisseurs. Le gain affiché compare ce plan au meilleur fournisseur capable de tout livrer seul.','The solver compares feasible allocations and finds the lowest delivered cost. Ties favor fewer suppliers. Savings are measured against the cheapest feasible single supplier.'),
 T('Vérifiez les équivalences, les stocks, le délai réel et les conditions avant tout achat. Les remises par quantité et les commandes partielles ne sont pas prises en compte.','Check product equivalence, stock, lead time and terms before ordering. Volume discounts and split lines are outside the model.')
 ].map(t=>'<p>'+t+'</p>').join('')+'</div>')
}
function setDay(n){
 if(Number.isSafeInteger(n)&&n>=0&&n<=365){if(n!==x.days)update(d=>d.days=n)}
 else {if($('#dayLimit'))$('#dayLimit').value=x.days;tip(failText('settings'))}
}
document.addEventListener('change',ev=>{
 const el=ev.target;if(el.id==='dayLimit')setDay(el.valueAsNumber);
});
document.addEventListener('keydown',ev=>{
 if(ev.target.id==='dayLimit'&&ev.key==='Enter'){ev.preventDefault();ev.target.blur()}
});
$('#reader').addEventListener('change',async ev=>{
 const file=ev.target.files[0];ev.target.value='';if(!file)return;
 try{
  if(file.size>131072)throw Error('format');
  const d=LotEngine.validate(JSON.parse(await file.text()));
  const safe={version:1,title:d.title,limit:d.limit,days:d.days,
   vendors:d.vendors.map(({name,days,min,fee,free,enabled})=>({name,days,min,fee,free,enabled})),
   lines:d.lines.map(({name,qty,unit,quotes})=>({name,qty,unit,quotes}))};
  view='plan';change(safe,false);tip(T('Dossier chargé.','File opened.'))
 }catch(err){const msg=failText(err.message);if(dlg.open)modal(T('Import impossible','Could not import'),'<p>'+msg+'</p>'+b('files',T('Retour','Back')));else tip(msg)}
});
document.addEventListener('click',async ev=>{
 const t=ev.target.closest('button[data-act]');if(!t||t.disabled)return;
 const [a,p]=t.dataset.act.split(':'),i=Number(p);
 switch(a){
  case 'close':close();break;
  case 'title':edit(T('Nom du dossier','File name'),field(T('Titre','Title'),'title',x.title,true),g=>update(d=>d.title=g('title'),false));break;
  case 'language':{
   fr=!fr;
   const sampleNew=sample(fr?'fr':'en');
   const translate=d=>{d.title=sampleNew.title;d.lines.forEach((r,j)=>r.name=sampleNew.lines[j].name)};
   if(example)translate(x);history.forEach(([d,f])=>{if(f)translate(d)});setView();break
  }
  case 'tab':view=p;setView();break;
  case 'more':setDay(Math.min(365,x.days+1));break;
  case 'less':setDay(Math.max(0,x.days-1));break;
  case 'cap':if(i!==x.limit)update(d=>d.limit=i);break;
  case 'toggle':update(d=>d.vendors[i].enabled=!d.vendors[i].enabled);break;
  case 'addItem':item(x.lines.length);break;
  case 'addVendor':supplier(x.vendors.length);break;
  case 'item':item(i);break;
  case 'vendor':supplier(i);break;
  case 'why':explain(i);break;
  case 'negotiate':negotiate(i);break;
  case 'removeItem':update(d=>d.lines.splice(i,1),false);break;
  case 'removeVendor':update(d=>{d.vendors.splice(i,1);d.lines.forEach(r=>r.quotes.splice(i,1));d.limit=Math.min(d.limit,d.vendors.length)},false);break;
  case 'undo':if(history.length){[x,example]=history.pop();setView()}break;
  case 'files':files();break;
  case 'open':$('#reader').click();break;
  case 'save':{
   const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(x,null,2)],{type:'application/json'}));
   link.href=url;link.download='lotclair-'+x.title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').slice(0,48)+'.json';
   document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);close();break
  }
  case 'blank':view='quotes';change({version:1,title:T('Nouvelle consultation','New comparison'),limit:2,days:3,
    vendors:['A','B'].map(s=>({name:T('Fournisseur ','Supplier ')+s,days:1,enabled:true,min:0,free:0,fee:0})),
    lines:[{name:T('Article 1','Item 1'),unit:'kg',qty:1000,quotes:[null,null]}]},false);break;
  case 'reset':view='plan';change(sample(fr?'fr':'en'),true);break;
  case 'print':window.print();break;
  case 'paste':paste();break;
  case 'method':method();break;
  case 'orders':modal(T('Bons par fournisseur','Order sheets'),'<div class="stack"><p class="fine">'+T('Brouillons à vérifier. Aucune commande n’est envoyée.','Drafts for review. No orders are sent.')+'</p><textarea id="order" readonly rows="15" aria-label="'+T('Brouillon','Draft')+'">'+e(orderText())+'</textarea>'+b('copyOrder',T('Copier les bons','Copy drafts'),'btn','copy')+'</div>');break;
  case 'copyOrder':try{await navigator.clipboard.writeText($('#order').value);t.textContent=T('Copié','Copied')}catch{const el=$('#order');el.focus();el.select();t.textContent=T('Utilisez Ctrl + C','Press Ctrl + C')}break;
 }
});

// A fragment is enough for a static Amplify build. Only example data enters this comparison.
function pennyCase(){
 const fixture=sample(fr?'fr':'en');
 const trial=cents=>{
   const data=structuredClone(fixture);
   data.lines[2].quotes[0][1]=cents;
   return {data,plan:LotEngine.solve(data).best,cents};
 };
 const one=trial(125),other=trial(124),limit=fixture.vendors[0].min;
 const goods=one.plan.orders.find(o=>o.j===0).goods,qty=one.plan.items[2].count;
 const attempted=goods-qty*(one.cents-other.cents),diff=other.plan.total-one.plan.total;
 const selection=[one,other];
 const label=p=>money(p.cents)+T(' par colis',' per pack');
 const option=n=>'<button class="cent-choice" type="button" data-pick="'+n+'" aria-pressed="false">'+
   '<span>'+T('Offre ','Quote ')+(n?'B':'A')+'</span><strong>'+label(selection[n])+'</strong></button>';
 modal(T('Quel prix donne le panier le moins cher ?','Which quote costs less overall?'),
  '<section class="cent-case"><p>'+T('Exemple fictif. Atlas propose deux prix pour les pois chiches. Pour ses 800 repas, la cuisine doit acheter '+qty+' colis. Quelle offre choisiriez-vous si le transport et les autres produits comptent aussi ?',
  'Fictional example. Atlas offers two prices for chickpeas. A kitchen serving 800 meals needs '+qty+' packs. Which quote would you take once delivery and all other ingredients count?')+
  '</p><div class="cent-picks">'+option(0)+option(1)+'</div><div id="cent-answer" role="status" aria-live="polite"></div>'+
  '<div class="fine">'+T('Simulation volontairement extrême pour illustrer un seuil de commande. Aucun envoi.','The prices are deliberately low to illustrate an order minimum. Nothing is sent.')+'</div></section>');
 const picks=[...dlg.querySelectorAll('.cent-choice')];
 for(const [n,btn] of picks.entries())btn.onclick=()=>{
   picks.forEach((p,k)=>p.setAttribute('aria-pressed',String(n===k)));
   const answer=$('#cent-answer');
   const detail=(p,k)=>'<div><span>'+label(p)+'</span><strong>'+money(p.plan.total)+'</strong>'+
      '<button class="cent-open" type="button" data-case="'+k+'">'+T('Voir ce panier','Open this plan')+'</button></div>';
   answer.innerHTML='<div class="cent-result"><strong>'+
    (n===0?T('Bien vu. Vous économisez ','Right. You save '):T('Avec ce colis moins cher, le panier coûte ','The cheaper pack costs '))+
    money(diff)+(n===0?'.':T(' de plus.',' more overall.'))+'</strong>'+
    '<p>'+T('Atlas demande au moins '+money(limit)+' de marchandises. Avec les mêmes articles, le total chez Atlas descend de '+money(goods)+' à '+money(attempted)+'. Il manque '+money(limit-attempted)+'. L’huile et les citrons changent alors de fournisseur.',
    'Atlas requires at least '+money(limit)+' in goods. With the same items, its subtotal drops from '+money(goods)+' to '+money(attempted)+', falling '+money(limit-attempted)+' short. Olive oil and lemons switch suppliers.')+'</p></div>'+
    '<div class="cent-totals">'+detail(one,0)+detail(other,1)+'</div>';
   for(const open of answer.querySelectorAll('[data-case]'))open.onclick=()=>{
      const choice=selection[Number(open.dataset.case)];
      view='plan';change(choice.data,false);
      tip(T('Panier fictif. Annuler rétablit le point de départ.','Sample basket. Undo restores the starting point.'));
   };
 };
}

setView();
if(['#cent-en','#cent-fr'].includes(location.hash))pennyCase();
})();
