/* KOI Thé demo shop: cart, checkout, account. Demo only: no real payments or servers. */
(() => {
'use strict';
const FOODPANDA = 'https://www.foodpanda.com.kh/en/restaurant/t3nz/koi-the-ifl-t3nz';
const DELIVERY_FEE = 1;

const S = {
en:{
  yourCart:'Your cart',empty:'Your cart is empty. Pick a drink from the menu!',sub:'Subtotal',checkout:'Checkout',close:'Close',remove:'Remove',
  add:'Add to cart',added:'Added to cart',sugar:'Sugar',ice:'Ice',login:'Log in',hi:'Hi',myAcct:'My account',orders:'My orders',
  noOrders:'No orders yet.',signout:'Sign out',ck:'Checkout',cdel:'Delivery details',name:'Full name',phone:'Phone number',
  mode:'How do you want it?',delivery:'Delivery (Phnom Penh)',pickup:'Pick up in store',addr:'Delivery address',
  note:'Note for the team (optional)',pay:'Payment method',aba:'ABA Bank (KHQR)',wing:'Wing Money',acleda:'ACLEDA ToanChet',
  cod:'Cash on delivery / at pickup',demo:'Demo only: no real payment is taken and nothing is sent.',fee:'Delivery fee',total:'Total',
  place:'Place order',ePhone:'Enter a valid phone number (8-10 digits).',eName:'Please enter your name.',eAddr:'Please enter a delivery address.',
  thanks:'Thank you for your order!',orderNo:'Order number',status:['Received','Preparing','Ready'],done:'Continue shopping',
  or:'Or order through a delivery app',fp:'Order on Foodpanda ↗',free:'Free',items:'items'},
km:{
  yourCart:'កន្ត្រកទិញទំនិញរបស់អ្នក',empty:'កន្ត្រករបស់អ្នកទទេ។ សូមជ្រើសរើសភេសជ្ជៈពីម៉ឺនុយ!',sub:'សរុបរង',checkout:'ទូទាត់ប្រាក់',close:'បិទ',remove:'លុប',
  add:'បន្ថែមទៅកន្ត្រក',added:'បានបន្ថែមទៅកន្ត្រក',sugar:'ស្ករ',ice:'ទឹកកក',login:'ចូលគណនី',hi:'សួស្តី',myAcct:'គណនីរបស់ខ្ញុំ',orders:'ការកុម្ម៉ង់របស់ខ្ញុំ',
  noOrders:'មិនទាន់មានការកុម្ម៉ង់ទេ។',signout:'ចាកចេញ',ck:'ទូទាត់ប្រាក់',cdel:'ព័ត៌មានដឹកជញ្ជូន',name:'ឈ្មោះពេញ',phone:'លេខទូរស័ព្ទ',
  mode:'អ្នកចង់ទទួលតាមរបៀបណា?',delivery:'ដឹកជញ្ជូន (ភ្នំពេញ)',pickup:'មកយកនៅហាង',addr:'អាសយដ្ឋានដឹកជញ្ជូន',
  note:'កំណត់សម្គាល់ (ស្រេចចិត្ត)',pay:'វិធីបង់ប្រាក់',aba:'ABA Bank (KHQR)',wing:'Wing Money',acleda:'ACLEDA ToanChet',
  cod:'បង់ប្រាក់ផ្ទាល់ពេលទទួល',demo:'សម្រាប់បង្ហាញតែប៉ុណ្ណោះ៖ គ្មានការបង់ប្រាក់ពិតប្រាកដ ហើយគ្មានអ្វីត្រូវបានផ្ញើទេ។',fee:'ថ្លៃដឹកជញ្ជូន',total:'សរុប',
  place:'បញ្ជាទិញ',ePhone:'សូមបញ្ចូលលេខទូរស័ព្ទឲ្យត្រឹមត្រូវ (៨-១០ ខ្ទង់)។',eName:'សូមបញ្ចូលឈ្មោះរបស់អ្នក។',eAddr:'សូមបញ្ចូលអាសយដ្ឋានដឹកជញ្ជូន។',
  thanks:'សូមអរគុណសម្រាប់ការកុម្ម៉ង់!',orderNo:'លេខកុម្ម៉ង់',status:['បានទទួល','កំពុងរៀបចំ','រួចរាល់'],done:'បន្តទិញទំនិញ',
  or:'ឬកុម្ម៉ង់តាមកម្មវិធីដឹកជញ្ជូន',fp:'កុម្ម៉ង់នៅ Foodpanda ↗',free:'ឥតគិតថ្លៃ',items:'មុខ'}
};
const lang = () => document.documentElement.lang === 'km' ? 'km' : 'en';
const t = k => S[lang()][k];
const money = n => '$' + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = (s, r = document) => r.querySelector(s);
const ls = {
  get(k, d){ try{ const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
let cart = ls.get('koi-cart', []);
const session = () => ls.get('koi-session', null);

/* ---------- Inject buttons, panels, toast ---------- */
const actions = $('.actions'), burger = $('#burger');
const acctBtn = document.createElement('a');
acctBtn.id = 'acctBtn'; acctBtn.href = 'login.html';
const cartBtn = document.createElement('button');
cartBtn.id = 'cartBtn'; cartBtn.type = 'button'; cartBtn.innerHTML = '🛒<span id="cartCount"></span>';
actions.insertBefore(acctBtn, burger); actions.insertBefore(cartBtn, burger);
const cc = $('#cartCount');

function mk(id){
  const d = document.createElement('dialog'); d.id = id; d.className = 'panel';
  document.body.appendChild(d);
  d.addEventListener('click', e => { if(e.target === d) d.close(); });
  return d;
}
const cartPanel = mk('cartPanel'), ckDlg = mk('checkoutDlg'), acDlg = mk('acctDlg');
const toastEl = document.createElement('div');
toastEl.id = 'toast'; toastEl.setAttribute('role','status'); document.body.appendChild(toastEl);
let tt;
function toast(m){ toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); }

/* ---------- Account button ---------- */
function paintAcct(){
  const u = session();
  const label = u ? t('hi') + ', ' + u.name : t('login');
  acctBtn.setAttribute('aria-label', label); acctBtn.title = label;
  acctBtn.textContent = u ? (u.name.trim().charAt(0).toUpperCase() || '👤') : '👤';
  acctBtn.classList.toggle('on', !!u);
}
acctBtn.addEventListener('click', e => { if(session()){ e.preventDefault(); openAccount(); } });

/* ---------- Cart ---------- */
const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
function save(){ ls.set('koi-cart', cart); renderCart(); }
function addItem(it){
  const f = cart.find(c => c.name === it.name && c.sugar === it.sugar && c.ice === it.ice && c.price === it.price);
  if(f) f.qty += it.qty; else cart.push(it);
  save();
}
function rowHtml(i, n){
  return `<div class="cart-row" data-i="${n}">
    <img src="${esc(i.img)}" alt="">
    <div class="ci"><strong>${esc(i.name)}</strong><small>${t('sugar')} ${esc(i.sugar)} · ${t('ice')} ${esc(i.ice)}</small>
      <div class="qty"><button type="button" data-dec aria-label="−">−</button><span>${i.qty}</span><button type="button" data-inc aria-label="+">+</button></div></div>
    <div class="cp"><b>${money(i.price * i.qty)}</b><button type="button" class="lnk" data-rm>${t('remove')}</button></div></div>`;
}
function renderCart(){
  const n = cart.reduce((s, i) => s + i.qty, 0);
  cc.textContent = n || '';
  cartPanel.innerHTML = `
    <div class="panel-head"><h3>${t('yourCart')}</h3><button type="button" class="close-btn" data-close aria-label="${t('close')}">✕</button></div>
    <div class="panel-body">${cart.length ? cart.map(rowHtml).join('') : `<p class="empty">${t('empty')}</p>`}</div>
    <div class="panel-foot">
      <div class="line total"><span>${t('sub')}</span><span>${money(subtotal())}</span></div>
      <button type="button" class="btn" data-checkout ${cart.length ? '' : 'disabled'}>${t('checkout')}</button>
      <p class="or">${t('or')}</p>
      <a class="btn ghost" href="${FOODPANDA}" target="_blank" rel="noopener">${t('fp')}</a>
      <p class="demo">${t('demo')}</p>
    </div>`;
}
cartPanel.addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  const row = b.closest('.cart-row'), i = row ? +row.dataset.i : -1;
  if(b.hasAttribute('data-close')) cartPanel.close();
  else if(b.hasAttribute('data-inc')){ cart[i].qty++; save(); }
  else if(b.hasAttribute('data-dec')){ if(--cart[i].qty <= 0) cart.splice(i, 1); save(); }
  else if(b.hasAttribute('data-rm')){ cart.splice(i, 1); save(); }
  else if(b.hasAttribute('data-checkout')) startCheckout();
});
cartBtn.addEventListener('click', () => { renderCart(); cartPanel.showModal(); });

/* ---------- Checkout ---------- */
function startCheckout(){
  if(!cart.length) return;
  if(!session()){ location.href = 'login.html?next=checkout'; return; }
  cartPanel.close(); openCheckout();
}
function openCheckout(){
  const u = session(), prof = (ls.get('koi-users', {})[u.email]) || {};
  const pay = (v, k, on) => `<label class="pay-opt"><input type="radio" name="pay" value="${v}" ${on ? 'checked' : ''}><span>${t(k)}</span></label>`;
  ckDlg.innerHTML = `
    <div class="panel-head"><h3>${t('ck')}</h3><button type="button" class="close-btn" data-close aria-label="${t('close')}">✕</button></div>
    <form id="ckForm" class="panel-body" novalidate>
      <h4>${t('cdel')}</h4>
      <div><label for="ckName">${t('name')}</label><input id="ckName" autocomplete="name" value="${esc(u.name || '')}"><div class="err" id="ckEn"></div></div>
      <div><label for="ckPhone">${t('phone')}</label><input id="ckPhone" inputmode="tel" autocomplete="tel" placeholder="012 345 678" value="${esc(prof.phone || '')}"><div class="err" id="ckEp"></div></div>
      <div class="opts"><span class="lbl">${t('mode')}</span>
        <label class="pay-opt"><input type="radio" name="mode" value="delivery" checked><span>${t('delivery')} · ${money(DELIVERY_FEE)}</span></label>
        <label class="pay-opt"><input type="radio" name="mode" value="pickup"><span>${t('pickup')}</span></label></div>
      <div id="addrWrap"><label for="ckAddr">${t('addr')}</label><textarea id="ckAddr" rows="2" maxlength="160"></textarea><div class="err" id="ckEa"></div></div>
      <div><label for="ckNote">${t('note')}</label><input id="ckNote" maxlength="100"></div>
      <div class="opts"><span class="lbl">${t('pay')}</span>${pay('ABA KHQR','aba',true)}${pay('Wing','wing')}${pay('ACLEDA','acleda')}${pay('Cash','cod')}</div>
      <div class="sum">
        <div class="line"><span>${t('sub')}</span><span>${money(subtotal())}</span></div>
        <div class="line"><span>${t('fee')}</span><span id="ckFee"></span></div>
        <div class="line total"><span>${t('total')}</span><span id="ckTot"></span></div>
      </div>
      <button class="btn" type="submit">${t('place')}</button>
      <p class="demo">${t('demo')}</p>
    </form>`;
  const f = $('#ckForm', ckDlg);
  const mode = () => f.elements.mode.value;
  const fee = () => mode() === 'delivery' ? DELIVERY_FEE : 0;
  function upd(){
    $('#addrWrap', ckDlg).hidden = mode() !== 'delivery';
    $('#ckFee', ckDlg).textContent = fee() ? money(fee()) : t('free');
    $('#ckTot', ckDlg).textContent = money(subtotal() + fee());
  }
  f.addEventListener('change', upd); upd();
  f.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#ckName', ckDlg).value.trim(), phone = $('#ckPhone', ckDlg).value.trim();
    const addr = $('#ckAddr', ckDlg).value.trim(), digits = phone.replace(/\D/g, '');
    const eN = name.length < 2 ? t('eName') : '';
    const eP = (digits.length < 8 || digits.length > 10) ? t('ePhone') : '';
    const eA = (mode() === 'delivery' && addr.length < 5) ? t('eAddr') : '';
    $('#ckEn', ckDlg).textContent = eN; $('#ckEp', ckDlg).textContent = eP; $('#ckEa', ckDlg).textContent = eA;
    if(eN || eP || eA) return;
    const sub = subtotal(), fe = fee();
    const order = {
      id: 'KOI-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000)),
      email: u.email, items: cart.map(i => ({...i})), sub, fee: fe, total: sub + fe, mode: mode(),
      method: f.elements.pay.value, name, phone, addr: mode() === 'delivery' ? addr : '', note: $('#ckNote', ckDlg).value.trim(), ts: Date.now()
    };
    const all = ls.get('koi-orders', []); all.unshift(order); ls.set('koi-orders', all);
    cart = []; save(); showDone(order);
  });
  ckDlg.showModal();
}
const statusIdx = o => { const m = (Date.now() - o.ts) / 60000; return m < 1 ? 0 : m < 3 ? 1 : 2; };
function showDone(o){
  ckDlg.innerHTML = `
    <div class="panel-head"><h3>${t('ck')}</h3><button type="button" class="close-btn" data-close aria-label="${t('close')}">✕</button></div>
    <div class="panel-body done">
      <div class="tick">✓</div><h3>${t('thanks')}</h3>
      <p>${t('orderNo')}: <strong>${esc(o.id)}</strong></p>
      <div class="chips">${t('status').map((s, i) => `<span class="chip ${i === 0 ? 'on' : ''}">${s}</span>`).join('')}</div>
      <p><strong>${t('total')}: ${money(o.total)}</strong></p>
      <p class="demo">${t('demo')}</p>
      <button type="button" class="btn" data-close>${t('done')}</button>
    </div>`;
}
ckDlg.addEventListener('click', e => { const b = e.target.closest('[data-close]'); if(b) ckDlg.close(); });

/* ---------- Account ---------- */
function orderHtml(o){
  const si = statusIdx(o), q = o.items.reduce((s, i) => s + i.qty, 0);
  return `<div class="ord"><div class="top"><strong>${esc(o.id)}</strong><span class="chip on">${t('status')[si]}</span></div>
    <small>${new Date(o.ts).toLocaleString()}</small>
    <small>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')}</small>
    <div class="top"><small>${q} ${t('items')}</small><strong>${money(o.total)}</strong></div></div>`;
}
function openAccount(){
  const u = session(); if(!u) return;
  const mine = ls.get('koi-orders', []).filter(o => o.email === u.email);
  acDlg.innerHTML = `
    <div class="panel-head"><h3>${t('myAcct')}</h3><button type="button" class="close-btn" data-close aria-label="${t('close')}">✕</button></div>
    <div class="panel-body">
      <p><strong>${esc(u.name)}</strong><br><small>${esc(u.email)}</small></p>
      <h4>${t('orders')}</h4>
      ${mine.length ? mine.map(orderHtml).join('') : `<p class="empty">${t('noOrders')}</p>`}
      <button type="button" class="btn ghost" data-signout>${t('signout')}</button>
    </div>`;
  acDlg.showModal();
}
acDlg.addEventListener('click', e => {
  if(e.target.closest('[data-close]')) acDlg.close();
  if(e.target.closest('[data-signout]')){ ls.del('koi-session'); acDlg.close(); paintAcct(); toast(t('signout')); }
});

/* ---------- Add-to-cart row inside the drink popup ---------- */
const dm = $('#drinkModal'), body = $('.modal-body', dm);
const row = document.createElement('div'); row.className = 'add-row';
row.innerHTML = '<div class="qty"><button type="button" data-q="-1" aria-label="−">−</button><span id="mQty">1</span><button type="button" data-q="1" aria-label="+">+</button></div><button type="button" class="btn" id="mAdd"></button>';
body.insertBefore(row, $('#saveCustom'));
let mq = 1;
const priceNow = () => parseFloat(($('#modalPrice').textContent || '').replace(/[^0-9.]/g, '')) || 0;
function paintAdd(){ $('#mQty').textContent = mq; $('#mAdd').textContent = t('add') + ' · ' + money(priceNow() * mq); }
row.addEventListener('click', e => {
  const b = e.target.closest('[data-q]');
  if(b){ mq = Math.max(1, Math.min(20, mq + Number(b.dataset.q))); paintAdd(); }
});
$('#mAdd').addEventListener('click', () => {
  addItem({
    name: $('#modalTitle').textContent, price: priceNow(), img: $('#modalImg').getAttribute('src'),
    sugar: $('#sugarOpts .active').textContent, ice: $('#iceOpts .active').textContent, qty: mq
  });
  dm.close(); toast(t('added'));
});
new MutationObserver(() => { if(dm.open){ mq = 1; paintAdd(); } }).observe(dm, {attributes: true, attributeFilter: ['open']});

/* ---------- Language changes, first paint, return from login ---------- */
new MutationObserver(() => { paintAcct(); renderCart(); paintAdd(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
paintAcct(); renderCart();
if(new URLSearchParams(location.search).get('next') === 'checkout'){
  history.replaceState(null, '', location.pathname);
  if(session() && cart.length) openCheckout();
}
})();