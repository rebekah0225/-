export interface SubCategory {
  name: string;
  icon: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'expense' | 'income';
  subCategories?: SubCategory[];
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  subCategoryName?: string;
  date: string; // ISO string
  note?: string;
  type: 'expense' | 'income';
  isAsset?: boolean;
  createdAt: string; // ISO string for sorting within day
  installments?: {
    total: number;
    current: number;
    startDate: string;
  };
}

export interface Asset {
  id: string;
  name: string;
  dailyCost: number;
  holdingDays: number;
  totalValue: number;
}

export const DEFAULT_CATEGORIES: Category[] = [
  { 
    id: '1', 
    name: '餐饮', 
    icon: 'Utensils', 
    color: '#8b5cf6', 
    type: 'expense', 
    subCategories: [
      { name: '午餐', icon: 'Utensils' },
      { name: '晚餐', icon: 'Utensils' },
      { name: '外卖', icon: 'Truck' },
      { name: '咖啡', icon: 'Coffee' },
      { name: '零食', icon: 'Cookie' },
      { name: '酒水', icon: 'Wine' }
    ] 
  },
  { 
    id: '2', 
    name: '购物', 
    icon: 'ShoppingBag', 
    color: '#ec4899', 
    type: 'expense', 
    subCategories: [
      { name: '超市', icon: 'ShoppingBasket' },
      { name: '服饰', icon: 'TShirt' },
      { name: '日用品', icon: 'ShoppingBag' }
    ] 
  },
  { 
    id: '3', 
    name: '交通', 
    icon: 'Car', 
    color: '#3b82f6', 
    type: 'expense', 
    subCategories: [
      { name: '打车', icon: 'Taxi' },
      { name: '公交', icon: 'Bus' },
      { name: '加油', icon: 'Fuel' }
    ] 
  },
  { 
    id: '4', 
    name: '居住', 
    icon: 'Home', 
    color: '#f59e0b', 
    type: 'expense', 
    subCategories: [
      { name: '房租', icon: 'Home' },
      { name: '水电', icon: 'Lightbulb' },
      { name: '维修', icon: 'Hammer' }
    ] 
  },
  { 
    id: '5', 
    name: '娱乐', 
    icon: 'Film', 
    color: '#10b981', 
    type: 'expense', 
    subCategories: [
      { name: '电影', icon: 'Film' },
      { name: '游戏', icon: 'Gamepad' },
      { name: '旅游', icon: 'Plane' }
    ] 
  },
  { 
    id: '6', 
    name: '医疗', 
    icon: 'Stethoscope', 
    color: '#ef4444', 
    type: 'expense', 
    subCategories: [
      { name: '药品', icon: 'Medicine' },
      { name: '挂号', icon: 'Hospital' }
    ] 
  },
  { 
    id: '7', 
    name: '学习', 
    icon: 'GraduationCap', 
    color: '#6366f1', 
    type: 'expense', 
    subCategories: [
      { name: '书籍', icon: 'Book' },
      { name: '课程', icon: 'Projector' }
    ] 
  },
  { 
    id: '8', 
    name: '人情', 
    icon: 'Gift', 
    color: '#f43f5e', 
    type: 'expense', 
    subCategories: [
      { name: '红包', icon: 'RedPacket' },
      { name: '礼物', icon: 'Gift2' }
    ] 
  },
];
