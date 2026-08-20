/**
 * Database & State Management for Gate & Wire Mesh Industry
 * Powered by LocalStorage with JSON Import/Export and Seed Data
 */

const DB_KEYS = {
  SETTINGS: 'gate_pos_settings',
  ITEMS: 'gate_pos_items',
  CUSTOMERS: 'gate_pos_customers',
  SALES: 'gate_pos_sales',
  EXPENSES: 'gate_pos_expenses',
  CASHBOOK: 'gate_pos_cashbook'
};

// Initial Company Settings
const DEFAULT_SETTINGS = {
  companyNameUrdu: 'دار التقوی گیٹ اینڈ جالی انڈسٹری',
  companyNameEng: 'Dar-ul-Taqwa Gate & Wire Mesh Works',
  tagline: 'تمام اقسام کے گیٹس، جستی جالیاں، خاردار تار، کھڑکی کی گرلز اور آئرن فیبریکیشن',
  phone: '0300-1234567 / 0321-7654321',
  address: 'مین جی ٹی روڈ، نزد لاری اڈا، لاہور',
  currency: 'روپے',
  currencySymbol: 'Rs.',
  invoiceFooterNote: 'خریدا ہوا مال رسید کے بغیر واپس نہیں ہوگا۔ شکریہ!',
  branch: 'مین برانچ لاہور'
};

// Initial Stock Items
const DEFAULT_ITEMS = [
  {
    id: 'ITEM-101',
    name: 'مین گیٹ فینسی ماڈرن ڈیزائن',
    category: 'گیٹس (Gates)',
    unit: 'اسکوائر فٹ (Sq.Ft)',
    costPrice: 380,
    salePrice: 480,
    stock: 250,
    minStock: 50,
    description: '16 گیج چادر اور 1.5 انچ پائپ پریمیم کوالٹی'
  },
  {
    id: 'ITEM-102',
    name: 'سلائیڈنگ گیٹ ہیوی ڈیوٹی',
    category: 'گیٹس (Gates)',
    unit: 'اسکوائر فٹ (Sq.Ft)',
    costPrice: 450,
    salePrice: 580,
    stock: 180,
    minStock: 40,
    description: 'بیئرنگ وہیل کے ساتھ مضبوط سلائیڈنگ'
  },
  {
    id: 'ITEM-103',
    name: 'سادہ اینگل آئرن گیٹ',
    category: 'گیٹس (Gates)',
    unit: 'اسکوائر فٹ (Sq.Ft)',
    costPrice: 260,
    salePrice: 340,
    stock: 300,
    minStock: 60,
    description: 'گھر اور پلاٹ کے لیے عام گیٹ'
  },
  {
    id: 'ITEM-104',
    name: 'جستی جالی (GI Wire Mesh) 14 گیج',
    category: 'جالیاں (Wire Mesh)',
    unit: 'رول (100 فٹ)',
    costPrice: 3900,
    salePrice: 4800,
    stock: 35,
    minStock: 10,
    description: 'زنگ سے محفوظ گرم جستی تار'
  },
  {
    id: 'ITEM-105',
    name: 'پی وی سی کوٹیڈ جالی (سبز رنگ)',
    category: 'جالیاں (Wire Mesh)',
    unit: 'رول (50 فٹ)',
    costPrice: 4200,
    salePrice: 5300,
    stock: 22,
    minStock: 8,
    description: 'باغیچے اور باؤنڈری کے لیے خوبصورت گرین جالی'
  },
  {
    id: 'ITEM-106',
    name: 'چین لنک باؤنڈری جالی (Chainlink)',
    category: 'جالیاں (Wire Mesh)',
    unit: 'رول (50 فٹ)',
    costPrice: 5800,
    salePrice: 7200,
    stock: 18,
    minStock: 5,
    description: 'پلاٹ و فیکٹری باؤنڈری وال سیکیورٹی جالی'
  },
  {
    id: 'ITEM-107',
    name: 'خاردار تار (Barbed Wire) کاٹنے والی',
    category: 'تار و خاردار تار',
    unit: 'بنڈل (25 کلو)',
    costPrice: 5200,
    salePrice: 6500,
    stock: 40,
    minStock: 10,
    description: 'حفاظتی خاردار تار تیز نوکدار'
  },
  {
    id: 'ITEM-108',
    name: 'کھڑکی کی گرل ڈیزائنر (Safety Grill)',
    category: 'گرلز (Grills)',
    unit: 'اسکوائر فٹ (Sq.Ft)',
    costPrice: 220,
    salePrice: 290,
    stock: 150,
    minStock: 30,
    description: 'چورس سریا 12 ایم ایم ڈیزائن'
  },
  {
    id: 'ITEM-109',
    name: 'اسکوائر پائپ 1x1 انچ (16 گیج)',
    category: 'پائپ و اینگل آئرن',
    unit: 'لینتھ (20 فٹ)',
    costPrice: 680,
    salePrice: 850,
    stock: 95,
    minStock: 25,
    description: 'لوہے کا معیاری پائپ'
  },
  {
    id: 'ITEM-110',
    name: 'اینگل آئرن 1.5 x 1.5 انچ',
    category: 'پائپ و اینگل آئرن',
    unit: 'لینتھ (20 فٹ)',
    costPrice: 950,
    salePrice: 1200,
    stock: 65,
    minStock: 20,
    description: 'فریم بنانے کے لیے اینگل'
  }
];

// Initial Customers
const DEFAULT_CUSTOMERS = [
  {
    id: 'CUST-1',
    name: 'محمد عثمان (ٹھیکیدار)',
    phone: '0300-8877665',
    address: 'ماڈل ٹاؤن، لاہور',
    previousBalance: 35000,
    notes: 'باقاعدہ کسٹمر - ہاؤسنگ پراجیکٹس'
  },
  {
    id: 'CUST-2',
    name: 'چوہدری طارق بلڈرز',
    phone: '0321-4455667',
    address: 'ڈی ایچ اے فیز 6، لاہور',
    previousBalance: 82000,
    notes: 'بڑے گیٹس اور باؤنڈری جالیاں'
  },
  {
    id: 'CUST-3',
    name: 'حاجی بشیر احمد',
    phone: '0333-1122334',
    address: 'شاہدرہ ٹاؤن، لاہور',
    previousBalance: 12500,
    notes: 'فارم ہاؤس جالیاں اور خاردار تار'
  },
  {
    id: 'CUST-4',
    name: 'عام گاہک (نقد خریدار)',
    phone: '0300-0000000',
    address: 'واک ان کسٹمر',
    previousBalance: 0,
    notes: 'روزانہ کاؤنٹر سیل'
  }
];

// Initial Demo Sales for current month
const getDemoDate = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

const DEFAULT_SALES = [
  {
    id: 'INV-1001',
    date: getDemoDate(4),
    customerId: 'CUST-1',
    customerName: 'محمد عثمان (ٹھیکیدار)',
    customerPhone: '0300-8877665',
    items: [
      { itemId: 'ITEM-101', name: 'مین گیٹ فینسی ماڈرن ڈیزائن', unit: 'اسکوائر فٹ (Sq.Ft)', qty: 80, price: 480, total: 38400 },
      { itemId: 'ITEM-108', name: 'کھڑکی کی گرل ڈیزائنر (Safety Grill)', unit: 'اسکوائر فٹ (Sq.Ft)', qty: 60, price: 290, total: 17400 }
    ],
    subtotal: 55800,
    discount: 800,
    grandTotal: 55000,
    paidAmount: 25000,
    dueAmount: 30000,
    paymentType: 'partial', // cash, udhaar, partial
    notes: 'ماڈل ٹاؤن کوٹھی سائٹ - بقیہ ادھار کھاتہ میں شامل'
  },
  {
    id: 'INV-1002',
    date: getDemoDate(3),
    customerId: 'CUST-2',
    customerName: 'چوہدری طارق بلڈرز',
    customerPhone: '0321-4455667',
    items: [
      { itemId: 'ITEM-106', name: 'چین لنک باؤنڈری جالی (Chainlink)', unit: 'رول (50 فٹ)', qty: 10, price: 7200, total: 72000 },
      { itemId: 'ITEM-107', name: 'خاردار تار (Barbed Wire) کاٹنے والی', unit: 'بنڈل (25 کلو)', qty: 6, price: 6500, total: 39000 }
    ],
    subtotal: 111000,
    discount: 1000,
    grandTotal: 110000,
    paidAmount: 30000,
    dueAmount: 80000,
    paymentType: 'partial',
    notes: 'ڈی ایچ اے سائیٹ باؤنڈری وال جالی'
  },
  {
    id: 'INV-1003',
    date: getDemoDate(2),
    customerId: 'CUST-4',
    customerName: 'عام گاہک (نقد خریدار)',
    customerPhone: '0300-0000000',
    items: [
      { itemId: 'ITEM-104', name: 'جستی جالی (GI Wire Mesh) 14 گیج', unit: 'رول (100 فٹ)', qty: 2, price: 4800, total: 9600 },
      { itemId: 'ITEM-109', name: 'اسکوائر پائپ 1x1 انچ (16 گیج)', unit: 'لینتھ (20 فٹ)', qty: 4, price: 850, total: 3400 }
    ],
    subtotal: 13000,
    discount: 0,
    grandTotal: 13000,
    paidAmount: 13000,
    dueAmount: 0,
    paymentType: 'cash',
    notes: 'مکمل نقد ادائیگی'
  },
  {
    id: 'INV-1004',
    date: getDemoDate(1),
    customerId: 'CUST-3',
    customerName: 'حاجی بشیر احمد',
    customerPhone: '0333-1122334',
    items: [
      { itemId: 'ITEM-105', name: 'پی وی سی کوٹیڈ جالی (سبز رنگ)', unit: 'رول (50 فٹ)', qty: 4, price: 5300, total: 21200 },
      { itemId: 'ITEM-107', name: 'خاردار تار (Barbed Wire) کاٹنے والی', unit: 'بنڈل (25 کلو)', qty: 2, price: 6500, total: 13000 }
    ],
    subtotal: 34200,
    discount: 200,
    grandTotal: 34000,
    paidAmount: 22000,
    dueAmount: 12000,
    paymentType: 'partial',
    notes: 'فارم ہاؤس کا مال'
  },
  {
    id: 'INV-1005',
    date: getDemoDate(0),
    customerId: 'CUST-4',
    customerName: 'رانا سرفراز صاحب',
    customerPhone: '0301-9988776',
    items: [
      { itemId: 'ITEM-103', name: 'سادہ اینگل آئرن گیٹ', unit: 'اسکوائر فٹ (Sq.Ft)', qty: 65, price: 340, total: 22100 }
    ],
    subtotal: 22100,
    discount: 100,
    grandTotal: 22000,
    paidAmount: 22000,
    dueAmount: 0,
    paymentType: 'cash',
    notes: 'آج کی کاؤنٹر سیل - کیش وصول'
  }
];

// Initial Demo Expenses
const DEFAULT_EXPENSES = [
  {
    id: 'EXP-101',
    date: getDemoDate(4),
    category: 'خام مال کی خریداری (Raw Material)',
    title: 'لوہے کی چادر اور پائپ بنڈل لوڈنگ',
    amount: 32000,
    paidTo: 'اتفاق اسٹیل ملز',
    paymentMethod: 'کیش',
    notes: 'مین گیٹس کی تیاری کے لیے خام مال'
  },
  {
    id: 'EXP-102',
    date: getDemoDate(3),
    category: 'ویلڈنگ اور کاریگر مزدوری (Labor & Welding)',
    title: 'استاد فیاض ویلڈر ہفتہ وار مزدوری',
    amount: 14500,
    paidTo: 'استاد فیاض ویلڈنگ ٹیم',
    paymentMethod: 'کیش',
    notes: '4 عدد گیٹس کی تیاری مزدوری'
  },
  {
    id: 'EXP-103',
    date: getDemoDate(2),
    category: 'ٹرانسپورٹ و کرایہ گاڑی (Transport & Freight)',
    title: 'جالیوں کے رول کی دکان پر لوڈنگ و ترسیل',
    amount: 3500,
    paidTo: 'شہزور ڈرائیور اقبال',
    paymentMethod: 'کیش',
    notes: 'گودام سے دکان پر مال کی منتقلی'
  },
  {
    id: 'EXP-104',
    date: getDemoDate(1),
    category: 'دکان و فیکٹری اخراجات (Shop & Utilities)',
    title: 'ویلڈنگ پلانٹ بجلی بل و گیس سلنڈر',
    amount: 8400,
    paidTo: 'لیسکو بل و گیس سپلائر',
    paymentMethod: 'کیش',
    notes: 'ماہانہ فیکٹری خرچ'
  },
  {
    id: 'EXP-105',
    date: getDemoDate(0),
    category: 'کھانے پینے و متفرق (Tea & Misc)',
    title: 'ورکرز چائے پانی اور مہمان نوازی',
    amount: 950,
    paidTo: 'حبیب ہوٹل',
    paymentMethod: 'کیش',
    notes: 'آج کے متفرق اخراجات'
  }
];

// Cashbook / Khata recovery & ledger transactions
const DEFAULT_CASHBOOK = [
  {
    id: 'CB-101',
    date: getDemoDate(2),
    type: 'IN', // IN or OUT
    category: 'ادھار کھاتہ وصولی (Khata Recovery)',
    title: 'محمد عثمان ٹھیکیدار سے ادھار رقم وصولی',
    amount: 20000,
    refId: 'CUST-1',
    notes: 'ماڈل ٹاؤن پروجیکٹ کے بقایا کی وصولی'
  },
  {
    id: 'CB-102',
    date: getDemoDate(1),
    type: 'IN',
    category: 'ادھار کھاتہ وصولی (Khata Recovery)',
    title: 'چوہدری طارق بلڈرز سے ادھار وصولی',
    amount: 25000,
    refId: 'CUST-2',
    notes: 'چیک کلیئر ہو کر کیش کی صورت ملا'
  }
];

class StorageDB {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(DB_KEYS.SETTINGS)) {
      localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(DB_KEYS.ITEMS)) {
      localStorage.setItem(DB_KEYS.ITEMS, JSON.stringify(DEFAULT_ITEMS));
    }
    if (!localStorage.getItem(DB_KEYS.CUSTOMERS)) {
      localStorage.setItem(DB_KEYS.CUSTOMERS, JSON.stringify(DEFAULT_CUSTOMERS));
    }
    if (!localStorage.getItem(DB_KEYS.SALES)) {
      localStorage.setItem(DB_KEYS.SALES, JSON.stringify(DEFAULT_SALES));
    }
    if (!localStorage.getItem(DB_KEYS.EXPENSES)) {
      localStorage.setItem(DB_KEYS.EXPENSES, JSON.stringify(DEFAULT_EXPENSES));
    }
    if (!localStorage.getItem(DB_KEYS.CASHBOOK)) {
      localStorage.setItem(DB_KEYS.CASHBOOK, JSON.stringify(DEFAULT_CASHBOOK));
    }
  }

  get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Error reading key:', key, e);
      return null;
    }
  }

  set(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Error saving key:', key, e);
      return false;
    }
  }

  // Getters
  getSettings() { return this.get(DB_KEYS.SETTINGS) || DEFAULT_SETTINGS; }
  getItems() { return this.get(DB_KEYS.ITEMS) || []; }
  getCustomers() { return this.get(DB_KEYS.CUSTOMERS) || []; }
  getSales() { return this.get(DB_KEYS.SALES) || []; }
  getExpenses() { return this.get(DB_KEYS.EXPENSES) || []; }
  getCashbook() { return this.get(DB_KEYS.CASHBOOK) || []; }

  // Setters
  saveSettings(settings) { return this.set(DB_KEYS.SETTINGS, settings); }
  saveItems(items) { return this.set(DB_KEYS.ITEMS, items); }
  saveCustomers(customers) { return this.set(DB_KEYS.CUSTOMERS, customers); }
  saveSales(sales) { return this.set(DB_KEYS.SALES, sales); }
  saveExpenses(expenses) { return this.set(DB_KEYS.EXPENSES, expenses); }
  saveCashbook(entries) { return this.set(DB_KEYS.CASHBOOK, entries); }

  // Add Single Operations
  addItem(item) {
    const items = this.getItems();
    item.id = 'ITEM-' + (Date.now().toString().slice(-4));
    items.unshift(item);
    this.saveItems(items);
    return item;
  }

  updateItem(id, updatedItem) {
    const items = this.getItems().map(item => item.id === id ? { ...item, ...updatedItem } : item);
    this.saveItems(items);
  }

  deleteItem(id) {
    const items = this.getItems().filter(item => item.id !== id);
    this.saveItems(items);
  }

  addCustomer(customer) {
    const customers = this.getCustomers();
    customer.id = 'CUST-' + (Date.now().toString().slice(-4));
    if (!customer.previousBalance) customer.previousBalance = 0;
    customers.unshift(customer);
    this.saveCustomers(customers);
    return customer;
  }

  updateCustomer(id, updatedCust) {
    const customers = this.getCustomers().map(c => c.id === id ? { ...c, ...updatedCust } : c);
    this.saveCustomers(customers);
  }

  deleteCustomer(id) {
    const customers = this.getCustomers().filter(c => c.id !== id);
    this.saveCustomers(customers);
  }

  // Create New Sale
  addSale(sale) {
    const sales = this.getSales();
    sale.id = 'INV-' + (1000 + sales.length + 1);
    if (!sale.date) sale.date = new Date().toISOString().split('T')[0];
    sales.unshift(sale);
    this.saveSales(sales);

    // 1. Deduct Stock for sold items
    const items = this.getItems();
    sale.items.forEach(soldItem => {
      const dbItem = items.find(i => i.id === soldItem.itemId);
      if (dbItem) {
        dbItem.stock = Math.max(0, Number(dbItem.stock) - Number(soldItem.qty));
      }
    });
    this.saveItems(items);

    // 2. If Udhaar/Due balance exists and customer selected, update customer balance
    if (sale.dueAmount > 0 && sale.customerId && sale.customerId !== 'CUST-4') {
      const customers = this.getCustomers();
      const cust = customers.find(c => c.id === sale.customerId);
      if (cust) {
        cust.previousBalance = (Number(cust.previousBalance) || 0) + Number(sale.dueAmount);
        this.saveCustomers(customers);
      }
    }

    return sale;
  }

  // Add Expense
  addExpense(expense) {
    const expenses = this.getExpenses();
    expense.id = 'EXP-' + (Date.now().toString().slice(-4));
    if (!expense.date) expense.date = new Date().toISOString().split('T')[0];
    expenses.unshift(expense);
    this.saveExpenses(expenses);
    return expense;
  }

  deleteExpense(id) {
    const expenses = this.getExpenses().filter(e => e.id !== id);
    this.saveExpenses(expenses);
  }

  // Add Cashbook Entry / Udhaar Payment Recovery
  addCashbookEntry(entry) {
    const cashbook = this.getCashbook();
    entry.id = 'CB-' + (Date.now().toString().slice(-4));
    if (!entry.date) entry.date = new Date().toISOString().split('T')[0];
    cashbook.unshift(entry);
    this.saveCashbook(cashbook);

    // If it's a customer udhaar recovery
    if (entry.category.includes('ادھار') && entry.refId && entry.type === 'IN') {
      const customers = this.getCustomers();
      const cust = customers.find(c => c.id === entry.refId);
      if (cust) {
        cust.previousBalance = Math.max(0, (Number(cust.previousBalance) || 0) - Number(entry.amount));
        this.saveCustomers(customers);
      }
    }

    return entry;
  }

  deleteCashbookEntry(id) {
    const cashbook = this.getCashbook().filter(c => c.id !== id);
    this.saveCashbook(cashbook);
  }

  // Full Export
  exportJSON() {
    const data = {
      settings: this.getSettings(),
      items: this.getItems(),
      customers: this.getCustomers(),
      sales: this.getSales(),
      expenses: this.getExpenses(),
      cashbook: this.getCashbook(),
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
    return JSON.stringify(data, null, 2);
  }

  // Full Import
  importJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.settings) this.saveSettings(data.settings);
      if (data.items) this.saveItems(data.items);
      if (data.customers) this.saveCustomers(data.customers);
      if (data.sales) this.saveSales(data.sales);
      if (data.expenses) this.saveExpenses(data.expenses);
      if (data.cashbook) this.saveCashbook(data.cashbook);
      return { success: true, message: 'ڈیٹا کامیابی سے بحال ہو گیا ہے!' };
    } catch (e) {
      console.error(e);
      return { success: false, message: 'ڈیٹا فائل درست نہیں ہے: ' + e.message };
    }
  }

  // Reset to default sample demo data
  resetDefaults() {
    localStorage.removeItem(DB_KEYS.SETTINGS);
    localStorage.removeItem(DB_KEYS.ITEMS);
    localStorage.removeItem(DB_KEYS.CUSTOMERS);
    localStorage.removeItem(DB_KEYS.SALES);
    localStorage.removeItem(DB_KEYS.EXPENSES);
    localStorage.removeItem(DB_KEYS.CASHBOOK);
    this.init();
  }
}

// Global instance
window.posDB = new StorageDB();
