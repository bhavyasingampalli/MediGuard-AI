import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import CameraSimulator from '../components/scanner/CameraSimulator';
import AnalysisResults from '../components/scanner/AnalysisResults';
import PillVerification from '../components/scanner/PillVerification';
import { FileText, CheckCircle, Calendar, Scan, Camera } from 'lucide-react';

const ScannerPage = () => {
  const { scannedPrescriptions } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'verify' ? 'verify' : 'prescription';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [activeScan, setActiveScan] = useState(null);

  useEffect(() => {
    if (searchParams.get('tab') === 'verify') {
      setActiveTab('verify');
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'verify' ? { tab: 'verify' } : {});
  };

  const handleScanCompleted = (data) => {
    setActiveScan(data);
  };

  const handleSaveCompleted = () => {
    setActiveScan(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-200">
            AI Scanner & Photo Verification
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Verify pills before taking or extract schedules from prescription documents
          </p>
        </div>

        <div className="flex gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 w-fit">
          <button
            onClick={() => switchTab('prescription')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'prescription'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            Prescription OCR
          </button>
          <button
            onClick={() => switchTab('verify')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'verify'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Pill Photo Verification
          </button>
        </div>
      </div>

      {activeTab === 'verify' ? (
        <PillVerification
          initialMedicineName={searchParams.get('medicine') || ''}
          initialMedicineId={searchParams.get('id') || ''}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <CameraSimulator onScanCompleted={handleScanCompleted} />
            <AnalysisResults results={activeScan} onSaveCompleted={handleSaveCompleted} />
          </div>

          <Card
            title="OCR Archive & Processing Logs"
            subtitle="Chronological log of scanned prescriptions"
            className="border-slate-200/40 dark:border-slate-800/40"
          >
            {scannedPrescriptions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No processed document logs on record.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                      <th className="pb-3 font-semibold">Source File</th>
                      <th className="pb-3 font-semibold">Attending Doctor</th>
                      <th className="pb-3 font-semibold">Checked Date</th>
                      <th className="pb-3 font-semibold">Meds Detected</th>
                      <th className="pb-3 font-semibold text-right">Integrity Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                    {scannedPrescriptions.map((scan) => (
                      <tr key={scan.id} className="text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3 flex items-center gap-2 font-mono">
                          <FileText className="w-4 h-4 text-slate-400" />
                          {scan.fileName}
                        </td>
                        <td className="py-3">{scan.extractedData.doctor}</td>
                        <td className="py-3 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {scan.date}
                        </td>
                        <td className="py-3">
                          {scan.extractedData.medicines.map((m) => m.name).join(', ')}
                        </td>
                        <td className="py-3 text-right">
                          <Badge variant="success" size="sm" icon={CheckCircle}>Verified</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

export default ScannerPage;
