
import React, { useState, useEffect } from 'react';

interface ToastWidgetProps {
  message: string;
  status: 'success' | 'error' | 'info';
}

const statusClasses = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
};

export const ToastWidget: React.FC<ToastWidgetProps> = ({ message, status }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <div className={`flex items-center p-3 rounded-lg text-white animate-fade-in ${statusClasses[status]}`}>
      <p className="text-sm font-medium">{message}</p>
      <button onClick={() => setVisible(false)} className="ml-4 text-xl font-bold leading-none">&times;</button>
    </div>
  );
};
