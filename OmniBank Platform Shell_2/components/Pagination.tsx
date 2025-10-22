import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ currentPage, totalItems, itemsPerPage, onPageChange }) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  if (totalPages <= 1) {
    return <div className="h-[61px] bg-surface border-t border-border"></div>; // Keep layout consistent
  }

  const handlePrev = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex-shrink-0 flex items-center justify-between px-6 py-3 bg-surface border-t border-border">
      <p className="text-sm text-text-secondary">
        Showing <span className="font-medium text-text-main">{startItem}</span> to <span className="font-medium text-text-main">{endItem}</span> of <span className="font-medium text-text-main">{totalItems}</span> results
      </p>
      <nav className="flex items-center space-x-2" aria-label="Pagination">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          className="flex items-center px-3 py-1 text-sm font-medium border rounded-md bg-surface-2 border-border text-text-secondary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface"
        >
          <ChevronLeftIcon className="w-4 h-4 mr-1" />
          Previous
        </button>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className="flex items-center px-3 py-1 text-sm font-medium border rounded-md bg-surface-2 border-border text-text-secondary disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface"
        >
          Next
          <ChevronRightIcon className="w-4 h-4 ml-1" />
        </button>
      </nav>
    </div>
  );
};