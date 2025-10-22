
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-6 text-center p-8">
      <div className="animate-spin rounded-full h-24 w-24 border-t-4 border-b-4 border-cyan-500"></div>
      <h2 className="text-2xl font-semibold text-slate-300">
        AI is thinking...
      </h2>
      <p className="text-slate-400 max-w-sm">
        Fusing pixels and blending features. This can take a moment, please be patient!
      </p>
    </div>
  );
};

export default Loader;
