import React from 'react';

const Input = ({
  label,
  name,
  type = 'text',
  placeholder = '',
  value,
  onChange,
  error,
  helperText,
  required = false,
  options = [],
  className = '',
  rows = 3,
  ...props
}) => {
  const inputBaseStyles =
    'w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-[#0F766E]/20';

  const borderStyles = error
    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
    : 'border-slate-300 dark:border-slate-700 focus:border-[#0F766E] dark:focus:border-teal-400';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-xs font-semibold text-[#0F172A] dark:text-slate-200">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {type === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className={`${inputBaseStyles} ${borderStyles} cursor-pointer`}
          required={required}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          rows={rows}
          className={`${inputBaseStyles} ${borderStyles} resize-none`}
          required={required}
          {...props}
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`${inputBaseStyles} ${borderStyles}`}
          required={required}
          {...props}
        />
      )}

      {error ? (
        <p className="text-xs text-rose-600 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal">{helperText}</p>
      ) : null}
    </div>
  );
};

export default Input;
