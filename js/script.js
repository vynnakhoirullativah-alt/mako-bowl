const PRODUCTS = [
  {id:1,name:"Rice Bowl Teriyaki",category:"Rice Bowl",tag:"Favorit",price:10000,image:"images/rice-bowl-teriyaki.jpg",desc:"Nasi hangat dengan ayam teriyaki, sayuran segar, dan taburan wijen."},
  {id:2,name:"Rice Bowl Hati Ampela",category:"Rice Bowl",tag:"Menu spesial",price:10000,image:"images/rice-bowl-hati-ampela.jpg",desc:"Rice bowl dengan hati ampela berbumbu, lalapan, dan sambal nikmat."},
  {id:3,name:"Rice Bowl Ayam Suwir",category:"Rice Bowl",tag:"Pedas gurih",price:10000,image:"images/rice-bowl-ayam-suwir.jpg",desc:"Ayam suwir berbumbu dengan nasi dan lalapan segar."},
  {id:4,name:"Ceker Dower",category:"Pedas",tag:"Pecinta pedas",price:10000,image:"images/ceker-dower.jpg",desc:"Ceker empuk dengan bumbu sambal pedas yang menggugah selera."},
  {id:5,name:"Kwetiau Goreng",category:"Makanan",tag:"Mengenyangkan",price:12000,image:"images/kwetiau-goreng.jpg",desc:"Kwetiau goreng berbumbu dengan sayuran dan pelengkap."},
  {id:6,name:"Sayap Dower",category:"Pedas",tag:"Pedas mantap",price:12000,image:"images/sayap-dower.jpg",desc:"Sayap ayam dengan balutan bumbu pedas gurih."}
];
const WA_NUMBER = "6285381026074";
let cart = JSON.parse(localStorage.getItem("dapoerCart") || "[]");
const $ = (s) => document.querySelector(s);
const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
function saveCart(){localStorage.setItem("dapoerCart",JSON.stringify(cart));updateCartCount();renderCart()}
function updateCartCount(){$("#cartCount").textContent=cart.reduce((s,i)=>s+i.qty,0)}
function renderProducts(filter="Semua"){
  const list=filter==="Semua"?PRODUCTS:PRODUCTS.filter(p=>filter==="Makanan" ? p.category==="Makanan" : filter==="Pedas" ? p.category==="Pedas" : p.category===filter);
  $("#productGrid").innerHTML=list.map(p=>`<article class="product-card">
    <div class="product-photo"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="product-tag">${p.tag}</span></div>
    <div class="product-info"><h3>${p.name}</h3><p>${p.desc}</p><div class="product-bottom"><span class="price">${rupiah(p.price)}</span><button class="add-btn" data-add="${p.id}" aria-label="Tambah ${p.name}">+</button></div></div>
  </article>`).join("");
  $("#menuCount").textContent=`${list.length} menu tersedia`;
}
function addToCart(id){const item=cart.find(i=>i.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();showToast("Menu ditambahkan ke keranjang")}
function renderCart(){
  const host=$("#cartItems");
  if(!cart.length){host.innerHTML='<div class="empty-cart"><span>🛒</span>Keranjangmu masih kosong.<br>Yuk pilih menu favoritmu!</div>'}
  else host.innerHTML=cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `<div class="cart-item"><img src="${p.image}" alt="${p.name}"><div><strong>${p.name}</strong><small>${rupiah(p.price)} / porsi</small><div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button><b>${i.qty}</b><button data-qty="${p.id}" data-delta="1">+</button></div></div><button class="remove-item" data-remove="${p.id}" aria-label="Hapus ${p.name}">×</button></div>`}).join("");
  const total=cart.reduce((s,i)=>s+PRODUCTS.find(p=>p.id===i.id).price*i.qty,0);
  $("#cartSubtotal").textContent=rupiah(total);$("#checkoutTotal").textContent=rupiah(total);
  $("#checkoutButton").disabled=!cart.length;$("#checkoutButton").style.opacity=cart.length?1:.5;
}
function openCart(){$("#overlay").classList.add("show");$("#cartDrawer").classList.add("open")}
function closeCart(){$("#overlay").classList.remove("show");$("#cartDrawer").classList.remove("open")}
function showToast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200)}
$("#productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(Number(b.dataset.add))});
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;document.querySelectorAll(".filter").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderProducts(b.dataset.filter)});
$("#openCart").addEventListener("click",openCart);$("#closeCart").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#cartItems").addEventListener("click",e=>{
  const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");
  if(q){const item=cart.find(i=>i.id===Number(q.dataset.qty));item.qty+=Number(q.dataset.delta);if(item.qty<=0)cart=cart.filter(i=>i.id!==item.id);saveCart()}
  if(r){cart=cart.filter(i=>i.id!==Number(r.dataset.remove));saveCart()}
});
$("#checkoutButton").addEventListener("click",()=>{if(!cart.length)return;closeCart();$("#checkoutModal").classList.add("show")});
$("#closeCheckout").addEventListener("click",()=>$("#checkoutModal").classList.remove("show"));
$("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")$("#checkoutModal").classList.remove("show")});
$("#checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();if(!cart.length){showToast("Keranjang masih kosong");return}
  const data=Object.fromEntries(new FormData(e.target).entries());
  const lines=cart.map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return `- ${p.name} x${i.qty} = ${rupiah(p.price*i.qty)}`});
  const total=cart.reduce((s,i)=>s+PRODUCTS.find(p=>p.id===i.id).price*i.qty,0);
  const message=`Halo Mako Bowl, saya ingin memesan:%0A%0A*NAMA:* ${encodeURIComponent(data.name)}%0A*NO. WA:* ${encodeURIComponent(data.phone)}%0A*PESANAN:*%0A${encodeURIComponent(lines.join("\n"))}%0A%0A*TOTAL SEMENTARA:* ${encodeURIComponent(rupiah(total))}%0A*PENGAMBILAN:* ${encodeURIComponent(data.delivery)}%0A*ALAMAT:* ${encodeURIComponent(data.address||"-")}%0A*CATATAN:* ${encodeURIComponent(data.notes||"-")}%0A%0AMohon konfirmasi pesanan dan informasi pembayaran. Terima kasih.`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${message}`,"_blank","noopener");
  $("#checkoutModal").classList.remove("show");cart=[];saveCart();e.target.reset();showToast("Pesanan disiapkan untuk dikirim ke WhatsApp");
});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();
renderProducts();updateCartCount();renderCart();