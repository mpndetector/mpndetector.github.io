/* Project page content (academic layout). Rendered by app.js; text.html is built from the same data (node scripts/build_text.js).
   Real numbers come from the team's real-data run (mpn_tool README, 12 Dec 2026). Example cases (assets/cases.js) are synthetic and labelled. */
window.DW_DATA = {
  name: 'MPN Detector',
  tagline: 'Three-answer decision support for suspected myeloproliferative neoplasms from public omics data.',
  hero: {
    venue: 'BIOT6900 Capstone · Northeastern University · December 2026',
    title: 'MPN Detector',
    subtitle: 'Three-Answer Decision Support for Suspected Myeloproliferative Neoplasms from Public Omics Data',
    authors: [{ name: 'Dhairya Bhatia', aff: '1' }, { name: 'Arya Chilukuri', aff: '1' }],
    affiliations: ['Northeastern University, Boston, MA'],
    links: [{ label: 'Demo', href: 'demo/', icon: 'play' }, { label: 'BibTeX', href: '#bibtex', icon: 'quote' }, { label: 'Text version', href: 'text.html', icon: 'doc' }],
    flow: [
      { step: '1', title: 'One data type in', text: 'A patient\'s RNA or DNA methylation profile, whichever the patient has.' },
      { step: '2', title: 'Chance of MPN', text: 'A separate model for each data type gives the chance that the patient has an MPN.' },
      { step: '3', title: 'One of three answers', text: '25% or less is no, 75% or more is yes. In between, or data types that disagree, give insufficient evidence.' }
    ],
    teaserCaption: 'MPN Detector reads one data type at a time and gives a doctor one of three answers. A middle chance, disagreeing data types or too many missing features give insufficient evidence instead of a forced answer.'
  },
  abstract: 'Myeloproliferative neoplasms (MPNs) are chronic blood cancers whose diagnosis rests on blood counts, bone-marrow morphology and driver-mutation testing, and can remain uncertain. We present MPN Detector, a research prototype for decision support that reads one patient\'s molecular data and returns one of three answers: yes, no or insufficient evidence. Because the public cohorts available to us profile different people (platelet proteomics, bone-marrow stem-cell RNA-seq and blood DNA methylation), we use late fusion: one calibrated, L2-regularised logistic regression per data type separates MPN from healthy samples. Probabilities between 25% and 75%, disagreement between data types, or too many missing features give insufficient evidence instead of a forced answer. For patients called MPN, a random forest trained on MPN patients names the subtype (ET or PV) only when it receives at least 60% of the votes. Models are assessed with repeated stratified cross-validation, site splits, shuffled-label nulls and independent datasets from other laboratories; random forest, gradient boosted trees and PCA with k-nearest neighbours serve only as comparisons. An interactive demo, trained on synthetic data only, shows the full workflow. The tool is not intended for clinical use.',
  keywords: 'myeloproliferative neoplasms · clinical decision support · multi-omics · late fusion · selective prediction',
  tldr: [
    { tag: 'Problem', title: 'No patient has all three data types', text: 'The public protein, RNA and methylation cohorts come from different people, and the largest has no per-sample table. One joint model is impossible.' },
    { tag: 'Idea', title: 'One model per data type, three answers', text: 'Calibrated logistic regression per data type; 25% or less is no, 75% or more is yes, anything else is insufficient evidence. A random forest names ET or PV after a yes.' },
    { tag: 'Result', title: 'Methylation transfers to an outside lab', text: 'Methylation reached AUC 0.976 in cross-validation and 0.986 on an independent cohort, where every answer it committed to was right (61 of 61).' }
  ],
  data: {
    figure: { dom: 'dataMap', png: 'assets/figures/data_map.png?v=2', caption: 'Samples per group in each public dataset, from the GEO and PRIDE records before filtering. No patient appears in more than one dataset.' },
    map: {
      title: 'Samples per group in each public dataset',
      cols: ['healthy', 'ET', 'PV', 'MF', 'other MF'],
      rows: [
        { group: 'Training', name: 'Stem-cell RNA-seq', acc: 'GSE111410', counts: { healthy: 7, ET: 10, PV: 5 }, role: 'Step 1 and step 2' },
        { group: 'Training', name: 'Blood methylation, EPIC v2', acc: 'GSE277889', counts: { healthy: 10, ET: 2, MF: 27, 'other MF': 1 }, role: 'Step 1 (2 ET too few for step 2)' },
        { group: 'External test', name: 'Marrow CD34+ RNA-seq', acc: 'GSE283710', counts: { healthy: 11, ET: 9, PV: 6 }, role: 'Tested once' },
        { group: 'External test', name: 'Blood methylation, 27K', acc: 'GSE42042', counts: { healthy: 4, ET: 23, PV: 24, MF: 24 }, role: 'Tested once' },
        { group: 'Not used', name: 'Platelet proteomics', acc: 'PXD046324', counts: { healthy: 40, ET: 63, PV: 44 }, role: 'No per-sample table; ET on its own plate' },
        { group: 'Not used', name: 'Blood methylation, 450K', acc: 'GSE277889', counts: { healthy: 4, PV: 4, 'other MF': 4 }, role: 'Older array than EPIC v2' },
        { group: 'Not used', name: 'Single-cell RNA', acc: 'GSE226340', counts: {}, role: 'Context only (progression to leukaemia)' }
      ],
      notes: 'Other MF: 1 pre-fibrotic MF (EPIC v2) and 4 post-PV MF (450K). GSE42042 also has 4 healthy bone-marrow donors, used in a separate check. Proteomics counts are read from the run file names.'
    },
    intro: 'Two public datasets train the models, two from other laboratories test them once, and no patient appears in more than one:',
    items: [
      { name: 'Stem-cell RNA-seq (GSE111410)', text: '22 bone-marrow stem-cell samples: 10 ET, 5 PV, 7 healthy. 17,990 genes after a low-count filter. Used for step 1 and step 2.' },
      { name: 'Blood DNA methylation (GSE277889)', text: 'EPIC v2 array: 10 healthy, 27 primary MF, 1 pre-MF, 2 ET, processed from raw IDAT files with SeSAMe; 10,000 most variable CpG sites. Used for step 1.' },
      { name: 'Platelet proteomics (PXD046324)', text: '40 healthy, 63 ET, 44 PV from the run file names. No per-sample protein table is public, so it cannot run yet, and ET sits on a separate plate.' },
      { name: 'External tests (GSE283710, GSE42042)', text: 'Bone-marrow CD34+ RNA from another lab (11 healthy, 9 ET, 6 PV) and blood methylation on the 27K array (4 healthy donors, 23 ET, 24 PV, 24 MF).' }
    ],
    note: 'We do not redistribute any data; only code, summary numbers and aggregate figures.'
  },
  method: {
    figure: { dom: 'flow', png: 'assets/figures/patient_flow.png?v=2', caption: 'Path of one patient. Each available data type is checked for missing features, scored by the step 1 model and mapped to one of three answers. Answers are combined across data types, and a combined yes goes to the step 2 subtype model.' },
    text: 'The MPN Detector pipeline treats each data type on its own (late fusion), because no patient has all three. Step 1 is a standardise → 200-feature F-test filter → L2 logistic regression (C = 0.05) → Platt calibration pipeline, refitted inside every training fold. Step 2 is a 500-tree random forest trained on MPN patients only. Missing data types are reported as not available, never imputed; up to 10% missing features are filled with training medians.',
    models: { dom: 'models', png: 'assets/figures/models.png?v=2', caption: 'Models in use (logistic regression for step 1, random forest for step 2) and gradient boosted trees, which appear only as an appendix comparison. Weights and votes are illustrative.' },
    modelsData: {
      pipeline: [{ t: 'One patient,\none data type' }, { t: 'Scale\nfeatures' }, { t: 'Keep top 200 features\n(F-test, training only)' }, { t: 'Logistic\nregression', key: true }, { t: 'Calibrate\n(Platt scaling)' }, { t: 'Chance\nof MPN' }],
      features: [['protein A', '+0.8'], ['gene B', '−0.5'], ['CpG site C', '+0.3'], ['… 200 features', '']],
      notes: [
        'L2 penalty (C = 0.05) shrinks every weight towards zero unless the data clearly supports it. Linear: each feature adds its own effect, and the weights show what drove the answer.',
        'A subtype is named only with at least 60% of the votes, otherwise "subtype unclear". RNA only (ET or PV); the other sets measured subtypes in separate batches.',
        'Depth 2, learning rate 0.05, 70% of patients per tree. Flagged only if it beats the model in use by more than one standard deviation; it never replaces it.'
      ]
    }
  },
  results: {
    intro: 'Numbers from the real-data run (12 December 2026). AUC is the area under the ROC curve; mean ± SD over 5 repeats of stratified 5-fold cross-validation unless stated. The highlighted row is the model the tool uses.',
    tabs: [
      { id: 'internal', label: 'Internal CV', title: 'Step 1 · healthy vs MPN',
        head: ['Data type', 'Model', 'Patients', 'AUC', 'Brier', 'Insufficient evidence', 'AUC, site split'],
        rows: [
          { cells: ['RNA', 'Logistic regression', '15 MPN / 7 healthy', '0.876 ± 0.030', '0.140', '66%', '0.762'], used: true },
          { cells: ['RNA', 'Random forest', '', '0.859 ± 0.029', '0.148', '68%', '0.743'] },
          { cells: ['RNA', 'Boosted trees', '', '0.840 ± 0.031', '0.149', '66%', '0.762'] },
          { cells: ['Methylation', 'Logistic regression', '30 MPN / 10 healthy', '0.976 ± 0.001', '0.066', '38%', '0.967'], used: true },
          { cells: ['Methylation', 'Random forest', '', '0.993 ± 0.004', '0.050', '21%', '0.990'] },
          { cells: ['Methylation', 'Boosted trees', '', '0.987 ± 0.004', '0.053', '21%', '0.993'] }
        ],
        note: 'On methylation both tree models were flagged as clearly better (by more than one SD); the pre-specified model was not switched. The methylation site split holds out one slide at a time.' },
      { id: 'external', label: 'External', title: 'Step 1 · tested once on another laboratory\'s data',
        head: ['Data type', 'External dataset', 'Healthy vs MPN', 'AUC', 'Answered', 'Right when answered', 'Internal AUC, same features'],
        rows: [
          { cells: ['RNA', 'GSE283710, marrow CD34+', '11 vs 15', '0.406', '0 of 26', '—', '0.859'], used: true },
          { cells: ['Methylation', 'GSE42042, blood donors', '4 vs 71', '0.986', '61 of 75', '61 of 61', '0.955'], used: true },
          { cells: ['Methylation', 'GSE42042, marrow donors', '4 vs 71', '0.926', '61 of 75', '61 of 61', '0.955'] }
        ],
        note: 'Each model was retrained on the features both datasets share, then tested once.' },
      { id: 'subtype', label: 'Step 2 subtype', title: 'Step 2 · ET vs PV on RNA (15 MPN patients: 10 ET, 5 PV)',
        head: ['Model', 'Balanced accuracy', 'Chance', 'Subtype named (≥ 60%)', 'Right when named'],
        rows: [
          { cells: ['Random forest', '0.50 ± 0.08', '0.50', '53%', '63%'], used: true },
          { cells: ['Boosted trees', '0.50 ± 0.03', '0.50', '91%', '66%'] },
          { cells: ['PCA + k-nearest neighbours', '0.48 ± 0.05', '0.50', '73%', '70%'] }
        ],
        note: 'On the external RNA set (9 ET, 6 PV) the forest reached a balanced accuracy of 0.58 and named a subtype for 1 of 15 patients, correctly.' },
      { id: 'checks', label: 'Checks', title: 'Sanity checks',
        head: ['Check', 'RNA', 'Methylation'],
        rows: [
          { cells: ['Shuffled labels, logistic regression (expect ≈ 0.5)', '11 shuffles: 0.23 to 0.91, mean ≈ 0.57', '0.40, 0.49, 0.54'] },
          { cells: ['Shuffled labels, random forest', '0.38 to 0.91 (5 shuffles)', '0.31 to 0.54 (5 shuffles)'] },
          { cells: ['Shuffled subtypes, step 2 forest', '0.45 to 0.55 (5 shuffles)', 'step 2 off'] },
          { cells: ['Age, healthy vs MPN', 'not given', 'median 61 vs 63.5, p = 0.11'] },
          { cells: ['Sex, healthy vs MPN', 'not given', 'p = 0.45'] },
          { cells: ['Slides', 'no batch given', '3 of 6 slides hold only MF patients'] }
        ],
        note: 'Reported as measured, including the checks that did not come out cleanly.' }
    ],
    confusion: [
      { title: 'RNA · cross-validation', healthy: [0, 6, 1], mpn: [0, 8, 7], caption: 'GSE111410, cross-validated answers.' },
      { title: 'Methylation · cross-validation', healthy: [2, 8, 0], mpn: [0, 8, 22], caption: 'GSE277889 EPIC v2, cross-validated answers.' },
      { title: 'RNA · external test', healthy: [0, 11, 0], mpn: [0, 15, 0], caption: 'GSE283710, tested once.' },
      { title: 'Methylation · external test', healthy: [0, 4, 0], mpn: [0, 10, 61], caption: 'GSE42042 (healthy blood donors), tested once.' }
    ]
  },
  examples: {
    intro: 'Example cases run through the real pipeline code. These are synthetic patients from the demo data, not real people; they show how each rule behaves. Each card compares the model in use with the appendix model.'
  },
  bibtex: '@misc{bhatia2026mpndetector,\n  title  = {MPN Detector: Three-Answer Decision Support for Suspected\n            Myeloproliferative Neoplasms from Public Omics Data},\n  author = {Bhatia, Dhairya and Chilukuri, Arya},\n  year   = {2026},\n  note   = {BIOT6900 capstone project, Northeastern University},\n  url    = {https://mpndetector.github.io/}\n}',
  footer: { note: 'Student research prototype. Not medical advice and not for clinical use. Static page: no trackers, no web fonts, no external requests.',
    links: [{ label: 'Demo', href: 'demo/' }, { label: 'Text version', href: 'text.html' }] }
};
