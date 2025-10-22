
import React from 'react';
import type { Category } from '../types';
import ToolCard from './ToolCard';

interface CategorySectionProps {
  category: Category;
}

const CategorySection: React.FC<CategorySectionProps> = ({ category }) => {
  return (
    <section>
      <div className="flex items-center gap-4 mb-6">
        <span className="text-sky-400">{category.icon}</span>
        <h2 className="text-3xl font-bold text-slate-100">{category.name}</h2>
      </div>
      <p className="text-slate-400 mb-8 max-w-4xl">{category.description}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {category.tools.map((tool) => (
          <ToolCard key={tool.name} tool={tool} />
        ))}
      </div>
    </section>
  );
};

export default CategorySection;
