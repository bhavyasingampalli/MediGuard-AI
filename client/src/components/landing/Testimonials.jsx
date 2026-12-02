import React from 'react';
import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Dr. Priya Ramachandran',
    role: 'Senior Cardiologist, Apollo Hospitals',
    initials: 'PR',
    color: 'from-[#0F766E] to-[#14B8A6]',
    rating: 5,
    text: "MediGuard AI caught a critical Warfarin-Aspirin interaction for a patient who had seen three specialists over six months. The AI flagged it in under two seconds. This platform is not an accessory — it's a clinical necessity.",
  },
  {
    name: 'Sarah Mitchell',
    role: 'Caregiver for elderly parent, Chicago IL',
    initials: 'SM',
    color: 'from-[#7C3AED] to-indigo-400',
    rating: 5,
    text: "My mother takes seven medications daily. Before MediGuard, managing her schedule was a constant source of anxiety. Now I get instant alerts if she misses a dose, and the SOS button gives both of us peace of mind 24/7.",
  },
  {
    name: 'Dr. James Okafor',
    role: 'Clinical Pharmacist, NHS London',
    initials: 'JO',
    color: 'from-rose-500 to-rose-400',
    rating: 5,
    text: "The drug interaction database is remarkably comprehensive and clinically accurate. I've recommended MediGuard to over 60 patients managing multi-drug regimens for chronic conditions. The adherence improvements are measurable.",
  },
  {
    name: 'Anita Krishnamurthy',
    role: 'Type 2 Diabetes Patient, Bangalore',
    initials: 'AK',
    color: 'from-amber-500 to-orange-400',
    rating: 5,
    text: "I used to forget my Metformin at least three times a week. Since using MediGuard, my HbA1c has dropped 1.2 points in four months. The schedule reminders and doctor-ready reports have transformed how I manage my health.",
  },
  {
    name: 'Raj Patel',
    role: 'Father of child with severe asthma, Toronto',
    initials: 'RP',
    color: 'from-sky-500 to-cyan-400',
    rating: 5,
    text: "The family profile feature is exceptional. I manage my daughter's inhalers, my wife's thyroid medication, and my own blood pressure pills — all from one dashboard. The emergency Medical ID alone is worth every penny.",
  },
  {
    name: 'Dr. Lena Hoffmann',
    role: 'General Practitioner, Berlin',
    initials: 'LH',
    color: 'from-emerald-600 to-teal-500',
    rating: 5,
    text: "My patients who use MediGuard arrive at appointments with complete medication histories, accurate vitals logs, and pre-formatted reports. Consultation time has decreased by 30% and clinical outcomes have measurably improved.",
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const Testimonials = () => (
  <section id="testimonials" className="py-24 bg-white dark:bg-[#0F172A]/70 relative overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_40%_at_50%_100%,rgba(15,118,110,0.06),transparent)] pointer-events-none" />

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

      {/* Heading */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/8 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-widest mb-4"
        >
          <Star className="w-3.5 h-3.5 fill-current" />
          Trusted by Clinicians & Patients
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight"
        >
          Real Outcomes, Real Stories
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.18 }}
          className="mt-4 text-base text-slate-500 dark:text-slate-400"
        >
          Thousands of patients, caregivers, and physicians trust MediGuard AI to keep their medication management safe, accurate, and effortless.
        </motion.p>

        {/* Star row */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="flex items-center justify-center gap-2 mt-6"
        >
          <div className="flex">
            {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
          </div>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">4.9 / 5</span>
          <span className="text-sm text-slate-400">from 2,400+ verified reviews</span>
        </motion.div>
      </div>

      {/* Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-60px' }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {testimonials.map(({ name, role, initials, color, rating, text }) => (
          <motion.div
            key={name}
            variants={itemVariants}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="relative p-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-slate-100/50 dark:hover:shadow-black/20 transition-shadow cursor-default flex flex-col"
          >
            {/* Quote icon */}
            <Quote className="w-6 h-6 text-[#0F766E]/25 dark:text-[#14B8A6]/20 mb-4 flex-shrink-0" />

            {/* Stars */}
            <div className="flex gap-0.5 mb-3">
              {Array.from({ length: rating }).map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
            </div>

            {/* Text */}
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1 italic">
              "{text}"
            </p>

            {/* Author */}
            <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} text-white flex items-center justify-center font-extrabold text-xs flex-shrink-0 shadow-md`}>
                {initials}
              </div>
              <div>
                <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 leading-tight">{name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);

export default Testimonials;
