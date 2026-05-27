const cfg = window.TJ_CONFIG;
let TOKEN = sessionStorage.getItem('tj_token') || '';
let ADMIN_PRODUCTS = [];
const rupiah = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(Number(n||0));
async function api(action, payload={}){
  if(!cfg.API_URL || cfg.API_URL.includes('PASTE_')) throw new Error('API Apps Script belum dikonfigurasi.');
  const res = await fetch(`${cfg.API_URL}?action=${encodeURIComponent(action)}`, {method:'POST', body: JSON.stringify({...payload, token:TOKEN})});
  const data = await res.json(); if(!data.ok && data.error) throw new Error(data.error); return data;
}
function showDash(show){document.getElementById('loginPanel').classList.toggle('hidden',show);document.getElementById('dashboard').classList.toggle('hidden',!show)}
async function login(){
  const username=document.getElementById('loginUser').value.trim(); const password=document.getElementById('loginPass').value;
  try{ const data=await api('login',{username,password}); TOKEN=data.token; sessionStorage.setItem('tj_token',TOKEN); showDash(true); await loadDashboard(); }
  catch(e){document.getElementById('loginMsg').textContent=e.message;}
}
async function loadDashboard(){
  const data=await api('adminDashboard'); ADMIN_PRODUCTS=data.products||[];
  document.getElementById('kpiRevenue').textContent=rupiah(data.report?.revenue||0);
  document.getElementById('kpiOrders').textContent=data.report?.orders||0;
  document.getElementById('kpiProducts').textContent=ADMIN_PRODUCTS.filter(p=>p.status!=='Hidden').length;
  document.getElementById('kpiLowStock').textContent=ADMIN_PRODUCTS.filter(p=>Number(p.stock)<=Number(cfg.LOW_STOCK_LIMIT)).length;
  renderProducts(); renderOrders(data.orders||[]);
}
function renderProducts(){
  document.querySelector('#productsTable tbody').innerHTML=ADMIN_PRODUCTS.map(p=>`<tr><td>${p.id}</td><td>${p.name}</td><td>${p.category}</td><td>${rupiah(p.price)}</td><td>${p.stock} ${p.unit||''}</td><td>${p.status}</td><td><button class="mini" onclick='editProduct(${JSON.stringify(p).replace(/'/g,"&#39;")})'>Edit</button></td></tr>`).join('');
}
function renderOrders(orders){
  document.querySelector('#ordersTable tbody').innerHTML=orders.slice(0,8).map(o=>`<tr><td>${o.date||''}</td><td>${o.customer||''}</td><td>${o.product||''}</td><td>${rupiah(o.total||0)}</td><td>${o.status||''}</td></tr>`).join('') || '<tr><td colspan="5">Belum ada pesanan.</td></tr>';
}
window.editProduct = function(p){ const f=document.getElementById('productForm'); Object.keys(p).forEach(k=>{ if(f.elements[k]) f.elements[k].value=p[k]||''; }); window.scrollTo({top:0,behavior:'smooth'}); }
document.getElementById('loginBtn').addEventListener('click', login);
document.getElementById('logoutBtn').addEventListener('click',()=>{sessionStorage.removeItem('tj_token'); TOKEN=''; showDash(false);});
document.getElementById('refreshBtn').addEventListener('click',loadDashboard);
document.getElementById('productForm').addEventListener('submit',async e=>{
  e.preventDefault(); const form=Object.fromEntries(new FormData(e.target).entries());
  try{await api('saveProduct',{product:form}); document.getElementById('productMsg').textContent='Produk berhasil disimpan.'; e.target.reset(); await loadDashboard();}
  catch(err){document.getElementById('productMsg').textContent=err.message;}
});
if(TOKEN){showDash(true); loadDashboard().catch(()=>showDash(false));}
