export function cartTotal(products:{id:number;price_cents:number}[],cart:Record<number,number>){return products.reduce((sum,p)=>sum+p.price_cents*(cart[p.id]||0),0);}
export const money=(cents:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
