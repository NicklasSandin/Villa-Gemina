// Keep the estimate separate from the editable supplier record.
export function calculatePurchase(p,r,estimate){
 const estimated=r.cost_cents==null;
 const cost=estimated?estimate?.cents:r.cost_cents;
 const vat=r.vat_bp==null?estimate?.vat:r.vat_bp/100;
 const net=vat==null?null:p.price_cents/(1+vat/100);
 const profit=net==null||cost==null?null:net-cost-r.extra_cents;
 const margin=profit==null||!net?null:(p.price_cents*10000-(cost+r.extra_cents)*(10000+Math.round(vat*100)))/(p.price_cents*100);
 return {estimated,cost,vat,net,profit,margin};
}

// Round up only at the final cent. VAT is expressed in basis points.
export function floor35(cost,extra,vatBp){
 return Math.ceil((cost+extra)*(10000+vatBp)/6500);
}

export function minimumPrice(r,e){
 const cost=r?.cost_cents??e?.cents;
 const vat=r?.vat_bp??(e?e.vat*100:null);
 return cost==null||vat==null?null:floor35(cost,r?.extra_cents??e.extra,vat);
}
export function negotiationGap(cost,extra,vat,market){
 if(!market||cost==null||vat==null)return null;
 return Math.max(0,cost+extra-Math.floor(market*6500/(10000+Math.round(vat*100))));
}
