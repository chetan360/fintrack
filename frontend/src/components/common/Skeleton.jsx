import React from 'react';

export const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-[#EDE8DD] dark:bg-[#1E2530] rounded-lg ${className}`}
    />
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-[#FFFDF9] dark:bg-[#151A22] rounded-2xl border border-[#DDD6C7] dark:border-[#242B36] p-5 space-y-3.5">
      <Skeleton className="h-3.5 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-3/4" />
    </div>
  );
};

export const TableRowSkeleton = () => {
  return (
    <div className="flex items-center justify-between py-4 px-6 border-b border-[#EDE8DD] dark:border-[#242B36] animate-pulse">
      <div className="flex items-center space-x-4">
        <Skeleton className="w-10 h-10 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-5 w-24" />
    </div>
  );
};

export default Skeleton;
