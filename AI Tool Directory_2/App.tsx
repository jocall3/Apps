
import React from 'react';
import Header from './components/Header';
import CategorySection from './components/CategorySection';
import { aiToolsData } from './constants/aiToolsData';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <Header />
        <div className="space-y-16 mt-12">
          {aiToolsData.map((category) => (
            <CategorySection key={category.name} category={category} />
          ))}
        </div>
      </main>
    </div>
  );
};

export default App;
