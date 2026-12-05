const STORAGE_KEY = 'partsdesk-inventory-v1';
const starterItems = [
  { id: 'p-001', name: 'Arduino Uno R3', detail: 'ATmega328P · 5V development board', sku: 'DEV-ARD-001', category: 'Microcontrollers', quantity: 24, reorderPoint: 8, location: 'Shelf A1', cost: 27.50 },
  { id: 'p-002', name: 'Raspberry Pi 4 Model B', detail: '4GB RAM · single-board computer', sku: 'SBC-RPI-004', category: 'Microcontrollers', quantity: 3, reorderPoint: 5, location: 'Shelf A2', cost: 55.00 },
  { id: 'p-003', name: 'Resistor Kit ¼W', detail: '600 pcs · assorted values', sku: 'PAS-RES-014', category: 'Passives', quantity: 12, reorderPoint: 5, location: 'Bin B3', cost: 8.99 },
  { id: 'p-004', name: 'Capacitor 100µF', detail: 'Electrolytic · 25V · radial', sku: 'PAS-CAP-100', category: 'Passives', quantity: 0, reorderPoint: 10, location: 'Bin B4', cost: 0.12 },
  { id: 'p-005', name: 'SG90 Micro Servo', detail: '9g · 180° rotation', sku: 'ACT-SG90-01', category: 'Motors & Actuators', quantity: 18, reorderPoint: 6, location: 'Shelf C1', cost: 4.25 },
  { id: 'p-006', name: 'HC-SR04 Ultrasonic Sensor', detail: '2–400cm · 5V compatible', sku: 'SNS-HCSR04', category: 'Sensors', quantity: 7, reorderPoint: 5, location: 'Shelf C2', cost: 3.80 },
  { id: 'p-007', name: 'Breadboard 830 tie-points', detail: 'Solderless · 2 power rails', sku: 'PRO-BRD-830', category: 'Prototyping', quantity: 42, reorderPoint: 10, location: 'Drawer D1', cost: 6.50 },
  { id: 'p-008', name: 'Jumper Wire Set', detail: '120 pcs · M-M, M-F, F-F', sku: 'PRO-JMP-120', category: 'Prototyping', quantity: 4, reorderPoint: 8, location: 'Drawer D2', cost: 5.99 },
  { id: 'p-009', name: 'ESP32 DevKit V1', detail: 'Wi-Fi + Bluetooth · 30-pin', sku: 'DEV-ESP-032', category: 'Microcontrollers', quantity: 16, reorderPoint: 5, location: 'Shelf A1', cost: 9.75 },
  { id: 'p-010', name: 'Tactile Push Button', detail: '6×6mm · through-hole · 10 pcs', sku: 'PAS-SWT-006', category: 'Passives', quantity: 2, reorderPoint: 10, location: 'Bin B2', cost: 0.18 }
];

let items = loadItems();
const $ = (selector) => document.querySelector(selector);
const body = $('#inventory-body');
const formatMoney = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
const stockStatus = (item) => item.quantity === 0 ? 'out-of-stock' : item.quantity <= item.reorderPoint ? 'low-stock' : 'in-stock';

function loadItems() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : starterItems;
  } catch { return starterItems; }
}
function saveItems() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  catch { showToast('Could not save changes in this browser.'); }
}
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function render() {
  const query = $('#search').value.trim().toLowerCase();
  const category = $('#category-filter').value;
  const status = $('#status-filter').value;
  const filtered = items.filter((item) => {
    const matchesText = [item.name, item.detail, item.sku, item.category, item.location].some((value) => String(value || '').toLowerCase().includes(query));
    return matchesText && (category === 'all' || item.category === category) && (status === 'all' || stockStatus(item) === status);
  });
  const units = items.reduce((sum, item) => sum + Number(item.quantity), 0);
  $('#stat-components').textContent = items.length.toLocaleString();
  $('#stat-units').textContent = units.toLocaleString();
  $('#stat-low').textContent = items.filter((item) => stockStatus(item) === 'low-stock').length;
  $('#stat-out').textContent = items.filter((item) => stockStatus(item) === 'out-of-stock').length;
  $('#nav-count').textContent = items.length;
  $('#heading-count').textContent = items.length;
  $('#result-count').textContent = `Showing ${filtered.length} of ${items.length} component${items.length === 1 ? '' : 's'}`;
  $('#empty-state').hidden = filtered.length > 0;
  body.innerHTML = filtered.map((item) => {
    const statusClass = stockStatus(item);
    const initials = item.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
    return `<tr><td><div class="component-cell"><span class="component-icon ${iconColor(item.category)}">${escapeHTML(initials)}</span><span class="component-copy"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.detail || item.category)}</small></span></div></td><td><span class="sku">${escapeHTML(item.sku)}</span></td><td><span class="category-pill">${escapeHTML(item.category)}</span></td><td><span class="stock-badge ${statusClass}"><i></i>${Number(item.quantity).toLocaleString()} <span>${statusLabel(statusClass)}</span></span></td><td><span class="location">⌖ &nbsp;${escapeHTML(item.location || '—')}</span></td><td class="cost">${formatMoney(item.cost)}</td><td><button class="row-menu" data-item-id="${escapeHTML(item.id)}" aria-label="Actions for ${escapeHTML(item.name)}" title="Remove component">···</button></td></tr>`;
  }).join('');
  body.querySelectorAll('.row-menu').forEach((button) => button.addEventListener('click', () => removeItem(button.dataset.itemId)));
  refreshCategories();
}
function statusLabel(status) { return status === 'out-of-stock' ? 'Out of stock' : status === 'low-stock' ? 'Low stock' : 'In stock'; }
function iconColor(category) {
  const colors = { Microcontrollers: 'icon-lavender', Passives: 'icon-blue', 'Motors & Actuators': 'icon-orange', Sensors: 'icon-green', Prototyping: 'icon-yellow' };
  return colors[category] || 'icon-lavender';
}
function refreshCategories() {
  const select = $('#category-filter');
  const selected = select.value;
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))].sort();
  select.innerHTML = '<option value="all">All categories</option>' + categories.map((name) => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
  select.value = categories.includes(selected) ? selected : 'all';
  $('#category-options').innerHTML = categories.map((name) => `<option value="${escapeHTML(name)}"></option>`).join('');
}
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible');
  window.clearTimeout(showToast.timeout); showToast.timeout = window.setTimeout(() => toast.classList.remove('visible'), 2800);
}
function openModal() {
  $('#modal-backdrop').hidden = false;
  document.body.classList.add('modal-open');
  window.setTimeout(() => $('#item-form [name="name"]').focus(), 30);
}
function closeModal() {
  $('#modal-backdrop').hidden = true; document.body.classList.remove('modal-open');
  $('#item-form').reset(); $('#item-form [name="quantity"]').value = '0'; $('#item-form [name="reorderPoint"]').value = '5'; $('#item-form [name="cost"]').value = '0.00'; $('#form-error').hidden = true;
  $('#add-item').focus();
}
function removeItem(id) {
  const item = items.find((entry) => entry.id === id);
  if (!item || !window.confirm(`Remove “${item.name}” from your inventory?`)) return;
  items = items.filter((entry) => entry.id !== id); saveItems(); render(); showToast('Component removed from inventory.');
}

$('#search').addEventListener('input', render);
$('#category-filter').addEventListener('change', render);
$('#status-filter').addEventListener('change', render);
$('#add-item').addEventListener('click', openModal);
$('#close-modal').addEventListener('click', closeModal);
$('#cancel-modal').addEventListener('click', closeModal);
$('#modal-backdrop').addEventListener('click', (event) => { if (event.target === $('#modal-backdrop')) closeModal(); });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('#modal-backdrop').hidden) closeModal();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#search').focus(); }
});
$('#item-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const sku = String(form.get('sku')).trim();
  if (items.some((item) => item.sku.toLowerCase() === sku.toLowerCase())) {
    $('#form-error').textContent = 'That SKU is already in your inventory. Please use a unique SKU.';
    $('#form-error').hidden = false; return;
  }
  items.unshift({ id: `p-${crypto.randomUUID ? crypto.randomUUID() : Date.now()}`, name: String(form.get('name')).trim(), detail: '', sku, category: String(form.get('category')).trim(), quantity: Number(form.get('quantity')), reorderPoint: Number(form.get('reorderPoint')) || 0, location: String(form.get('location')).trim(), cost: Number(form.get('cost')) || 0 });
  saveItems(); closeModal(); render(); showToast('Component added to your inventory.');
});
$('#clear-filters').addEventListener('click', () => { $('#search').value = ''; $('#category-filter').value = 'all'; $('#status-filter').value = 'all'; render(); });
$('#export-csv').addEventListener('click', () => {
  const headers = ['Name', 'SKU', 'Category', 'Quantity', 'Reorder point', 'Status', 'Location', 'Unit cost'];
  const rows = items.map((item) => [item.name, item.sku, item.category, item.quantity, item.reorderPoint, statusLabel(stockStatus(item)), item.location, Number(item.cost).toFixed(2)]);
  const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' })); link.download = 'partsdesk-inventory.csv'; link.click(); URL.revokeObjectURL(link.href); showToast('Inventory exported as CSV.');
});
$('#menu-toggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', (event) => {
  if (link.dataset.view !== 'inventory') { event.preventDefault(); showToast(`${link.textContent.trim()} view is coming soon.`); }
  document.querySelectorAll('.nav-link').forEach((entry) => entry.classList.remove('active')); link.classList.add('active'); $('#sidebar').classList.remove('open');
}));
$('#current-date').textContent = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(new Date()).toUpperCase();
render();
