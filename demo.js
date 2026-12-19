const sample=(lang='fr')=>{
 const fr=lang==='fr';
 const V=(name,days,min,fee,free)=>({name,days,min:min*100,fee:fee*100,free:free*100,enabled:true});
 const R=(a,b,unit,q,...qs)=>({name:fr?a:b,qty:q*1000,unit,quotes:qs.map(v=>v?[v[0]*1000,Math.round(v[1]*100)]:null)});
 return {version:1,title:fr?'Cuisine centrale · 800 couverts':'Central kitchen · 800 meals',limit:3,days:3,
 vendors:[V('Atlas',2,450,72,1700),V('Cime',3,380,48,980),V('Rivage',1,320,55,1250),V('Dune',4,250,65,900)],
 lines:[
 R('Riz long','Long-grain rice','kg',67,[10,24.50],[25,43],[5,14.25],[20,38.50]),
 R('Huile d’olive','Olive oil','L',34,[5,38.75],[3,20.4],[5,42.5],[10,67]),
 R('Pois chiches','Chickpeas','kg',82,[5,14.5],[10,20.9],[5,15.2],null),
 R('Tomates pelées','Peeled tomatoes','kg',123,[10,24],[5,12.2],[15,27.6],[10,18.5]),
 R('Poivrons grillés','Roast peppers','kg',62,[8,47],[5,32.9],[7.5,32.25],[6,33]),
 R('Filets de poulet','Chicken fillets','kg',127,[10,89],[5,48.4],[8,61.2],[10,79.9]),
 R('Citrons','Lemons','kg',39,[5,14.6],[8,23.8],[10,36.5],[5,12.85]),
 R('Barquettes','Meal trays','pc',800,[200,65],[100,22.3],[500,146],[400,99])
 ]};
};
if(typeof module!=='undefined'&&module.exports)module.exports=sample;
