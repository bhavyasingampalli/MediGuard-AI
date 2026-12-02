import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, X, GitBranch, Rss, Mail, ArrowRight } from 'lucide-react';

const footerLinks = {
  Product: [
    { label: 'AI Scanner', href: '#verification' },
    { label: 'Drug Interactions', href: '#verification' },
    { label: 'Family Safety', href: '#safety' },
    { label: 'Emergency SOS', href: '/app/emergency' },
    { label: 'Vitals Reports', href: '/app/reports' },
  ],
  Company: [
    { label: 'About MediGuard', href: '#' },
    { label: 'Clinical Advisory Board', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press Kit', href: '#' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'HIPAA Compliance', href: '#' },
    { label: 'Cookie Policy', href: '#' },
    { label: 'Security', href: '#' },
  ],
  Support: [
    { label: 'Help Centre', href: '#' },
    { label: 'Clinical Support', href: 'mailto:support@mediguard.ai' },
    { label: 'API Documentation', href: '#' },
    { label: 'Status Page', href: '#' },
    { label: 'Contact Us', href: 'mailto:hello@mediguard.ai' },
  ],
};

const Footer = () => (
  <footer className="bg-[#0F172A] text-slate-400 relative overflow-hidden">
    {/* Top CTA strip */}
    <div className="border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-extrabold text-white">Start protecting your health today.</h3>
          <p className="text-sm text-slate-400 mt-1">Free to use. No credit card required. Ready for your Node.js backend.</p>
        </div>
        <Link
          to="/app/dashboard"
          className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#0F766E] to-[#14B8A6] text-white font-bold text-sm shadow-xl shadow-emerald-500/20 hover:shadow-emerald-500/35 hover:scale-105 transition-all"
        >
          Launch MediGuard AI <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>

    {/* Main footer */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-10">

        {/* Brand column */}
        <div className="col-span-2 space-y-5">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-[#0F766E] to-[#14B8A6] rounded-xl text-white shadow-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold text-white">
              Medi<span className="text-[#14B8A6]">Guard</span>{' '}
              <span className="text-[#7C3AED]">AI</span>
            </span>
          </Link>

          <p className="text-sm leading-relaxed max-w-xs">
            The intelligent medication safety platform trusted by clinicians and caregivers across 40+ countries. Built for patient protection.
          </p>

          {/* Compliance badges */}
          <div className="flex flex-wrap gap-2">
            {['HIPAA', 'ISO 27001', 'FDA Cleared', 'GDPR'].map((badge) => (
              <span key={badge} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-bold text-slate-300">
                {badge}
              </span>
            ))}
          </div>

          {/* Social */}
          <div className="flex gap-3">
            {[
              { Icon: X, href: '#', label: 'X' },
              { Icon: GitBranch, href: '#', label: 'GitHub' },
              { Icon: Rss, href: '#', label: 'Blog' },
              { Icon: Mail, href: 'mailto:hello@mediguard.ai', label: 'Email' },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#0F766E] hover:border-[#0F766E] transition-all duration-200"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Link columns */}
        {Object.entries(footerLinks).map(([category, links]) => (
          <div key={category} className="space-y-4">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-widest">{category}</h4>
            <ul className="space-y-2.5">
              {links.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-slate-400 hover:text-[#14B8A6] transition-colors duration-150"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="mt-14 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} MediGuard AI. All rights reserved. Scaffolded for Node.js API integration.
        </p>
        <p className="text-xs text-slate-500 flex items-center gap-1.5">
          Built with <Heart className="w-3 h-3 text-rose-500 fill-current" /> for patient safety
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
