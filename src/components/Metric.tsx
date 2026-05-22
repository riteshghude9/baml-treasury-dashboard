import React from 'react';

interface MetricProps {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export const Metric: React.FC<MetricProps> = ({ label, value, subValue, trend }) => {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] text-ey-mid-gray uppercase tracking-wider mb-1">{label}</span>
      <div className="flex items-baseline gap-2">
        <span className="ey-number text-xl">{value}</span>
        {trend && (
          <span className={trend.isPositive ? "text-ey-success text-[10px]" : "text-ey-danger text-[10px]"}>
            {trend.value}
          </span>
        )}
      </div>
      {subValue && <span className="text-[10px] text-ey-light-gray mt-1">{subValue}</span>}
    </div>
  );
};
