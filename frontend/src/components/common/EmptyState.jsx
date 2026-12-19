import React from 'react';
import { motion } from 'framer-motion';
import { Receipt, Plus } from 'lucide-react';
import Button from './Button';

export const EmptyState = ({
  icon: Icon = Receipt,
  title = 'No records found',
  description = 'You have not added any items yet.',
  actionLabel,
  onAction,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-center justify-center p-8 sm:p-10 text-center rounded-2xl bg-[#F6F3EC]/70 dark:bg-[#0E1116]/60 border border-dashed border-[#C8BFAE] dark:border-[#353C49]"
    >
      <div className="relative w-14 h-14 rounded-2xl bg-[#FFFDF9] dark:bg-[#151A22] border border-[#DDD6C7] dark:border-[#242B36] text-[#D96B27] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#D96B27]" />
      </div>
      <h3 className="text-base font-bold text-[#14191F] dark:text-[#F3F0EA] font-editorial mb-1">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#6B6458] dark:text-[#A0998C] max-w-sm mb-5 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} icon={Plus} size="md">
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};

export default EmptyState;
