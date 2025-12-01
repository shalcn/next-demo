export interface Product {
  id: string;
  name: string;
  hpp: number; // Harga Pokok Penjualan (Cost of Goods Sold)
  defaultPrice: number; // Default selling price
}

export interface Transaction {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  sellingPrice: number;
  hppAtTimeOfSale: number; // Snapshot of HPP to keep historical accuracy
  totalRevenue: number;
  totalCost: number;
  timestamp: number;
}

export interface BusinessSummary {
  revenue: number;
  cost: number;
  profit: number;
  transactionCount: number;
}

export enum ViewState {
  LANDING = 'LANDING',
  EMPLOYEE = 'EMPLOYEE',
  OWNER = 'OWNER'
}