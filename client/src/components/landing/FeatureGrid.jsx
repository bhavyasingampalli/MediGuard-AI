import React from 'react';
import { motion } from 'framer-motion';
import {
  ScanQrCode, ShieldAlert, Pill, Heart,
  FileText, Bell, Zap, Lock
} from 'lucide-react';

const features = [
  {
    icon: ScanQrCode,
    title: 'AI Prescription Scanner',
    description: 'Upload any doctor slip, pharmacy label, or handwritten note. Our OCR engine extracts drug names, dosages, and schedules with up to 99.1% accuracy.',
    color: 'from-[#0F766E] to-[#14B8A6]',
    lightBg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-200/50 dark:border-emerald-800/30',
  },
  {
    icon: ShieldAlert,
    title: 'Drug Interaction Analyzer',
    description: 'Cross-checks every active ingredient against 50,000+ pharmaceutical records. Assigns A–F safety grades and explains risk mechanisms in plain language.',
    color: 'from-rose-500 to-rose-400',
    lightBg: 'bg-rose-50 dark:bg-rose-950/20',
    border: 'border-rose-200/50 dark:border-rose-800/30',
  },
  {
    icon: Pill,
    title: 'Smart Medication Scheduler',
    description: 'Automatically plots doses across AM/PM windows. Tracks daily adherence, calculates compliance scores, and sends alerts before you miss a dose.',
    color: 'from-sky-500 to-cyan-400',
    lightBg: 'bg-sky-50 dark:bg-sky-950/20',
    border: 'border-sky-200/50 dark:border-sky-800/30',
  },
  {
    icon: Heart,
    title: 'Vitals & Biometric Logging',
    description: 'Record blood pressure, fasting glucose, and heart rate. View 7-day trend charts powered by Recharts — shareable with your physician in one click.',
    color: 'from-[#7C3AED] to-indigo-400',
    lightBg: 'bg-violet-50 dark:bg-violet-950/20',
    border: 'border-violet-200/50 dark:border-violet-800/30',
  },
  {
    icon: FileText,
    title: 'Clinical Report Generation',
    description: 'Compile your full medication history, vitals log, and interaction notes into a structured PDF. Arrive at appointments with your health data ready to share.',
    color: 'from-amber-500 to-orange-400',
    lightBg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-200/50 dark:border-amber-800/30',
  },
  {
    icon: Bell,
    title: 'Emergency Responder Network',
    description: 'One press triggers a 5-second SOS countdown that dispatches your GPS location and Medical ID to emergency contacts and the nearest trauma center.',
    color: 'from-rose-600 to-red-500',
    lightBg: 'bg-red-50 dark:bg-red-950/20',
    border: 'border-red-200/50 dark:border-red-800/30',
  },
  {
    icon: Zap,
    title: 'Instant Refill Reminders',
    description: 'MediGuard monitors your pill inventory and alerts you 5 days before you run out — with a pre-filled prescription request ready for your pharmacy.',
    color: 'from-yellow-500 to-amber-400',
    lightBg: 'bg-yellow-50 dark:bg-yellow-950/20',
    border: 'border-yellow-200/50 dark:border-yellow-800/30',
  },
  {
    icon: Lock,
    title: 'HIPAA-Grade Data Security',
    description: 'Your health records are encrypted at rest and in transit with AES-256. No data is shared with third parties — your medical history stays yours.',
    color: 'from-slate-700 to-slate-500',
    lightBg: 'bg-slate-50 dark:bg-slate-900/50',
    border: 'border-slate-200/50 dark:border-slate-700/30',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } }
};
const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const FeatureGrid = () => (
  <section id="features" className="py-24 bg-white dark:bg-[#0F172A]/80 relative transition-colors duration-300">
    {/* Subtle top fade */}
    <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F8FAFC] dark:from-[#0F172A] to-transparent pointer-events-none" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

      {/* Heading */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0F766E]/8 text-[#0F766E] dark:text-[#14B8A6] text-xs font-bold uppercase tracking-widest mb-4"
        >
          Core Capabilities
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight"
        >
          Everything Your Health Deserves
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-4 text-base text-slate-500 dark:text-slate-400 leading-relaxed"
        >
          A complete clinical safety platform designed for patients, caregivers, and healthcare practitioners — all in one beautifully unified dashboard.
        </motion.p>
      </div>

      {/* Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <motion.div
              key={f.title}
              variants={cardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`group relative p-5 rounded-2xl border ${f.border} ${f.lightBg} backdrop-blur-sm cursor-default transition-shadow hover:shadow-xl hover:shadow-slate-100/50 dark:hover:shadow-black/20`}
            >
              {/* Icon */}
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${f.color} text-white flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform duration-200`}>
                <Icon className="w-5 h-5" />
              </div>

              <h3 className="text-sm font-extrabold text-[#0F172A] dark:text-white mb-2 leading-snug">
                {f.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {f.description}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>
);

export default FeatureGrid;
