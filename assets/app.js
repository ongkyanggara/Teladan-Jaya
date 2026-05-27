const cfg = window.TJ_CONFIG;
let PRODUCTS = [];
const rupiah = n => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0));
const waLink = (text) => `https://wa.me/${cfg.WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
function placeholder(name){return `https://placehold.co/800x600/f3eadc/6b3f1d?text=${encodeURIComponent(name || 'Teladan Jaya')}`}
async function api(action, payload={}){
  if(!cfg.API_URL || cfg.API_URL.includes('PASTE_')) throw new Error('API Apps Script belum dikonfigurasi.');
  const url = `${cfg.API_URL}?action=${encodeURIComponent(action)}`;
  const res = await fetch(url, {method:'POST', body: JSON.stringify(payload)});
  return res.json();
}
function productCard(p){
  const ready = Number(p.stock) > 0;
  const msg = `Halo Teladan Jaya, saya ingin membeli/menanyakan produk:\n\nProduk: ${p.name}\nKategori: ${p.category}\nHarga: ${rupiah(p.price)}\nJumlah: \nNama: \nAlamat pengiriman: `;
  return `<article class="product-card">
    <img src="${p.image || placeholder(p.name)}" alt="${p.name}" loading="lazy" onerror="this.src='${placeholder(p.name)}'" />
    <div class="product-body"><span class="badge ${ready?'ready':'empty'}">${ready?'Tersedia':'Stok Habis'}</span><h3>${p.name}</h3><p>${p.description || 'Material berkualitas untuk kebutuhan bangunan.'}</p><div class="price-row"><strong>${rupiah(p.price)}</strong><span>Stok: ${p.stock || 0} ${p.unit || ''}</span></div><a class="btn primary full" target="_blank" rel="noopener" href="${waLink(msg)}">Pesan Produk</a></div>
  </article>`;
}
function render(){
  const q = document.getElementById('searchInput').value.toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const filtered = PRODUCTS.filter(p => (cat==='all'||p.category===cat) && `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q));
  document.getElementById('productGrid').innerHTML = filtered.map(productCard).join('') || '<p class="empty-state">Produk belum tersedia.</p>';
  document.getElementById('statProducts').textContent = PRODUCTS.length;
  document.getElementById('statReady').textContent = PRODUCTS.filter(p => Number(p.stock)>0).length;
}
function setupCategories(){
  const cats = [...new Set(PRODUCTS.map(p=>p.category).filter(Boolean))].sort();
  document.getElementById('categoryFilter').innerHTML = '<option value="all">Semua Kategori</option>' + cats.map(c=>`<option>${c}</option>`).join('');
}
async function loadProducts(){
  try{
    const data = await api('products');
    PRODUCTS = (data.products || []).filter(p=>p.status !== 'Hidden');
  }catch(err){
    PRODUCTS = [
      {id:'P001', name:'Kayu Kaso', category:'Kayu', price:25000, stock:20, unit:'batang', description:'Kayu untuk rangka dan kebutuhan konstruksi.'},
      {id:'P002', name:'Semen Portland', category:'Semen', price:65000, stock:30, unit:'sak', description:'Semen untuk pekerjaan struktur dan finishing.'},
      {id:'P003', name:'Triplek', category:'Triplek', price:95000, stock:12, unit:'lembar', description:'Triplek untuk plafon, furniture, dan proyek bangunan.'}
    ];
    document.getElementById('loading').textContent = 'Mode demo: sambungkan API Apps Script untuk data real-time.';
  }
  setupCategories(); render(); document.getElementById('loading').style.display='none';
}
document.getElementById('searchInput').addEventListener('input', render);
document.getElementById('categoryFilter').addEventListener('change', render);
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('navMenu').classList.toggle('show'));
document.getElementById('calcBtn').addEventListener('click',()=>{
  const area = Number(document.getElementById('areaInput').value || 0); const box = Number(document.getElementById('boxInput').value || 0);
  if(area<=0||box<=0) return document.getElementById('calcResult').textContent='Masukkan angka luas yang benar.';
  document.getElementById('calcResult').textContent = `Estimasi kebutuhan: ${Math.ceil(area/box*1.05)} dus, termasuk cadangan ±5%.`;
});
['waHero','waQuote','waContact'].forEach(id=>{ const el=document.getElementById(id); if(el) el.href=waLink(`Halo Teladan Jaya, saya ingin bertanya tentang material bangunan/kayu.`); });
loadProducts();
