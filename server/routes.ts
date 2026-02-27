import express, { Request, Response } from 'express';
import { supabase } from './db';

const router = express.Router();

// --- Categories ---
router.get('/categories', async (_req, res) => {
    const { data, error } = await supabase.from('categories').select('*');
    if (error) return res.status(500).json({ error: error.message });

    // Parse sub_categories from stringified JSON if needed based on Supabase return type
    const formattedData = data.map(cat => ({
        ...cat,
        subCategories: typeof cat.sub_categories === 'string' ? JSON.parse(cat.sub_categories) : cat.sub_categories
    }));
    res.json(formattedData);
});

router.post('/categories', async (req, res) => {
    const { id, name, icon, color, type, subCategories } = req.body;
    const { data, error } = await supabase
        .from('categories')
        .insert([{ id, name, icon, color, type, sub_categories: subCategories || [] }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });
    const formattedData = {
        ...data,
        subCategories: typeof data.sub_categories === 'string' ? JSON.parse(data.sub_categories) : data.sub_categories
    };
    res.status(201).json(formattedData);
});

router.put('/categories/:id', async (req, res) => {
    const { id } = req.params;
    const { name, icon, color, type, subCategories } = req.body;
    const { data, error } = await supabase
        .from('categories')
        .update({ name, icon, color, type, sub_categories: subCategories || [] })
        .eq('id', id)
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });
    const formattedData = {
        ...data,
        subCategories: typeof data.sub_categories === 'string' ? JSON.parse(data.sub_categories) : data.sub_categories
    };
    res.json(formattedData);
});

// --- Transactions ---
router.get('/transactions', async (_req, res) => {
    const { data, error } = await supabase.from('transactions').select('*').order('date', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });

    const formattedData = data.map(t => ({
        id: t.id,
        amount: Number(t.amount),
        categoryId: t.category_id,
        subCategoryName: t.sub_category_name,
        date: t.date,
        note: t.note,
        type: t.type,
        isAsset: t.is_asset,
        installments: typeof t.installments === 'string' ? JSON.parse(t.installments) : t.installments,
        createdAt: t.created_at
    }));
    res.json(formattedData);
});

router.post('/transactions', async (req, res) => {
    const { id, amount, categoryId, subCategoryName, date, note, type, isAsset, installments } = req.body;
    const { data, error } = await supabase
        .from('transactions')
        .insert([{
            id,
            amount,
            category_id: categoryId,
            sub_category_name: subCategoryName,
            date,
            note,
            type,
            is_asset: isAsset,
            installments
        }])
        .select()
        .single();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
});

router.delete('/transactions/:id', async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.status(204).send();
});

// --- Assets ---
router.get('/assets', async (_req, res) => {
    const { data, error } = await supabase.from('assets').select('*');
    if (error) return res.status(500).json({ error: error.message });

    const formattedData = data.map(a => ({
        id: a.id,
        name: a.name,
        dailyCost: Number(a.daily_cost),
        holdingDays: a.holding_days,
        totalValue: Number(a.total_value)
    }));
    res.json(formattedData);
});

router.post('/assets', async (req, res) => {
    // Overwrites all assets (based on simple frontend flow for now)
    const assets = req.body; // Expecting array

    // Clear old
    await supabase.from('assets').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    // Insert new
    const toInsert = assets.map((a: any) => ({
        id: a.id,
        name: a.name,
        daily_cost: a.dailyCost,
        holding_days: a.holdingDays,
        total_value: a.totalValue
    }));

    const { data, error } = await supabase.from('assets').insert(toInsert).select();
    if (error) return res.status(500).json({ error: error.message });

    res.status(201).json(data);
});

export default router;
