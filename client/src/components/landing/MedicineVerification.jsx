import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scan, CheckCircle, AlertTriangle, AlertOctagon, Sparkles, ChevronRight } from 'lucide-react';

const interactions = [
  {
    drugA: 'Aspirin',
    drugB: 'Warfarin',
    severity: 'critical',
    grade: 'F',
    title: 'Severe Anticoagulant Potentiation',
    detail: 'Aspirin inhibits platelet aggregation while Warfarin suppresses clotting factors II, VII, IX, and X. Combined use can trigger uncontrolled internal bleeding requiring emergency intervention.',
    action: 'Do not combine without hematology supervision. Prothrombin time must be monitored daily.',
  },
  {
    drugA: 'Sildenafil',
    drugB: 'Nitroglycerin',
    severity: 'critical',
    grade: 'F',
    title: 'Fatal Hypotension Risk',
    detail: 'Both drugs independently reduce blood pressure via nitric oxide pathways. Together they cause catastrophic blood pressure collapse that can result in syncope, myocardial infarction, or death.',
    action: 'Absolutely contraindicated. No clinical scenario justifies concurrent use without intensive ICU monitoring.',
  },
  {
    drugA: 'Lisinopril',
    drugB: 'Spironolactone',
    severity: 'moderate',
    grade: 'C',
    title: 'Hyperkalemia (Elevated Potassium)',
    detail: 'Both ACE inhibitors and potassium-sparing diuretics independently elevate serum potassium. Combined use can push levels above 6.0 mEq/L, leading to dangerous cardiac arrhythmias.',
    action: 'Monitor serum potassium every 2 weeks for the first 3 months. Avoid high-potassium foods.',
  },
];

const severityConfig = {
  critical: { color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/20', border: 'border-rose-200 dark:border-rose-800/40', icon: AlertOctagon, label: 'Critical' },
  moderate: { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-800/40', icon: AlertTriangle, label: 'Moderate' },
};

const MedicineVerification = () => {
  const [active, setActive] = useState(0);
  const current = interactions[active];
  const cfg = severityConfig[current.severity];
  const SevIcon = cfg.icon;

  return (
    <section id="verification" className="py-24 bg-white dark:bg-slate-950/60 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[#0F766E]/4 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Heading */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left — Copy */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F766E]/8 text-[#0F766E] dark:text-[#14B8A6] text-xs font-bold uppercase tracking-widest"
            >
              <Scan className="w-3.5 h-3.5" />
              AI Medicine Verification
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight leading-tight"
            >
              Catch Dangerous Interactions{' '}
              <span className="bg-gradient-to-r from-[#0F766E] to-[#14B8A6] bg-clip-text text-transparent">
                Before They Hurt You
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.18 }}
              className="text-slate-500 dark:text-slate-400 leading-relaxed"
            >
              MediGuard's pharmaceutical AI cross-references every drug in your regimen against a database of 50,000+ known interactions — and explains exactly what the risk means for your body.
            </motion.p>

            <motion.ul
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.24 }}
              className="space-y-3"
            >
              {[
                { grade: 'A–B', label: 'Safe combinations', color: 'text-emerald-600' },
                { grade: 'C', label: 'Moderate caution — monitor & space doses', color: 'text-amber-600' },
                { grade: 'D', label: 'High risk — physician consultation required', color: 'text-orange-600' },
                { grade: 'F', label: 'Critical — do not combine under any circumstances', color: 'text-rose-600' },
              ].map(({ grade, label, color }) => (
                <li key={grade} className="flex items-center gap-3 text-sm">
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${color} bg-current/8 flex-shrink-0`}>{grade}</span>
                  <span className="text-slate-600 dark:text-slate-400">{label}</span>
                </li>
              ))}
            </motion.ul>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-800/30"
            >
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              <p className="text-sm text-emerald-800 dark:text-emerald-300 font-medium">
                Powered by clinically-validated pharmacological interaction records. Updated quarterly with FDA and EMA bulletins.
              </p>
            </motion.div>
          </div>

          {/* Right — Interactive demo */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="space-y-4"
          >
            {/* Selector tabs */}
            <div className="flex gap-2">
              {interactions.map(({ drugA, drugB }, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 border ${
                    active === i
                      ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-lg shadow-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  {drugA} + {drugB}
                </button>
              ))}
            </div>

            {/* Result card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className={`rounded-2xl border ${cfg.border} ${cfg.bg} p-6 space-y-5`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl ${cfg.bg} border ${cfg.border} flex items-center justify-center`}>
                      <SevIcon className={`w-6 h-6 ${cfg.color}`} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detected Conflict</p>
                      <h4 className={`text-sm font-extrabold ${cfg.color} mt-0.5`}>{current.title}</h4>
                    </div>
                  </div>
                  <div className={`text-3xl font-black font-sans ${cfg.color} flex-shrink-0`}>{current.grade}</div>
                </div>

                {/* Drug pills */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm">
                    {current.drugA}
                  </span>
                  <span className="text-xs text-slate-400">+</span>
                  <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm">
                    {current.drugB}
                  </span>
                </div>

                {/* Explanation */}
                <div className="space-y-3">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Clinical Explanation</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{current.detail}</p>
                  </div>
                  <div className={`p-3 rounded-xl border ${cfg.border} ${cfg.bg}`}>
                    <p className="text-[10px] font-bold mb-1 uppercase tracking-wider" style={{ color: 'inherit' }}>Recommended Action</p>
                    <p className={`text-xs font-semibold ${cfg.color} leading-relaxed`}>{current.action}</p>
                  </div>
                </div>

                {/* Powered by AI */}
                <div className="flex items-center gap-2 pt-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span className="text-[10px] text-slate-400 font-medium">Analysis by MediGuard Neural Engine · Updated Aug 2026</span>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: '50K+', label: 'Interactions in DB' },
                { value: '99.1%', label: 'OCR Accuracy' },
                { value: '<2s', label: 'Analysis Time' },
              ].map(({ value, label }) => (
                <div key={label} className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm text-center">
                  <div className="text-lg font-extrabold text-[#0F766E] dark:text-[#14B8A6]">{value}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default MedicineVerification;
