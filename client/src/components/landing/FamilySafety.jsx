import React from 'react';
import { motion } from 'framer-motion';
import { Users, Bell, Heart, ShieldCheck, Smartphone, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const profiles = [
  { name: 'Eleanor (78)', role: 'Parent', initials: 'EJ', color: 'from-rose-400 to-rose-500', conditions: 'Hypertension, Diabetes', meds: 4, adherence: '91%' },
  { name: 'Marcus (45)', role: 'Self', initials: 'MJ', color: 'from-[#0F766E] to-[#14B8A6]', conditions: 'Cholesterol, Arthritis', meds: 2, adherence: '98%' },
  { name: 'Lily (8)', role: 'Child', initials: 'LJ', color: 'from-[#7C3AED] to-indigo-400', conditions: 'Asthma', meds: 1, adherence: '100%' },
];

const features = [
  {
    icon: Users,
    title: 'Multi-Profile Management',
    description: 'Create separate health profiles for every family member — children, parents, and grandparents — each with their own schedules, conditions, and emergency contacts.',
  },
  {
    icon: Bell,
    title: 'Caregiver Alerts',
    description: 'Receive instant push notifications when a family member misses a dose, logs a critical vital reading, or triggers the SOS emergency protocol.',
  },
  {
    icon: Heart,
    title: 'Shared Health Summaries',
    description: 'Export consolidated health PDFs for the whole family before specialist appointments. Every condition, allergy, and medication is documented in one place.',
  },
  {
    icon: Smartphone,
    title: 'SOS Location Broadcast',
    description: "When a family member triggers the distress protocol, their live GPS coordinates and Digital Medical ID are simultaneously sent to all listed emergency contacts.",
  },
];

const FamilySafety = () => (
  <section id="safety" className="py-24 bg-[#F8FAFC] dark:bg-[#0F172A] relative overflow-hidden">
    <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white dark:from-slate-950/60 to-transparent pointer-events-none" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

      <div className="grid lg:grid-cols-2 gap-16 items-center">

        {/* Left — family mockup */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative order-2 lg:order-1"
        >
          {/* Header card */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl shadow-slate-200/40 dark:shadow-black/40 overflow-hidden">
            {/* Card header */}
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Family Safety Hub</p>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">Johnson Family · 3 Profiles</h4>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">All Safe</span>
              </div>
            </div>

            {/* Profile cards */}
            <div className="p-5 space-y-3">
              {profiles.map(({ name, role, initials, color, conditions, meds, adherence }) => (
                <motion.div
                  key={name}
                  whileHover={{ x: 4 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-default"
                >
                  {/* Avatar */}
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${color} text-white flex items-center justify-center font-extrabold text-sm flex-shrink-0 shadow-md`}>
                    {initials}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 truncate">{name}</p>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-[9px] font-bold text-slate-500 dark:text-slate-400">{role}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate">{conditions}</p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-extrabold text-[#0F766E] dark:text-[#14B8A6]">{adherence}</div>
                    <div className="text-[9px] text-slate-400">{meds} meds</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Alert strip */}
            <div className="mx-5 mb-5 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/30 flex items-center gap-3">
              <Bell className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-amber-800 dark:text-amber-300">Caregiver Alert</p>
                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">Eleanor missed her 8:00 AM Lisinopril dose — 42 minutes ago.</p>
              </div>
            </div>
          </div>

          {/* Floating badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="absolute -top-5 -right-5 hidden sm:flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-xl px-4 py-3"
          >
            <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
            <div>
              <p className="text-[10px] font-bold text-slate-800 dark:text-slate-200">End-to-End Encrypted</p>
              <p className="text-[9px] text-slate-400">HIPAA compliant storage</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Right — copy */}
        <div className="space-y-8 order-1 lg:order-2">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-rose-500/8 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-widest"
          >
            <Heart className="w-3.5 h-3.5" />
            Family Safety
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight leading-tight"
          >
            Protect Every Member of{' '}
            <span className="bg-gradient-to-r from-rose-500 to-[#7C3AED] bg-clip-text text-transparent">
              Your Family
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.18 }}
            className="text-slate-500 dark:text-slate-400 leading-relaxed"
          >
            Whether you're managing care for an elderly parent, tracking your child's asthma medications, or monitoring your own chronic conditions — MediGuard keeps everyone safe under one unified platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.24 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="p-4 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-9 h-9 rounded-xl bg-[#0F766E]/8 flex items-center justify-center mb-3">
                  <Icon className="w-4.5 h-4.5 text-[#0F766E]" />
                </div>
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-1.5">{title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.32 }}
          >
            <Link
              to="/app/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 to-[#7C3AED] text-white font-semibold text-sm shadow-xl shadow-rose-500/20 hover:shadow-rose-500/35 hover:scale-105 transition-all duration-200"
            >
              Set Up Family Profiles
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  </section>
);

export default FamilySafety;
