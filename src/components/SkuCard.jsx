import { AlertTriangle, Calendar, History, Package, TrendingUp } from 'lucide-react';

function formatInr(amount) {
  if (amount === null || amount === undefined) return '—';
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

export default function SkuCard({ product, onInspectHistory }) {
  const price = Number(product.price_inr) || 0;
  const mrp = Number(product.mrp_inr) || price;
  const cost = Number(product.cost_inr) || 0;
  const marginPct =
    price > 0 && cost > 0 ? (((price - cost) / price) * 100).toFixed(1) : null;
  const minMargin = Number(product.min_margin_pct ?? 25);
  const marginHealthy = marginPct === null || Number(marginPct) >= minMargin;
  const lowStockFreeze = Number(product.stock_quantity) < 15;
  const sizes = Array.isArray(product.available_sizes) ? product.available_sizes : [];

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-xs font-semibold text-indigo-600">
              {product.sku}
            </span>
            <h3 className="mt-0.5 text-sm font-bold text-slate-900">{product.name}</h3>
            <p className="text-xs text-slate-500">
              {product.brand} · {product.category} · {product.colorway}
            </p>
          </div>
          {product.score !== undefined && (
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {(Number(product.score) * 100).toFixed(0)}% match
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <span className="text-slate-500">Selling / MRP</span>
            <div className="mt-0.5 font-bold text-slate-900">
              {formatInr(price)}
              {mrp > price && (
                <span className="ml-1 font-normal text-slate-400 line-through">
                  {formatInr(mrp)}
                </span>
              )}
            </div>
          </div>
          <div>
            <span className="text-slate-500">Cost (COGS)</span>
            <div className="mt-0.5 font-semibold text-slate-800">{formatInr(cost)}</div>
          </div>
          <div>
            <span className="text-slate-500">Margin / Floor</span>
            <div
              className={`mt-0.5 font-bold ${
                marginHealthy ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {marginPct !== null ? `${marginPct}%` : '—'}{' '}
              <span className="font-normal text-slate-400">/ {minMargin}%</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Package className="h-3.5 w-3.5 text-slate-400" />
            Stock: <strong className="text-slate-900">{product.stock_quantity}</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
            30d Sales: <strong className="text-slate-900">{product.units_sold_30d}</strong>
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {String(product.release_date || '').slice(0, 10)}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500">UK Sizes:</span>
          {sizes.map((sz) => {
            const isCore = sz >= 8 && sz <= 10;
            return (
              <span
                key={sz}
                className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                  isCore
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {sz}
              </span>
            );
          })}
          {lowStockFreeze && (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <AlertTriangle className="h-3 w-3" />
              Low stock (&lt;15)
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onInspectHistory(product)}
        className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
      >
        <History className="h-3.5 w-3.5" />
        View Festival & Holiday History
      </button>
    </div>
  );
}
