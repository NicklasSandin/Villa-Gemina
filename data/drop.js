// All money in cents. VAT and payment rates in basis points.
// Floor net revenue and ceil charges at order level for conservative estimates.
export function economics({qty,price,vat,cost,extra,ship,billed,shipVat,fee,fixed}) {
 const gross=qty*price+billed;
 const net=Math.floor(qty*price*10000/(10000+vat))+Math.floor(billed*10000/(10000+shipVat));
 const fees=Math.ceil(gross*fee/10000)+fixed;
 const other=extra*qty+ship+fees;
 const cap=Math.floor((Math.floor(net*65/100)-other)/qty);
 const profit=cost==null?null:net-other-cost*qty;
 return {net,fees,cap,profit,margin:profit==null||!net?null:100*profit/net,passes:cost!=null&&cost>0&&cost<=cap&&net>0};
}
