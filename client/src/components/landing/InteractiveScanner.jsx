import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../hooks/useApp';
import { Scan, Sparkles, Check, AlertCircle } from 'lucide-react';
import Button from '../common/Button';
import Card from '../common/Card';
import Badge from '../common/Badge';

const InteractiveScanner = () => {
  const navigate = useNavigate();
  const { addMedicine, addNotification } = useApp();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState(null);

  const mockSamples = [
    {
      id: 'doc-1',
      title: 'Pediatric Antibiotic',
      fileName: 'rx_pediatric_Davies.pdf',
      data: {
        doctor: 'Dr. Mark Davies, Pediatrics',
        date: '2026-08-04',
        name: 'Amoxicillin',
        dosage: '500mg',
        frequency: 'Three times daily',
        instructions: 'Take with food. Complete 7 day cycle.',
        safetyNotes: 'Caution: Discontinue if allergy symptoms occur.'
      }
    },
    {
      id: 'doc-2',
      title: 'Blood Pressure Rx',
      fileName: 'dr_lee_kidney_spironolactone.png',
      data: {
        doctor: 'Dr. Evelyn Lee, Nephrology',
        date: '2026-08-04',
        name: 'Spironolactone',
        dosage: '25mg',
        frequency: 'Daily',
        instructions: 'Take with food in morning.',
        safetyNotes: 'Caution: Monitor potassium levels.'
      }
    }
  ];

  const handleSimulateScan = () => {
    if (!selectedDoc) return;
    setScanning(true);
    setScannedData(null);
    setTimeout(() => {
      setScanning(false);
      setScannedData(selectedDoc.data);
      addNotification('success', `Scanned: Detected ${selectedDoc.data.name}`);
    }, 2500);
  };

  const handleAddToSchedule = () => {
    if (!scannedData) return;
    addMedicine({
      name: scannedData.name,
      dosage: scannedData.dosage,
      frequency: scannedData.frequency,
      time: '08:00 AM',
      duration: '7 Days',
      purpose: 'Scanned Prescription',
      instructions: scannedData.instructions,
    });
    navigate('/app/dashboard');
  };

  return (
    <section id="scanner-demo" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200/40 dark:border-slate-800/40">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Experience the AI OCR Engine
        </h2>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Select a sample prescription below, run the scanning laser, and check how structured schedules are generated dynamically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Document Selection & Laser Scan Simulator */}
        <Card className="flex flex-col justify-between" title="1. Select Document & Scan">
          <div className="space-y-4 flex-1">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select Sample Prescriptions
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mockSamples.map((sample) => (
                <button
                  key={sample.id}
                  onClick={() => {
                    setSelectedDoc(sample);
                    setScannedData(null);
                  }}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    selectedDoc?.id === sample.id
                      ? 'border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/10 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-350 dark:hover:border-slate-700'
                  }`}
                >
                  <p className="font-bold text-xs text-slate-800 dark:text-slate-200">{sample.title}</p>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1 font-mono">
                    {sample.fileName}
                  </span>
                </button>
              ))}
            </div>

            {/* Scanning Box Representation */}
            <div className="relative h-48 sm:h-56 mt-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/30 overflow-hidden flex items-center justify-center">
              {selectedDoc ? (
                <div className="p-4 text-center max-w-xs transition-opacity duration-300">
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-xl shadow-md border border-slate-200 dark:border-slate-700 inline-block font-mono text-[10px] select-none text-slate-500 leading-normal">
                    📄 Rx Prescription<br/>
                    Dr: {selectedDoc.data.doctor}<br/>
                    Drug: {selectedDoc.data.name}<br/>
                    Dose: {selectedDoc.data.dosage}
                  </div>
                </div>
              ) : (
                <div className="text-slate-400 text-xs text-center flex flex-col items-center gap-2">
                  <Scan className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                  <span>Choose a document above to load the scanner</span>
                </div>
              )}

              {/* Green Laser Sweep */}
              {scanning && (
                <div className="absolute left-0 right-0 h-1 bg-emerald-400 dark:bg-emerald-400 shadow-[0_0_10px_#34d399,0_0_20px_#059669] animate-laser-scan pointer-events-none" />
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-150/40 dark:border-slate-800/40">
            <Button
              onClick={handleSimulateScan}
              disabled={!selectedDoc || scanning}
              loading={scanning}
              variant="primary"
              className="w-full"
            >
              <Sparkles className="w-4 h-4" />
              Analyze Prescription Document
            </Button>
          </div>
        </Card>

        {/* OCR Result View */}
        <Card className="flex flex-col justify-between" title="2. Structured AI Output">
          <div className="flex-1">
            {!scannedData ? (
              <div className="h-full flex flex-col items-center justify-center py-12 text-slate-400 text-xs">
                <span>Scanner inactive. Complete step 1 to extract results.</span>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="flex items-center gap-2">
                  <Badge variant="success" icon={Check}>Scan Succeeded</Badge>
                  <span className="text-[10px] text-slate-400 font-mono">Confidence: 98.4%</span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400">Prescribing Clinician</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{scannedData.doctor}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Date Checked</span>
                    <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{scannedData.date}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-500/5 dark:bg-emerald-400/5 border border-emerald-500/10 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-slate-400">Extracted Ingredient</span>
                      <p className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-0.5">{scannedData.name}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400">Dosage</span>
                      <p className="font-bold text-slate-800 dark:text-slate-100 text-sm mt-0.5">{scannedData.dosage}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-2 border-t border-emerald-500/10">
                    <div>
                      <span className="text-slate-400">Frequency</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{scannedData.frequency}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Time Routine</span>
                      <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">08:00 AM</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-xs text-amber-700 dark:text-amber-400">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">AI Patient Guideline</span>
                    <span className="leading-relaxed">{scannedData.safetyNotes}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-150/40 dark:border-slate-800/40">
            <Button
              onClick={handleAddToSchedule}
              disabled={!scannedData}
              variant="primary"
              className="w-full"
            >
              Accept & Import to Schedule
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
};

export default InteractiveScanner;
