import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  headerAction,
  footer,
  className = '',
  bodyClassName = '',
  hoverEffect = false,
  glass = false,
  ...props
}) => {
  return (
    <div
      className={`rounded-2xl border p-5 sm:p-6 transition-all duration-200 ${
        glass
          ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      } ${
        hoverEffect
          ? 'shadow-sm hover:shadow-md hover:border-teal-600/30 dark:hover:border-teal-500/30'
          : 'shadow-sm shadow-slate-200/50 dark:shadow-none'
      } ${className}`}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            {title && (
              <h3 className="font-bold text-base text-[#0F172A] dark:text-white leading-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}

      <div className={`text-slate-700 dark:text-slate-300 text-sm leading-relaxed ${bodyClassName}`}>
        {children}
      </div>

      {footer && (
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end text-xs">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
