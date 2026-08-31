import React from 'react';
import { CATEGORIES } from '../data/initialLaptops';
import { CategoryItem } from '../types';
import { ArrowRight, Layers, Sparkles, Tag, ChevronRight } from 'lucide-react';

interface CategoriesPageProps {
  categories?: CategoryItem[];
  setActiveTab: (tab: string) => void;
  setSelectedCategory: (cat: string) => void;
  setSelectedSubCategory?: (sub: string) => void;
  setSelectedBrand: (brand: string) => void;
}

export const CategoriesPage: React.FC<CategoriesPageProps> = ({
  categories = CATEGORIES,
  setActiveTab,
  setSelectedCategory,
  setSelectedSubCategory,
  setSelectedBrand
}) => {
  const displayCats = categories && categories.length > 0 ? categories : CATEGORIES;

  const handleCategoryClick = (catName: string) => {
    setSelectedCategory(catName);
    if (setSelectedSubCategory) setSelectedSubCategory('all');
    setSelectedBrand('all');
    setActiveTab('shop');
  };

  const handleSubCategoryClick = (e: React.MouseEvent, catName: string, subName: string) => {
    e.stopPropagation();
    setSelectedCategory(catName);
    if (setSelectedSubCategory) setSelectedSubCategory(subName);
    setSelectedBrand('all');
    setActiveTab('shop');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 space-y-4 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest border border-amber-500/30">
            <Layers className="w-3.5 h-3.5" />
            <span>14 Marketplace Departments & Subcategories</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Browse All Categories
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Explore our complete department catalog. Select a main category or jump directly to any subcategory to find curated products with verified warranties and fast nationwide delivery.
          </p>
        </div>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayCats.map((cat) => (
          <div
            key={cat.id}
            onClick={() => handleCategoryClick(cat.name)}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:shadow-xl hover:border-amber-500 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
          >
            <div>
              {/* Image & Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 group-hover:scale-105 transition-transform border border-slate-200 dark:border-slate-700">
                  <img 
                    src={cat.imageUrl || (cat as any).image || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80'} 
                    alt={cat.name} 
                    className="w-full h-full object-cover" 
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase">
                    <Tag className="w-3 h-3" />
                    <span>Department</span>
                  </div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors truncate">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                    {cat.description || 'Browse curated listings and verified checking warranty items.'}
                  </p>
                </div>
              </div>

              {/* Subcategories list */}
              {cat.subcategories && cat.subcategories.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2">
                    Popular Subcategories ({cat.subcategories.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cat.subcategories.map((sub, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={(e) => handleSubCategoryClick(e, cat.name, sub)}
                        className="bg-slate-100 hover:bg-amber-500 hover:text-slate-950 dark:bg-slate-800 dark:hover:bg-amber-500 dark:hover:text-slate-950 text-slate-700 dark:text-slate-300 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <span>{sub}</span>
                        <ChevronRight className="w-2.5 h-2.5 opacity-60" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom CTA */}
            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
              <span>View All in {cat.name}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

