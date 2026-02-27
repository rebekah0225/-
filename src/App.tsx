/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from './lib/api';
import {
  LayoutGrid,
  BarChart3,
  Wallet,
  User,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Utensils,
  ShoppingBag,
  Car,
  Home,
  Film,
  Stethoscope,
  GraduationCap,
  Gift,
  Coffee,
  Cookie,
  Truck,
  Wine,
  Laptop,
  Dumbbell,
  Fuel,
  Info,
  Settings2,
  Trash2,
  ChevronRight as ChevronRightIcon,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek, startOfYear, endOfYear, differenceInDays } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { cn } from './lib/utils';
import { Category, Transaction, Asset, DEFAULT_CATEGORIES } from './types';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  rectSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// --- Mock Data ---
const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', amount: 6.50, categoryId: '1', subCategoryName: '精品咖啡', date: new Date().toISOString(), createdAt: new Date().toISOString(), type: 'expense' },
  { id: '2', amount: 3000.00, categoryId: '5', subCategoryName: '移动工作站', date: new Date('2025-12-01').toISOString(), createdAt: new Date('2025-12-01').toISOString(), type: 'expense', installments: { total: 12, current: 1, startDate: new Date('2025-12-01').toISOString() } },
  { id: '3', amount: 54.20, categoryId: '3', subCategoryName: '连锁加油站', date: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString(), type: 'expense' },
  { id: '4', amount: 112.45, categoryId: '2', subCategoryName: '生鲜超市', date: new Date(Date.now() - 86400000).toISOString(), createdAt: new Date(Date.now() - 86400000).toISOString(), type: 'expense' },
  { id: '5', amount: 2160.00, categoryId: '5', subCategoryName: '健身房会员', date: new Date('2025-10-15').toISOString(), createdAt: new Date('2025-10-15').toISOString(), type: 'expense', installments: { total: 12, current: 1, startDate: new Date('2025-10-15').toISOString() } },
  { id: '6', amount: 45.00, categoryId: '1', subCategoryName: '午餐', date: new Date(Date.now() - 172800000).toISOString(), createdAt: new Date(Date.now() - 172800000).toISOString(), type: 'expense' },
  { id: '7', amount: 12.00, categoryId: '1', subCategoryName: '零食', date: new Date(Date.now() - 259200000).toISOString(), createdAt: new Date(Date.now() - 259200000).toISOString(), type: 'expense' },
  { id: '8', amount: 88.00, categoryId: '2', subCategoryName: '服饰', date: new Date(Date.now() - 345600000).toISOString(), createdAt: new Date(Date.now() - 345600000).toISOString(), type: 'expense' },
  { id: '9', amount: 15.00, categoryId: '3', subCategoryName: '公交', date: new Date(Date.now() - 432000000).toISOString(), createdAt: new Date(Date.now() - 432000000).toISOString(), type: 'expense' },
  { id: '10', amount: 2500.00, categoryId: '4', subCategoryName: '房租', date: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(), createdAt: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(), type: 'expense' },
];

const MOCK_ASSETS: Asset[] = [
  { id: '1', name: '智能手机', dailyCost: 5.48, holdingDays: 152, totalValue: 5000 },
  { id: '2', name: '笔记本电脑', dailyCost: 12.20, holdingDays: 412, totalValue: 12000 },
  { id: '3', name: '无线耳机', dailyCost: 1.20, holdingDays: 680, totalValue: 1500 },
  { id: '4', name: '平板电脑', dailyCost: 3.40, holdingDays: 245, totalValue: 4000 },
  { id: '5', name: '智能手表', dailyCost: 2.15, holdingDays: 820, totalValue: 2500 },
  { id: '6', name: '游戏机', dailyCost: 1.88, holdingDays: 310, totalValue: 3000 },
];

// --- Components ---

const IconMap: Record<string, any> = {
  Utensils, ShoppingBag, Car, Home, Film, Stethoscope, GraduationCap, Gift,
  Coffee, Cookie, Truck, Wine, Laptop, Dumbbell, Fuel, Info, Settings2
};

const DynamicIcon = ({ name, className, size }: { name: string, className?: string, size?: number }) => {
  const Icon = IconMap[name] || Info;
  return <Icon className={className} size={size} />;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'stats' | 'assets' | 'profile' | 'categories' | 'add-category' | 'sub-categories'>('home');
  const [showAddModal, setShowAddModal] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedCategoryForSub, setSelectedCategoryForSub] = useState<Category | null>(null);

  // Load data from backend on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, trans, asts] = await Promise.all([
          api.getCategories(),
          api.getTransactions(),
          api.getAssets()
        ]);
        if (cats.length === 0) {
          // If no categories, we should probably initialize some default ones later,
          // but our backend schema handles it via SQL defaults (if they run the script)
          setCategories(DEFAULT_CATEGORIES);
        } else {
          setCategories(cats);
        }
        setTransactions(trans);
        setAssets(asts);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    };
    fetchData();
  }, []);

  const handleAddTransaction = async (t: Transaction) => {
    try {
      if (t.installments) {
        const monthlyAmount = t.amount / t.installments.total;
        const startDate = new Date(t.date);
        const newTransactions: Transaction[] = [];

        for (let i = 0; i < t.installments.total; i++) {
          const installmentDate = addMonths(startDate, i);
          const newTx = {
            ...t,
            id: i === 0 ? t.id : crypto.randomUUID(), // Assuming UUID supported
            amount: monthlyAmount,
            date: installmentDate.toISOString(),
            installments: {
              ...t.installments,
              current: i + 1
            }
          };
          newTransactions.push(newTx);
          // Assuming an API that can create multiple transactions isn't available, we'll create them one by one.
          await api.createTransaction(newTx);
        }
        setTransactions(prev => [...newTransactions, ...prev]);
      } else {
        const savedTx = await api.createTransaction(t);
        setTransactions(prev => [savedTx, ...prev]);
      }

      if (t.isAsset) {
        const category = categories.find(c => c.id === t.categoryId);
        const calculatedHoldingDays = Math.max(1, differenceInDays(new Date(), new Date(t.date)));

        const newAsset: Asset = {
          id: crypto.randomUUID(),
          name: t.note || t.subCategoryName || category?.name || '新资产',
          dailyCost: t.amount / calculatedHoldingDays,
          holdingDays: calculatedHoldingDays,
          totalValue: t.amount
        };

        const newAssetsList = [newAsset, ...assets];
        setAssets(newAssetsList);
        await api.saveAssets(newAssetsList);
      }
      setShowAddModal(false);
    } catch (e) {
      console.error("Failed to save transaction", e);
    }
  };

  const renderView = () => {
    switch (activeTab) {
      case 'home': return <HomeView transactions={transactions} categories={categories} currentDate={currentDate} onDateChange={setCurrentDate} />;
      case 'stats': return <StatsView transactions={transactions} categories={categories} />;
      case 'assets': return <AssetsView assets={assets} transactions={transactions} setAssets={async (newAssets) => {
        try {
          // We might not need to save back immediately if it's just a view calculation update, 
          // but the function signature remains the same
          await api.saveAssets(newAssets);
          setAssets(newAssets);
        } catch (e) {
          console.error(e);
        }
      }} />;
      case 'profile': return <ProfileView onManageCategories={() => setActiveTab('categories')} />;
      case 'categories': return <CategoryManagementView
        onBack={() => setActiveTab('profile')}
        categories={categories}
        setCategories={setCategories}
        onAddCategory={() => setActiveTab('add-category')}
        onSelectCategory={(cat) => {
          setSelectedCategoryForSub(cat);
          setActiveTab('sub-categories');
        }}
      />;
      case 'add-category': return <AddCategoryView
        onBack={() => setActiveTab('categories')}
        onSave={async (newCat) => {
          try {
            const savedCat = await api.createCategory({ ...newCat, id: crypto.randomUUID() });
            setCategories([...categories, savedCat]);
            setActiveTab('categories');
          } catch (e) {
            console.error(e);
          }
        }}
      />;
      case 'sub-categories': return <SubCategoryManagementView
        category={selectedCategoryForSub!}
        onBack={() => setActiveTab('categories')}
        onUpdateCategory={async (updatedCat) => {
          try {
            // In a more complete backend we would save just the subcat, or update the full cat record
            // For now our API overwrites the category, which fits this frontend design nicely
            const savedCat = await api.updateCategory(updatedCat);
            setCategories(categories.map(c => c.id === savedCat.id ? savedCat : c));
            setSelectedCategoryForSub(savedCat);
          } catch (e) {
            console.error(e);
          }
        }}
      />;
      default: return <HomeView transactions={transactions} categories={categories} currentDate={currentDate} onDateChange={setCurrentDate} />;
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-[#fbfaff] relative flex flex-col">
      <main className="flex-1 overflow-y-auto pb-24">
        {renderView()}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 nav-blur border-t border-lavender-100/50 px-8 py-3 pb-8 flex items-center justify-between z-40">
        <NavButton
          active={activeTab === 'home'}
          onClick={() => setActiveTab('home')}
          icon={<LayoutGrid size={24} />}
          label="首页"
        />
        <NavButton
          active={activeTab === 'stats'}
          onClick={() => setActiveTab('stats')}
          icon={<BarChart3 size={24} />}
          label="统计"
        />

        <div className="relative -top-6">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-14 h-14 rounded-full bg-lavender-500 text-white flex items-center justify-center shadow-lg shadow-lavender-300 border-4 border-[#fbfaff] active:scale-95 transition-transform"
          >
            <Plus size={32} strokeWidth={3} />
          </button>
        </div>

        <NavButton
          active={activeTab === 'assets'}
          onClick={() => setActiveTab('assets')}
          icon={<Wallet size={24} />}
          label="资产"
        />
        <NavButton
          active={activeTab === 'profile'}
          onClick={() => setActiveTab('profile')}
          icon={<User size={24} />}
          label="我的"
        />
      </nav>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddTransactionModal
            onClose={() => setShowAddModal(false)}
            categories={categories}
            onSave={handleAddTransaction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-colors",
        active ? "text-lavender-600" : "text-slate-400"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold">{label}</span>
    </button>
  );
}

// --- Views ---

function HomeView({ transactions, categories, currentDate, onDateChange }: { transactions: Transaction[], categories: Category[], currentDate: Date, onDateChange: (d: Date) => void }) {
  const expandedTransactions = useMemo(() => {
    // Since we now generate installment transactions upfront, we don't need to expand them here for display logic
    // unless we want to handle legacy data. Assuming new logic applies:
    return transactions;
  }, [transactions]);

  const totalExpense = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    return expandedTransactions
      .filter(t => {
        const d = new Date(t.date);
        return d >= monthStart && d <= monthEnd && t.type === 'expense';
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }, [expandedTransactions, currentDate]);

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);

    expandedTransactions
      .filter(t => {
        const d = new Date(t.date);
        return d >= monthStart && d <= monthEnd;
      })
      .forEach(t => {
        const dateObj = new Date(t.date);
        const dateKey = format(dateObj, 'yyyy-MM-dd');
        if (!groups[dateKey]) groups[dateKey] = [];
        groups[dateKey].push(t);
      });

    // Sort keys (yyyy-MM-dd) descending
    const sortedKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

    const sortedGroups: Array<{ key: string, label: string, items: Transaction[] }> = [];
    sortedKeys.forEach(dateKey => {
      const dateObj = new Date(dateKey);
      const displayDate = format(dateObj, 'MM月dd日');
      const dayLabel = isSameDay(dateObj, new Date()) ? '今天' :
        isSameDay(dateObj, new Date(Date.now() - 86400000)) ? '昨天' : displayDate;
      const label = `${dayLabel} · ${displayDate}`;

      // Sort transactions within day by createdAt descending
      const items = groups[dateKey].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      sortedGroups.push({ key: dateKey, label: dayLabel, items });
    });

    return sortedGroups;
  }, [expandedTransactions, currentDate]);

  const canGoNext = useMemo(() => {
    const now = new Date();
    const latestTxDate = transactions.length > 0
      ? new Date(Math.max(...transactions.map(t => new Date(t.date).getTime())))
      : now;

    const maxDate = latestTxDate > now ? latestTxDate : now;
    return startOfMonth(currentDate) < startOfMonth(maxDate);
  }, [transactions, currentDate]);

  const isEarliestMonth = useMemo(() => {
    if (transactions.length === 0) return true;
    const earliest = new Date(Math.min(...transactions.map(t => new Date(t.date).getTime())));
    return currentDate.getFullYear() === earliest.getFullYear() && currentDate.getMonth() === earliest.getMonth();
  }, [transactions, currentDate]);

  return (
    <div className="px-5 pt-4">
      <header className="flex items-center justify-center py-4 relative">
        {!isEarliestMonth && (
          <button
            onClick={() => onDateChange(subMonths(currentDate, 1))}
            className="absolute left-0 p-2 text-slate-400"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="flex items-center gap-1 cursor-pointer" onClick={() => onDateChange(new Date())}>
          <h1 className="text-lg font-bold text-slate-900">{format(currentDate, 'yyyy年M月')}</h1>
        </div>
        {canGoNext && (
          <button
            onClick={() => onDateChange(addMonths(currentDate, 1))}
            className="absolute right-0 p-2 text-slate-400"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </header>

      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#8E5AFA] to-[#7C3AED] p-10 text-white shadow-xl shadow-lavender-200 border border-white/10 mb-6 h-[180px] flex items-center justify-center shrink-0">
        <div className="flex flex-col items-center text-center gap-1">
          <p className="text-sm font-medium opacity-90">本月支出</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-medium opacity-90">¥</span>
            <h2 className="text-4xl font-bold tracking-tight">{totalExpense.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</h2>
          </div>
        </div>
        <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/5 blur-2xl"></div>
      </div>

      <div className="space-y-6 pb-10">
        {groupedTransactions.map(({ key, label, items }) => (
          <div key={key}>
            <div className="mx-1 my-3 px-4 py-2.5 flex justify-between items-center bg-white rounded-2xl shadow-sm border border-slate-50">
              <h3 className="text-sm font-bold text-slate-600">{label}</h3>
              <span className="text-xs font-semibold text-lavender-500">
                支出 ¥{items.reduce((sum, i) => sum + i.amount, 0).toFixed(2)}
              </span>
            </div>
            <div className="space-y-3">
              {items.map(t => {
                const category = categories.find(c => c.id === t.categoryId);
                return (
                  <div key={t.id} className="flex items-center gap-4 bg-white rounded-3xl p-4 ios-shadow border border-lavender-50/50">
                    <div className="w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-lavender-50 text-lavender-500">
                      <DynamicIcon name={category?.icon || 'Info'} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <p className="text-base font-bold text-slate-800">{t.note || t.subCategoryName || category?.name}</p>
                          {t.installments && (
                            <span className="rounded-md bg-lavender-50 px-1.5 py-0.5 text-[10px] font-bold text-lavender-500 border border-lavender-100">
                              {t.installments.current}/{t.installments.total}
                            </span>
                          )}
                        </div>
                        <p className="text-lg font-bold text-slate-900">-{t.amount.toFixed(2)}</p>
                      </div>
                      <p className="text-xs text-slate-400 font-medium mt-0.5">
                        {category?.name}{t.subCategoryName ? ` · ${t.subCategoryName}` : ''} {t.installments ? '• 分期' : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatsView({ transactions, categories }: { transactions: Transaction[], categories: Category[] }) {
  const [range, setRange] = useState<'week' | 'month' | 'year'>('month');
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  // Use transactions directly as installments are now separate records
  const expandedTransactions = transactions;

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    let start: Date, end: Date;

    if (range === 'week') {
      start = startOfWeek(now, { weekStartsOn: 1 });
      end = endOfWeek(now, { weekStartsOn: 1 });
    } else if (range === 'month') {
      start = startOfMonth(now);
      end = endOfMonth(now);
    } else {
      start = startOfYear(now);
      end = endOfYear(now);
    }

    return expandedTransactions.filter(t => {
      const d = new Date(t.date);
      return d >= start && d <= end && t.type === 'expense';
    });
  }, [expandedTransactions, range]);

  const data = useMemo(() => {
    const stats: Record<string, { total: number, subs: Record<string, number>, id: string }> = {};
    filteredTransactions.forEach(t => {
      if (!stats[t.categoryId]) {
        stats[t.categoryId] = { total: 0, subs: {}, id: t.categoryId };
      }
      stats[t.categoryId].total += t.amount;
      const subName = t.subCategoryName || '其他';
      stats[t.categoryId].subs[subName] = (stats[t.categoryId].subs[subName] || 0) + t.amount;
    });

    return Object.values(stats).map(stat => {
      const category = categories.find(c => c.id === stat.id);
      return {
        id: stat.id,
        name: category?.name || '其他',
        value: stat.total,
        color: category?.color || '#ccc',
        icon: category?.icon || 'Info',
        subs: Object.entries(stat.subs).map(([subName, subValue]) => ({
          name: subName,
          value: subValue,
          icon: category?.subCategories?.find(s => s.name === subName)?.icon || 'Info'
        })).sort((a, b) => b.value - a.value)
      };
    }).sort((a, b) => b.value - a.value);
  }, [filteredTransactions, categories]);

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="px-5 pt-4 pb-24">
      <h1 className="text-xl font-bold text-center py-4">支出统计</h1>

      <div className="flex rounded-xl bg-lavender-100/30 p-1 mb-8">
        <button
          onClick={() => setRange('week')}
          className={cn("flex-1 rounded-lg py-2 text-sm font-bold transition-all", range === 'week' ? "bg-white text-lavender-600 shadow-sm" : "text-slate-500")}
        >本周</button>
        <button
          onClick={() => setRange('month')}
          className={cn("flex-1 rounded-lg py-2 text-sm font-bold transition-all", range === 'month' ? "bg-white text-lavender-600 shadow-sm" : "text-slate-500")}
        >本月</button>
        <button
          onClick={() => setRange('year')}
          className={cn("flex-1 rounded-lg py-2 text-sm font-bold transition-all", range === 'year' ? "bg-white text-lavender-600 shadow-sm" : "text-slate-500")}
        >全年</button>
      </div>

      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <LayoutGrid size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-medium">暂无支出哦</p>
        </div>
      ) : (
        <>
          <div className="relative h-64 mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-xs text-slate-400 font-medium">支出总额</p>
              <p className="text-2xl font-bold text-slate-800">¥{total.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            {data.map(item => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs font-bold text-slate-600">{item.name}</span>
                <span className="text-xs text-slate-400 ml-auto">{Math.round((item.value / total) * 100)}%</span>
              </div>
            ))}
          </div>

          <h2 className="text-lg font-bold text-slate-800 mb-4">支出排行榜</h2>
          <div className="space-y-3">
            {data.map(item => (
              <div key={item.id} className="bg-white rounded-3xl p-4 ios-shadow border border-lavender-50/50">
                <div
                  className="flex items-center justify-between mb-2 cursor-pointer"
                  onClick={() => setExpandedCategory(expandedCategory === item.id ? null : item.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${item.color}20`, color: item.color }}>
                      <DynamicIcon name={item.icon} />
                    </div>
                    <span className="font-bold text-slate-800">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">¥{item.value.toFixed(2)}</span>
                    {item.subs.length > 0 && (
                      <ChevronRightIcon size={16} className={cn("text-slate-400 transition-transform", expandedCategory === item.id ? "rotate-90" : "")} />
                    )}
                  </div>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2">
                  <div className="h-full rounded-full" style={{ width: `${(item.value / total) * 100}%`, backgroundColor: item.color }} />
                </div>

                <AnimatePresence>
                  {expandedCategory === item.id && item.subs.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 mt-3 border-t border-slate-50 space-y-3">
                        {item.subs.map(sub => (
                          <div key={sub.name} className="flex items-center justify-between pl-2">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-50 text-slate-500">
                                <DynamicIcon name={sub.icon} size={16} />
                              </div>
                              <span className="text-sm font-medium text-slate-600">{sub.name}</span>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-sm font-bold text-slate-700">¥{sub.value.toFixed(2)}</span>
                              <span className="text-[10px] text-slate-400">{Math.round((sub.value / item.value) * 100)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function AssetsView({ assets, setAssets, transactions }: { assets: Asset[], setAssets: (a: Asset[]) => void, transactions: Transaction[] }) {
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const computedAssets = useMemo(() => {
    return assets.map(asset => {
      // Find the corresponding transaction to calculate the true holding days
      const tx = transactions.find(t =>
        t.isAsset &&
        t.amount === asset.totalValue &&
        (t.note === asset.name || t.subCategoryName === asset.name || asset.name.includes(t.note || ''))
      );

      let days = asset.holdingDays;
      if (tx) {
        days = Math.max(1, differenceInDays(new Date(), new Date(tx.date)));
      }

      return {
        ...asset,
        holdingDays: Math.max(1, days),
        dailyCost: asset.totalValue / Math.max(1, days)
      };
    });
  }, [assets, transactions]);

  const sortedAssets = useMemo(() => {
    return [...computedAssets].sort((a, b) => {
      return sortOrder === 'desc' ? b.holdingDays - a.holdingDays : a.holdingDays - b.holdingDays;
    });
  }, [computedAssets, sortOrder]);

  const totalDailyCost = useMemo(() => {
    return computedAssets.reduce((sum, a) => sum + a.dailyCost, 0);
  }, [computedAssets]);

  return (
    <div className="px-5 pt-4 pb-10">
      <h1 className="text-xl font-bold text-center py-4">资产实验室</h1>

      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#8E5AFA] to-[#7C3AED] p-8 text-white shadow-xl shadow-lavender-200 border border-white/10 mb-8">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium opacity-90">总日均成本</p>
          <div className="flex items-center gap-3">
            <h2 className="text-4xl font-bold tracking-tight">¥{totalDailyCost.toFixed(2)}</h2>
            <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold">+2.4% 较上月</span>
          </div>
        </div>
        <div className="absolute top-8 right-8 opacity-50">
          <BarChart3 size={24} />
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-800">我的资产</h2>
        <button
          onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
          className="text-lavender-600 text-xs font-bold flex items-center gap-1"
        >
          按持有时间排序 {sortOrder === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {sortedAssets.map(asset => (
          <div key={asset.id} className="bg-white rounded-[2rem] p-6 text-center ios-shadow border border-lavender-50/50">
            <p className="text-xs text-slate-400 font-medium mb-2">{asset.name}</p>
            <p className="text-2xl font-bold text-lavender-600 mb-1">¥{(asset.totalValue / asset.holdingDays).toFixed(2)}</p>
            <p className="text-[10px] text-slate-400 font-bold mb-3">日均成本</p>
            <p className="text-[10px] text-slate-400 font-medium">持有 <span className="text-slate-600 font-bold">{asset.holdingDays}天</span></p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileView({ onManageCategories }: { onManageCategories: () => void }) {
  return (
    <div className="px-5 pt-4">
      <h1 className="text-xl font-bold py-4">我的</h1>

      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-lavender-500 to-lavender-600 p-6 text-white shadow-xl shadow-lavender-200 mb-8">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full border-4 border-white/30 overflow-hidden bg-lavender-200">
            <img
              src="https://picsum.photos/seed/avatar/200/200"
              alt="Avatar"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold tracking-tight">小舒学长</h2>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md w-fit">
              <Info size={12} />
              <p className="text-xs font-medium">使用时长 342 天</p>
            </div>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>
      </div>

      <div className="bg-white rounded-[1.5rem] ios-shadow border border-lavender-50/50 overflow-hidden">
        <button
          onClick={onManageCategories}
          className="w-full flex items-center justify-between p-4 hover:bg-lavender-50/30 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-lavender-100 text-lavender-600">
              <LayoutGrid size={20} />
            </div>
            <span className="text-base font-medium text-slate-700">分类管理</span>
          </div>
          <ChevronRightIcon size={20} className="text-slate-300" />
        </button>
        <div className="mx-4 border-t border-slate-50"></div>
        <button className="w-full flex items-center justify-between p-4 hover:bg-lavender-50/30 transition-colors">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-lavender-100 text-lavender-600">
              <Info size={20} />
            </div>
            <span className="text-base font-medium text-slate-700">关于</span>
          </div>
          <ChevronRightIcon size={20} className="text-slate-300" />
        </button>
      </div>
    </div>
  );
}

function CategoryManagementView({ onBack, categories, setCategories, onAddCategory, onSelectCategory }: { onBack: () => void, categories: Category[], setCategories: (c: Category[]) => void, onAddCategory: () => void, onSelectCategory: (cat: Category) => void }) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = categories.findIndex(c => c.id === active.id);
      const newIndex = categories.findIndex(c => c.id === over.id);
      setCategories(arrayMove(categories, oldIndex, newIndex));
    }
  };

  return (
    <div className="px-5 pt-4 pb-24">
      <header className="flex items-center py-4">
        <button onClick={onBack} className="p-2 text-slate-600">
          <ChevronLeft size={24} />
        </button>
        <h1 className="flex-1 text-center pr-10 text-lg font-bold text-slate-900">分类管理</h1>
      </header>

      <div className="px-5 py-3 mb-4">
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <LayoutGrid size={14} />
          拖拽分类卡片可进行排序
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={categories.map(c => c.id)}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-3 gap-4 pb-10">
            {categories.map(cat => (
              <SortableCategoryItem key={cat.id} cat={cat} onClick={() => onSelectCategory(cat)} />
            ))}
            <button
              onClick={onAddCategory}
              className="flex aspect-square flex-col items-center justify-center rounded-2xl bg-lavender-50/30 border-2 border-dashed border-lavender-300 active:scale-95 transition-transform cursor-pointer"
            >
              <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-white text-lavender-500 shadow-sm border border-lavender-100">
                <Plus size={24} />
              </div>
              <span className="text-xs font-bold text-lavender-500">新增分类</span>
            </button>
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

interface SortableCategoryItemProps {
  cat: Category;
  onClick: () => void;
  key?: React.Key;
}

function SortableCategoryItem({ cat, onClick }: SortableCategoryItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: cat.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <button
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className="relative flex aspect-square flex-col items-center justify-center rounded-2xl bg-white border border-lavender-100 ios-shadow group active:scale-95 transition-transform"
    >
      <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-lavender-50 text-lavender-500">
        <DynamicIcon name={cat.icon} />
      </div>
      <span className="text-xs font-medium text-slate-700">{cat.name}</span>
      <div className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-slate-100 text-slate-400 border border-white shadow-sm">
        <Settings2 size={10} />
      </div>
    </button>
  );
}

function AddCategoryView({ onBack, onSave }: { onBack: () => void, onSave: (c: Category) => void }) {
  const [name, setName] = useState('');
  const [selectedColor] = useState('#7f13ec');
  const [selectedIcon, setSelectedIcon] = useState('Home');

  const icons = ['Home', 'ShoppingBag', 'Info', 'Settings2', 'Dumbbell', 'Utensils', 'Coffee', 'Car', 'Film', 'Gift'];

  const handleComplete = () => {
    if (!name.trim()) {
      alert('请输入分类名称');
      return;
    }
    onSave({
      id: crypto.randomUUID(),
      name,
      icon: selectedIcon,
      color: selectedColor,
      type: 'expense',
      subCategories: []
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f6f8] pb-10">
      <header className="flex items-center justify-between px-4 py-4 sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <button onClick={onBack} className="text-slate-600 text-base font-medium">取消</button>
        <h1 className="text-lg font-bold tracking-tight">新增分类</h1>
        <button onClick={handleComplete} className="text-lavender-600 text-base font-bold">完成</button>
      </header>
      <main className="flex-1 px-4 pb-10">
        <div className="space-y-2 mb-8 mt-6 flex flex-col items-center">
          <div
            className="w-24 h-20 rounded-full flex items-center justify-center mb-4 transition-all flex-none gap-3 px-4"
            style={{ backgroundColor: `${selectedColor}20`, color: selectedColor, height: '80px' }}
          >
            {!selectedIcon && <Plus size={24} className="opacity-40" />}
            {selectedIcon && <DynamicIcon name={selectedIcon} size={32} />}
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-14 bg-transparent border-none px-5 text-center text-xl font-bold focus:ring-0 focus:outline-none placeholder:text-slate-300 focus:placeholder:text-transparent transition-all"
            placeholder="请输入分类名称"
          />
        </div>
        <div className="space-y-6">
          <section>
            <h3 className="text-sm font-bold text-slate-500 ml-1 mb-4">选择图标</h3>
            <div className="grid grid-cols-5 gap-4">
              {icons.map(icon => (
                <button
                  key={icon}
                  onClick={() => setSelectedIcon(icon)}
                  className={cn(
                    "flex flex-col items-center justify-center aspect-square rounded-2xl transition-all",
                    selectedIcon === icon ? "bg-lavender-500 text-white shadow-lg shadow-lavender-200" : "bg-white text-slate-600 border border-lavender-100"
                  )}
                >
                  <DynamicIcon name={icon} />
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function SubCategoryManagementView({ category, onBack, onUpdateCategory }: { category: Category, onBack: () => void, onUpdateCategory: (c: Category) => void }) {
  const [newSubName, setNewSubName] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const subs = category.subCategories || [];
      const oldIndex = subs.findIndex(s => s.name === active.id);
      const newIndex = subs.findIndex(s => s.name === over.id);
      onUpdateCategory({
        ...category,
        subCategories: arrayMove(subs, oldIndex, newIndex)
      });
    }
  };

  const handleAddSub = () => {
    if (!newSubName.trim()) return;
    const newSub = { name: newSubName, icon: selectedIcon };
    onUpdateCategory({
      ...category,
      subCategories: [...(category.subCategories || []), newSub]
    });
    setNewSubName('');
    setShowIconPicker(false);
  };

  const handleDeleteSub = (name: string) => {
    onUpdateCategory({
      ...category,
      subCategories: category.subCategories?.filter(s => s.name !== name)
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f6f6f8] pb-10">
      <header className="flex items-center bg-white px-4 py-4 border-b border-lavender-500/10">
        <button onClick={onBack} className="text-lavender-600 flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-lavender-100 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-slate-900 text-lg font-bold flex-1 text-center pr-10">{category.name} - 二级分类</h1>
      </header>
      <main className="flex-1 overflow-y-auto pb-24 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-slate-600 text-sm font-bold uppercase tracking-wider">现有二级分类</h3>
          <span className="text-lavender-600 text-xs font-medium">拖拽可排序</span>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={category.subCategories?.map(s => s.name) || []}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3 mb-8">
              {category.subCategories?.map(sub => (
                <SortableSubItem key={sub.name} sub={sub} onDelete={() => handleDeleteSub(sub.name)} />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        <div className="flex items-center gap-3 mb-4 px-2 flex-nowrap">
          <button
            onClick={() => setShowIconPicker(!showIconPicker)}
            className={cn(
              "h-10 rounded-lg flex items-center justify-center transition-colors px-3 gap-2 flex-none",
              selectedIcon ? "bg-lavender-500 text-white" : "bg-lavender-500/5 border border-lavender-500/20 text-lavender-500"
            )}
          >
            {!selectedIcon && <Plus size={20} />}
            {selectedIcon && <DynamicIcon name={selectedIcon} />}
          </button>
          <input
            value={newSubName}
            onChange={(e) => setNewSubName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddSub()}
            className="flex-1 min-w-0 bg-transparent border-none focus:ring-0 focus:outline-none text-slate-900 placeholder:text-slate-400 text-lg font-medium focus:placeholder:text-transparent"
            placeholder="输入新子分类名称..."
            type="text"
          />
          {newSubName && (
            <button onClick={handleAddSub} className="text-lavender-600 font-bold text-sm flex-none whitespace-nowrap">添加</button>
          )}
        </div>

        {showIconPicker && (
          <div className="bg-white rounded-2xl p-4 ios-shadow border border-lavender-100 mb-8">
            <h3 className="text-slate-600 text-sm font-bold uppercase tracking-wider mb-4">选择图标</h3>
            <div className="grid grid-cols-5 gap-4">
              {['Utensils', 'Coffee', 'Truck', 'Wine', 'Cookie', 'Laptop', 'Dumbbell', 'Fuel', 'Info', 'Settings2'].map(icon => (
                <button
                  key={icon}
                  onClick={() => {
                    setSelectedIcon(icon);
                    setShowIconPicker(false);
                  }}
                  className={cn(
                    "aspect-square flex items-center justify-center rounded-xl border transition-all",
                    selectedIcon === icon ? "bg-lavender-100 border-lavender-500 text-lavender-600" : "bg-white border-lavender-500/10 text-lavender-600 hover:bg-lavender-50"
                  )}
                >
                  <DynamicIcon name={icon} />
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
      <footer className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-md border-t border-lavender-500/10 max-w-md mx-auto z-20">
        <button onClick={onBack} className="w-full bg-lavender-500 hover:bg-lavender-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-lavender-500/25 transition-all active:scale-[0.98]">
          保存修改
        </button>
      </footer>
    </div>
  );
}

interface SortableSubItemProps {
  sub: { name: string, icon: string };
  onDelete: () => void;
  key?: React.Key;
}

function SortableSubItem({ sub, onDelete }: SortableSubItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: sub.name });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-lavender-500/5 group"
    >
      <div {...attributes} {...listeners} className="text-lavender-500/40 group-hover:text-lavender-500 transition-colors cursor-grab">
        <LayoutGrid size={20} />
      </div>
      <div className="flex items-center justify-center rounded-lg bg-lavender-500/10 shrink-0 size-10 text-lavender-600">
        <DynamicIcon name={sub.icon} />
      </div>
      <div className="flex-1">
        <p className="text-slate-900 text-base font-semibold">{sub.name}</p>
      </div>
      <button onClick={onDelete} className="shrink-0 text-rose-500 hover:bg-rose-50 p-1 rounded-full transition-colors">
        <Trash2 size={20} />
      </button>
    </div>
  );
}

// --- Modals ---

function AddTransactionModal({ onClose, categories, onSave }: { onClose: () => void, categories: Category[], onSave: (t: Transaction) => Promise<void> | void }) {
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [selectedSub, setSelectedSub] = useState(categories[0].subCategories?.[0]);
  const [isInstallment, setIsInstallment] = useState(false);
  const [installmentMonths, setInstallmentMonths] = useState(12);
  const [isAsset, setIsAsset] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      await onSave({
        id: crypto.randomUUID(),
        amount: numAmount,
        note: name,
        categoryId: selectedCategory.id,
        subCategoryName: selectedSub?.name,
        date: selectedDate.toISOString(),
        createdAt: new Date().toISOString(),
        type: 'expense',
        isAsset,
        installments: isInstallment ? { total: installmentMonths, current: 1, startDate: selectedDate.toISOString() } : undefined
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = useMemo(() => {
    const numAmount = parseFloat(amount);
    return !isNaN(numAmount) && numAmount > 0 && name.trim().length > 0;
  }, [amount, name]);

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    return eachDayOfInterval({ start, end });
  }, [selectedDate]);

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-[#fbfaff] z-50 flex flex-col max-w-md mx-auto"
    >
      <header className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <button onClick={onClose} className="p-2 text-slate-400">
          <X size={24} />
        </button>
        <h2 className="text-slate-800 text-lg font-bold">添加新账单</h2>
        <div className="w-10" /> {/* Spacer to balance the header since we removed the check button */}
      </header>

      <div className="flex-1 overflow-y-auto pb-24">
        <div className="py-8 px-4 text-center">
          <span className="text-slate-400 text-xs font-medium tracking-widest mb-2 block uppercase">支出金额</span>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-2xl font-bold text-lavender-500">¥</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="text-slate-800 tracking-tight text-5xl font-bold leading-tight bg-transparent border-none focus:ring-0 focus:outline-none w-48 text-center focus:placeholder:text-transparent"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="px-5 mb-6">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent border-none focus:ring-0 focus:outline-none text-center text-lg font-bold text-slate-700 placeholder:text-slate-300 focus:placeholder:text-transparent"
            placeholder="账单名称..."
          />
        </div>

        <div className="px-4 mb-8">
          <div className="bg-lavender-100/30 rounded-2xl p-4 ios-shadow border border-white">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setSelectedDate(subMonths(selectedDate, 1))} className="p-2 hover:bg-white/50 rounded-full text-lavender-500">
                <ChevronLeft size={18} />
              </button>
              <p className="text-slate-700 text-sm font-bold">{format(selectedDate, 'yyyy年 MM月')}</p>
              <button onClick={() => setSelectedDate(addMonths(selectedDate, 1))} className="p-2 hover:bg-white/50 rounded-full text-lavender-500">
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="grid grid-cols-7 text-center">
              {['日', '一', '二', '三', '四', '五', '六'].map(d => (
                <span key={d} className="text-[10px] font-bold text-slate-400 pb-3">{d}</span>
              ))}
              {Array.from({ length: startOfMonth(selectedDate).getDay() }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {daysInMonth.map((day) => (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    "h-8 flex items-center justify-center text-xs font-medium transition-all",
                    isSameDay(day, selectedDate) ? "bg-lavender-500 text-white rounded-full w-8 mx-auto font-bold" : "text-slate-600 hover:bg-lavender-100/50 rounded-full"
                  )}
                >
                  {format(day, 'd')}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-4 border-b border-lavender-100 shrink-0">
          <div className="flex overflow-x-auto hide-scrollbar px-4 gap-6 pb-2 flex-nowrap items-center">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedSub(cat.subCategories?.[0]);
                }}
                className={cn(
                  "flex flex-col items-center justify-center pb-2 min-w-[70px] whitespace-nowrap transition-all relative shrink-0",
                  selectedCategory.id === cat.id ? "text-lavender-600 scale-110" : "text-slate-400"
                )}
              >
                <p className="text-sm font-bold">{cat.name}</p>
                {selectedCategory.id === cat.id && (
                  <motion.div
                    layoutId={`activeCategory-${selectedDate.getMonth()}`}
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-lavender-500 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 p-4">
          {selectedCategory.subCategories?.map(sub => (
            <button
              key={sub.name}
              onClick={() => setSelectedSub(sub)}
              className="flex flex-col gap-2 p-2 items-center justify-center"
            >
              <div className={cn(
                "w-14 h-14 rounded-2xl flex items-center justify-center transition-all",
                selectedSub?.name === sub.name ? "bg-lavender-100 text-lavender-600 scale-110" : "bg-white border border-slate-100 ios-shadow text-lavender-400"
              )}>
                <DynamicIcon name={sub.icon} />
              </div>
              <h2 className="text-slate-600 text-[12px] font-medium">{sub.name}</h2>
            </button>
          ))}
        </div>

        <div className="mt-4 px-4 space-y-3 pb-8">
          <div className="bg-white rounded-2xl border border-slate-100 ios-shadow overflow-hidden">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-lavender-500/10 rounded-lg text-lavender-500">
                  <Settings2 size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-800">分期付款</h3>
                  <p className="text-[11px] text-slate-400">将金额分摊至多个月份</p>
                </div>
              </div>
              <Switch checked={isInstallment} onChange={setIsInstallment} />
            </div>
            {isInstallment && (
              <div className="px-5 pb-6 pt-2">
                <div className="flex justify-between text-[10px] font-bold mb-4 text-slate-400">
                  <span className="text-lavender-500">3个月</span>
                  <span>60个月</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="60"
                  value={installmentMonths}
                  onChange={(e) => setInstallmentMonths(parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-lavender-500"
                />
                <div className="mt-4 text-center">
                  <span className="text-2xl font-bold text-lavender-500">{installmentMonths}</span>
                  <span className="text-xs font-bold text-slate-400 ml-1">期 (月)</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 ios-shadow">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-lavender-500/10 rounded-lg text-lavender-500">
                <Wallet size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-800">设为资产</h3>
                <p className="text-[11px] text-slate-400">同步至资产实验室追踪</p>
              </div>
            </div>
            <Switch checked={isAsset} onChange={setIsAsset} />
          </div>

          <button
            onClick={handleSave}
            disabled={!isFormValid || isSubmitting}
            className={cn(
              "w-full py-4 rounded-2xl text-base font-bold tracking-wide shadow-lg mt-4 transition-all",
              (isFormValid && !isSubmitting)
                ? "bg-lavender-500 text-white shadow-lavender-200 active:scale-[0.98]"
                : "bg-slate-100 text-slate-400 shadow-none cursor-not-allowed"
            )}
          >
            {isSubmitting ? '保存中...' : '保存账单'}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function Switch({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        "w-11 h-6 rounded-full transition-colors relative",
        checked ? "bg-lavender-500" : "bg-slate-200"
      )}
    >
      <div className={cn(
        "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm",
        checked ? "translate-x-5" : "translate-x-0"
      )} />
    </button>
  );
}
