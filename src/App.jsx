import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Database,
  Footprints,
  Loader2,
  Send,
  Settings2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  fetchDiscountInsight,
  fetchHealth,
  fetchProductDiscountHistory,
  fetchVectorStatus,
  getApiBaseUrl,
  setApiBaseUrl,
} from './api/client';
import RecommendationPanel from './components/RecommendationPanel';
import SkuCard from './components/SkuCard';
import SkuHistoryModal from './components/SkuHistoryModal';

const PRESET_SCENARIOS = [
  {
    label: 'Diwali Maha Sale — Slow Trail Shoes',
    question:
      'What discount should we run for Diwali Maha Sale on slow-moving Trail shoes with high stock without breaching margin guardrails?',
    category: 'Trail',
    eventType: 'Festival',
    minStock: '50',
  },
  {
    label: 'Republic Day — Core Running Footwear',
    question:
      'Recommend Republic Day Sale discounts for Running shoes while protecting flagship carbon racers and maintaining at least 28% gross margin.',
    category: 'Running',
    eventType: 'National Holiday',
    minStock: '25',
  },
  {
    label: 'Monsoon Waterproof & Trail Push',
    question:
      'Which waterproof or monsoon-ready Trail and Running shoes should we promote during July-August Monsoon clearance, and at what discount %?',
    category: 'Trail',
    eventType: 'Seasonal',
    minStock: '30',
  },
  {
    label: 'EOSS Clearance — Lifestyle Overstock',
    question:
      'Identify overstocked Lifestyle sneakers ready for End-of-Season Sale clearance while staying above the 18% margin floor.',
    category: 'Lifestyle',
    eventType: 'Seasonal',
    minStock: '80',
  },
];

const CATEGORIES = ['', 'Running', 'Trail', 'Basketball', 'Training', 'Lifestyle'];
const BRANDS = [
  '',
  'AeroStride',
  'VelocityLab',
  'CrestWalk',
  'UrbanPeak',
  'NitroForm',
  'TerraGrip',
];
const EVENT_TYPES = ['', 'Festival', 'National Holiday', 'Seasonal', 'Regular'];
const MODELS = [
  { value: '', label: 'Auto (gemini-3.5-flash-lite + fallback)' },
  { value: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (Fast)' },
  { value: 'gemini-3.1-flash-lite', label: 'gemini-3.1-flash-lite (Fastest)' },
  { value: 'gemini-4-hydrogen', label: 'gemini-4-hydrogen' },
  { value: 'gemini-4-argon', label: 'gemini-4-argon' },
];

export default function App() {
  const [apiUrlInput, setApiUrlInput] = useState(getApiBaseUrl);
  const [showUrlBar, setShowUrlBar] = useState(false);

  const [health, setHealth] = useState({ status: 'checking', data: null, error: null });
  const [vectorStatus, setVectorStatus] = useState(null);

  const [question, setQuestion] = useState(PRESET_SCENARIOS[0].question);
  const [category, setCategory] = useState(PRESET_SCENARIOS[0].category);
  const [brand, setBrand] = useState('');
  const [eventType, setEventType] = useState(PRESET_SCENARIOS[0].eventType);
  const [maxPrice, setMaxPrice] = useState('');
  const [minStock, setMinStock] = useState(PRESET_SCENARIOS[0].minStock);
  const [limit, setLimit] = useState('8');
  const [model, setModel] = useState('');

  const [loadingInsight, setLoadingInsight] = useState(false);
  const [insightError, setInsightError] = useState('');
  const [insightResult, setInsightResult] = useState(null);
  const [activeTab, setActiveTab] = useState('skus');

  const [historyModal, setHistoryModal] = useState({
    open: false,
    product: null,
    loading: false,
    error: '',
    rows: [],
  });

  const refreshBackendStatus = async () => {
    setHealth((prev) => ({ ...prev, status: 'checking', error: null }));
    try {
      const [h, v] = await Promise.all([fetchHealth(), fetchVectorStatus()]);
      setHealth({ status: h.status || 'ok', data: h, error: null });
      setVectorStatus(v);
    } catch (err) {
      setHealth({ status: 'offline', data: null, error: err.message });
    }
  };

  useEffect(() => {
    refreshBackendStatus();
  }, []);

  const handleSaveApiUrl = (e) => {
    e.preventDefault();
    const updated = setApiBaseUrl(apiUrlInput);
    setApiUrlInput(updated);
    setShowUrlBar(false);
    refreshBackendStatus();
  };

  const applyPreset = (preset) => {
    setQuestion(preset.question);
    setCategory(preset.category);
    setEventType(preset.eventType);
    setMinStock(preset.minStock);
    setBrand('');
    setMaxPrice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoadingInsight(true);
    setInsightError('');

    try {
      const payload = {
        question: question.trim(),
        limit: Number(limit) || 8,
      };
      if (category) payload.category = category;
      if (brand) payload.brand = brand;
      if (eventType) payload.eventType = eventType;
      if (maxPrice !== '') payload.maxPrice = Number(maxPrice);
      if (minStock !== '') payload.minStock = Number(minStock);
      if (model) payload.model = model;

      const data = await fetchDiscountInsight(payload);
      setInsightResult(data);
      setActiveTab('skus');
    } catch (err) {
      setInsightError(err.message || 'Failed to generate discount recommendation.');
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleInspectHistory = async (product) => {
    setHistoryModal({
      open: true,
      product,
      loading: true,
      error: '',
      rows: [],
    });

    try {
      const res = await fetchProductDiscountHistory(product.id);
      setHistoryModal({
        open: true,
        product: res.product || product,
        loading: false,
        error: '',
        rows: res.discountHistory || [],
      });
    } catch (err) {
      setHistoryModal({
        open: true,
        product,
        loading: false,
        error: err.message || 'Unable to load discount history.',
        rows: [],
      });
    }
  };

  const isHealthy = health.status === 'ok';

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Footprints className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                Stride Copilot AI
              </h1>
              <p className="text-xs text-slate-500">
                Footwear Product Manager Discount &amp; Margin Copilot
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {vectorStatus && (
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 md:flex">
                <Database className="h-3.5 w-3.5 text-indigo-600" />
                <span>
                  Vectors:{' '}
                  <strong className="text-slate-900">
                    {vectorStatus.products?.embedded_products ?? 0}
                  </strong>
                  /{vectorStatus.products?.total_products ?? 0} SKUs ·{' '}
                  <strong className="text-slate-900">
                    {vectorStatus.policies?.embedded_chunks ?? 0}
                  </strong>{' '}
                  Policy Chunks
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={refreshBackendStatus}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isHealthy
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : health.status === 'checking'
                    ? 'bg-slate-100 text-slate-600'
                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
              }`}
              title={health.error || 'Click to refresh backend health'}
            >
              <Activity className="h-3.5 w-3.5" />
              {isHealthy
                ? `Connected (${health.data?.catalog?.totalProducts ?? 0} SKUs)`
                : health.status === 'checking'
                  ? 'Checking API...'
                  : 'Backend Unreachable'}
            </button>

            <button
              type="button"
              onClick={() => setShowUrlBar((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Settings2 className="h-3.5 w-3.5" />
              API URL
            </button>
          </div>
        </div>

        {showUrlBar && (
          <form
            onSubmit={handleSaveApiUrl}
            className="border-t border-slate-100 bg-slate-50 px-4 py-3 sm:px-6"
          >
            <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">
                Backend Base URL:
              </label>
              <input
                type="url"
                value={apiUrlInput}
                onChange={(e) => setApiUrlInput(e.target.value)}
                placeholder="http://your-ecs-alb-url.amazonaws.com"
                className="min-w-[260px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Save &amp; Test
              </button>
            </div>
          </form>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Sidebar: Scenarios & Filters */}
        <aside className="space-y-5 lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              PM Discount Scenarios
            </h2>
            <div className="mt-3 space-y-2">
              {PRESET_SCENARIOS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
              <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Catalog &amp; Event Filters
              </h2>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c || 'all'} value={c}>
                      {c || 'All Categories'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">Brand</label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {BRANDS.map((b) => (
                    <option key={b || 'all'} value={b}>
                      {b || 'All Brands'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Campaign / Event Type
                </label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {EVENT_TYPES.map((ev) => (
                    <option key={ev || 'all'} value={ev}>
                      {ev || 'All Events'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Max Price (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="e.g. 8000"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Min Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    placeholder="e.g. 40"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    SKU Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    value={limit}
                    onChange={(e) => setLimit(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Gemini Model
                  </label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {MODELS.map((m) => (
                      <option key={m.value || 'auto'} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Workspace: Prompt + Output */}
        <section className="space-y-6 lg:col-span-8 xl:col-span-9">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <label className="block text-sm font-bold text-slate-900">
              Ask the Discount Copilot
            </label>
            <p className="mt-0.5 text-xs text-slate-500">
              Ask about Diwali, Republic Day, Monsoon, or EOSS discounts, margin floors, or slow-moving SKUs.
            </p>
            <textarea
              rows={3}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., Which Trail shoes with >50 stock should we discount for Diwali without breaching margin rules?"
              className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Calls <code className="font-mono">POST /api/copilot/discount-insight</code>
              </span>
              <button
                type="submit"
                disabled={loadingInsight || !question.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingInsight ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Catalog &amp; Policies...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Get Discount Insight
                  </>
                )}
              </button>
            </div>
          </form>

          {insightError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              <strong className="font-semibold">Request Error:</strong> {insightError}
            </div>
          )}

          {insightResult && (
            <>
              <RecommendationPanel
                recommendation={insightResult.recommendation}
                modelUsed={insightResult.modelUsed}
              />

              {/* Supporting Evidence Tabs */}
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('skus')}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      activeTab === 'skus'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Candidate SKUs ({insightResult.matchedProducts?.length ?? 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('benchmarks')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      activeTab === 'benchmarks'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    Festival Benchmarks ({insightResult.historicalBenchmarks?.length ?? 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('policies')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      activeTab === 'policies'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Policy Guardrails ({insightResult.matchedPolicies?.length ?? 0})
                  </button>
                </div>

                {activeTab === 'skus' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(insightResult.matchedProducts || []).map((p) => (
                      <SkuCard
                        key={p.id || p.sku}
                        product={p}
                        onInspectHistory={handleInspectHistory}
                      />
                    ))}
                  </div>
                )}

                {activeTab === 'benchmarks' && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="pb-2 pr-4 font-semibold">Event Name</th>
                          <th className="pb-2 pr-4 font-semibold">Type</th>
                          <th className="pb-2 pr-4 font-semibold">SKUs</th>
                          <th className="pb-2 pr-4 font-semibold">Avg Discount</th>
                          <th className="pb-2 pr-4 font-semibold">Avg Margin</th>
                          <th className="pb-2 pr-4 font-semibold">Avg Units Sold</th>
                          <th className="pb-2 font-semibold">Total Revenue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(insightResult.historicalBenchmarks || []).map((b, idx) => (
                          <tr key={`${b.event_name}-${idx}`} className="hover:bg-slate-50">
                            <td className="py-2.5 pr-4 font-semibold text-slate-900">
                              {b.event_name}
                            </td>
                            <td className="py-2.5 pr-4">
                              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                                {b.event_type}
                              </span>
                            </td>
                            <td className="py-2.5 pr-4 text-slate-700">{b.sku_samples}</td>
                            <td className="py-2.5 pr-4 font-semibold text-amber-700">
                              {b.avg_discount_pct}%
                            </td>
                            <td className="py-2.5 pr-4 font-semibold text-emerald-700">
                              {b.avg_gross_margin_pct}%
                            </td>
                            <td className="py-2.5 pr-4 font-semibold text-slate-900">
                              {b.avg_units_sold}
                            </td>
                            <td className="py-2.5 text-slate-800">
                              ₹{Number(b.total_revenue_inr || 0).toLocaleString('en-IN')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'policies' && (
                  <div className="space-y-3">
                    {(insightResult.matchedPolicies || []).map((pol) => (
                      <div
                        key={pol.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-indigo-600">
                            {pol.source_file}
                            {pol.metadata?.section ? ` · ${pol.metadata.section}` : ''}
                          </span>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            {(Number(pol.score) * 100).toFixed(0)}% match
                          </span>
                        </div>
                        <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
                          {pol.content}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      <SkuHistoryModal
        state={historyModal}
        onClose={() => setHistoryModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
