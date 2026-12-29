const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function productVisual(p){return p.photo?`<img class="product-photo" src="${p.photo}" alt="${esc(p.name)}">`:`<div class="emoji">${p.emoji||'🍽️'}</div>`}function customer(t){document.body.innerHTML=`<main class="customer"><header><div><small>${t?'MESA '+t:'BRASA & SABOR'}</small><h1>Nosso cardápio</h1></div></header><section class="grill-hero"><div><small>NA BRASA, COM CARINHO</small><h2>O sabor do churrasco de verdade</h2><p>Cortes na brasa, acompanhamentos fresquinhos e bons momentos.</p></div></section><div class="category-illustrations"><div class="ill meat"><span>Cortes da brasa</span></div><div class="ill skewers"><span>Espetinhos</span></div><div class="ill sides"><span>Acompanhamentos</span></div><div class="ill drinks"><span>Bebidas</span></div></div><div id="customerProducts" class="products"></div><section class="cartbox"><h2>Seu pedido</h2><div id="cartSummary"><p class="hint">Adicione itens ao pedido.</p></div><div class="cartTotal">Total: <b id="cartTotal">R$ 0,00</b></div><button id="sendOrder">Realizar pedido</button></section><button class="secondary" id="askBillCustomer">Pedir a conta</button></main>`;let cart=[];function updateCart(){document.getElementById('cartSummary').innerHTML=cart.length?cart.map(i=>`<div class="cartitem"><span>${esc(i.name)} · ${money(i.price)}</span><div><button data-minus="${i.id}">−</button> <b>${i.qty}</b> <button data-plus="${i.id}">+</button></div></div>`).join(''):'<p class="hint">Adicione itens ao pedido.</p>';document.getElementById('cartTotal').textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>{let i=cart.find(x=>x.id==b.dataset.minus);if(--i.qty<=0)cart=cart.filter(x=>x!==i);updateCart()});document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>{cart.find(x=>x.id==b.dataset.plus).qty++;updateCart()})}document.getElementById('customerProducts').innerHTML=db.products.map(p=>`<article class="product">${productVisual(p)}<h3>${esc(p.name)}</h3><p>${esc(p.description||'')}</p><div class="price">${money(p.price)}<button data-add="${p.id}">Adicionar</button></div></article>`).join('');document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{let p=db.products.find(x=>x.id==b.dataset.add),i=cart.find(x=>x.id===p.id);i?i.qty++:cart.push({...p,qty:1});updateCart()});
const feedback=document.createElement('p');feedback.role='status';document.querySelector('.cartbox').append(feedback);
const send=document.getElementById('sendOrder'),bill=document.getElementById('askBillCustomer');
if(!key||!t){send.disabled=bill.disabled=true;feedback.textContent='Para pedir, escaneie o QR da mesa.';return}
let previous='',request='';
async function action(route){
 const items=cart.map(({id,qty,price})=>({id,qty,price}));
 if(route==='order'&&!items.length)return alert('Adicione um item.');
 if(previous!==JSON.stringify(items)){previous=JSON.stringify(items);request=Date.now()+'-'+Math.random()}
 send.disabled=bill.disabled=true;
 try{await api(route,{table:t,key,items,request});
 if(route==='order'){cart=[];previous='';updateCart()}
 feedback.textContent=route==='order'?'Pedido recebido!':'Conta solicitada.';
 }catch(e){alert(e.message)}finally{send.disabled=bill.disabled=false}
}
send.onclick=()=>action('order');bill.onclick=()=>action('bill');
const status=document.createElement('p');feedback.after(status);
async function refresh(){try{const x=await api('status',{table:t,key});status.textContent=x.status.length?'Mesa '+t+' · '+x.status.join(' · '):''}catch(e){status.textContent=e.message}}
refresh();setInterval(refresh,5000)
}
let db;
const key=location.hash.slice(1);
async function api(route,body){
 let r;
 try{r=await fetch(window.API_BRASA+'/api/'+route,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})}
 catch{throw Error('Sem confirmação. Confira a conexão e tente novamente.')}
 const x=await r.json();if(!r.ok)throw Error(x.error||'Não foi possível concluir.');return x
}
api('menu').then(x=>{db=x;customer(Number(new URLSearchParams(location.search).get('mesa'))||0);
const script=document.createElement('script');script.src='categorias.js';document.body.append(script)
}).catch(()=>document.getElementById('loading').textContent='Cardápio indisponível. Confira a conexão e recarregue a página.')
