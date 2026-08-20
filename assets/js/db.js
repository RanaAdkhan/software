/**
 * Database & State Management for Ahmad Gate Shop (احمد گیٹ شاپ)
 * Powered by LocalStorage with Zero Initial Data (Ready for Custom Entries)
 */

const DB_KEYS = {
  SETTINGS: 'ahmad_workshop_settings',
  ITEMS: 'ahmad_workshop_items',
  CUSTOMERS: 'ahmad_workshop_customers',
  SALES: 'ahmad_workshop_sales',
  EXPENSES: 'ahmad_workshop_expenses',
  CASHBOOK: 'ahmad_workshop_cashbook'
};

// Initial Clean Company Settings
const DEFAULT_SETTINGS = {
  companyNameUrdu: 'احمد ورک شاپ',
  companyNameEng: 'Ahmad Workshop',
  tagline: 'تمام اقسام کے گیٹس، جستی جالیاں، اینگل، پائپ اور آئرن ورکس',
  phone: '0300-0000000',
  address: 'کہروڑپکا ضلع لودھراں',
  currency: 'روپے',
  currencySymbol: 'Rs.',
  invoiceFooterNote: 'خریدا ہوا مال رسید کے بغیر واپس نہیں ہوگا۔ شکریہ!',
  branch: 'کہروڑپکا'
};

// Zero / Clean Initial Data
const DEFAULT_ITEMS = [];
const DEFAULT_CUSTOMERS = [];
const DEFAULT_SALES = [];
const DEFAULT_EXPENSES = [];
const DEFAULT_CASHBOOK = [];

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
    if (sale.dueAmount > 0 && sale.customerId && sale.customerId !== 'CUST-WALKIN') {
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
    if (entry.category && entry.category.includes('ادھار') && entry.refId && entry.type === 'IN') {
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

  // Reset to Clean Zero Data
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
