import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    children: React.ReactNode;
}

export const Select: React.FC<SelectProps> = ({ children, className = '', ...props }) => {
  const baseStyles = 'w-full p-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-200';
  const combinedClassName = `${baseStyles} ${className}`;

  return (
    <select className={combinedClassName} {...props}>
      {children}
    </select>
  );
};
