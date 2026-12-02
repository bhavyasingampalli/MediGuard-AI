import React from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import Button from '../common/Button';
import { ShieldCheck, Heart, User, Sparkles, Printer } from 'lucide-react';

const MedicalID = () => {
  const { user } = useApp();

  const handlePrint = () => {
    window.print();
  };

  return (
    <Card
      title="Digital Medical ID"
      subtitle="Critical health information for emergency responders"
      headerAction={
        <Button onClick={handlePrint} variant="outline" size="sm" icon={Printer}>
          Print Card
        </Button>
      }
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      <div className="space-y-4">
        {/* Printable Medical Card UI */}
        <div className="relative rounded-2xl border-2 border-rose-500/25 bg-gradient-to-br from-rose-500/5 via-slate-50 to-slate-100 dark:from-rose-950/15 dark:via-slate-900 dark:to-slate-900/60 p-5 shadow-md overflow-hidden text-xs text-slate-600 dark:text-slate-400">
          {/* Top warning strip */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-rose-600" />
          
          <div className="flex items-start justify-between gap-4 border-b border-rose-500/10 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-rose-600 rounded-xl text-white">
                <Heart className="w-5 h-5 fill-current animate-pulse" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm tracking-tight leading-tight">
                  {user?.name || 'MediGuard Patient'}
                </h4>
                <span className="text-[10px] text-slate-400 font-mono">
                  Age: {user?.age || '—'} • Ht: {user?.height || '—'} • Wt: {user?.weight || '—'}
                </span>
              </div>
            </div>
            
            <div className="text-right shrink-0">
              <span className="text-[10px] text-slate-400 block font-semibold uppercase tracking-wider">Blood Type</span>
              <span className="text-sm font-black text-rose-600 font-sans">{user?.bloodType || '—'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 leading-relaxed">
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-350 block">Allergies & Contraindications</span>
              <p className="mt-0.5 text-rose-600 dark:text-rose-400 font-semibold">{user?.allergies || 'None listed'}</p>
            </div>
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-350 block">Diagnosed Conditions</span>
              <p className="mt-0.5 font-semibold">{user?.conditions || 'None listed'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-rose-500/10 pt-3 mt-3 leading-relaxed">
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-350 block">Primary Emergency Contact</span>
              <p className="mt-0.5 font-semibold text-slate-800 dark:text-slate-250">
                {user?.emergencyContactName || 'Not set'} ({user?.emergencyContactPhone || 'No phone'})
              </p>
            </div>
            <div>
              <span className="font-bold text-slate-700 dark:text-slate-350 block">Insurance policy ID</span>
              <p className="mt-0.5 font-semibold font-mono text-[10px] text-slate-800 dark:text-slate-250">
                {user?.insuranceProvider || 'Not set'} • {user?.policyNumber || '—'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/5 dark:bg-rose-950/10 border border-rose-500/10 text-xs text-rose-700 dark:text-rose-400 leading-normal">
          <Heart className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
          <span>Keep this card details up to date. Responders scan your phone screen for local details when triage begins.</span>
        </div>
      </div>
    </Card>
  );
};

export default MedicalID;
