import {floor35} from './pricing.js';
// Cost per selling unit. Round fractional cents up before calculating the price.
export function proposal(line,units,add,extra,vat,current){
 const cost=Math.ceil(line.net/units)+add;
 const price=floor35(cost,extra,vat);
 const margin=p=>100-(cost+extra)*(10000+vat)/(100*p);
 return {cost,price,before:margin(current),after:margin(price)};
}
