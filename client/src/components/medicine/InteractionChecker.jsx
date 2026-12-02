import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/api';
import { aiService } from '../../services/aiService';
import Input from '../common/Input';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';
import { ShieldCheck, ShieldAlert, AlertTriangle, AlertCircle, RefreshCw } from 'lucide-react';

const InteractionChecker = () => {
  const [drugA, setDrugA] = useState('');
  const [drugB, setDrugB] = useState('');
  const [suggestionsA, setSuggestionsA] = useState([]);
  const [suggestionsB, setSuggestionsB] = useState([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  // Simple query search suggestions
  useEffect(() => {
    const fetchA = async () => {
      if (drugA.trim().length > 1) {
        const res = await apiService.searchMedications(drugA);
        setSuggestionsA(res);
      } else {
        setSuggestionsA([]);
      }
    };
    const timer = setTimeout(fetchA, 200);
    return () => clearTimeout(timer);
  }, [drugA]);

  useEffect(() => {
    const fetchB = async () => {
      if (drugB.trim().length > 1) {
        const res = await apiService.searchMedications(drugB);
        setSuggestionsB(res);
      } else {
        setSuggestionsB([]);
      }
    };
    const timer = setTimeout(fetchB, 200);
    return () => clearTimeout(timer);
  }, [drugB]);

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!drugA.trim() || !drugB.trim()) return;

    setLoading(true);
    setResults(null);
    try {
      const interactionResult = await aiService.checkInteractions([drugA, drugB]);
      setResults(interactionResult);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setDrugA('');
    setDrugB('');
    setResults(null);
  };

  return (
    <Card
      title="AI Drug Compatibility Scanner"
      subtitle="Cross-reference drug interactions for dangerous conflicts"
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      <form onSubmit={handleCheck} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
          {/* Drug A Input */}
          <div className="relative">
            <Input
              label="Primary Medication"
              placeholder="e.g. Aspirin, Warfarin"
              value={drugA}
              onChange={(e) => setDrugA(e.target.value)}
              required={true}
              autoComplete="off"
            />
            {suggestionsA.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 glass-panel-heavy border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto">
                {suggestionsA.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setDrugA(s.name);
                      setSuggestionsA([]);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-semibold"
                  >
                    {s.name} <span className="text-[10px] text-slate-400 font-normal">({s.defaultPurpose})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Drug B Input */}
          <div className="relative">
            <Input
              label="Second Medication"
              placeholder="e.g. Ibuprofen, Nitroglycerin"
              value={drugB}
              onChange={(e) => setDrugB(e.target.value)}
              required={true}
              autoComplete="off"
            />
            {suggestionsB.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 glass-panel-heavy border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 max-h-40 overflow-y-auto">
                {suggestionsB.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => {
                      setDrugB(s.name);
                      setSuggestionsB([]);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-semibold"
                  >
                    {s.name} <span className="text-[10px] text-slate-400 font-normal">({s.defaultPurpose})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={!drugA.trim() || !drugB.trim() || loading}
            loading={loading}
            variant="primary"
            className="flex-1"
          >
            Check Compatibility
          </Button>
          {results && (
            <Button type="button" variant="outline" onClick={handleClear}>
              Clear
            </Button>
          )}
        </div>
      </form>

      {/* Results View */}
      {results && (
        <div className="mt-6 pt-5 border-t border-slate-150/40 dark:border-slate-800/40 space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-850">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-extrabold font-sans">
                <span className={results.gradeColor}>{results.grade}</span>
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">AI Safety Score</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{results.summary}</p>
              </div>
            </div>

            {results.hasRisks ? (
              <Badge variant={results.grade === 'F' ? 'danger' : 'warning'} icon={AlertTriangle}>
                {results.grade === 'F' ? 'Critical' : 'Caution'}
              </Badge>
            ) : (
              <Badge variant="success" icon={ShieldCheck}>Passed</Badge>
            )}
          </div>

          {results.findings.length > 0 ? (
            results.findings.map((f, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-2 ${
                  f.severity === 'critical'
                    ? 'bg-rose-500/5 border-rose-500/20 text-rose-800 dark:text-rose-400'
                    : f.severity === 'severe'
                    ? 'bg-orange-500/5 border-orange-500/20 text-orange-800 dark:text-orange-400'
                    : 'bg-amber-500/5 border-amber-500/20 text-amber-800 dark:text-amber-400'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    {f.drugA} + {f.drugB}: {f.title}
                  </span>
                </div>
                <p>{f.description}</p>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-450 leading-relaxed flex gap-2">
              <ShieldCheck className="w-5 h-5 shrink-0 text-emerald-500" />
              <div>
                <span className="font-bold block text-sm mb-1">No Interactions Detected</span>
                <span>Both compounds represent an A-Grade rating, indicating no known contraindications or bleeding hazards. You can administer these concurrently under medical guidelines.</span>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default InteractionChecker;
