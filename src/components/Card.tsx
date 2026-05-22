import React from 'react';
import { cn } from '../lib/utils';

interface CardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, children, className }) => {
  return (
    <div className={cn("ey-card", className)}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-1 h-5 bg-ey-yellow" />
        <div>
          <h3 className="ey-header text-sm">{title}</h3>
          {subtitle && <p className="text-[10px] text-ey-mid-gray mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
};
