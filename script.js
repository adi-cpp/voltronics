const products = [
{id:1,name:"Studio Pro X Headphones",category:"Audio",price:8499,oldPrice:10999,rating:4.9,badge:"BESTSELLER",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30b?auto=format&fit=crop&w=700&q=85"},
{id:2,name:"Pulse Wireless Earbuds",category:"Audio",price:3999,oldPrice:4999,rating:4.8,badge:"NEW",image:"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=85"},
{id:3,name:"Aero Smartwatch",category:"Wearables",price:6999,oldPrice:8499,rating:4.7,badge:"TRENDING",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85"},
{id:4,name:"Arc Mechanical Keyboard",category:"Gaming",price:5499,oldPrice:6499,rating:4.8,badge:"",image:"https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=85"},
{id:5,name:"Nova Bluetooth Speaker",category:"Audio",price:2799,oldPrice:3499,rating:4.6,badge:"VALUE PICK",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=85"},
{id:6,name:"Orbit Gaming Controller",category:"Gaming",price:4299,oldPrice:4999,rating:4.7,badge:"",image:"https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=700&q=85"},
{id:7,name:"Halo Smart Display",category:"Smart Home",price:8999,oldPrice:10499,rating:4.8,badge:"",image:"https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=700&q=85"},
{id:8,name:"TrackFit Active Band",category:"Wearables",price:2499,oldPrice:2999,rating:4.5,badge:"JUST IN",image:"https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=700&q=85"}
];
let cart = JSON.parse(localStorage.getItem("voltix-cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("voltix-wishlist") || "[]");
let activeFilter = "All";
const $ = s => document.querySelector(s);
const money = n => "₹" + n.toLocaleString("en-IN");
function save(){localStorage.setItem("voltix-cart",JSON.stringify(cart));localStorage.setItem("voltix-wishlist",JSON.stringify(wishlist));}
function renderProducts(){
 let list = products.filter(p => (activeFilter==="All"||p.category===activeFilter) && (p.name+" "+p.category).toLowerCase().includes($("#searchInput").value.toLowerCase()));
 const sort=$("#sortSelect").value;
 if(sort==="low") list.sort((a,b)=>a.price-b.price); if(sort==="high") list.sort((a,b)=>b.price-a.price); if(sort==="rating") list.sort((a,b)=>b.rating-a.rating);
 $("#productGrid").innerHTML=list.map(p=>`<article class="product-card"><div class="product-image">${p.badge?`<span class="product-badge">${p.badge}</span>`:""}<button class="wish-btn ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button><img src="${p.image}" alt="${p.name}" loading="lazy"></div><div class="product-info"><span class="product-category">${p.category}</span><h3 class="product-name">${p.name}</h3><div class="product-rating"><span>★★★★★</span> ${p.rating} · (128)</div><div class="product-bottom"><div class="product-price">${money(p.price)} <span class="old-price">${money(p.oldPrice)}</span></div><button class="add-btn" data-add="${p.id}">+ Add</button></div></div></article>`).join("");
 $("#emptyState").hidden=list.length!==0;
}
function renderCart(){
 const count=cart.reduce((s,i)=>s+i.qty,0); $("#cartCount").textContent=count; $("#drawerCount").textContent=`(${count})`;
 $("#cartItems").innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><img src="${i.image}" alt="${i.name}"><div><h4>${i.name}</h4><p>${money(i.price)}</p><div class="qty-controls"><button data-qty="${i.id}" data-change="-1">−</button><span>${i.qty}</span><button data-qty="${i.id}" data-change="1">+</button></div></div><button class="remove-btn" data-remove="${i.id}" aria-label="Remove ${i.name}">×</button></div>`).join(""):`<div class="empty-state">Your bag is taking a little break.<br>Find something you love.</div>`;
 $("#cartSubtotal").textContent=money(cart.reduce((s,i)=>s+i.price*i.qty,0)); save();
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}
function openCart(){ $("#cartDrawer").classList.add("open");$("#overlay").classList.add("show");$("#cartDrawer").setAttribute("aria-hidden","false");}
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show");$("#cartDrawer").setAttribute("aria-hidden","true");}
$("#productGrid").addEventListener("click",e=>{
 const add=e.target.closest("[data-add]"); const wish=e.target.closest("[data-wish]");
 if(add){const p=products.find(x=>x.id===Number(add.dataset.add));const found=cart.find(x=>x.id===p.id);found?found.qty++:cart.push({...p,qty:1});renderCart();toast(`${p.name} added to your bag`);}
 if(wish){const id=Number(wish.dataset.wish);wishlist.includes(id)?wishlist=wishlist.filter(x=>x!==id):wishlist.push(id);save();renderProducts();toast(wishlist.includes(id)?"Added to wishlist":"Removed from wishlist");}
});
$("#cartItems").addEventListener("click",e=>{
 const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");
 if(q){const item=cart.find(x=>x.id===Number(q.dataset.qty));item.qty+=Number(q.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id);}
 if(r)cart=cart.filter(x=>x.id!==Number(r.dataset.remove));renderCart();
});
$("#filterPills").addEventListener("click",e=>{if(!e.target.dataset.filter)return;activeFilter=e.target.dataset.filter;document.querySelectorAll("#filterPills button").forEach(b=>b.classList.toggle("active",b===e.target));renderProducts();});
document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.category;document.querySelectorAll("#filterPills button").forEach(x=>x.classList.toggle("active",x.dataset.filter===activeFilter));renderProducts();$("#shop").scrollIntoView({behavior:"smooth"});}));
$("#searchToggle").addEventListener("click",()=>{$("#searchBar").classList.toggle("show");if($("#searchBar").classList.contains("show"))$("#searchInput").focus();});
$("#searchInput").addEventListener("input",renderProducts);$("#clearSearch").addEventListener("click",()=>{$("#searchInput").value="";renderProducts();});
$("#sortSelect").addEventListener("change",renderProducts);
$("#cartButton").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#wishlistButton").addEventListener("click",()=>{activeFilter="All";$("#searchInput").value="";document.querySelectorAll("#filterPills button").forEach(b=>b.classList.toggle("active",b.dataset.filter==="All"));$("#productGrid").innerHTML=products.filter(p=>wishlist.includes(p.id)).map(p=>`<article class="product-card"><div class="product-image"><span class="product-badge">WISHLIST</span><img src="${p.image}" alt="${p.name}"></div><div class="product-info"><span class="product-category">${p.category}</span><h3 class="product-name">${p.name}</h3><div class="product-bottom"><span class="product-price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">+ Add</button></div></div></article>`).join("")||'<p class="empty-state">Your wishlist is empty. Tap ♡ on a product to save it.</p>';$("#shop").scrollIntoView({behavior:"smooth"});});
$("#checkoutButton").addEventListener("click",()=>{if(!cart.length){toast("Your bag is empty");return;}toast("Demo checkout: backend integration comes next.");});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$("#newsletterForm").addEventListener("submit",e=>{e.preventDefault();$("#newsletterMessage").textContent="Thanks for subscribing! (Demo form)";e.target.reset();});
renderProducts();renderCart();
