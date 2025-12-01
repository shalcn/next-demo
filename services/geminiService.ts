import { GoogleGenAI } from "@google/genai";
import { Transaction, Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBusinessInsights = async (transactions: Transaction[], products: Product[]) => {
  try {
    // Prepare data summary for the prompt
    const recentTransactions = transactions.slice(-50); // Analyze last 50 for speed
    const totalRev = recentTransactions.reduce((acc, t) => acc + t.totalRevenue, 0);
    const totalProfit = recentTransactions.reduce((acc, t) => acc + (t.totalRevenue - t.totalCost), 0);
    
    const prompt = `
      Act as a senior business consultant. Analyze the following small business data.
      
      Context:
      - Total Revenue (Recent): Rp ${totalRev.toLocaleString()}
      - Net Profit (Recent): Rp ${totalProfit.toLocaleString()}
      - Product List (Name / HPP / Selling Price): ${JSON.stringify(products.map(p => `${p.name} (Cost: ${p.hpp}, Price: ${p.defaultPrice})`))}
      - Recent Transactions: ${JSON.stringify(recentTransactions.map(t => ({ item: t.productName, qty: t.quantity, profit: t.totalRevenue - t.totalCost })))}

      Task:
      1. Provide a brief sentiment on the current profit margin.
      2. Identify the best performing product.
      3. Suggest 2 specific actionable tips to increase net profit based on the HPP vs Selling Price spread.
      
      Format the response in simple HTML format (using <b>, <ul>, <li> tags) suitable for a dashboard card. Keep it under 150 words. Bahasa Indonesia.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Maaf, analisis AI sedang tidak tersedia saat ini. Periksa koneksi internet atau API Key Anda.";
  }
};