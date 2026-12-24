// name|category|price|stock|min stock|days to expiry|daily sales|photo
const meds = `Panadol 500mg|Pain Relief|10|80|100|185|25|panadol
Amoxicillin 500mg|Antibiotic|50|120|60|6|8|amoxicillin
Cetirizine 10mg|Allergy|35|200|50|19|7|cetirizine
Omeprazole 20mg|Gastric|60|80|60|265|6|omeprazole
Vitamin C 500mg|Vitamins|40|150|50|9|12|vitaminc
Ibuprofen 200mg|Pain Relief|45|90|80|300|10|ibuprofen
Aspirin 75mg|Cardiac|8|300|100|400|9|aspirin
Atorvastatin 10mg|Cardiac|55|140|50|320|5|atorvastatin
Losartan 25mg|Cardiac|48|35|60|210|6|losartan
Metformin 500mg|Diabetes|15|400|150|350|20|metformin
Gliclazide 80mg|Diabetes|22|45|80|240|6|gliclazide
Azithromycin 200mg/5ml|Antibiotic|120|60|30|150|3|azithromycin
Ciprofloxacin 500mg|Antibiotic|65|25|40|90|3|ciprofloxacin
Loratadine 10mg|Allergy|28|110|40|220|4|loratadine
Montelukast 10mg|Respiratory|70|75|30|190|3|montelukast
Vicks Cough Syrup 100ml|Respiratory|380|22|25|45|3|cough
Domperidone 10mg|Gastric|12|180|60|330|8|domperidone
Jeevanee ORS Sachet|Gastric|35|500|150|500|22|ors
Multivitamin|Vitamins|25|220|60|270|6|multivitamin
Dettol Antiseptic Liquid|First Aid|290|40|15|600|2|dettol`.split('\n').map(l => { const [name,cat,price,stock,min,days,daily,img] = l.split('|'); return {name,cat,price:+price,stock:+stock,min:+min,days:+days,daily:+daily,img}; });
const colors = {'Pain Relief':'#1565c0',Antibiotic:'#00897b',Allergy:'#6a4bc4',Gastric:'#8e3a9d',Vitamins:'#e67e22',Cardiac:'#c0392b',Diabetes:'#2e7d32',Respiratory:'#0288d1','First Aid':'#546e7a'};
const pic = m => `assets/med/${m.img}.jpg`;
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
const week = [40,72,65,80,112,104,135], names = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const chart = () => `<svg viewBox="0 0 640 210" class="chart"><polygon fill="#0b5ed71a" points="30,180 ${week.map((v,i) => `${30+i*96},${175-v}`).join(' ')} 606,180"/><polyline class="draw" pathLength="1" fill="none" stroke="#0b5ed7" stroke-width="3" points="${week.map((v,i) => `${30+i*96},${175-v}`).join(' ')}"/>${week.map((v,i) => `<circle cx="${30+i*96}" cy="${175-v}" r="5" fill="#0b5ed7"><title>Rs. ${v}k</title></circle><text x="${30+i*96}" y="202" text-anchor="middle">${names[i]}</text>`).join('')}</svg>`;
const donut = () => { const n = meds.length, out = meds.filter(m => !m.stock).length, low = meds.filter(m => m.stock && m.stock < m.min).length; let at = 25;
  const parts = [['In stock',n-out-low,'#0b5ed7'],['Low stock',low,'#f5a623'],['Out of stock',out,'#e53935']];
  const arcs = parts.map(([,v,c]) => { const p = v/n*100, a = `<circle r="15.9" cx="21" cy="21" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${at}"/>`; at -= p; return a; }).join('');
  return `<div class="donut"><svg viewBox="0 0 42 42">${arcs}<text x="21" y="23" text-anchor="middle">${Math.round((n-out-low)/n*100)}%</text></svg><ul>${parts.map(([l,v,c]) => `<li><em style="background:${c}"></em>${l}: <b>${v}</b></li>`).join('')}</ul></div>`; };
const tiles = sell => `<div class="chips">${['All',...Object.keys(colors)].map(c => `<button class="${c === category ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div><div class="grid">${meds.map((m,i) => category !== 'All' && m.cat !== category ? '' : `<button class="tile" data-i="${i}" data-name="${m.name.toLowerCase()}" ${sell && m.stock ? '' : sell ? 'disabled' : ''}><img src="${pic(m)}" alt=""><b>${m.name}</b><strong>${rs(m.price)}</strong><small>${m.stock} in stock</small>${tag(m)}</button>`).join('')}</div>`;
const low = () => meds.filter(m => m.daily*14 > m.stock);
const views = {
  dashboard: ['Dashboard', () => stat('🛒','Rs. 98,750',"Today's sales") + stat('📈','Rs. 2,45,000','This month') + stat('💊',meds.length,'Medicines') + stat('⚠️',low().length,'Need restocking') + card('Sales overview', chart(), 8) + card('Inventory status', donut(), 4) + card('Expiring soon', expiry(), 4) + card('Top selling', list([...meds].sort((a,b) => b.daily-a.daily).slice(0,5).map(m => [m, `<b>${m.daily}/day</b>`])), 4) + card('Recent activity', '<ul class="feed"><li>New sale completed<small>2 min ago</small></li><li>Stock updated<small>5 min ago</small></li><li>Purchase order placed<small>10 min ago</small></li></ul>', 4)],
  medicines: ['Medicine Management', () => card('All medicines', tiles(false))],
  sales: ['Point of Sale', () => card('Choose medicines', tiles(true), 8) + card('Current bill', '<div id="bill"></div>', 4)],
  inventory: ['Inventory Management', () => card('Stock levels', table(['','Medicine','Category','Price','Stock','Expiry','Status'], meds.map(m => [thumb(m),m.name,m.cat,rs(m.price),m.stock,date(m.days),tag(m)])))],
  expiry: ['Expiry Alerts', () => card(`${soon().length} medicines expire within 60 days`, expiry())],
  purchasing: ['Purchasing Management', () => card('Purchase orders', table(['PO #','Supplier','Status','Total'], [['PO-001','HealthCare Ltd.','<span class="badge bg-warning text-dark">Pending</span>',rs(25000)],['PO-002','MediPlus Co.','<span class="badge bg-success">Received</span>',rs(18500)],['PO-003','Pharma Traders','<span class="badge bg-success">Received</span>',rs(32700)]]))],
  reports: ['Reports & Analytics', () => stat('💰','Rs. 2,45,000','Total sales') + stat('📊','Rs. 1,20,000','Profit') + stat('🚀','38%','Growth') + stat('🧾','312','Bills') + card('Sales trend', chart(), 8) + card('Stock health', donut(), 4)],
  intelligence: ['Smart Recommendations', () => card('Restock to cover 14 days of sales', table(['','Medicine','Stock','Daily sales','Suggested order'], low().map(m => [thumb(m),m.name,m.stock,m.daily,`<b>${m.daily*14-m.stock} units</b>`])))]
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
  filter();
}
$(document).on('click', '.chips button', function () { category = $(this).data('cat'); show(); })
  .on('click', '.tile', function () { if (location.hash === '#sales') add($(this).data('i'), 1); })
  .on('click', '.qty', function () { add($(this).data('i'), $(this).data('d')); })
  .on('click', '#pay', () => { for (const i in cart) meds[i].stock -= cart[i]; cart = {}; show(); $('#bill').prepend('<div class="alert alert-success">Sale completed.</div>'); })
  .on('input', '#search', () => { if (!$('.tile').length && $('.side a[href="#medicines"]').length) location.hash = 'medicines'; else filter(); });
$('#today').text(date(0));
$(window).on('hashchange', show); show();
