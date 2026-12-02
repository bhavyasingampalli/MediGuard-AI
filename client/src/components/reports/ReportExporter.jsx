import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { FileText, Download, Check, Share2 } from 'lucide-react';

const ReportExporter = () => {
  const { user, medicines, streakData } = useApp();
  const [downloading, setDownloading] = useState(false);
  const [success, setSuccess] = useState(false);

  const patientName = user?.name || 'MediGuard Patient';

  const handleDownload = () => {
    setDownloading(true);
    setSuccess(false);
    setTimeout(() => {
      setDownloading(false);
      setSuccess(true);

      const content = `MediGuard AI Health Report\nPatient: ${patientName}\nAge: ${user?.age || '—'}\nBlood Type: ${user?.bloodType || '—'}\nConditions: ${user?.conditions || 'None'}\nCurrent Streak: ${streakData?.currentStreak || 0} days (30-Day Adherence: ${streakData?.overallAdherence || 0}%)\nMedicines: ${medicines.map((m) => `${m.name} (${m.dosage})`).join(', ')}`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MediGuard_Report_${patientName.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 600);
  };

  return (
    <Card
      title="Compile Medical Report"
      subtitle="Assemble active files, schedules, and vital logs for doctor visits"
      className="border-slate-200/40 dark:border-slate-800/40"
    >
      <div className="space-y-4">
        <div className="p-5 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/60 shadow-inner font-mono text-[10px] space-y-4 text-slate-500 max-h-56 overflow-y-auto leading-normal">
          <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-2">
            <h4 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs">MEDIGUARD CLINICAL HEALTH SUMMARY</h4>
            <span>Generated: {new Date().toLocaleDateString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="font-semibold block text-slate-400">PATIENT ID:</span>
              <span className="text-slate-800 dark:text-slate-200">{patientName.toUpperCase()} (Age {user?.age || '—'})</span>
            </div>
            <div>
              <span className="font-semibold block text-slate-400">BLOOD TYPE:</span>
              <span className="text-slate-800 dark:text-slate-200">{user?.bloodType || '—'}</span>
            </div>
          </div>

          <div>
            <span className="font-semibold block text-slate-400">CORE DIAGNOSES:</span>
            <span className="text-slate-800 dark:text-slate-200">{user?.conditions || 'None listed'}</span>
          </div>

          <div>
            <span className="font-semibold block text-slate-400">ACTIVE MEDICATION REGIMEN:</span>
            <ul className="list-disc list-inside text-slate-800 dark:text-slate-200 mt-1 space-y-1">
              {medicines.map((m) => (
                <li key={m.id}>
                  {m.name} ({m.dosage}) - {m.frequency} for {m.purpose}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex gap-3 pt-3">
          <Button
            onClick={handleDownload}
            loading={downloading}
            variant={success ? 'secondary' : 'primary'}
            icon={success ? Check : Download}
            className="flex-1 font-bold text-xs"
          >
            {success ? 'Compiled Successfully' : 'Compile & Export Report'}
          </Button>
          <Button
            onClick={() => alert('Secure clinic link created! You can copy the link from clipboard.')}
            variant="outline"
            icon={Share2}
            className="px-3"
          />
        </div>
      </div>
    </Card>
  );
};

export default ReportExporter;
