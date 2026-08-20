/**
 * Main Application Logic for Ahmad Gate Shop (احمد گیٹ شاپ)
 * POS, Udhaar Khata, Cashbook, Stock & Financial Analytics
 */

// State
let currentTab = 'dashboard';
let cart = [];
let salesChartInstance = null;
let categoryChartInstance = null;

// DOM Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  initUI();
  renderDashboard();
  setupEventListeners();
  updateClock();
  setInterval(updateClock, 1000);
});

function updateClock() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateStr = now.toLocaleDateString('ur-PK', options);
  const timeStr = now.toLocaleTimeString('ur-PK');
  const clockEl = document.getElementById('liveClock');
  if (clockEl) {
    clockEl.innerText = `${dateStr} | ${timeStr}`;
  }
}

function initUI() {
  const settings = window.posDB.getSettings();
  document.querySelectorAll('.company-name-urdu').forEach(el => el.innerText = settings.companyNameUrdu);
  document.querySelectorAll('.company-name-eng').forEach(el => el.innerText = settings.companyNameEng);
  document.querySelectorAll('.company-phone').forEach(el => el.innerText = settings.phone || '');
  document.querySelectorAll('.company-address').forEach(el => el.innerText = settings.address || '');
  document.querySelectorAll('.company-tagline').forEach(el => el.innerText = settings.tagline || '');
  
  // Set default dates to today
  const today = new Date().toISOString().split('T')[0];
  const dateInputs = ['saleDate', 'expenseDate', 'cbDate', 'reportMonth'];
  dateInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (id === 'reportMonth') {
        el.value = today.slice(0, 7); // YYYY-MM
      } else {
        el.value = today;
      }
    }
  });
}

function setupEventListeners() {
  // Navigation
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = btn.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  // Modal Close buttons
  document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', () => {
      closeAllModals();
    });
  });

  // Backdrop click
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-backdrop')) {
      closeAllModals();
    }
  });
}

function toggleMobileSidebar() {
  const drawer = document.getElementById('mobileSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (drawer && backdrop) {
    if (drawer.classList.contains('drawer-open')) {
      closeMobileSidebar();
    } else {
      drawer.classList.remove('drawer-closed');
      drawer.classList.add('drawer-open');
      backdrop.classList.remove('hidden');
    }
  }
}

function closeMobileSidebar() {
  const drawer = document.getElementById('mobileSidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  if (drawer) {
    drawer.classList.remove('drawer-open');
    drawer.classList.add('drawer-closed');
  }
  if (backdrop) {
    backdrop.classList.add('hidden');
  }
}

function switchTab(tabId) {
  currentTab = tabId;
  closeMobileSidebar();

  document.querySelectorAll('.tab-content').forEach(tab => {
    tab.classList.add('hidden');
  });

  const activeTabEl = document.getElementById(`tab-${tabId}`);
  if (activeTabEl) {
    activeTabEl.classList.remove('hidden');
    activeTabEl.classList.add('animate-fade-in');
  }

  // Update Desktop nav active states
  document.querySelectorAll('[data-tab]').forEach(btn => {
    if (btn.getAttribute('data-tab') === tabId) {
      btn.classList.add('bg-cyan-700', 'text-white', 'font-bold');
      btn.classList.remove('text-slate-200', 'hover:bg-cyan-800');
    } else {
      btn.classList.remove('bg-cyan-700', 'text-white', 'font-bold');
      btn.classList.add('text-slate-200', 'hover:bg-cyan-800');
    }
  });

  // Update Mobile bottom nav active states
  document.querySelectorAll('[data-mobile-tab]').forEach(btn => {
    if (btn.getAttribute('data-mobile-tab') === tabId) {
      btn.classList.add('active', 'text-cyan-400');
      btn.classList.remove('text-slate-400');
    } else {
      btn.classList.remove('active', 'text-cyan-400');
      btn.classList.add('text-slate-400');
    }
  });

  // Scroll to top on tab switch
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Render specific tab data
  if (tabId === 'dashboard') renderDashboard();
  if (tabId === 'pos') renderPOS();
  if (tabId === 'cashbook') renderCashBook();
  if (tabId === 'customers') renderCustomers();
  if (tabId === 'stock') renderStock();
  if (tabId === 'reports') renderReports();
  if (tabId === 'settings') renderSettings();
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}

function openModal(modalId) {
  closeAllModals();
  const m = document.getElementById(modalId);
  if (m) m.classList.remove('hidden');
}

// ==========================================
// 1. DASHBOARD LOGIC
// ==========================================
function renderDashboard() {
  const today = new Date().toISOString().split('T')[0];
  const currentMonth = today.slice(0, 7);

  const sales = window.posDB.getSales();
  const expenses = window.posDB.getExpenses();
  const cashbook = window.posDB.getCashbook();
  const customers = window.posDB.getCustomers();
  const items = window.posDB.getItems();

  // Today calculations
  const todaySales = sales.filter(s => s.date === today);
  const todaySalesTotal = todaySales.reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);
  const todayCashFromSales = todaySales.reduce((sum, s) => sum + Number(s.paidAmount || 0), 0);

  const todayCashInEntries = cashbook.filter(c => c.date === today && c.type === 'IN');
  const todayKhataRecovery = todayCashInEntries.reduce((sum, c) => sum + Number(c.amount || 0), 0);

  const todayTotalIncome = todayCashFromSales + todayKhataRecovery;

  const todayExpensesList = expenses.filter(e => e.date === today);
  const todayExpensesTotal = todayExpensesList.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  // Total Market Udhaar (All customers' current balance)
  const totalMarketUdhaar = customers.reduce((sum, c) => sum + Number(c.previousBalance || 0), 0);

  // Current Month Calculations
  const monthSales = sales.filter(s => (s.date || '').startsWith(currentMonth));
  const monthSalesTotal = monthSales.reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);

  const monthExpenses = expenses.filter(e => (e.date || '').startsWith(currentMonth));
  const monthExpensesTotal = monthExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const monthNetProfit = monthSalesTotal - monthExpensesTotal;

  // Update Dashboard Counters
  setElementText('dashTodaySales', formatNumber(todaySalesTotal) + ' روپے');
  setElementText('dashTodayIncome', formatNumber(todayTotalIncome) + ' روپے');
  setElementText('dashTodayExpenses', formatNumber(todayExpensesTotal) + ' روپے');
  setElementText('dashTotalUdhaar', formatNumber(totalMarketUdhaar) + ' روپے');
  setElementText('dashMonthSales', formatNumber(monthSalesTotal) + ' روپے');
  setElementText('dashMonthProfit', formatNumber(monthNetProfit) + ' روپے');

  // Low stock warning count
  const lowStockItems = items.filter(i => Number(i.stock) <= Number(i.minStock));
  setElementText('dashLowStockCount', lowStockItems.length);

  // Recent Sales Table (Last 6)
  const recentSalesTbody = document.getElementById('dashRecentSalesTbody');
  if (recentSalesTbody) {
    if (sales.length === 0) {
      recentSalesTbody.innerHTML = `
        <tr>
          <td colspan="7" class="p-8 text-center text-slate-400">
            <div class="text-3xl mb-1">📝</div>
            <p class="font-bold text-slate-600">ابھی تک کوئی سیلز کا اندراج نہیں ہوا</p>
            <p class="text-xs text-slate-400 mt-1">اوپر "+ نیا بل (POS)" پر کلک کر کے پہلا بل بنائیں</p>
          </td>
        </tr>`;
    } else {
      recentSalesTbody.innerHTML = sales.slice(0, 6).map(s => {
        let paymentBadge = `<span class="px-2 py-0.5 rounded text-xs badge-cash">مکمل نقد</span>`;
        if (s.paymentType === 'udhaar') {
          paymentBadge = `<span class="px-2 py-0.5 rounded text-xs badge-udhaar">مکمل ادھار</span>`;
        } else if (s.paymentType === 'partial') {
          paymentBadge = `<span class="px-2 py-0.5 rounded text-xs badge-partial">بقایا: ${formatNumber(s.dueAmount)}</span>`;
        }
        return `
          <tr class="border-b hover:bg-slate-50 text-sm">
            <td class="p-3 font-semibold text-cyan-800">${s.id}</td>
            <td class="p-3">${s.date}</td>
            <td class="p-3 font-medium">${s.customerName}</td>
            <td class="p-3 font-bold text-slate-800">${formatNumber(s.grandTotal)} روپے</td>
            <td class="p-3 text-emerald-600 font-semibold">${formatNumber(s.paidAmount)} روپے</td>
            <td class="p-3">${paymentBadge}</td>
            <td class="p-3 text-left">
              <button onclick="viewAndPrintInvoice('${s.id}')" class="px-2 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-800 rounded text-xs transition">
                🖨️ رسید / پرنٹ
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }
  }
}

// ==========================================
// 2. POS & NEW SALE LOGIC
// ==========================================
function renderPOS() {
  populateCustomerDropdown();
  renderPOSItemsGrid();
  renderCart();
}

function populateCustomerDropdown() {
  const customers = window.posDB.getCustomers();
  const select = document.getElementById('saleCustomerSelect');
  if (!select) return;

  if (customers.length === 0) {
    select.innerHTML = `
      <option value="CUST-WALKIN">عام گاہک (نقد خریدار)</option>
    `;
  } else {
    select.innerHTML = `
      <option value="CUST-WALKIN">عام گاہک (نقد خریدار)</option>
      ` + customers.map(c => {
      const balText = Number(c.previousBalance) > 0 ? ` (سابقہ بقایا: ${formatNumber(c.previousBalance)} روپے)` : '';
      return `<option value="${c.id}">${c.name} - ${c.phone}${balText}</option>`;
    }).join('');
  }

  select.addEventListener('change', updateCustomerInfoInPOS);
  updateCustomerInfoInPOS();
}

function updateCustomerInfoInPOS() {
  const custId = document.getElementById('saleCustomerSelect')?.value;
  const customers = window.posDB.getCustomers();
  const infoEl = document.getElementById('posCustomerPrevBalInfo');
  if (!infoEl) return;

  if (!custId || custId === 'CUST-WALKIN') {
    infoEl.innerHTML = `<span class="text-slate-500 font-medium">✓ واک اِن کاؤنٹر کسٹمر (نقد بل)</span>`;
    return;
  }

  const cust = customers.find(c => c.id === custId);
  if (cust) {
    if (Number(cust.previousBalance) > 0) {
      infoEl.innerHTML = `<span class="text-red-600 font-bold">⚠️ اس گاہک کا سابقہ بقایا ادھار: ${formatNumber(cust.previousBalance)} روپے</span>`;
    } else {
      infoEl.innerHTML = `<span class="text-green-600 font-medium">✓ اس گاہک پر کوئی پرانا ادھار نہیں ہے</span>`;
    }
  }
}

let activePosCategory = 'ALL';
function filterPOSCategory(category) {
  activePosCategory = category;
  document.querySelectorAll('.pos-cat-btn').forEach(btn => {
    if (btn.getAttribute('data-cat') === category) {
      btn.classList.add('bg-cyan-700', 'text-white');
      btn.classList.remove('bg-slate-100', 'text-slate-700');
    } else {
      btn.classList.remove('bg-cyan-700', 'text-white');
      btn.classList.add('bg-slate-100', 'text-slate-700');
    }
  });
  renderPOSItemsGrid();
}

function renderPOSItemsGrid() {
  const grid = document.getElementById('posItemsGrid');
  if (!grid) return;
  const search = (document.getElementById('posItemSearch')?.value || '').toLowerCase();
  let items = window.posDB.getItems();

  if (activePosCategory !== 'ALL') {
    items = items.filter(i => (i.category || '').includes(activePosCategory));
  }
  if (search.trim()) {
    items = items.filter(i => i.name.toLowerCase().includes(search) || (i.description && i.description.toLowerCase().includes(search)));
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full p-8 text-center bg-white rounded-xl border border-dashed border-slate-300">
        <div class="text-4xl mb-2">📦</div>
        <h4 class="font-bold text-slate-700 text-base mb-1">کوئی آئٹم موجود نہیں ہے</h4>
        <p class="text-xs text-slate-500 mb-3">بل بنانے کے لیے پہلے دکان کا سامان شامل کریں</p>
        <button onclick="openAddProductModal()" class="px-4 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold transition shadow">
          + نیا آئٹم شامل کریں
        </button>
      </div>
    `;
    return;
  }

  grid.innerHTML = items.map(item => {
    const isLow = Number(item.stock) <= Number(item.minStock);
    return `
      <div onclick="addToCart('${item.id}')" class="bg-white border rounded-xl p-3 shadow-sm hover:shadow-md hover:border-cyan-500 cursor-pointer transition flex flex-col justify-between relative group">
        <div>
          <div class="flex justify-between items-start mb-1">
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">${item.category}</span>
            <span class="text-xs font-bold px-2 py-0.5 rounded ${isLow ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}">
              اسٹاک: ${item.stock} ${item.unit}
            </span>
          </div>
          <h4 class="font-bold text-slate-800 text-sm mb-1 group-hover:text-cyan-700 leading-snug">${item.name}</h4>
          <p class="text-xs text-slate-500 mb-2">${item.description || ''}</p>
        </div>
        <div class="flex justify-between items-center pt-2 border-t mt-2">
          <span class="text-base font-extrabold text-cyan-800">${formatNumber(item.salePrice)} روپے <span class="text-xs font-normal text-slate-500">/ ${item.unit}</span></span>
          <button class="bg-cyan-600 group-hover:bg-cyan-700 text-white rounded-lg p-1.5 text-xs px-2.5 flex items-center gap-1 shadow">
            <span>+ شامل کریں</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function addToCart(itemId) {
  const items = window.posDB.getItems();
  const item = items.find(i => i.id === itemId);
  if (!item) return;

  const existing = cart.find(c => c.itemId === itemId);
  if (existing) {
    existing.qty += 1;
    existing.total = existing.qty * existing.price;
  } else {
    cart.push({
      itemId: item.id,
      name: item.name,
      unit: item.unit,
      price: Number(item.salePrice),
      qty: 1,
      total: Number(item.salePrice)
    });
  }
  renderCart();
}

function updateCartQty(index, newQty) {
  const qty = Math.max(0.1, Number(newQty) || 0);
  if (cart[index]) {
    cart[index].qty = qty;
    cart[index].total = qty * cart[index].price;
    renderCart();
  }
}

function updateCartPrice(index, newPrice) {
  const price = Math.max(0, Number(newPrice) || 0);
  if (cart[index]) {
    cart[index].price = price;
    cart[index].total = cart[index].qty * price;
    renderCart();
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

function clearCart() {
  if (cart.length > 0 && confirm('کیا آپ واقعی اس بل کا سارا سامان صاف کرنا چاہتے ہیں؟')) {
    cart = [];
    renderCart();
  }
}

function renderCart() {
  const tbody = document.getElementById('cartTbody');
  const subtotalEl = document.getElementById('cartSubtotal');
  const grandTotalEl = document.getElementById('cartGrandTotal');
  const paidInput = document.getElementById('cartPaidAmount');
  const dueEl = document.getElementById('cartDueAmount');
  const discountInput = document.getElementById('cartDiscount');

  if (!tbody) return;

  if (cart.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-400">بل میں کوئی آئٹم شامل نہیں ہے۔ دائیں طرف سے کلک کریں!</td></tr>`;
    if (subtotalEl) subtotalEl.innerText = '0 روپے';
    if (grandTotalEl) grandTotalEl.innerText = '0 روپے';
    if (dueEl) dueEl.innerText = '0 روپے';
    return;
  }

  tbody.innerHTML = cart.map((c, idx) => `
    <tr class="border-b text-sm">
      <td class="p-2">
        <div class="font-bold text-slate-800">${c.name}</div>
        <div class="text-xs text-slate-500">${c.unit}</div>
      </td>
      <td class="p-2 w-24">
        <input type="number" step="any" min="0.1" value="${c.qty}" onchange="updateCartQty(${idx}, this.value)" 
          class="w-full border rounded px-2 py-1 text-center font-bold text-slate-700 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-500">
      </td>
      <td class="p-2 w-28">
        <input type="number" min="0" value="${c.price}" onchange="updateCartPrice(${idx}, this.value)" 
          class="w-full border rounded px-2 py-1 text-center font-bold text-slate-700 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-cyan-500">
      </td>
      <td class="p-2 text-center font-bold text-cyan-800">${formatNumber(c.total)}</td>
      <td class="p-2 text-center">
        <button onclick="removeFromCart(${idx})" class="text-red-500 hover:text-red-700 p-1 font-bold">✕</button>
      </td>
    </tr>
  `).join('');

  const subtotal = cart.reduce((sum, c) => sum + c.total, 0);
  const discount = Math.max(0, Number(discountInput?.value || 0));
  const grandTotal = Math.max(0, subtotal - discount);

  if (subtotalEl) subtotalEl.innerText = formatNumber(subtotal) + ' روپے';
  if (grandTotalEl) grandTotalEl.innerText = formatNumber(grandTotal) + ' روپے';

  // If user hasn't typed a custom paid amount, default to grandTotal (Full cash) or keep user input
  let paid = Number(paidInput?.value);
  if (isNaN(paid) || paidInput.dataset.manual !== 'true') {
    paid = grandTotal;
    if (paidInput) paidInput.value = paid;
  }

  const due = Math.max(0, grandTotal - paid);
  if (dueEl) {
    dueEl.innerText = formatNumber(due) + ' روپے';
    if (due > 0) {
      dueEl.classList.add('text-red-600', 'font-extrabold');
      dueEl.classList.remove('text-slate-700');
    } else {
      dueEl.classList.remove('text-red-600');
      dueEl.classList.add('text-slate-700');
    }
  }
}

function onPaidAmountInput() {
  const paidInput = document.getElementById('cartPaidAmount');
  if (paidInput) paidInput.dataset.manual = 'true';
  renderCart();
}

function setPaymentQuick(type) {
  const subtotal = cart.reduce((sum, c) => sum + c.total, 0);
  const discount = Math.max(0, Number(document.getElementById('cartDiscount')?.value || 0));
  const grandTotal = Math.max(0, subtotal - discount);
  const paidInput = document.getElementById('cartPaidAmount');

  if (type === 'full-cash') {
    if (paidInput) {
      paidInput.dataset.manual = 'true';
      paidInput.value = grandTotal;
    }
  } else if (type === 'full-udhaar') {
    if (paidInput) {
      paidInput.dataset.manual = 'true';
      paidInput.value = 0;
    }
  }
  renderCart();
}

function submitNewSale() {
  if (cart.length === 0) {
    alert('برائے مہربانی پہلے بل میں کوئی سامان / آئٹم شامل کریں!');
    return;
  }

  const custId = document.getElementById('saleCustomerSelect')?.value;
  const customers = window.posDB.getCustomers();

  let cust = { name: 'عام گاہک (نقد خریدار)', phone: '0300-0000000', id: 'CUST-WALKIN' };
  if (custId && custId !== 'CUST-WALKIN') {
    const found = customers.find(c => c.id === custId);
    if (found) cust = found;
  }

  const subtotal = cart.reduce((sum, c) => sum + c.total, 0);
  const discount = Math.max(0, Number(document.getElementById('cartDiscount')?.value || 0));
  const grandTotal = Math.max(0, subtotal - discount);
  const paidAmount = Math.max(0, Number(document.getElementById('cartPaidAmount')?.value || 0));
  const dueAmount = Math.max(0, grandTotal - paidAmount);
  const saleDate = document.getElementById('saleDate')?.value || new Date().toISOString().split('T')[0];
  const saleNotes = document.getElementById('saleNotes')?.value || '';

  if (dueAmount > 0 && cust.id === 'CUST-WALKIN') {
    if (!confirm('آپ بقایا ادھار رکھ رہے ہیں لیکن کوئی رجسٹرڈ گاہک منتخب نہیں ہے۔ کیا آپ اسی عام گاہک کے نام پر بل بنانا چاہتے ہیں؟')) {
      return;
    }
  }

  let paymentType = 'cash';
  if (dueAmount >= grandTotal) {
    paymentType = 'udhaar';
  } else if (dueAmount > 0) {
    paymentType = 'partial';
  }

  const newSale = {
    date: saleDate,
    customerId: cust.id,
    customerName: cust.name,
    customerPhone: cust.phone,
    items: [...cart],
    subtotal,
    discount,
    grandTotal,
    paidAmount,
    dueAmount,
    paymentType,
    notes: saleNotes
  };

  const savedSale = window.posDB.addSale(newSale);

  // Reset Cart
  cart = [];
  document.getElementById('cartDiscount').value = 0;
  document.getElementById('cartPaidAmount').value = 0;
  document.getElementById('cartPaidAmount').dataset.manual = 'false';
  document.getElementById('saleNotes').value = '';

  // Show Invoice Modal
  viewAndPrintInvoice(savedSale.id);
  renderDashboard();
}

// ==========================================
// 3. INVOICE & PRINT MODAL
// ==========================================
function viewAndPrintInvoice(saleId) {
  const sales = window.posDB.getSales();
  const sale = sales.find(s => s.id === saleId);
  if (!sale) return;

  const settings = window.posDB.getSettings();
  const customers = window.posDB.getCustomers();
  const cust = customers.find(c => c.id === sale.customerId);

  const prevBal = cust ? Number(cust.previousBalance || 0) : 0;
  const netCustomerTotalDue = prevBal;

  const invoiceContainer = document.getElementById('printableArea');
  if (!invoiceContainer) return;

  let paymentStatusUrdu = 'مکمل نقد ادائیگی (Paid)';
  if (sale.paymentType === 'udhaar') paymentStatusUrdu = 'مکمل ادھار کھاتہ (Unpaid)';
  if (sale.paymentType === 'partial') paymentStatusUrdu = `جزوی نقد وصولی (بقایا: ${formatNumber(sale.dueAmount)} روپے)`;

  invoiceContainer.innerHTML = `
    <div class="max-w-3xl mx-auto bg-white p-6 border rounded-xl text-slate-800 font-sans print:border-0 print:p-2" dir="rtl">
      <!-- Invoice Header -->
      <div class="flex justify-between items-start border-b pb-4 mb-4">
        <div>
          <h2 class="text-2xl font-black text-cyan-800 urdu-text leading-tight">${settings.companyNameUrdu}</h2>
          <div class="text-sm font-semibold text-slate-600">${settings.companyNameEng}</div>
          <div class="text-xs text-slate-500 mt-1">${settings.tagline}</div>
          <div class="text-xs text-slate-600 font-medium mt-1">📍 ${settings.address} | 📞 ${settings.phone}</div>
        </div>
        <div class="text-left" dir="ltr">
          <div class="text-xl font-extrabold text-cyan-900">INVOICE / بل</div>
          <div class="text-sm font-bold text-slate-700">بل نمبر: <span class="text-cyan-700">${sale.id}</span></div>
          <div class="text-xs text-slate-500">تاریخ: ${sale.date}</div>
          <div class="mt-1"><span class="px-2 py-0.5 bg-slate-100 border rounded text-xs font-bold text-slate-700">${paymentStatusUrdu}</span></div>
        </div>
      </div>

      <!-- Customer Info -->
      <div class="bg-slate-50 border rounded-lg p-3 mb-4 flex justify-between items-center text-sm">
        <div>
          <span class="text-xs text-slate-500 font-bold block">گاہک / کسٹمر کی تفصیل:</span>
          <span class="font-bold text-base text-slate-800">${sale.customerName}</span>
          <span class="text-xs text-slate-600 block">فون: ${sale.customerPhone}</span>
        </div>
        ${sale.notes ? `<div class="text-xs bg-white border p-2 rounded max-w-xs text-slate-600"><strong>نوٹ:</strong> ${sale.notes}</div>` : ''}
      </div>

      <!-- Items Table -->
      <table class="w-full border-collapse mb-4 text-sm">
        <thead>
          <tr class="bg-cyan-700 text-white font-bold text-right">
            <th class="p-2.5 border">نمبر</th>
            <th class="p-2.5 border">سامان / آئٹم کا نام و سائز</th>
            <th class="p-2.5 border text-center">مقدار (Qty)</th>
            <th class="p-2.5 border text-center">ریٹ (Rate)</th>
            <th class="p-2.5 border text-left">کل رقم (Total)</th>
          </tr>
        </thead>
        <tbody>
          ${sale.items.map((it, i) => `
            <tr class="border-b hover:bg-slate-50">
              <td class="p-2.5 border text-center">${i + 1}</td>
              <td class="p-2.5 border font-semibold">${it.name} <span class="text-xs text-slate-400">(${it.unit})</span></td>
              <td class="p-2.5 border text-center font-bold">${it.qty}</td>
              <td class="p-2.5 border text-center">${formatNumber(it.price)} روپے</td>
              <td class="p-2.5 border text-left font-bold">${formatNumber(it.total)} روپے</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <!-- Totals & Ledger Balance -->
      <div class="flex justify-between items-start mb-6">
        <div class="w-1/2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
          <h5 class="font-bold text-amber-900 mb-1">کھاتہ کی موجودہ پوزیشن:</h5>
          <div class="flex justify-between py-1 border-b border-amber-200">
            <span>اس بل پر بقایا رقم:</span>
            <span class="font-bold text-red-600">${formatNumber(sale.dueAmount)} روپے</span>
          </div>
          <div class="flex justify-between py-1">
            <span>کسٹمر کا کل موجودہ واجب الادا ادھار:</span>
            <span class="font-bold text-red-700">${formatNumber(netCustomerTotalDue)} روپے</span>
          </div>
        </div>

        <div class="w-2/5 text-sm space-y-1.5" dir="ltr">
          <div class="flex justify-between text-slate-600">
            <span>Subtotal / کل میزان:</span>
            <span class="font-semibold">${formatNumber(sale.subtotal)} Rs</span>
          </div>
          ${sale.discount > 0 ? `
          <div class="flex justify-between text-emerald-600">
            <span>Discount / رعایت:</span>
            <span class="font-semibold">-${formatNumber(sale.discount)} Rs</span>
          </div>` : ''}
          <div class="flex justify-between text-base font-extrabold text-slate-900 border-t pt-1">
            <span>Grand Total / نیٹ بل:</span>
            <span class="text-cyan-800">${formatNumber(sale.grandTotal)} Rs</span>
          </div>
          <div class="flex justify-between text-emerald-700 font-bold">
            <span>Paid Amount / نقد وصولی:</span>
            <span>${formatNumber(sale.paidAmount)} Rs</span>
          </div>
          <div class="flex justify-between text-red-600 font-extrabold border-t pt-1">
            <span>Balance Due / بقایا ادھار:</span>
            <span>${formatNumber(sale.dueAmount)} Rs</span>
          </div>
        </div>
      </div>

      <!-- Footer Note -->
      <div class="border-t pt-3 text-center text-xs text-slate-500">
        <p>${settings.invoiceFooterNote}</p>
        <p class="mt-1 font-semibold text-slate-700">شکریہ! Thank you for your business!</p>
      </div>
    </div>
  `;

  // Attach WhatsApp share button logic
  const waBtn = document.getElementById('btnShareWhatsApp');
  if (waBtn) {
    waBtn.onclick = () => {
      shareInvoiceWhatsApp(sale, settings, netCustomerTotalDue);
    };
  }

  openModal('modalInvoice');
}

function shareInvoiceWhatsApp(sale, settings, totalUdhaar) {
  let msg = `*${settings.companyNameUrdu}*\n`;
  msg += `📍 ${settings.address} | 📞 ${settings.phone}\n`;
  msg += `------------------------------------\n`;
  msg += `*انوائس / بل نمبر:* ${sale.id}\n`;
  msg += `*محترم گاہک:* ${sale.customerName}\n`;
  msg += `*تاریخ:* ${sale.date}\n`;
  msg += `------------------------------------\n`;
  sale.items.forEach((it, idx) => {
    msg += `${idx + 1}. ${it.name} (${it.qty} ${it.unit}) = Rs. ${it.total}\n`;
  });
  msg += `------------------------------------\n`;
  msg += `*کل بل رقم:* Rs. ${sale.grandTotal}\n`;
  msg += `*نقد ادا کیا:* Rs. ${sale.paidAmount}\n`;
  msg += `*اس بل کا بقایا:* Rs. ${sale.dueAmount}\n`;
  if (totalUdhaar > 0) {
    msg += `*آپ کا کل سابقہ و موجودہ بقایا:* Rs. ${totalUdhaar}\n`;
  }
  msg += `------------------------------------\n`;
  msg += `${settings.invoiceFooterNote}\nشکریہ!`;

  const cleanPhone = (sale.customerPhone || '').replace(/[^0-9]/g, '');
  const url = `https://api.whatsapp.com/send?phone=${cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone}&text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

function triggerPrint() {
  window.print();
}

// ==========================================
// 4. DAILY CASH BOOK & ROZNAMCHA
// ==========================================
function renderCashBook() {
  const cbDate = document.getElementById('cbDate')?.value || new Date().toISOString().split('T')[0];
  const sales = window.posDB.getSales();
  const expenses = window.posDB.getExpenses();
  const cashbook = window.posDB.getCashbook();

  // Filter for selected date
  const dateSales = sales.filter(s => s.date === cbDate && Number(s.paidAmount) > 0);
  const dateCashIn = cashbook.filter(c => c.date === cbDate && c.type === 'IN');
  const dateExpenses = expenses.filter(e => e.date === cbDate);
  const dateCashOut = cashbook.filter(c => c.date === cbDate && c.type === 'OUT');

  // Calculations
  const salesCashTotal = dateSales.reduce((sum, s) => sum + Number(s.paidAmount || 0), 0);
  const extraInTotal = dateCashIn.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const totalIn = salesCashTotal + extraInTotal;

  const expensesTotal = dateExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const extraOutTotal = dateCashOut.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const totalOut = expensesTotal + extraOutTotal;

  const netBalance = totalIn - totalOut;

  setElementText('cbTotalIn', formatNumber(totalIn) + ' روپے');
  setElementText('cbTotalOut', formatNumber(totalOut) + ' روپے');
  setElementText('cbNetBalance', formatNumber(netBalance) + ' روپے');

  // Render Daily Cash In Table
  const inTbody = document.getElementById('cbInTbody');
  if (inTbody) {
    let inRows = [];
    dateSales.forEach(s => {
      inRows.push(`
        <tr class="border-b text-sm hover:bg-emerald-50">
          <td class="p-2.5 font-bold text-cyan-800">${s.id}</td>
          <td class="p-2.5 font-medium">نقد سیلز - ${s.customerName}</td>
          <td class="p-2.5 text-xs text-slate-500">کاؤنٹر نقد بل</td>
          <td class="p-2.5 text-left font-bold text-emerald-600">${formatNumber(s.paidAmount)} روپے</td>
        </tr>
      `);
    });
    dateCashIn.forEach(c => {
      inRows.push(`
        <tr class="border-b text-sm hover:bg-emerald-50">
          <td class="p-2.5 font-bold text-amber-700">${c.id}</td>
          <td class="p-2.5 font-medium">${c.category}</td>
          <td class="p-2.5 text-xs text-slate-500">${c.title} (${c.notes || ''})</td>
          <td class="p-2.5 text-left font-bold text-emerald-600">${formatNumber(c.amount)} روپے</td>
        </tr>
      `);
    });

    if (inRows.length === 0) {
      inTbody.innerHTML = `<tr><td colspan="4" class="p-6 text-center text-slate-400">اس تاریخ میں کوئی آمدن درج نہیں ہوئی</td></tr>`;
    } else {
      inTbody.innerHTML = inRows.join('');
    }
  }

  // Render Daily Expenses / Cash Out Table
  const outTbody = document.getElementById('cbOutTbody');
  if (outTbody) {
    let outRows = [];
    dateExpenses.forEach(e => {
      outRows.push(`
        <tr class="border-b text-sm hover:bg-red-50">
          <td class="p-2.5 font-bold text-slate-700">${e.id}</td>
          <td class="p-2.5 font-semibold text-red-700">${e.category}</td>
          <td class="p-2.5 text-xs text-slate-600">${e.title} (${e.paidTo || ''})</td>
          <td class="p-2.5 text-left font-bold text-red-600">${formatNumber(e.amount)} روپے</td>
          <td class="p-2.5 text-center">
            <button onclick="deleteExpenseEntry('${e.id}')" class="text-slate-400 hover:text-red-600 text-xs">حذف</button>
          </td>
        </tr>
      `);
    });
    dateCashOut.forEach(c => {
      outRows.push(`
        <tr class="border-b text-sm hover:bg-red-50">
          <td class="p-2.5 font-bold text-slate-700">${c.id}</td>
          <td class="p-2.5 font-semibold text-red-700">${c.category}</td>
          <td class="p-2.5 text-xs text-slate-600">${c.title}</td>
          <td class="p-2.5 text-left font-bold text-red-600">${formatNumber(c.amount)} روپے</td>
          <td class="p-2.5 text-center">
            <button onclick="deleteCashbookEntry('${c.id}')" class="text-slate-400 hover:text-red-600 text-xs">حذف</button>
          </td>
        </tr>
      `);
    });

    if (outRows.length === 0) {
      outTbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center text-slate-400">اس تاریخ میں کوئی خرچ درج نہیں ہوا</td></tr>`;
    } else {
      outTbody.innerHTML = outRows.join('');
    }
  }
}

function submitNewExpense() {
  const category = document.getElementById('expCategory')?.value;
  const title = document.getElementById('expTitle')?.value;
  const amount = Number(document.getElementById('expAmount')?.value || 0);
  const paidTo = document.getElementById('expPaidTo')?.value;
  const date = document.getElementById('expenseDate')?.value || new Date().toISOString().split('T')[0];
  const notes = document.getElementById('expNotes')?.value || '';

  if (!title || amount <= 0) {
    alert('برائے مہربانی اخراجات کی تفصیل اور درست رقم درج کریں!');
    return;
  }

  window.posDB.addExpense({ category, title, amount, paidTo, date, notes });
  closeAllModals();
  renderCashBook();
  renderDashboard();
}

function deleteExpenseEntry(id) {
  if (confirm('کیا آپ واقعی یہ خرچ حذف کرنا چاہتے ہیں؟')) {
    window.posDB.deleteExpense(id);
    renderCashBook();
    renderDashboard();
  }
}

function deleteCashbookEntry(id) {
  if (confirm('کیا آپ واقعی یہ اندراج حذف کرنا چاہتے ہیں؟')) {
    window.posDB.deleteCashbookEntry(id);
    renderCashBook();
    renderDashboard();
  }
}

// ==========================================
// 5. CUSTOMER KHATA & UDHAAR MANAGEMENT
// ==========================================
function renderCustomers() {
  const search = (document.getElementById('customerSearchInput')?.value || '').toLowerCase();
  let customers = window.posDB.getCustomers();

  if (search.trim()) {
    customers = customers.filter(c => c.name.toLowerCase().includes(search) || (c.phone && c.phone.includes(search)) || (c.address && c.address.toLowerCase().includes(search)));
  }

  const totalUdhaar = customers.reduce((sum, c) => sum + Number(c.previousBalance || 0), 0);
  setElementText('customersTotalUdhaarCount', formatNumber(totalUdhaar) + ' روپے');
  setElementText('customersCount', customers.length);

  const tbody = document.getElementById('customersTbody');
  if (!tbody) return;

  if (customers.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="p-8 text-center text-slate-400">
          <div class="text-3xl mb-2">👥</div>
          <p class="font-bold text-slate-600">کوئی کسٹمر / گاہک موجود نہیں ہے</p>
          <p class="text-xs text-slate-400 mb-3">نیا کسٹمر کھاتہ درج کرنے کے لیے نیچے بٹن پر کلک کریں</p>
          <button onclick="openAddCustomerModal()" class="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold shadow transition">
            + نیا کسٹمر شامل کریں
          </button>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = customers.map(c => {
    const bal = Number(c.previousBalance || 0);
    const isUdhaar = bal > 0;
    return `
      <tr class="border-b hover:bg-slate-50 text-sm">
        <td class="p-3 font-semibold text-slate-800">
          <div class="font-bold text-base text-cyan-900">${c.name}</div>
          <div class="text-xs text-slate-500">${c.notes || ''}</div>
        </td>
        <td class="p-3 text-slate-700" dir="ltr">${c.phone || '-'}</td>
        <td class="p-3 text-slate-600 text-xs">${c.address || '-'}</td>
        <td class="p-3 font-extrabold text-base ${isUdhaar ? 'text-red-600' : 'text-emerald-600'}">
          ${formatNumber(bal)} روپے
        </td>
        <td class="p-3 text-left">
          <div class="flex gap-1.5 justify-end">
            <button onclick="openReceiveUdhaarModal('${c.id}')" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition shadow-sm">
              💵 ادھار وصولی
            </button>
            <button onclick="viewCustomerLedger('${c.id}')" class="px-2.5 py-1 bg-cyan-100 hover:bg-cyan-200 text-cyan-800 rounded text-xs font-semibold transition">
              📋 مکمل کھاتہ
            </button>
            <button onclick="sendCustomerWhatsAppReminder('${c.id}')" class="px-2.5 py-1 bg-green-500 hover:bg-green-600 text-white rounded text-xs font-semibold transition">
              💬 واٹس ایپ
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openAddCustomerModal() {
  document.getElementById('newCustName').value = '';
  document.getElementById('newCustPhone').value = '';
  document.getElementById('newCustAddress').value = '';
  document.getElementById('newCustPrevBal').value = 0;
  document.getElementById('newCustNotes').value = '';
  openModal('modalAddCustomer');
}

function submitNewCustomer() {
  const name = document.getElementById('newCustName')?.value;
  const phone = document.getElementById('newCustPhone')?.value || '';
  const address = document.getElementById('newCustAddress')?.value || '';
  const previousBalance = Number(document.getElementById('newCustPrevBal')?.value || 0);
  const notes = document.getElementById('newCustNotes')?.value || '';

  if (!name) {
    alert('برائے مہربانی گاہک کا نام درج کریں!');
    return;
  }

  window.posDB.addCustomer({ name, phone, address, previousBalance, notes });
  closeAllModals();
  renderCustomers();
  populateCustomerDropdown();
}

function openReceiveUdhaarModal(custId) {
  const customers = window.posDB.getCustomers();
  const cust = customers.find(c => c.id === custId);
  if (!cust) return;

  document.getElementById('recUdhaarCustId').value = cust.id;
  document.getElementById('recUdhaarCustName').innerText = cust.name;
  document.getElementById('recUdhaarCurrentBal').innerText = formatNumber(cust.previousBalance) + ' روپے';
  document.getElementById('recUdhaarAmount').value = cust.previousBalance > 0 ? cust.previousBalance : '';
  document.getElementById('recUdhaarDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('recUdhaarNotes').value = 'ادھار کی وصولی درج کی گئی';

  openModal('modalReceiveUdhaar');
}

function submitReceiveUdhaar() {
  const custId = document.getElementById('recUdhaarCustId')?.value;
  const amount = Number(document.getElementById('recUdhaarAmount')?.value || 0);
  const date = document.getElementById('recUdhaarDate')?.value || new Date().toISOString().split('T')[0];
  const notes = document.getElementById('recUdhaarNotes')?.value || '';

  if (amount <= 0) {
    alert('برائے مہربانی وصول شدہ درست رقم درج کریں!');
    return;
  }

  const customers = window.posDB.getCustomers();
  const cust = customers.find(c => c.id === custId);

  window.posDB.addCashbookEntry({
    date,
    type: 'IN',
    category: 'ادھار کھاتہ وصولی (Khata Recovery)',
    title: `${cust ? cust.name : 'کسٹمر'} سے ادھار وصولی`,
    amount,
    refId: custId,
    notes
  });

  closeAllModals();
  renderCustomers();
  renderDashboard();
  alert(`ماشاءاللہ! ${formatNumber(amount)} روپے کی وصولی کامیابی سے درج ہو گئی ہے اور کھاتہ اپڈیٹ ہو گیا ہے۔`);
}

function viewCustomerLedger(custId) {
  const customers = window.posDB.getCustomers();
  const cust = customers.find(c => c.id === custId);
  if (!cust) return;

  const sales = window.posDB.getSales().filter(s => s.customerId === custId);
  const recoveries = window.posDB.getCashbook().filter(c => c.refId === custId);

  document.getElementById('ledgerCustName').innerText = cust.name;
  document.getElementById('ledgerCustPhone').innerText = cust.phone || '-';
  document.getElementById('ledgerCustAddress').innerText = cust.address || '-';
  document.getElementById('ledgerCustCurrentBal').innerText = formatNumber(cust.previousBalance) + ' روپے';

  // Combine and sort chronologically
  let ledgerEvents = [];
  sales.forEach(s => {
    ledgerEvents.push({
      date: s.date,
      type: 'SALE',
      id: s.id,
      description: `سیل بل: ${s.items.map(i => i.name).join(', ')}`,
      totalBill: s.grandTotal,
      paid: s.paidAmount,
      balanceAdded: s.dueAmount
    });
  });

  recoveries.forEach(r => {
    ledgerEvents.push({
      date: r.date,
      type: 'RECOVERY',
      id: r.id,
      description: `ادھار رقم وصولی (${r.notes || ''})`,
      totalBill: 0,
      paid: r.amount,
      balanceAdded: -r.amount
    });
  });

  ledgerEvents.sort((a, b) => new Date(b.date) - new Date(a.date));

  const tbody = document.getElementById('ledgerTbody');
  if (tbody) {
    if (ledgerEvents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-400">اس گاہک کی کوئی سابقہ ٹرانزیکشن نہیں ملی</td></tr>`;
    } else {
      tbody.innerHTML = ledgerEvents.map(e => `
        <tr class="border-b text-sm hover:bg-slate-50">
          <td class="p-2.5">${e.date}</td>
          <td class="p-2.5 font-bold text-cyan-800">${e.id}</td>
          <td class="p-2.5">${e.description}</td>
          <td class="p-2.5 font-semibold text-slate-700">${e.totalBill > 0 ? formatNumber(e.totalBill) + ' روپے' : '-'}</td>
          <td class="p-2.5 font-bold text-emerald-600">${formatNumber(e.paid)} روپے</td>
          <td class="p-2.5 font-bold ${e.balanceAdded > 0 ? 'text-red-600' : 'text-emerald-700'}">
            ${e.balanceAdded > 0 ? '+' + formatNumber(e.balanceAdded) : formatNumber(e.balanceAdded)} روپے
          </td>
        </tr>
      `).join('');
    }
  }

  openModal('modalCustomerLedger');
}

function sendCustomerWhatsAppReminder(custId) {
  const customers = window.posDB.getCustomers();
  const cust = customers.find(c => c.id === custId);
  const settings = window.posDB.getSettings();
  if (!cust) return;

  const msg = `محترم ${cust.name} صاحب!\nامید ہے آپ خیریت سے ہوں گے۔\n*${settings.companyNameUrdu}* کے کھاتے کے مطابق آپ کی طرف کل بقایا رقم *${formatNumber(cust.previousBalance)} روپے* واجب الادا ہے۔\nبرائے مہربانی جلد از جلد ادائیگی کا انتظام فرما کر تعاون کریں۔ شکریہ!\nرابطہ: ${settings.phone}`;

  const cleanPhone = (cust.phone || '').replace(/[^0-9]/g, '');
  const url = `https://api.whatsapp.com/send?phone=${cleanPhone.startsWith('0') ? '92' + cleanPhone.slice(1) : cleanPhone}&text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

// ==========================================
// 6. STOCK & INVENTORY
// ==========================================
function renderStock() {
  const search = (document.getElementById('stockSearchInput')?.value || '').toLowerCase();
  const catFilter = document.getElementById('stockCatFilter')?.value || 'ALL';
  let items = window.posDB.getItems();

  if (catFilter !== 'ALL') {
    items = items.filter(i => (i.category || '').includes(catFilter));
  }
  if (search.trim()) {
    items = items.filter(i => i.name.toLowerCase().includes(search) || (i.description && i.description.toLowerCase().includes(search)));
  }

  const totalStockValue = items.reduce((sum, i) => sum + (Number(i.costPrice || 0) * Number(i.stock || 0)), 0);
  const totalItemsCount = items.length;
  const lowCount = items.filter(i => Number(i.stock) <= Number(i.minStock)).length;

  setElementText('stockTotalValue', formatNumber(totalStockValue) + ' روپے');
  setElementText('stockTotalItemsCount', totalItemsCount);
  setElementText('stockLowCount', lowCount);

  const tbody = document.getElementById('stockTbody');
  if (!tbody) return;

  if (items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="p-8 text-center text-slate-400">
          <div class="text-3xl mb-2">📦</div>
          <p class="font-bold text-slate-600">اسٹاک میں کوئی پراڈکٹ موجود نہیں ہے</p>
          <p class="text-xs text-slate-400 mb-3">نیا سامان شامل کرنے کے لیے نیچے بٹن پر کلک کریں</p>
          <button onclick="openAddProductModal()" class="px-3 py-1.5 bg-cyan-700 hover:bg-cyan-800 text-white rounded-lg text-xs font-bold shadow transition">
            + نیا آئٹم / پراڈکٹ شامل کریں
          </button>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = items.map(item => {
    const isLow = Number(item.stock) <= Number(item.minStock);
    return `
      <tr class="border-b hover:bg-slate-50 text-sm">
        <td class="p-3 font-semibold text-slate-800">
          <div class="font-bold text-cyan-900">${item.name}</div>
          <div class="text-xs text-slate-500">${item.description || ''}</div>
        </td>
        <td class="p-3"><span class="px-2 py-0.5 bg-slate-100 rounded text-xs text-slate-700 font-semibold">${item.category}</span></td>
        <td class="p-3 text-slate-600 text-xs">${item.unit}</td>
        <td class="p-3 font-semibold text-slate-700">${formatNumber(item.costPrice)} روپے</td>
        <td class="p-3 font-bold text-cyan-800">${formatNumber(item.salePrice)} روپے</td>
        <td class="p-3 font-extrabold text-base ${isLow ? 'text-red-600' : 'text-emerald-700'}">
          ${item.stock} ${item.unit}
          ${isLow ? '<span class="text-xs px-1.5 py-0.5 bg-red-100 text-red-700 rounded mr-2 font-normal">کم اسٹاک الرٹ</span>' : ''}
        </td>
        <td class="p-3 text-left">
          <button onclick="openStockInModal('${item.id}')" class="px-2.5 py-1 bg-cyan-700 hover:bg-cyan-800 text-white rounded text-xs font-bold transition">
            + نیا مال شامل کریں
          </button>
          <button onclick="deleteStockItem('${item.id}')" class="text-slate-400 hover:text-red-600 text-xs mr-2">حذف</button>
        </td>
      </tr>
    `;
  }).join('');
}

function openAddProductModal() {
  document.getElementById('newItemName').value = '';
  document.getElementById('newItemCost').value = '';
  document.getElementById('newItemPrice').value = '';
  document.getElementById('newItemStock').value = '';
  document.getElementById('newItemMinStock').value = '10';
  document.getElementById('newItemDesc').value = '';
  openModal('modalAddProduct');
}

function submitNewProduct() {
  const name = document.getElementById('newItemName')?.value;
  const category = document.getElementById('newItemCategory')?.value;
  const unit = document.getElementById('newItemUnit')?.value;
  const costPrice = Number(document.getElementById('newItemCost')?.value || 0);
  const salePrice = Number(document.getElementById('newItemPrice')?.value || 0);
  const stock = Number(document.getElementById('newItemStock')?.value || 0);
  const minStock = Number(document.getElementById('newItemMinStock')?.value || 5);
  const description = document.getElementById('newItemDesc')?.value || '';

  if (!name || salePrice <= 0) {
    alert('برائے مہربانی پراڈکٹ کا نام اور فروخت کی قیمت درج کریں!');
    return;
  }

  window.posDB.addItem({ name, category, unit, costPrice, salePrice, stock, minStock, description });
  closeAllModals();
  renderStock();
  renderPOSItemsGrid();
}

function openStockInModal(itemId) {
  const items = window.posDB.getItems();
  const item = items.find(i => i.id === itemId);
  if (!item) return;

  document.getElementById('stockInItemId').value = item.id;
  document.getElementById('stockInItemName').innerText = `${item.name} (${item.unit})`;
  document.getElementById('stockInCurrent').innerText = `${item.stock} ${item.unit}`;
  document.getElementById('stockInQty').value = '';
  openModal('modalStockIn');
}

function submitStockIn() {
  const itemId = document.getElementById('stockInItemId')?.value;
  const addQty = Number(document.getElementById('stockInQty')?.value || 0);
  if (addQty <= 0) {
    alert('برائے مہربانی درست مقدار درج کریں!');
    return;
  }

  const items = window.posDB.getItems();
  const item = items.find(i => i.id === itemId);
  if (item) {
    item.stock = Number(item.stock) + addQty;
    window.posDB.saveItems(items);
    closeAllModals();
    renderStock();
    renderPOSItemsGrid();
    alert(`ماشاءاللہ! اسٹاک میں ${addQty} ${item.unit} کا اضافہ کر دیا گیا ہے۔`);
  }
}

function deleteStockItem(id) {
  if (confirm('کیا آپ واقعی یہ پراڈکٹ اسٹاک سے حذف کرنا چاہتے ہیں؟')) {
    window.posDB.deleteItem(id);
    renderStock();
    renderPOSItemsGrid();
  }
}

// ==========================================
// 7. MONTHLY REPORTS & ANALYTICS
// ==========================================
function renderReports() {
  const selectedMonth = document.getElementById('reportMonth')?.value || new Date().toISOString().slice(0, 7);
  const sales = window.posDB.getSales().filter(s => (s.date || '').startsWith(selectedMonth));
  const expenses = window.posDB.getExpenses().filter(e => (e.date || '').startsWith(selectedMonth));
  const cashbook = window.posDB.getCashbook().filter(c => (c.date || '').startsWith(selectedMonth));

  // Calculations for selected Month
  const totalGrossSales = sales.reduce((sum, s) => sum + Number(s.grandTotal || 0), 0);
  const salesCashReceived = sales.reduce((sum, s) => sum + Number(s.paidAmount || 0), 0);
  const udhaarGiven = sales.reduce((sum, s) => sum + Number(s.dueAmount || 0), 0);

  const khataRecovered = cashbook.filter(c => c.type === 'IN').reduce((sum, c) => sum + Number(c.amount || 0), 0);
  const totalCashInflow = salesCashReceived + khataRecovered;

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const netEstimatedProfit = totalGrossSales - totalExpenses;

  // Render Metric Cards
  setElementText('repMonthGrossSales', formatNumber(totalGrossSales) + ' روپے');
  setElementText('repMonthCashIn', formatNumber(totalCashInflow) + ' روپے');
  setElementText('repMonthExpenses', formatNumber(totalExpenses) + ' روپے');
  setElementText('repMonthUdhaarGiven', formatNumber(udhaarGiven) + ' روپے');
  setElementText('repMonthUdhaarRecovered', formatNumber(khataRecovered) + ' روپے');
  setElementText('repMonthNetProfit', formatNumber(netEstimatedProfit) + ' روپے');

  // Render Daily Breakdown Table for the Month
  const repSalesTbody = document.getElementById('repSalesTbody');
  if (repSalesTbody) {
    if (sales.length === 0) {
      repSalesTbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-400">اس مہینے میں کوئی سیلز ریکارڈ نہیں ہے</td></tr>`;
    } else {
      repSalesTbody.innerHTML = sales.map(s => `
        <tr class="border-b text-sm hover:bg-slate-50">
          <td class="p-3 font-semibold text-cyan-800">${s.id}</td>
          <td class="p-3">${s.date}</td>
          <td class="p-3 font-medium">${s.customerName}</td>
          <td class="p-3 font-bold text-slate-800">${formatNumber(s.grandTotal)} روپے</td>
          <td class="p-3 text-emerald-600 font-semibold">${formatNumber(s.paidAmount)} روپے</td>
          <td class="p-3 text-red-600 font-semibold">${formatNumber(s.dueAmount)} روپے</td>
        </tr>
      `).join('');
    }
  }

  // Render Charts
  renderSalesTrendChart(sales, selectedMonth);
  renderCategorySalesChart(sales);
}

function renderSalesTrendChart(sales, monthStr) {
  const ctx = document.getElementById('monthlySalesChart')?.getContext('2d');
  if (!ctx) return;

  if (salesChartInstance) {
    salesChartInstance.destroy();
  }

  // Aggregate sales by day of month
  const daysInMonth = 31;
  const dailyData = {};
  for (let i = 1; i <= daysInMonth; i++) {
    const dayKey = `${monthStr}-${String(i).padStart(2, '0')}`;
    dailyData[dayKey] = 0;
  }

  sales.forEach(s => {
    if (dailyData[s.date] !== undefined) {
      dailyData[s.date] += Number(s.grandTotal || 0);
    }
  });

  const labels = Object.keys(dailyData).map(d => d.split('-')[2]); // Just day number
  const dataValues = Object.values(dailyData);

  salesChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'روزانہ کی کل سیلز (روپے)',
        data: dataValues,
        backgroundColor: 'rgba(14, 116, 144, 0.7)',
        borderColor: '#0e7490',
        borderWidth: 1.5,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (val) => formatNumber(val) + ' Rs'
          }
        }
      }
    }
  });
}

function renderCategorySalesChart(sales) {
  const ctx = document.getElementById('categorySalesChart')?.getContext('2d');
  if (!ctx) return;

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
  }

  const categoryTotals = {
    'گیٹس (Gates)': 0,
    'جالیاں (Wire Mesh)': 0,
    'گرلز (Grills)': 0,
    'تار و خاردار تار': 0,
    'پائپ و اینگل آئرن': 0,
    'دیگر متفرق': 0
  };

  const dbItems = window.posDB.getItems();

  sales.forEach(s => {
    s.items.forEach(sold => {
      const match = dbItems.find(i => i.id === sold.itemId);
      let cat = match ? match.category : 'دیگر متفرق';
      let foundKey = Object.keys(categoryTotals).find(k => cat.includes(k.split(' ')[0])) || 'دیگر متفرق';
      categoryTotals[foundKey] += Number(sold.total || 0);
    });
  });

  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        data: Object.values(categoryTotals),
        backgroundColor: ['#0e7490', '#2563eb', '#ea580c', '#16a34a', '#8b5cf6', '#64748b']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { boxWidth: 12 } }
      }
    }
  });
}

function exportMonthlyReportToCSV() {
  const selectedMonth = document.getElementById('reportMonth')?.value || new Date().toISOString().slice(0, 7);
  const sales = window.posDB.getSales().filter(s => (s.date || '').startsWith(selectedMonth));

  let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
  csvContent += 'Invoice ID,Date,Customer Name,Phone,Grand Total,Paid Amount,Due Amount\n';

  sales.forEach(s => {
    csvContent += `"${s.id}","${s.date}","${s.customerName}","${s.customerPhone}","${s.grandTotal}","${s.paidAmount}","${s.dueAmount}"\n`;
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Ahmad_Workshop_Report_${selectedMonth}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// 8. SETTINGS & BACKUP
// ==========================================
function renderSettings() {
  const settings = window.posDB.getSettings();
  document.getElementById('setCompanyNameUrdu').value = settings.companyNameUrdu || '';
  document.getElementById('setCompanyNameEng').value = settings.companyNameEng || '';
  document.getElementById('setTagline').value = settings.tagline || '';
  document.getElementById('setPhone').value = settings.phone || '';
  document.getElementById('setAddress').value = settings.address || '';
  document.getElementById('setFooterNote').value = settings.invoiceFooterNote || '';
}

function saveCompanySettings() {
  const settings = {
    companyNameUrdu: document.getElementById('setCompanyNameUrdu')?.value,
    companyNameEng: document.getElementById('setCompanyNameEng')?.value,
    tagline: document.getElementById('setTagline')?.value,
    phone: document.getElementById('setPhone')?.value,
    address: document.getElementById('setAddress')?.value,
    invoiceFooterNote: document.getElementById('setFooterNote')?.value,
    currency: 'روپے',
    currencySymbol: 'Rs.'
  };

  window.posDB.saveSettings(settings);
  initUI();
  alert('شاپ کی معلومات کامیابی سے محفوظ ہو گئیں!');
}

function downloadFullBackup() {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(window.posDB.exportJSON());
  const downloadAnchor = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `Ahmad_Workshop_Backup_${dateStr}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function triggerImportBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const res = window.posDB.importJSON(e.target.result);
    alert(res.message);
    if (res.success) {
      location.reload();
    }
  };
  reader.readAsText(file);
}

function resetToSampleDemoData() {
  if (confirm('کیا آپ واقعی تمام ڈیٹا صاف کر کے 0 کرنا چاہتے ہیں؟')) {
    window.posDB.resetDefaults();
    location.reload();
  }
}

// Utility helper
function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-US');
}

function setElementText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}
