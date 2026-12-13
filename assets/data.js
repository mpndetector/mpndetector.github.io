/* Project page content. Rendered by app.js; text.html is built from the same data (node scripts/build_text.js).
   Anything illustrative says so. No real-patient results exist yet, and the page says that plainly. */
window.DW_DATA = {
  name: 'MPN Detector',
  tagline: 'A research prototype that reads one patient\'s lab data and answers yes, no or insufficient evidence for a myeloproliferative neoplasm.',
  hero: {
    eyebrow: 'BIOT6900 capstone · Dhairya Bhatia and Arya Chilkuri',
    title: 'MPN Detector',
    lede: 'We built a tool that looks at one patient\'s protein, RNA or DNA methylation data and gives a doctor one of three answers: yes, no, or insufficient evidence. The doctor decides what to do next. It is a research prototype, not for clinical use.',
    actions: [{ label: 'Try the demo', href: 'demo/' }, { label: 'Read the abstract', href: '#abstract', ghost: true }],
    visual: { caption: 'Illustrative only: random fake chances falling into the three answers, not patients.' }
  },
  sections: [
    { id: 'abstract', kind: 'abstract', eyebrow: 'Abstract', title: 'Abstract',
      authors: 'Dhairya Bhatia and Arya Chilkuri · Northeastern University · BIOT6900 capstone, December 2026',
      paragraphs: [
        'Myeloproliferative neoplasms (MPNs) are chronic blood cancers whose diagnosis rests on blood counts, bone-marrow morphology and driver-mutation testing, and can remain uncertain. We present MPN Detector, a research prototype for decision support that reads one patient\'s molecular data and returns one of three answers: yes, no or insufficient evidence. Because the public cohorts available to us profile different people (platelet proteomics, bone-marrow stem-cell RNA-seq and blood DNA methylation), we use late fusion: one calibrated, L2-regularised logistic regression per data type separates MPN from healthy samples. Probabilities between 25% and 75%, disagreement between data types, or too many missing features give insufficient evidence instead of a forced answer. For patients called MPN, a random forest trained on MPN patients names the subtype (ET or PV) only when it receives at least 60% of the votes. Models are assessed with repeated stratified cross-validation, site splits, shuffled-label nulls and independent datasets from other laboratories; random forest, gradient boosted trees and PCA with k-nearest neighbours serve only as comparisons. An interactive demo, trained on synthetic data only, shows the full workflow. The tool is not intended for clinical use.'
      ],
      keywords: 'myeloproliferative neoplasms; clinical decision support; multi-omics; late fusion; selective prediction; logistic regression; random forest' },
    { id: 'why', kind: 'text', eyebrow: 'Why', title: 'The question we wanted to answer',
      paragraphs: [
        'Myeloproliferative neoplasms (MPNs) are blood cancers where the bone marrow makes too many blood cells. The three classic types are essential thrombocythemia (ET), polycythemia vera (PV) and myelofibrosis (MF). They can be hard to tell apart from other causes of high blood counts.',
        'We wanted to know whether public molecular data could support that decision, and how a tool should behave when the data is not good enough. Most classifiers always give an answer. We wanted one that can say "insufficient evidence" and mean it.'
      ] },
    { id: 'approach', kind: 'cards', eyebrow: 'Approach', title: 'What we built',
      items: [
        { tag: 'Design', title: 'One model per data type', text: 'Our three public datasets come from different people, so no patient has all three. Each data type gets its own model, and the answers are combined at the end. A missing data type is reported as not available, never guessed.' },
        { tag: 'Step 1', title: 'Healthy or MPN: logistic regression', text: 'A strongly regularised logistic regression with calibrated chances. Few patients and thousands of features call for the simplest model, and one weight per feature lets a doctor check what drove the answer.' },
        { tag: 'Rule', title: 'Three answers', text: 'A chance of 25% or less is no, 75% or more is yes, and anything between is insufficient evidence. Data types must agree for a combined answer.' },
        { tag: 'Step 2', title: 'Which subtype: random forest', text: 'Only after a yes. A random forest trained on MPN patients names ET or PV when it gets at least 60% of the votes, otherwise "subtype unclear". RNA only, for now.' },
        { tag: 'Check', title: 'Honest testing', text: 'Repeated 5-fold cross-validation with feature selection inside each fold, a split by site, a shuffled-label null and a fake-data leakage check. Random forest and boosted trees are kept only as a comparison.' },
        { tag: 'Demo', title: 'A website and an API', text: 'The demo runs the same code on fake patients through a small web service. It never sees real patient data.' }
      ] },
    { id: 'figures', kind: 'figures', eyebrow: 'Diagrams', title: 'How it fits together',
      items: [
        { src: 'assets/figures/patient_flow.png', alt: 'Flow chart of one patient through the tool', caption: 'What happens to one patient: missing-data checks, step 1, the three-answer rule, combining data types and step 2.' },
        { src: 'assets/figures/models.png', alt: 'Diagram of the logistic regression, random forest and boosted trees', caption: 'The two models in use, and gradient boosted trees as the appendix check.' },
        { src: 'assets/figures/data_map.png', alt: 'Grid of sample counts per group in each dataset', caption: 'The data we have. No patient appears in more than one dataset.' },
        { src: 'assets/figures/model_choice.png', alt: 'Three columns of reasons for each model', caption: 'Why these models.' },
        { src: 'assets/figures/architecture.png', alt: 'Diagram of the code modules and the demo', caption: 'How the code fits together, and the demo side that only uses fake data.' }
      ] },
    { id: 'journey', kind: 'timeline', eyebrow: 'Journey', title: 'What we tried, in order',
      items: [
        { when: 'Start', title: 'Four public datasets', text: 'Platelet proteins, bone-marrow stem-cell RNA, blood DNA methylation and a single-cell set. The single-cell set studies progression to leukaemia, so it became background only.' },
        { when: 'Dead end', title: 'The protein data had no per-sample table', text: 'The proteomics record holds raw files and a run summary, and the paper\'s supplement has group-level results only. The loader is written, but the largest dataset cannot run until the authors share the table.' },
        { when: 'Dead end', title: 'A model could have learned the plate', text: 'In the protein set every ET sample sits on one plate and PV on another. A subtype model there would learn the plate, not the disease, so step 2 is off for proteins.' },
        { when: 'Change', title: 'Three models became one', text: 'We first ran logistic regression, random forest and boosted trees side by side. We switched to one model per step with a reason for each, and kept the other two as an appendix check.' },
        { when: 'Dead end', title: 'Too few subtypes on one array', text: 'The methylation set has 2 ET patients on its main array and its PV patients on an older array, so methylation answers step 1 only and MF waits for better data.' },
        { when: 'Now', title: 'First real run done, write-up in progress', text: 'The pipeline has run on the real RNA and methylation data and been tested once on two outside datasets from other labs. We are checking and writing up those results before putting them here. The real data is never committed, and the demo still uses fake data only.' }
      ] },
    { id: 'results', kind: 'chart', eyebrow: 'Results', title: 'What we have measured so far',
      intro: 'We have not put our real-data results on this page yet. What we can show today are the real sample counts in the public records, which shape every design choice above.',
      chart: { title: 'Samples per dataset in the public records', summary: 'The protein set is the largest; the RNA and methylation sets are small.', unit: '',
        rows: [{ label: 'Platelet proteins', value: 147 }, { label: 'Methylation, EPIC v2', value: 40 }, { label: 'Stem-cell RNA', value: 22 }, { label: 'Methylation, 450K', value: 12 }] },
      after: 'On fake data with no real signal, the step 1 model scored an AUC near 0.57, close to the 0.5 of guessing. That fake-data check shows no test patient leaks into training; it says nothing about real patients.' },
    { id: 'learned', kind: 'text', eyebrow: 'Learned', title: 'What we learned, and what is still wrong',
      paragraphs: [
        'Checking what a dataset really contains mattered more than any model choice. Two of our three datasets changed the design: one had no usable table, and one mixed disease groups with lab batches.',
        'Saying "insufficient evidence" turns out to be a design decision at every level: for a middle chance, for disagreeing data types, for too many missing features, and for a subtype without a clear majority.',
        'Still wrong or untested: the cohorts are small; nothing has been tested on an outside group; combining data types cannot be tested because no patient has all three; the cut-offs were not chosen inside a nested validation, so the numbers may be a little optimistic; and telling MPN from healthy is easier than the real question, MPN versus other causes of high counts.',
        'Next: the real-data run, MF in step 2 when one platform has enough patients, and an image branch for bone-marrow pictures.'
      ] }
  ],
  footer: { note: 'Student research prototype for BIOT6900 at Northeastern University. Not medical advice and not for clinical use. Static page: no trackers, no web fonts, no external requests.',
    links: [{ label: 'Demo', href: 'demo/' }, { label: 'Text version', href: 'text.html' }] }
};
