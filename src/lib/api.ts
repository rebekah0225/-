import { Transaction, Category, Asset } from '../types';

const API_BASE = 'http://localhost:3001/api';

export const api = {
    // --- Categories ---
    getCategories: async (): Promise<Category[]> => {
        const res = await fetch(`${API_BASE}/categories`);
        if (!res.ok) throw new Error('Failed to fetch categories');
        return res.json();
    },

    createCategory: async (category: Category): Promise<Category> => {
        const res = await fetch(`${API_BASE}/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        if (!res.ok) throw new Error('Failed to create category');
        return res.json();
    },

    updateCategory: async (category: Category): Promise<Category> => {
        const res = await fetch(`${API_BASE}/categories/${category.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        if (!res.ok) throw new Error('Failed to update category');
        return res.json();
    },

    // --- Transactions ---
    getTransactions: async (): Promise<Transaction[]> => {
        const res = await fetch(`${API_BASE}/transactions`);
        if (!res.ok) throw new Error('Failed to fetch transactions');
        return res.json();
    },

    createTransaction: async (transaction: Transaction): Promise<Transaction> => {
        const res = await fetch(`${API_BASE}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transaction)
        });
        if (!res.ok) throw new Error('Failed to create transaction');
        return res.json();
    },

    deleteTransaction: async (id: string): Promise<void> => {
        const res = await fetch(`${API_BASE}/transactions/${id}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete transaction');
    },

    // --- Assets ---
    getAssets: async (): Promise<Asset[]> => {
        const res = await fetch(`${API_BASE}/assets`);
        if (!res.ok) throw new Error('Failed to fetch assets');
        return res.json();
    },

    saveAssets: async (assets: Asset[]): Promise<Asset[]> => {
        const res = await fetch(`${API_BASE}/assets`, {
            method: 'POST', // the backend logic we wrote overwrites
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(assets)
        });
        if (!res.ok) throw new Error('Failed to save assets');
        return res.json();
    }
};
