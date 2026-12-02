import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'How accurate is the AI prescription scanner?',
    a: 'MediGuard AI achieves up to 99.1% accuracy on printed prescriptions and 93.8% accuracy on legible handwritten notes. The system uses multi-layer OCR combined with a pharmaceutical vocabulary model trained on 4 million clinical documents. If confidence drops below 90%, you are prompted to manually confirm the extracted data before it is added to your schedule.',
  },
  {
    q: 'Is my health data private and HIPAA compliant?',
    a: 'Yes. All data is encrypted with AES-256 at rest and TLS 1.3 in transit. MediGuard follows HIPAA guidelines and does not sell, share, or monetize your health information with any third party. You own your data and can permanently delete your account and all associated records at any time from Settings.',
  },
  {
    q: 'How does the drug interaction checker work?',
    a: "Our pharmaceutical AI cross-references every drug in your active regimen against a database of 50,000+ documented interactions sourced from FDA drug safety bulletins, the European Medicines Agency, and peer-reviewed pharmacological studies. Interactions are graded A through F. Grade F interactions are flagged with a critical warning that prevents you from adding the medication until you acknowledge the risk.",
  },
  {
    q: 'Can I manage medications for my entire family?',
    a: 'Absolutely. MediGuard supports an unlimited number of family profiles under one account. Each profile has independent medication schedules, vital logs, Medical ID cards, and emergency contacts. Caregivers receive real-time notifications when any family member misses a dose or triggers the SOS protocol.',
  },
  {
    q: 'What happens when I press the SOS Emergency button?',
    a: 'Pressing the SOS button initiates a 5-second cancellation countdown — preventing accidental activations. If not cancelled, the system broadcasts your live GPS coordinates, Digital Medical ID (blood type, allergies, active medications), and emergency contact information to your registered contacts and the nearest trauma center. A dispatch confirmation ID is generated within 10 seconds.',
  },
  {
    q: 'Which file formats does the scanner accept?',
    a: 'The AI scanner accepts JPEG, PNG, HEIC, WEBP, and PDF files up to 10MB. For best results, photograph prescriptions against a flat surface with good lighting. The system automatically corrects for perspective and contrast before processing. Blurry images will trigger a re-upload prompt.',
  },
  {
    q: 'Can I export my health data for doctor appointments?',
    a: 'Yes. From the Reports section, you can generate a consolidated PDF containing your full medication history, interaction analysis, vitals trend charts, scan archive, and Medical ID. The report is formatted for clinical readability and can be shared digitally or printed for in-person appointments.',
  },
  {
    q: 'Is MediGuard AI a replacement for professional medical advice?',
    a: 'No. MediGuard AI is a health management and safety tool designed to support — not replace — your healthcare team. Always consult a licensed physician, pharmacist, or specialist before starting, stopping, or altering any medication. The AI recommendations should be validated with your prescribing doctor, particularly for complex multi-drug regimens.',
  },
];

const FAQ = () => {
  const [open, setOpen] = useState(null);

  return (
    <section id="faq" className="py-24 bg-[#F8FAFC] dark:bg-[#0F172A] relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Heading */}
        <div className="text-center mb-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#7C3AED]/8 text-[#7C3AED] dark:text-violet-300 text-xs font-bold uppercase tracking-widest mb-4"
          >
            FAQ
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight"
          >
            Frequently Asked Questions
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.18 }}
            className="mt-4 text-base text-slate-500 dark:text-slate-400"
          >
            Everything you need to know about MediGuard AI's capabilities, privacy, and clinical safety standards.
          </motion.p>
        </div>

        {/* Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          {faqs.map(({ q, a }, idx) => {
            const isOpen = open === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'border-[#0F766E]/40 bg-white dark:bg-slate-900 shadow-md shadow-[#0F766E]/5'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className={`text-sm font-bold leading-snug transition-colors ${isOpen ? 'text-[#0F766E] dark:text-[#14B8A6]' : 'text-slate-800 dark:text-slate-200'}`}>
                    {q}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${isOpen ? 'bg-[#0F766E]/10' : 'bg-slate-100 dark:bg-slate-800'}`}
                  >
                    <ChevronDown className={`w-3.5 h-3.5 ${isOpen ? 'text-[#0F766E]' : 'text-slate-500'}`} />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                    >
                      <div className="px-5 pb-5">
                        <div className="h-px w-full bg-slate-100 dark:bg-slate-800 mb-4" />
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{a}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 shadow-sm"
        >
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Still have questions?</p>
          <p className="text-xs text-slate-400 mt-1">Our clinical support team responds within 2 business hours.</p>
          <a
            href="mailto:support@mediguard.ai"
            className="inline-flex items-center gap-1.5 mt-4 px-5 py-2.5 rounded-xl bg-[#0F766E] text-white text-sm font-semibold hover:bg-[#0d6b63] transition-colors"
          >
            Contact Support
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;
