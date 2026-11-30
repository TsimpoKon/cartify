export function normalizeCart(items){
 if(!Array.isArray(items)||!items.length||items.length>50)throw Error('Invalid cart');
 const quantities=new Map();
 for(const item of items){if(!item||!Number.isSafeInteger(item.id)||item.id<1||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)throw Error('Invalid cart item');const quantity=(quantities.get(item.id)||0)+item.quantity;if(quantity>99)throw Error('Quantity limit exceeded');quantities.set(item.id,quantity);}
 return [...quantities].sort((a,b)=>a[0]-b[0]);
}
