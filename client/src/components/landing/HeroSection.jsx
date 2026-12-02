import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Sparkles, Activity, Clock, Check } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94], delay }
  })
};

/* Mock dashboard preview metrics */
const metrics = [
  { label: 'Adherence Rate', value: '96%', sub: 'This week', color: 'from-[#0F766E] to-[#14B8A6]' },
  { label: 'Medications', value: '3', sub: 'Active regimen', color: 'from-[#7C3AED] to-indigo-400' },
  { label: 'Next Dose', value: '2h 14m', sub: 'Atorvastatin 20mg', color: 'from-rose-500 to-rose-400' },
];

const badges = [
  { icon: ShieldCheck, label: 'HIPAA Compliant', bg: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300' },
  { icon: Sparkles, label: 'AI-Powered OCR', bg: 'bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300' },
  { icon: Clock, label: 'Real-Time Alerts', bg: 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300' },
];

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden bg-[#F8FAFC] dark:bg-[#0F172A]">

      {/* ── Background layers ── */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(15,118,110,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(20,184,166,0.08),transparent)] pointer-events-none" />
      <div className="absolute top-[20%] right-[-5%] w-[500px] h-[500px] rounded-full bg-[#7C3AED]/6 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[-5%] w-[400px] h-[400px] rounded-full bg-[#14B8A6]/8 blur-[100px] pointer-events-none" />

      {/* Dot-grid texture */}
      <div className="absolute inset-0 opacity-40 dark:opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #94a3b8 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left — Copy ── */}
          <div className="space-y-8">
            {/* Eyebrow badge */}
            <motion.div
              custom={0}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#0F766E]/25 bg-[#0F766E]/8 text-[#0F766E] dark:text-[#14B8A6] text-xs font-bold uppercase tracking-widest"
            >
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              Your Intelligent Medication Guardian
            </motion.div>

            {/* Headline */}
            <motion.h1
              custom={0.1}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.08] tracking-tight text-[#0F172A] dark:text-white"
            >
              Never Miss a Dose,{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#7C3AED] bg-clip-text text-transparent">
                  Prevent Every Risk
                </span>
                <span className="absolute inset-x-0 bottom-1 h-3 bg-gradient-to-r from-[#0F766E]/15 to-[#7C3AED]/15 blur-sm rounded-full" />
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              custom={0.2}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="text-lg text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed"
            >
              MediGuard AI combines advanced prescription OCR, real-time drug interaction analysis, and one-tap emergency dispatch — keeping patients and caregivers safe 24/7.
            </motion.p>

            {/* Feature bullets */}
            <motion.ul
              custom={0.3}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="space-y-2"
            >
              {[
                'AI scans prescriptions with up to 99.1% accuracy',
                'Flags dangerous drug combinations before you take them',
                'SOS dispatches emergency responders in under 30 seconds',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                  <span className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full bg-[#0F766E]/10 flex items-center justify-center">
                    <Check className="w-3 h-3 text-[#0F766E]" />
                  </span>
                  {item}
                </li>
              ))}
            </motion.ul>

            {/* CTAs */}
            <motion.div
              custom={0.4}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap gap-4 items-center"
            >
              <Link
                to="/app/dashboard"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] text-white font-semibold text-sm shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/35 hover:scale-105 active:scale-100 transition-all duration-200"
              >
                Start Free — Launch App
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                See How It Works
              </a>
            </motion.div>

            {/* Trust badges */}
            <motion.div
              custom={0.5}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="flex flex-wrap gap-2 pt-2"
            >
              {badges.map(({ icon: Icon, label, bg }) => (
                <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${bg} border border-current/10`}>
                  <Icon className="w-3.5 h-3.5" /> {label}
                </span>
              ))}
            </motion.div>
          </div>

          {/* ── Right — Dashboard mockup ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative"
          >
            {/* Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0F766E]/20 to-[#7C3AED]/15 rounded-3xl blur-3xl scale-95 pointer-events-none" />

            {/* Main card */}
            <div className="relative rounded-3xl border border-slate-200/70 dark:border-slate-700/50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-2xl shadow-slate-200/50 dark:shadow-black/40 p-6 space-y-5">

              {/* Card header */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Patient Dashboard</p>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">Good Morning, Alex 👋</h3>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 dark:border-emerald-800/30">
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                    All Systems Safe
                  </span>
                </div>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-3 gap-3">
                {metrics.map(({ label, value, sub, color }) => (
                  <div key={label} className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 p-3.5 space-y-2">
                    <div className={`text-2xl font-extrabold bg-gradient-to-br ${color} bg-clip-text text-transparent font-sans`}>
                      {value}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-700 dark:text-slate-200 leading-tight">{label}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Today's meds */}
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today's Schedule</p>
                {[
                  { name: 'Lisinopril 10mg', time: '8:00 AM', taken: true },
                  { name: 'Metformin 500mg', time: '8:00 AM', taken: true },
                  { name: 'Atorvastatin 20mg', time: '9:00 PM', taken: false },
                ].map(({ name, time, taken }) => (
                  <div key={name} className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${taken ? 'bg-emerald-100 dark:bg-emerald-950/40' : 'bg-slate-200 dark:bg-slate-700'}`}>
                        {taken && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />}
                      </div>
                      <span className={`text-xs font-semibold ${taken ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{time}</span>
                  </div>
                ))}
              </div>

              {/* AI badge */}
              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-gradient-to-r from-[#7C3AED]/8 to-[#0F766E]/8 border border-[#7C3AED]/15">
                <Sparkles className="w-4 h-4 text-[#7C3AED] flex-shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <span className="font-bold text-[#7C3AED]">AI Verified: </span>
                  No drug interactions detected in your current regimen.
                </p>
              </div>
            </div>

            {/* Floating notification card */}
            <motion.div
              initial={{ opacity: 0, y: 20, x: 20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="absolute -bottom-6 -left-6 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-xl shadow-slate-200/60 dark:shadow-black/40 border border-slate-100 dark:border-slate-700 p-3.5 hidden sm:block"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/40 flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200">Interaction Alert</p>
                  <p className="text-[9px] text-slate-400 leading-tight mt-0.5">Aspirin + Warfarin: Severe risk flagged</p>
                </div>
              </div>
            </motion.div>

            {/* Floating scan card */}
            <motion.div
              initial={{ opacity: 0, y: -20, x: -20 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="absolute -top-6 -right-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 px-3.5 py-3 hidden sm:flex items-center gap-2"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0F766E]/10 flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#0F766E]" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200">OCR Scan Complete</p>
                <p className="text-[9px] text-slate-400">Confidence: 98.4%</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          className="mt-20 flex justify-center"
        >
          <a href="#features" className="flex flex-col items-center gap-1.5 text-xs text-slate-400 hover:text-[#0F766E] transition-colors">
            <span>Explore Features</span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="w-5 h-8 rounded-full border-2 border-current flex items-start justify-center pt-1.5"
            >
              <div className="w-1 h-1.5 rounded-full bg-current" />
            </motion.div>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
