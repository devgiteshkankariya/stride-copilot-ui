import { X } from 'lucide-react';

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export default function SkuHistoryModal({ state, onClose }) {
  if (!state.open) return null;

  const { product, loading, error, rows } = state;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <span className="font-mono text-xs font-semibold text-indigo-600">
              {product?.sku}
            </span>
            <h3 className="text-base font-bold text-slate-900">
              {product?.name} — Festival & Holiday Discount History
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6">
          {loading && (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading campaign history from PostgreSQL...
            </p>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </div>
          )}
          {!loading && !error && rows.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No historical campaign rows recorded for this SKU yet.
            </p>
          )}
          {!loading && !error && rows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2 pr-3 font-semibold">Event</th>
                    <th className="pb-2 pr-3 font-semibold">Type</th>
                    <th className="pb-2 pr-3 font-semibold">Discount</th>
                    <th className="pb-2 pr-3 font-semibold">Sale Price</th>
                    <th className="pb-2 pr-3 font-semibold">Margin</th>
                    <th className="pb-2 pr-3 font-semibold">Units Sold</th>
                    <th className="pb-2 pr-3 font-semibold">Revenue</th>
                    <th className="pb-2 font-semibold">Window</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {r.event_name}
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                          {r.event_type}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-amber-700">
                        {r.discount_pct}%
                      </td>
                      <td className="py-2.5 pr-3 text-slate-800">
                        {formatInr(r.sale_price_inr)}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-emerald-700">
                        {r.gross_margin_pct}%
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900">
                        {r.units_sold}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-800">
                        {formatInr(r.revenue_inr)}
                      </td>
                      <td className="py-2.5 text-slate-500">
                        {String(r.start_date).slice(0, 10)} → {String(r.end_date).slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
