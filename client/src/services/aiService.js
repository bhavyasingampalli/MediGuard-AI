// MediGuard AI - Intelligent AI Scanning & Interaction Analysis Services

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Complex drug-to-drug interactions database
const interactionDatabase = [
  {
    drugs: ['aspirin', 'ibuprofen'],
    severity: 'moderate',
    title: 'Increased Bleeding Risk',
    description: 'Combining Aspirin and Ibuprofen increases the risk of serious gastrointestinal side effects including inflammation, bleeding, and ulceration.'
  },
  {
    drugs: ['warfarin', 'aspirin'],
    severity: 'severe',
    title: 'Severe Anticoagulant Interaction',
    description: 'Aspirin enhances Warfarin blood-thinning. This combination can cause severe, life-threatening bleeding. Immediate medical supervision is required.'
  },
  {
    drugs: ['lisinopril', 'spironolactone'],
    severity: 'moderate',
    title: 'Hyperkalemia Risk',
    description: 'Both medications can elevate potassium levels in your blood. Elevated potassium can lead to muscle weakness, heart palpitations, or dangerous arrhythmias.'
  },
  {
    drugs: ['sildenafil', 'nitroglycerin'],
    severity: 'critical',
    title: 'Fatal Blood Pressure Drop',
    description: 'Taking Sildenafil with Nitroglycerin can cause a sudden, severe, and potentially life-threatening drop in blood pressure. Never use these together.'
  },
  {
    drugs: ['metformin', 'contrast dye'],
    severity: 'severe',
    title: 'Lactic Acidosis Risk',
    description: 'Using Metformin while receiving contrast dye for imaging scans (CT/MRI) increases risk of acute kidney injury and lactic acidosis. Discontinue Metformin 48 hours prior and post-scan.'
  }
];

export const aiService = {
  // Check interaction between lists of medication names
  checkInteractions: async (activeDrugs) => {
    await sleep(600);
    const lowercaseDrugs = activeDrugs.map((d) => d.toLowerCase().trim());
    const findings = [];

    // Check pairs
    for (let i = 0; i < lowercaseDrugs.length; i++) {
      for (let j = i + 1; j < lowercaseDrugs.length; j++) {
        const drugA = lowercaseDrugs[i];
        const drugB = lowercaseDrugs[j];

        const match = interactionDatabase.find(
          (item) =>
            (item.drugs[0] === drugA && item.drugs[1] === drugB) ||
            (item.drugs[0] === drugB && item.drugs[1] === drugA)
        );

        if (match) {
          findings.push({
            drugA: activeDrugs[i],
            drugB: activeDrugs[j],
            severity: match.severity,
            title: match.title,
            description: match.description
          });
        }
      }
    }

    // Determine overall safety grade
    let grade = 'A';
    let gradeColor = 'text-emerald-500';
    let text = 'Safe: No interactions detected.';

    const criticals = findings.filter(f => f.severity === 'critical');
    const severes = findings.filter(f => f.severity === 'severe');
    const moderates = findings.filter(f => f.severity === 'moderate');

    if (criticals.length > 0) {
      grade = 'F';
      gradeColor = 'text-rose-600 dark:text-rose-400';
      text = 'CRITICAL: Dangerous drug combination found. Do not ingest.';
    } else if (severes.length > 0) {
      grade = 'D';
      gradeColor = 'text-orange-500';
      text = 'WARNING: High-risk interaction. Consult your doctor immediately.';
    } else if (moderates.length > 0) {
      grade = 'C';
      gradeColor = 'text-amber-500';
      text = 'CAUTION: Moderate interactions detected. Space out administration.';
    } else if (activeDrugs.length > 1) {
      grade = 'B';
      gradeColor = 'text-teal-500';
      text = 'Good: No major interaction detected, but monitor symptoms.';
    }

    return {
      findings,
      grade,
      gradeColor,
      summary: text,
      hasRisks: findings.length > 0
    };
  },

  // Simulated AI scanner
  analyzePrescriptionImage: async (fileName) => {
    await sleep(2500); // OCR scan simulations

    // Mock scan results based on filename triggers
    const nameLower = fileName.toLowerCase();

    if (nameLower.includes('spironolactone') || nameLower.includes('kidney') || nameLower.includes('doctor_lee')) {
      return {
        doctor: 'Dr. Evelyn Lee, Nephrology',
        clinic: 'Westside Kidney Care',
        date: new Date().toISOString().split('T')[0],
        confidenceScore: '98.4%',
        medicines: [
          {
            name: 'Spironolactone',
            dosage: '25mg',
            frequency: 'Daily',
            time: '08:00 AM',
            duration: '3 Months',
            purpose: 'Fluid Retention / Blood Pressure',
            instructions: 'Take with food in the morning. Avoid high potassium foods.'
          }
        ],
        safetyNotes: 'Potassium monitor recommended within 2 weeks of starting dosage.'
      };
    }

    if (nameLower.includes('amoxicillin') || nameLower.includes('antibiotic') || nameLower.includes('rx_child')) {
      return {
        doctor: 'Dr. Mark R. Davies, MD',
        clinic: 'Valley Pediatrics & Family Health',
        date: new Date().toISOString().split('T')[0],
        confidenceScore: '96.2%',
        medicines: [
          {
            name: 'Amoxicillin',
            dosage: '500mg',
            frequency: 'Three times daily',
            time: '08:00 AM, 02:00 PM, 08:00 PM',
            duration: '7 Days',
            purpose: 'Bacterial Infection',
            instructions: 'Finish entire course. Take with or without food.'
          }
        ],
        safetyNotes: 'Discontinue and contact doctor if rash or breathing difficulties occur.'
      };
    }

    // Default mock prescription (Aspirin & Ibuprofen interaction trigger demo)
    return {
      doctor: 'Dr. Sarah Connor, Orthopedics',
      clinic: 'Joint & Spine Clinic',
      date: new Date().toISOString().split('T')[0],
      confidenceScore: '94.8%',
      medicines: [
        {
          name: 'Ibuprofen',
          dosage: '400mg',
          frequency: 'Three times daily',
          time: '08:00 AM, 02:00 PM, 08:00 PM',
          duration: '10 Days',
          purpose: 'Joint Inflammation / Pain',
          instructions: 'Take immediately after food. Do not take on empty stomach.'
        }
      ],
      safetyNotes: 'May increase blood pressure. Check for compatibility with existing anti-hypertensives.'
    };
  }
};
