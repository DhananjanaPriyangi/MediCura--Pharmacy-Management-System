// name|category|price|stock|min stock|days to expiry|daily sales|photo
let meds = [], totals = {today: 0, month: 0};
const role = document.body.dataset.role;
const canEdit = role === 'Admin' || role === 'Inventory';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const colors = {'Pain Relief':'#1565c0',Antibiotic:'#00897b',Allergy:'#6a4bc4',Gastric:'#8e3a9d',Vitamins:'#e67e22',Cardiac:'#c0392b',Diabetes:'#2e7d32',Respiratory:'#0288d1','First Aid':'#546e7a'};
const pic = m => m.img ? `assets/med/${encodeURIComponent(m.img)}.jpg` : 'assets/favicon.png';
const thumb = m => `<img class="thumb" src="${pic(m)}" alt="">`;
let cart = {}, category = 'All';
const rs = n => 'Rs. ' + n.toLocaleString('en-IN');
const date = d => new Date(Date.now() + d*864e5).toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'});
const card = (t, body, col = 12) => `<div class="col-xl-${col}"><div class="panel"><h2>${t}</h2>${body}</div></div>`;
const stat = (icon, v, l) => `<div class="col-6 col-xl-3"><div class="panel stat"><i>${icon}</i><div><b>${v}</b><span>${l}</span></div></div></div>`;
const table = (head, rows) => `<div class="table-responsive"><table class="table align-middle"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
const tag = m => m.stock === 0 ? '<span class="badge bg-danger">Out of stock</span>' : m.stock < m.min ? '<span class="badge bg-warning text-dark">Low stock</span>' : '<span class="badge bg-success">In stock</span>';
const list = rows => `<ul class="rows">${rows.map(([m,right]) => `<li>${thumb(m)}<span>${m.name}<small>${m.cat}</small></span>${right}</li>`).join('')}</ul>`;
const soon = () => meds.filter(m => m.days <= 60).sort((a,b) => a.days-b.days);
const expiry = () => list(soon().map(m => [m, `<span class="badge ${m.days < 10 ? 'bg-danger' : 'bg-warning text-dark'}">${m.days} days</span>`]));
let report = {days: [], top: [], recent: [], summary: {}, categories: []};
const chart = () => { const max = Math.max(1, ...report.days.map(d => d.total)), pts = report.days.map((d,i) => [30+i*96, 175-d.total/max*140]);
  return `<svg viewBox="0 0 640 210" class="chart" role="img" aria-label="Sales in the last 7 days"><polygon fill="#0b5ed71a" points="30,180 ${pts.join(' ')} 606,180"/><polyline class="draw" pathLength="1" fill="none" stroke="#0b5ed7" stroke-width="3" points="${pts.join(' ')}"/>${report.days.map((d,i) => `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="5" fill="#0b5ed7"><title>${rs(d.total)}</title></circle><text x="${pts[i][0]}" y="202" text-anchor="middle">${d.label}</text>`).join('')}</svg>`; };
const topList = () => report.top.length ? list(report.top.map(t => [meds.find(m => m.name === esc(t.name)) || {name: esc(t.name), cat: ''}, `<b>${+t.units} sold</b>`])) : '<p>No sales this month.</p>';
const recent = () => report.recent.length ? `<ul class="feed">${report.recent.map(r => `<li>Sale #${r.sale}: ${rs(+r.total)}<small>${r.date}</small></li>`).join('')}</ul>` : '<p>No sales yet.</p>';
const donut = () => { const n = meds.length, out = meds.filter(m => !m.stock).length, low = meds.filter(m => m.stock && m.stock < m.min).length; let at = 25;
  const parts = [['In stock',n-out-low,'#0b5ed7'],['Low stock',low,'#f5a623'],['Out of stock',out,'#e53935']];
  const arcs = parts.map(([,v,c]) => { const p = v/n*100, a = `<circle r="15.9" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${at}"/>`; at -= p; return a; }).join('');
  return `<div class="donut"><svg viewBox="0 0 42 42">${arcs}<text x="21" y="23" text-anchor="middle">${Math.round((n-out-low)/n*100)}%</text></svg><ul>${parts.map(([l,v,c]) => `<li><em style="background:${c}"></em>${l}: <b>${v}</b></li>`).join('')}</ul></div>`; };
const tiles = sell => `<div class="chips">${['All',...Object.keys(colors)].map(c => `<button class="${c === category ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div><div class="grid">${meds.map((m,i) => category !== 'All' && m.cat !== category ? '' : `<button class="tile" data-i="${i}" data-name="${m.name.toLowerCase()}" ${sell && m.stock ? '' : sell ? 'disabled' : ''}><img src="${pic(m)}" alt=""><b>${m.name}</b><strong>${rs(m.price)}</strong><small>${m.stock} in stock</small>${tag(m)}</button>`).join('')}</div>`;
const low = () => meds.filter(m => m.stock < m.min || m.daily*14 > m.stock);
const suggest = m => Math.ceil(Math.max(m.min, m.daily*14) - m.stock);
const views = {
  dashboard: ['Dashboard', () => stat('🛒',rs(totals.today),"Today's sales") + stat('📈',rs(totals.month),'This month') + stat('💊',meds.length,'Medicines') + stat('⚠️',low().length,'Need restocking') + card('Sales overview', chart(), 8) + card('Inventory status', donut(), 4) + card('Expiring soon', expiry(), 4) + card('Top selling this month', topList(), 4) + card('Recent sales', recent(), 4)],
  medicines: ['Medicine Management', () => (canEdit ? card('Add or edit a medicine', form()) : '') + card('All medicines', tiles(false))],
  sales: ['Point of Sale', () => card('Choose medicines', tiles(true), 8) + card('Current bill', '<select id="buyer" class="form-select mb-2" aria-label="Customer"><option value="0">Walk-in customer</option></select><div id="bill"></div>', 4)],
  inventory: ['Inventory Management', () => card('Stock levels', table(['','Medicine','Category','Price','Stock','Expiry','Status'], meds.map(m => [thumb(m),m.name,m.cat,rs(m.price),m.stock,m.days === 9999 ? '-' : date(m.days),tag(m)])))],
  expiry: ['Expiry Alerts', () => card(`${soon().length} medicines expire within 60 days`, expiry())],
  purchasing: ['Purchasing Management', () => card('Suppliers', '<div id="suppliers">Loading...</div>') + card('New purchase order', '<div id="order"></div>') + card('Purchase orders', '<div id="orders"></div>')],
  customers: ['Customer Records', () => card('Add or edit a customer', '<form id="custForm" class="row g-2"><input type="hidden" name="id" value="0"><div class="col-md"><input class="form-control" name="name" placeholder="Customer name" aria-label="Customer name" required></div><div class="col-md"><input class="form-control" name="phone" placeholder="Phone number" aria-label="Phone number" required></div><div class="col-md-auto"><button class="btn btn-primary">Save customer</button></div></form>') + card('Customers', '<div id="customers">Loading...</div>') + card('Purchase history', '<div id="history">Click History beside a customer.</div>')],
  reports: ['Reports & Analytics', () => { const s = report.summary; return stat('💰', rs(+s.sales || 0), 'Sales this month') + stat('📊', rs(+s.profit || 0), 'Profit this month') + stat('🧾', +s.bills || 0, 'Bills') + stat('💊', +s.units || 0, 'Units sold') + card('Sales, last 7 days', chart(), 8) + card('Sales by category', table(['Category','Amount'], report.categories.map(c => [esc(c.name), rs(+c.amount)])), 4) + card('Top medicines', topList(), 8) + card('Export', '<a class="btn btn-primary" href="api/reports.php?format=xml">Export to XML</a>', 4); }],
  intelligence: ['Smart Recommendations', () => card('Restock to cover 14 days of sales', table(['','Medicine','Stock','Daily sales','Suggested order'], low().map(m => [thumb(m),m.name,m.stock,m.daily.toFixed(1),`<b>${suggest(m)} units</b>`])))]
};
function bill() {
  const ids = Object.keys(cart), total = ids.reduce((s,i) => s + cart[i]*meds[i].price, 0);
  $('#bill').html(table(['Item','Qty','Amount'], ids.map(i => [meds[i].name, `<button class="qty" data-i="${i}" data-d="-1">−</button> ${cart[i]} <button class="qty" data-i="${i}" data-d="1">+</button>`, rs(cart[i]*meds[i].price)])) + `<div class="total">Total <b>${rs(total)}</b></div><button id="pay" class="btn btn-primary w-100" ${ids.length ? '' : 'disabled'}>Complete sale</button>`);
}
function add(i, d) { const q = Math.min((cart[i] || 0) + d, meds[i].stock); if (q > 0) cart[i] = q; else delete cart[i]; bill(); }
function filter() { const q = $('#search').val().toLowerCase(); $('.tile').each(function () { $(this).toggle($(this).data('name').includes(q)); }); }
function show() {
  let k = location.hash.slice(1);
  if (!$(`.side a[href="#${k}"]`).length) k = 'dashboard';
  $('.side a').removeClass('on'); $(`.side a[href="#${k}"]`).addClass('on');
  $('#title').text(views[k][0]); $('#view').html(`<div class="row g-3">${views[k][1]()}</div>`);
  if (k === 'sales') bill();
  if (k === 'sales' || k === 'customers') customerList();
  if (k === 'purchasing') purchasing();
  filter();
}
$(document).on('click', '.chips button', function () { category = $(this).data('cat'); show(); })
  .on('click', '.tile', function () { const i = $(this).data('i'); if (location.hash === '#sales') add(i, 1); else if (canEdit && location.hash === '#medicines') fill(meds[i]); })
  .on('click', '.qty', function () { add($(this).data('i'), $(this).data('d')); })
  .on('click', '#pay', function () {
    $(this).prop('disabled', true);
    const items = {}; for (const i in cart) items[meds[i].id] = cart[i];
    $.post('api/sale.php', {items, customer: buyer}, null, 'json').done(r => { cart = {}; buyer = 0; load(() => $('#bill').prepend(`<div class="alert alert-success">Sale #${r.sale} saved.</div>`)); }).fail(fail);
  })
  .on('submit', '#medForm', function (e) { e.preventDefault(); $.post('api/medicines.php', $(this).serialize(), null, 'json').done(() => load()).fail(fail); })
  .on('click', '#remove', () => { if (window.confirm('Remove this medicine?')) $.post('api/medicines.php', {action: 'delete', id: $('#medForm [name=id]').val()}, null, 'json').done(() => load()).fail(fail); })
  .on('click', '#reset', () => show())
  .on('input', '#search', () => { if (!$('.tile').length && $('.side a[href="#medicines"]').length) location.hash = 'medicines'; else filter(); });
$('#today').text(date(0));
const fail = x => { alert(x.responseJSON?.message || 'Could not save. Check MySQL and import step2.sql.'); $('#pay').prop('disabled', false); };
const field = (label, name, type, col = 2) => `<div class="col-md-${col}"><label class="form-label">${label}</label><input class="form-control" name="${name}" type="${type}" ${type === 'number' ? 'min="0" step="any"' : ''} required></div>`;
const form = () => `<form id="medForm" class="row g-2 align-items-end"><input type="hidden" name="id" value="0">${field('Name','name','text',3)}<div class="col-md-2"><label class="form-label">Category</label><select class="form-select" name="category">${Object.keys(colors).map(c => `<option>${c}</option>`).join('')}</select></div>${field('Price (Rs.)','price','number')}${field('Minimum stock','min','number')}<div class="col-md-3 new">${field('Opening stock','stock','number',12)}</div><div class="col-md-3 new">${field('Expiry date','expiry','date',12)}</div><div class="col-12"><button class="btn btn-primary">Save medicine</button> <button type="button" id="reset" class="btn btn-light">Clear</button> <button type="button" id="remove" class="btn btn-outline-danger d-none">Remove</button><small class="ms-2">Click a card below to edit it.</small></div></form>`;
function fill(m) {
  const f = $('#medForm')[0];
  for (const [k, v] of Object.entries({id: m.id, name: m.name, category: m.cat, price: m.price, min: m.min})) f.elements[k].value = $('<textarea>').html(v).text();
  $('.new').hide().find('input').prop('disabled', true); $('#remove').removeClass('d-none'); f.scrollIntoView({behavior: 'smooth'});
}
function load(then) {
  $.getJSON('api/medicines.php').done(r => {
    totals = r.totals;
    meds = r.medicines.map(m => ({id: +m.id, name: esc(m.name), cat: esc(m.cat), price: +m.price, stock: +m.stock, min: +m.min, days: m.days === null ? 9999 : +m.days, daily: +m.daily, img: m.img}));
    $.getJSON('api/reports.php').done(data => { report = {...report, ...data}; show(); if (then) then(); }).fail(fail);
  }).fail(() => $('#view').html('<div class="alert alert-danger">Cannot load data. Start MySQL and import step2.sql.</div>'));
}
$(window).on('hashchange', show); load();

let suppliers = [];
const input = (name, label, type = 'text', extra = 'required') => `<input class="form-control" name="${name}" type="${type}" placeholder="${label}" aria-label="${label}" ${extra}>`;
const cols = items => items.map(x => `<div class="col-md">${x}</div>`).join('');
const select = (name, rows) => `<select class="form-select" name="${name}" aria-label="${name}" required><option value="">Choose ${name}</option>${rows.map(r => `<option value="${r.id}">${r.name}</option>`).join('')}</select>`;
function purchasing() {
  $.getJSON('api/purchases.php').done(r => {
    suppliers = r.suppliers;
    const safe = suppliers.map(s => ({id: s.id, name: esc(s.name), contact: esc(s.contact || ''), address: esc(s.address || ''), days: +s.lead_days}));
    $('#suppliers').html(`<form class="post row g-2 mb-2"><input type="hidden" name="action" value="supplier"><input type="hidden" name="id" value="0">${cols([input('name','Supplier name'), input('contact','Phone','text',''), input('address','Address','text',''), input('lead_days','Delivery days','number','min="0" value="7" required')])}<div class="col-md-auto"><button class="btn btn-primary">Save supplier</button></div></form>` + table(['Name','Phone','Address','Delivery days',''], safe.map((s,i) => [s.name, s.contact, s.address, s.days, `<button class="btn btn-sm btn-light edit" data-i="${i}">Edit</button>`])));
    $('#order').html(`<form class="post row g-2"><input type="hidden" name="action" value="order">${cols([select('supplier', safe), select('medicine', meds), input('quantity','Quantity','number','min="1" required'), input('cost','Cost per unit (Rs.)','number','min="0.01" step="0.01" required')])}<div class="col-md-auto"><button class="btn btn-primary">Place order</button></div></form>`);
    $('#orders').html(r.orders.length ? table(['PO','Date','Supplier','Medicine','Qty','Total','Status / Receive'], r.orders.map(o => [o.id, o.date, esc(o.supplier), esc(o.medicine), o.quantity, rs(+o.total), o.status === 'Received' ? '<span class="badge bg-success">Received</span>' : `<form class="post d-flex gap-1"><input type="hidden" name="action" value="receive"><input type="hidden" name="id" value="${o.id}">${input('batch','Batch no.')}${input('expiry','Expiry date','date')}<button class="btn btn-sm btn-success">Receive</button></form>`])) : '<p>No orders yet. Add a supplier, then place an order.</p>');
  }).fail(fail);
}
$(document).on('submit', '.post', function (e) {
  e.preventDefault();
  const button = $(this).find('button').prop('disabled', true);
  $.post('api/purchases.php', $(this).serialize(), null, 'json').done(() => load()).fail(x => { button.prop('disabled', false); fail(x); });
}).on('click', '.edit', function () {
  const s = suppliers[$(this).data('i')], f = $('#suppliers form')[0];
  for (const k of ['id','name','contact','address','lead_days']) f.elements[k].value = s[k] ?? '';
});

let buyer = 0, customers = [];
function customerList() {
  $.getJSON('api/customers.php').done(rows => {
    customers = rows;
    $('#buyer').append(rows.map(c => `<option value="${c.id}">${esc(c.name)} (${esc(c.phone)})</option>`).join('')).val(buyer);
    $('#customers').html(rows.length ? table(['Name','Phone','Visits','Total spent',''], rows.map((c,i) => [esc(c.name), esc(c.phone), c.visits, rs(+c.spent), `<button class="btn btn-sm btn-light cust-edit" data-i="${i}">Edit</button> <button class="btn btn-sm btn-primary cust-history" data-i="${i}">History</button>`])) : '<p>No customers yet.</p>');
  }).fail(fail);
}
$(document).on('change', '#buyer', function () { buyer = +this.value; })
  .on('submit', '#custForm', function (e) { e.preventDefault(); $.post('api/customers.php', $(this).serialize(), null, 'json').done(() => show()).fail(fail); })
  .on('click', '.cust-edit', function () { const c = customers[$(this).data('i')], f = $('#custForm')[0]; for (const k of ['id','name','phone']) f.elements[k].value = c[k]; f.scrollIntoView(); })
  .on('click', '.cust-history', function () {
    const c = customers[$(this).data('i')];
    $.getJSON('api/customers.php', {id: c.id}).done(rows => $('#history').html(`<h3 class="h6">${esc(c.name)}</h3>` + (rows.length ? table(['Sale','Date','Medicine','Qty','Amount'], rows.map(r => [r.sale, r.date, esc(r.medicine), r.quantity, rs(+r.amount)])) : '<p>No purchases yet.</p>'))).fail(fail);
  });
