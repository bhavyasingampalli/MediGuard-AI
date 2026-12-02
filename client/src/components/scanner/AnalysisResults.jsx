import React, { useState } from 'react';
import { useApp } from '../../hooks/useApp';
import Card from '../common/Card';
import Button from '../common/Button';
import Badge from '../common/Badge';
import { Check, AlertTriangle, FileText, Calendar, ShieldCheck } from 'lucide-react';

const AnalysisResults = ({ results, onSaveCompleted }) => {
  const { addMedicine, saveScannedPrescription } = useApp();
  const [importing, setImporting] = useState(false);

  if (!results) {
    return (
      <Card className="h-full flex items-center justify-center text-center p-8 border-slate-200/40 dark:border-slate-800/40">
        <div className="text-slate-400 text-xs py-16 space-y-2">
          <FileText className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <p>No document scanned yet</p>
          <p className="text-[10px]">Utilize the OCR scanner on the left to review parsed schedules</p>
        </div>
      </Card>
    );
  }

  const { fileName, extractedData } = results;

  const handleImport = () => {
    setImporting(true);
    setTimeout(() => {
      // Import each extracted medicine
      extractedData.medicines.forEach((med) => {
        addMedicine({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          time: med.time || '08:00 AM',
          duration: med.duration || 'Ongoing',
          purpose: med.purpose || 'Prescription',
          instructions: med.instructions || '',
        });
      });

      // Save scan to history
      saveScannedPrescription({
        fileName,
        extractedData
      });

      setImporting(false);
      onSaveCompleted();
    }, 1200);
  };

  return (
    <Card
      title="Parsed Prescription Data"
      subtitle={`Source: ${fileName}`}
      headerAction={<Badge variant="success" icon={Check}>Success</Badge>}
      className="border-slate-200/40 dark:border-slate-800/40 flex flex-col justify-between"
    >
      <div className="space-y-4 flex-1">
        {/* Clinician Details */}
        <div className="grid grid-cols-2 gap-4 border-b border-slate-150/40 dark:border-slate-850/40 pb-3 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Prescribing Physician</span>
            <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">{extractedData.doctor}</span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">Clinic/Hospital</span>
            <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">{extractedData.clinic || 'General Medicine'}</span>
          </div>
        </div>

        {/* Prescription Metadata */}
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">Extraction Date</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 block">
              {extractedData.date}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block font-medium">AI OCR Confidence</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 block font-mono">
              {extractedData.confidenceScore || '95%'}
            </span>
          </div>
        </div>

        {/* Medicines Extracted */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
            Extracted Medication Regimen
          </span>
          
          {extractedData.medicines.map((med, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/10 text-xs space-y-2 leading-relaxed"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-100">{med.name}</span>
                <span className="bg-emerald-100/50 dark:bg-emerald-950/45 px-2 py-0.5 rounded text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {med.dosage}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-emerald-500/10">
                <div>
                  <span className="text-slate-450 dark:text-slate-500 font-medium block">Routine Frequency</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-350 mt-0.5 block">{med.frequency}</span>
                </div>
                <div>
                  <span className="text-slate-455 dark:text-slate-500 font-medium block">Intended Purpose</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-350 mt-0.5 block">{med.purpose}</span>
                </div>
              </div>

              {med.instructions && (
                <div className="mt-2 text-slate-500 dark:text-slate-400 italic">
                  "{med.instructions}"
                </div>
              )}
            </div>
          ))}
        </div>

        {/* AI Warning Advisory */}
        {extractedData.safetyNotes && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-xs text-amber-700 dark:text-amber-400 leading-normal">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
            <div>
              <span className="font-bold block">Advisory Flag</span>
              <span>{extractedData.safetyNotes}</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-slate-150/40 dark:border-slate-800/40">
        <Button
          onClick={handleImport}
          loading={importing}
          variant="primary"
          className="w-full font-bold"
        >
          Import Extracted Meds to Regimen
        </Button>
      </div>
    </Card>
  );
};

export default AnalysisResults;
