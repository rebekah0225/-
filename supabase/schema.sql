-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  sub_categories JSONB DEFAULT '[]'::jsonb, -- Store subcategories as JSON [{name, icon}]
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Create Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount NUMERIC NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sub_category_name TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  note TEXT,
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  is_asset BOOLEAN DEFAULT false,
  installments JSONB, -- Store installment info {total, current, startDate}
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Assets Table
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  daily_cost NUMERIC NOT NULL,
  holding_days INTEGER NOT NULL,
  total_value NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add default data for categories (similar to DEFAULT_CATEGORIES in frontend)
INSERT INTO categories (id, name, icon, color, type, sub_categories)
VALUES 
  ('11111111-1111-1111-1111-111111111111', '餐饮', 'Utensils', '#8b5cf6', 'expense', '[{"name": "午餐", "icon": "Utensils"}, {"name": "晚餐", "icon": "Utensils"}, {"name": "外卖", "icon": "Truck"}, {"name": "咖啡", "icon": "Coffee"}]'),
  ('22222222-2222-2222-2222-222222222222', '购物', 'ShoppingBag', '#ec4899', 'expense', '[{"name": "超市", "icon": "ShoppingBasket"}, {"name": "服饰", "icon": "TShirt"}]')
ON CONFLICT (id) DO NOTHING;
