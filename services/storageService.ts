import { Product, Transaction } from '../types';

const KEYS = {
  PRODUCTS: 'next_app_products',
  TRANSACTIONS: 'next_app_transactions'
};

// Initialize default data if empty
const initData = () => {
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    const defaultProducts: Product[] = [
      { id: '1', name: 'Kopi Susu Gula Aren', hpp: 8000, defaultPrice: 18000 },
      { id: '2', name: 'Croissant Butter', hpp: 12000, defaultPrice: 25000 },
      { id: '3', name: 'Ice Tea', hpp: 2000, defaultPrice: 8000 },
    ];
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(defaultProducts));
  }
  if (!localStorage.getItem(KEYS.TRANSACTIONS)) {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify([]));
  }
};

export const getProducts = (): Product[] => {
  initData();
  const data = localStorage.getItem(KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const saveProduct = (product: Product): void => {
  const products = getProducts();
  const existingIndex = products.findIndex(p => p.id === product.id);
  
  if (existingIndex >= 0) {
    products[existingIndex] = product;
  } else {
    products.push(product);
  }
  
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
};

export const deleteProduct = (id: string): void => {
  const products = getProducts().filter(p => p.id !== id);
  localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
};

export const getTransactions = (): Transaction[] => {
  initData();
  const data = localStorage.getItem(KEYS.TRANSACTIONS);
  return data ? JSON.parse(data) : [];
};

export const addTransaction = (
  productId: string, 
  quantity: number, 
  actualSellingPrice: number
): Transaction => {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  
  if (!product) throw new Error("Product not found");

  const transaction: Transaction = {
    id: Date.now().toString(),
    productId: product.id,
    productName: product.name,
    quantity,
    sellingPrice: actualSellingPrice,
    hppAtTimeOfSale: product.hpp,
    totalRevenue: actualSellingPrice * quantity,
    totalCost: product.hpp * quantity,
    timestamp: Date.now()
  };

  const transactions = getTransactions();
  transactions.push(transaction);
  localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(transactions));
  
  return transaction;
};

export const clearAllData = () => {
  localStorage.removeItem(KEYS.PRODUCTS);
  localStorage.removeItem(KEYS.TRANSACTIONS);
  window.location.reload();
};