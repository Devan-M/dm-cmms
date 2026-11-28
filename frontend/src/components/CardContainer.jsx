import React from 'react';

/**
 * Componente CardContainer (Usa a prop especial children)
 * Recebe props: title, subtitle, action, children
 */
function CardContainer({ title, subtitle, action, children }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:shadow-md">
      {(title || action) && (
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-5">
          <div>
            {title && <h2 className="text-lg font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center">{action}</div>}
        </div>
      )}
      <div className="flex-1 p-6">
        {children}
      </div>
    </div>
  );
}

export default CardContainer;
