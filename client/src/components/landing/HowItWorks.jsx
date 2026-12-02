import React from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Brain, CalendarCheck, BellRing, ArrowRight } from 'lucide-react';

const steps = [
  {
    num: '01',
    icon: UploadCloud,
    title: 'Upload Your Prescription',
    description: 'Photograph or drag-and-drop any paper prescription, pharmacy receipt, or clinic report into the secure MediGuard scanner portal.',
    gradient: 'from-[#0F766E] to-[#14B8A6]',
    ring: 'ring-[#0F766E]/20',
  },
  {
    num: '02',
    icon: Brain,
    title: 'AI Extracts & Verifies',
    description: 'Our neural OCR engine reads handwriting and printed text, identifies active ingredients, dosages, and schedules — then checks each drug against our interaction database.',
    gradient: 'from-[#7C3AED] to-indigo-400',
    ring: 'ring-[#7C3AED]/20',
  },
  {
    num: '03',
    icon: CalendarCheck,
    title: 'Schedules Are Auto-Built',
    description: 'Verified medications are automatically added to your daily planner. AM and PM dose windows are plotted, and adherence is tracked from day one.',
    gradient: 'from-sky-500 to-cyan-400',
    ring: 'ring-sky-500/20',
  },
  {
    num: '04',
    icon: BellRing,
    title: 'Stay Safe, Get Reminded',
    description: 'Receive intelligent reminders before each dose window. Caregivers receive real-time alerts, and the SOS protocol is always one tap away.',
    gradient: 'from-rose-500 to-red-400',
    ring: 'ring-rose-500/20',
  },
];

const HowItWorks = () => (
  <section id="how-it-works" className="py-24 bg-[#F8FAFC] dark:bg-[#0F172A] relative overflow-hidden">
    {/* Blobs */}
    <div className="absolute top-1/4 right-[-8%] w-[400px] h-[400px] rounded-full bg-[#7C3AED]/5 blur-[100px] pointer-events-none" />
    <div className="absolute bottom-1/4 left-[-8%] w-[400px] h-[400px] rounded-full bg-[#14B8A6]/6 blur-[100px] pointer-events-none" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

      {/* Heading */}
      <div className="text-center max-w-2xl mx-auto mb-20">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7C3AED]/8 text-[#7C3AED] dark:text-violet-300 text-xs font-bold uppercase tracking-widest mb-4"
        >
          How It Works
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight"
        >
          From Prescription to Protection in Minutes
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ delay: 0.18 }}
          className="mt-4 text-base text-slate-500 dark:text-slate-400"
        >
          MediGuard AI processes your medical documents and builds a living safety profile — automatically.
        </motion.p>
      </div>

      {/* Steps */}
      <div className="relative">
        {/* Connector line desktop */}
        <div className="absolute top-10 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-[#0F766E]/30 via-[#7C3AED]/30 to-rose-500/30 hidden lg:block pointer-events-none" />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(({ num, icon: Icon, title, description, gradient, ring }, idx) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ delay: idx * 0.12, duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="flex flex-col items-center text-center relative"
            >
              {/* Circle node */}
              <div className={`relative w-20 h-20 rounded-full bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-xl ring-8 ${ring} z-10`}>
                <Icon className="w-8 h-8" />
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-[#0F172A] border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center text-[10px] font-black text-slate-900 dark:text-white shadow-sm">
                  {num}
                </span>
              </div>

              {/* Card */}
              <div className="mt-6 p-5 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 w-full flex-1">
                <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2">{title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA banner */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 }}
        className="mt-16 p-8 rounded-3xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] text-white flex flex-col sm:flex-row items-center justify-between gap-5 shadow-2xl shadow-emerald-500/20"
      >
        <div>
          <h3 className="text-xl font-extrabold">Ready to scan your first prescription?</h3>
          <p className="text-sm text-emerald-100 mt-1">It takes less than 60 seconds to set up your medication safety profile.</p>
        </div>
        <a
          href="/app/scanner"
          className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#0F766E] font-bold text-sm hover:bg-emerald-50 transition-colors shadow-md"
        >
          Open AI Scanner <ArrowRight className="w-4 h-4" />
        </a>
      </motion.div>
    </div>
  </section>
);

export default HowItWorks;
