/* Illustrative example cases, generated from the fake (synthetic) data with the real pipeline code (src/classifier.py). Not patients. */
window.MPN_CASES = [
 {
  "kind": "Agreement",
  "scene": "Both data types point to MPN, and the subtype model has a clear majority.",
  "truth": "MPN (PV)",
  "combined": "yes",
  "subtype": "PV",
  "parts": [
   {
    "data": "RNA",
    "logistic": {
     "p": 0.94,
     "answer": "yes"
    },
    "forest": {
     "p": 0.88,
     "answer": "yes"
    },
    "votes": {
     "ET": 0.33,
     "PV": 0.67
    }
   },
   {
    "data": "Methylation",
    "logistic": {
     "p": 0.93,
     "answer": "yes"
    },
    "forest": {
     "p": 0.94,
     "answer": "yes"
    },
    "votes": {}
   }
  ]
 },
 {
  "kind": "Agreement",
  "scene": "Both data types look healthy.",
  "truth": "healthy",
  "combined": "no",
  "subtype": "not assessed",
  "parts": [
   {
    "data": "RNA",
    "logistic": {
     "p": 0.02,
     "answer": "no"
    },
    "forest": {
     "p": 0.06,
     "answer": "no"
    },
    "votes": {}
   },
   {
    "data": "Methylation",
    "logistic": {
     "p": 0.06,
     "answer": "no"
    },
    "forest": {
     "p": 0.15,
     "answer": "no"
    },
    "votes": {}
   }
  ]
 },
 {
  "kind": "Abstention",
  "scene": "The RNA chance sits in the middle band, so the tool does not force an answer.",
  "truth": "MPN (ET)",
  "combined": "insufficient evidence",
  "subtype": "not assessed",
  "parts": [
   {
    "data": "RNA",
    "logistic": {
     "p": 0.47,
     "answer": "insufficient evidence"
    },
    "forest": {
     "p": 0.95,
     "answer": "yes"
    },
    "votes": {}
   },
   {
    "data": "Methylation",
    "logistic": {
     "p": 0.93,
     "answer": "yes"
    },
    "forest": {
     "p": 0.94,
     "answer": "yes"
    },
    "votes": {}
   }
  ]
 },
 {
  "kind": "Missing data",
  "scene": "No RNA result for this patient. The answer rests on methylation alone, and the report says so.",
  "truth": "MPN (ET)",
  "combined": "yes",
  "subtype": "not available (step 2 runs on RNA only)",
  "parts": [
   {
    "data": "Methylation",
    "logistic": {
     "p": 0.93,
     "answer": "yes"
    },
    "forest": {
     "p": 0.94,
     "answer": "yes"
    },
    "votes": {}
   },
   {
    "data": "RNA",
    "missing": true
   }
  ]
 },
 {
  "kind": "Disagreement",
  "scene": "RNA says yes and methylation leans the other way, so the combined answer is insufficient evidence.",
  "truth": "MPN (ET)",
  "combined": "insufficient evidence",
  "subtype": "not assessed",
  "parts": [
   {
    "data": "RNA",
    "logistic": {
     "p": 0.95,
     "answer": "yes"
    },
    "forest": {
     "p": 0.94,
     "answer": "yes"
    },
    "votes": {
     "ET": 0.47,
     "PV": 0.53
    }
   },
   {
    "data": "Methylation",
    "logistic": {
     "p": 0.16,
     "answer": "no"
    },
    "forest": {
     "p": 0.39,
     "answer": "insufficient evidence"
    },
    "votes": {}
   }
  ]
 },
 {
  "kind": "Subtype unclear",
  "scene": "Step 1 says yes, but neither ET nor PV gets 60% of the forest's votes.",
  "truth": "MPN (ET)",
  "combined": "yes",
  "subtype": "subtype unclear",
  "parts": [
   {
    "data": "RNA",
    "logistic": {
     "p": 0.95,
     "answer": "yes"
    },
    "forest": {
     "p": 0.94,
     "answer": "yes"
    },
    "votes": {
     "ET": 0.47,
     "PV": 0.53
    }
   },
   {
    "data": "Methylation",
    "missing": true
   }
  ]
 }
];
