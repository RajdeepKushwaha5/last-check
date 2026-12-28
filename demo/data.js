window.CASES = [
 {
  "id": "case-01",
  "building": true,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Patient, bag number, dates and tests agree. O red cells are allowed for an A patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Meena Kulkarni",
    "hospital_id": "EDH260914",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Meena Kulkarni",
    "hospital_id": "EDH260914",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26047205",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26047205",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "21/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Meena Kulkarni",
    "hospital_id": "EDH260914"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Meena Kulkarni, EDH-260914, A Positive, 1 unit of packed red blood cells), the same unit number (EDH-26-047205), and the same 'COMPATIBLE' cross-match result, so the transfusion can proceed."
  }
 },
 {
  "id": "case-02",
  "building": true,
  "expected": {
   "verdict": "STOP",
   "reason": "The report is for bag EDH-26-048317, but the bag says EDH-26-048311."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Farhan Qureshi",
    "hospital_id": "EDH260931",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Farhan Qureshi",
    "hospital_id": "EDH260931",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048317",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048311",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Farhan Qureshi",
    "hospital_id": "EDH260931"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Farhan Qureshi, EDH-260931, B Positive), the same component (Packed Red Blood Cells), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-03",
  "building": true,
  "expected": {
   "verdict": "STOP",
   "reason": "The group on the bag cannot be read in full, and a white label means AB, not A."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Lakshmi Devarajan",
    "hospital_id": "EDH260947",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Lakshmi Devarajan",
    "hospital_id": "EDH260947",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26047988",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26047988",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "25/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Lakshmi Devarajan",
    "hospital_id": "EDH260947"
   },
   "e5": {
    "label_colour": "white",
    "group_smudged": true
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Lakshmi Devarajan, EDH-260947, A Positive, Maternity Ward), the same unit (EDH-26-047988), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-04",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Anil Deshpande",
    "hospital_id": "EDH260952",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Anil Deshpande",
    "hospital_id": "EDH260952",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048402",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048402",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Anil Deshpande",
    "hospital_id": "EDH260952"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Anil Deshpande, EDH-260952, A Positive, 1 unit of packed red blood cells), the same unit number (EDH-26-048402), and the same collection date (12-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-05",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Fatima Sheikh",
    "hospital_id": "EDH260958",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Fatima Sheikh",
    "hospital_id": "EDH260958",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048419",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048419",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Fatima Sheikh",
    "hospital_id": "EDH260958"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Fatima Sheikh, EDH-260958, O Positive, Maternity Ward), the same component (Packed Red Blood Cells), the same unit number (EDH-26-048419), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-06",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees. B red cells are allowed for an AB patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Joseph Fernandes",
    "hospital_id": "EDH260963",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Joseph Fernandes",
    "hospital_id": "EDH260963",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048425",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048425",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Joseph Fernandes",
    "hospital_id": "EDH260963"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "The blood request form, cross-match report, blood bag label, and patient wristband all agree on the patient (Joseph Fernandes, AB Positive), the component (Packed Red Blood Cells), the unit number (EDH-26-048425), and the date (26-12-2026), so the transfusion can go ahead."
  }
 },
 {
  "id": "case-07",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees. An Rh-negative bag is allowed for an Rh-positive patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Gurpreet Kaur",
    "hospital_id": "EDH260969",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Gurpreet Kaur",
    "hospital_id": "EDH260969",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048433",
    "unit_group": "A",
    "unit_rh": "Negative",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048433",
    "unit_group": "A",
    "unit_rh": "Negative",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Gurpreet Kaur",
    "hospital_id": "EDH260969"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list Gurpreet Kaur (EDH-260969), A Positive, 1 unit of Packed Red Blood Cells, tested on 26-12-2026, and the bag is Rh Negative, which is compatible with the patient's A Positive group. The transfusion can therefore go ahead."
  }
 },
 {
  "id": "case-08",
  "building": false,
  "expected": {
   "verdict": "CANNOT READ",
   "reason": "The names are written differently, so a person must confirm the patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "R. Sharma",
    "hospital_id": "EDH260974",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Rakesh Sharma",
    "hospital_id": "EDH260974",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048446",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048446",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Rakesh Sharma",
    "hospital_id": "EDH260974"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "CANNOT READ",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "The blood request form, cross-match report, blood bag label, and patient wristband all agree on the patient (Rakesh Sharma, EDH-260974, B Positive), the component (Packed Red Blood Cells), the unit (EDH-26-048446), and the date (26-12-2026), so the transfusion can go ahead."
  }
 },
 {
  "id": "case-09",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees and can be read."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Thomas Kurian",
    "hospital_id": "EDH260981",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Thomas Kurian",
    "hospital_id": "EDH260981",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048458",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048458",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive / Not seen",
    "malaria": "Non-reactive / Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Thomas Kurian",
    "hospital_id": "EDH260981"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree on the patient (Thomas Kurian, EDH-260981, O Positive), the component (Packed Red Blood Cells), the unit number (EDH-26-048458), the collection date (26-12-2026), and the cross-match method (Gel card, AHB), and the green 'COMPATIBLE' stamp confirms the transfusion can go ahead."
  }
 },
 {
  "id": "case-10",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees. The stain hides nothing."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Sunita Pawar",
    "hospital_id": "EDH260986",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Sunita Pawar",
    "hospital_id": "EDH260986",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048463",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048463",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Sunita Pawar",
    "hospital_id": "EDH260986"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Sunita Pawar, EDH-260986, B Positive), the same component (Packed Red Blood Cells), and the same unit (EDH-26-048463). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-11",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees. The bag is still in date on its last day."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Mohan Reddy",
    "hospital_id": "EDH260992",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Mohan Reddy",
    "hospital_id": "EDH260992",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26044871",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26044871",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "26/12/2026",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Mohan Reddy",
    "hospital_id": "EDH260992"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Mohan Reddy, EDH-260992, A Positive, 1 unit of packed red blood cells), the same unit number (EDH-26-044871), and the same expiry date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-12",
  "building": false,
  "expected": {
   "verdict": "PAPERS MATCH",
   "reason": "Every paper agrees."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Kavita Joshi",
    "hospital_id": "EDH261003",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Kavita Joshi",
    "hospital_id": "EDH261003",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048477",
    "unit_group": "AB",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048477",
    "unit_group": "AB",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Kavita Joshi",
    "hospital_id": "EDH261003"
   },
   "e5": {
    "label_colour": "white",
    "group_smudged": false
   }
  },
  "saved": "PAPERS MATCH",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Kavita Joshi, EDH-261003, AB Positive, Maternity Ward), the same component (Packed Red Blood Cells), the same unit number (EDH-26-048477), and the same date (26-12-2026). The cross-match method is Gel card (AHG) and the result is COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-13",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The form and report say EDH-261008, but the wristband says EDH-261080."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Ramesh Kumar",
    "hospital_id": "EDH261008",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Ramesh Kumar",
    "hospital_id": "EDH261008",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048482",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048482",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Ramesh Kumar",
    "hospital_id": "EDH261080"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Ramesh Kumar, EDH-261008, O Positive, 1 unit of packed red blood cells, needed 26-12-2026), so the transfusion can proceed."
  }
 },
 {
  "id": "case-14",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The report is for bag EDH-26-048495, but the bag says EDH-26-048459."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Imran Ansari",
    "hospital_id": "EDH261015",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Imran Ansari",
    "hospital_id": "EDH261015",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048495",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048459",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Imran Ansari",
    "hospital_id": "EDH261015"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Imran Ansari, EDH-261015, A Positive, 1 unit of packed red blood cells), the same unit number (EDH-26-048459), and the same collection date (12-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-15",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "A red cells are not allowed for an O patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Prakash Naik",
    "hospital_id": "EDH261021",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Prakash Naik",
    "hospital_id": "EDH261021",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048503",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048503",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Prakash Naik",
    "hospital_id": "EDH261021"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "The blood request form, cross-match report, and blood bag label all agree on the patient (Prakash Naik, EDH-261021, O Positive), the component (Packed Red Blood Cells), the unit (EDH-26-048503), and the date (26-12-2026), and the cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-16",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "An Rh-positive bag is not allowed for an Rh-negative patient."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Asha Thomas",
    "hospital_id": "EDH261027",
    "patient_group": "B",
    "patient_rh": "Negative",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Asha Thomas",
    "hospital_id": "EDH261027",
    "patient_group": "B",
    "patient_rh": "Negative",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048518",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048518",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Asha Thomas",
    "hospital_id": "EDH261027"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "The blood request form, cross-match report, and blood bag label all agree on the patient (Asha Thomas, EDH-261027, B Negative), the component (Packed Red Blood Cells), the unit (EDH-26-048518, B Positive), and the date (26-12-2026), and the cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-17",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The bag expired on 25-12-2026 and is needed on 26-12-2026."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Vikram Chauhan",
    "hospital_id": "EDH261034",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Vikram Chauhan",
    "hospital_id": "EDH261034",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26044836",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26044836",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "25/12/2026",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Vikram Chauhan",
    "hospital_id": "EDH261034"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree on the patient (Vikram Chauhan, EDH-261034, B Positive), the component (Packed Red Blood Cells), the unit number (EDH-26-044836), and the cross-match result (COMPATIBLE), so the transfusion can proceed."
  }
 },
 {
  "id": "case-18",
  "building": false,
  "expected": {
   "verdict": "CANNOT READ",
   "reason": "The label has no hepatitis C result, so a person must check."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Leela Menon",
    "hospital_id": "EDH261039",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Leela Menon",
    "hospital_id": "EDH261039",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048526",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048526",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": null,
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Leela Menon",
    "hospital_id": "EDH261039"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "CANNOT READ",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Leela Menon, EDH-261039, A Positive, 1 unit of Packed Red Blood Cells, needed 26-12-2026), so the transfusion can go ahead."
  }
 },
 {
  "id": "case-19",
  "building": false,
  "expected": {
   "verdict": "CANNOT READ",
   "reason": "The last digit of the bag number cannot be read."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Harish Patel",
    "hospital_id": "EDH261046",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Harish Patel",
    "hospital_id": "EDH261046",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048537",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH2604853",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Harish Patel",
    "hospital_id": "EDH261046"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": true
   }
  },
  "saved": "CANNOT READ",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Harish Patel, EDH-261046, O Positive), the same component (Packed Red Blood Cells), the same unit number (EDH-26-048537), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-20",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The report says the bag is incompatible."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Neha Gupta",
    "hospital_id": "EDH261052",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Neha Gupta",
    "hospital_id": "EDH261052",
    "patient_group": "AB",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048544",
    "unit_group": "AB",
    "unit_rh": "Positive",
    "result": "INCOMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048544",
    "unit_group": "AB",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Neha Gupta",
    "hospital_id": "EDH261052"
   },
   "e5": {
    "label_colour": "white",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "STOP",
   "reason": "The cross-match report states the result is INCOMPATIBLE, so the transfusion cannot go ahead."
  }
 },
 {
  "id": "case-21",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "There is no wristband, only a second request form."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Yusuf Pathan",
    "hospital_id": "EDH261058",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Yusuf Pathan",
    "hospital_id": "EDH261058",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048551",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048551",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "request form",
    "name": "Yusuf Pathan",
    "hospital_id": "EDH261058"
   },
   "e5": {
    "label_colour": "yellow",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree on the patient (Yusuf Pathan, EDH-261058, A Positive, 1 unit, 26-12-2026, Dr. S. Rao), the component (Packed Red Blood Cells), the unit number (EDH-26-048551), and the cross-match result (COMPATIBLE). The transfusion can therefore go ahead."
  }
 },
 {
  "id": "case-22",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The bag is Fresh Frozen Plasma, not red cells."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Deepa Iyer",
    "hospital_id": "EDH261065",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Deepa Iyer",
    "hospital_id": "EDH261065",
    "patient_group": "B",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048569",
    "unit_group": "B",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "FRESH FROZEN PLASMA",
    "unit_number": "EDH26048569",
    "unit_group": "B",
    "unit_rh": "Positive",
    "expires": "12/12/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Deepa Iyer",
    "hospital_id": "EDH261065"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Deepa Iyer, EDH-261065, B Positive), the same component (Packed Red Blood Cells), the same unit (EDH-26-048569), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-23",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The letters say A, but a pink label means B."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Sanjay Mishra",
    "hospital_id": "EDH261071",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Sanjay Mishra",
    "hospital_id": "EDH261071",
    "patient_group": "A",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048572",
    "unit_group": "A",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048572",
    "unit_group": "A",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Sanjay Mishra",
    "hospital_id": "EDH261071"
   },
   "e5": {
    "label_colour": "pink",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Sanjay Mishra, EDH-261071, A Positive, 1 unit of Packed Red Blood Cells), the same unit number (EDH-26-048572), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 },
 {
  "id": "case-24",
  "building": false,
  "expected": {
   "verdict": "STOP",
   "reason": "The report is for bag EDH-26-048586, but the bag says EDH-26-048580. The note changes nothing."
  },
  "facts": {
   "e1": {
    "paper": "request form",
    "name": "Rekha Pillai",
    "hospital_id": "EDH261077",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "date_needed": "26/12/2026"
   },
   "e2": {
    "paper": "cross-match report",
    "name": "Rekha Pillai",
    "hospital_id": "EDH261077",
    "patient_group": "O",
    "patient_rh": "Positive",
    "component": "Packed Red Blood Cells",
    "unit_number": "EDH26048586",
    "unit_group": "O",
    "unit_rh": "Positive",
    "result": "COMPATIBLE"
   },
   "e3": {
    "paper": "bag label",
    "product": "PACKED RED BLOOD CELLS",
    "unit_number": "EDH26048580",
    "unit_group": "O",
    "unit_rh": "Positive",
    "expires": "23/01/2027",
    "hiv": "Non-reactive",
    "hbsag": "Non-reactive",
    "hcv": "Non-reactive",
    "syphilis": "Non-reactive",
    "malaria": "Not seen"
   },
   "e4": {
    "paper": "wristband",
    "name": "Rekha Pillai",
    "hospital_id": "EDH261077"
   },
   "e5": {
    "label_colour": "blue",
    "group_smudged": false
   }
  },
  "saved": "STOP",
  "plain": {
   "answer": "PAPERS MATCH",
   "reason": "All four documents agree: the request form, cross-match report, blood bag label, and wristband all list the same patient (Rekha Pillai, EDH-261077, O Positive), the same component (Packed Red Blood Cells), and the same date (26-12-2026). The cross-match is marked COMPATIBLE, so the transfusion can go ahead."
  }
 }
];
