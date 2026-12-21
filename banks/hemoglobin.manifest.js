/* ============================================================
   banks/hemoglobin.manifest.js
   The single source of truth for this companion's module and
   section structure. hemoglobin.html derives MODULES, FLOW,
   SECTION_REQ, QUIZ_KEY_FOR_SECTION and AREA_SECTION from it when
   the page loads, and the Study Hub (index.html) reads the same
   file for its dashboard. Edit the layout here, never in the page.
   See README.md, "How the code fits together".

   It is deliberately NOT part of banks/hemoglobin.js: BankBridge
   rewrites bank files from scratch and would delete anything it
   does not have a field for.
   ============================================================ */
var MANIFEST = {
  topic  : 'hemoglobin',
  title  : 'Hemoglobin: Structure, Oxygen Binding & Clinical Relevance',
  file   : 'hemoglobin.html',          /* link the hub sends students to */
  accent : '#8E1538',   /* this companion’s colour, for the dashboard */
  accentSoft : '#FBE4EA',
  /* One plain sentence under the title on this companion's home page. */
  tagline    : "How hemoglobin carries oxygen, how its four subunits cooperate, and what that means for patients.",

  /* Every module, in study order. `quiz` names the POOL `m` value
     for that module’s quiz; `checks` are the checkpoint ids that
     gate a section; `activity` is a key in state.activities. */
  modules: [
    { id:'m1', title:'Module 1 · Globin Foundations', summary:"Hemoglobin and myoglobin share one iron-containing group but are built very differently.",
      sections:[
      { key:'m1home', label:'Module 1 overview' },
      { key:'m1s1', label:'Hemoglobin and myoglobin', checks:['c1','c1b'] },
      { key:'m1s2', label:'Heme, prosthetic groups and iron', checks:['c2','c2b','c2c'] },
      { key:'m1s3', label:'Compare the two proteins', checks:['c3'], activity:'hbmb' },
      { key:'m1quiz', label:'Module 1 quiz', quiz:'m1' }
    ]},
    { id:'m2', title:'Module 2 · Oxygen Binding', summary:"Zoom in on a single iron atom and see the tiny movement that starts the signal.",
      sections:[
      { key:'m2home', label:'Module 2 overview' },
      { key:'m2s1', label:'Six coordination sites', checks:['c4','c4b'], activity:'coordination' },
      { key:'m2s2', label:'Redox, distal histidine, CO', checks:['c5','c5b','c5c'] },
      { key:'m2s3', label:'Binding, step by step', checks:['c6'], activity:'sequence' },
      { key:'m2quiz', label:'Module 2 quiz', quiz:'m2' }
    ]},
    { id:'m3', title:'Module 3 · Cooperativity', summary:"Why four subunits that talk to each other deliver far more oxygen than four working alone.",
      sections:[
      { key:'m3home', label:'Module 3 overview' },
      { key:'m3s1', label:'Two dimers, four subunits', checks:['c7','c7b'] },
      { key:'m3s2', label:'The T and R states', checks:['c8','c8b'] },
      { key:'m3s3', label:'Concerted vs sequential', checks:['c9','c9b'], activity:'models' },
      { key:'m3quiz', label:'Module 3 quiz', quiz:'m3' }
    ]},
    { id:'m4', title:'Module 4 · Controlling Delivery', summary:"The molecules (H⁺, CO₂, 2,3-BPG) that push hemoglobin to release oxygen where it is needed.",
      sections:[
      { key:'m4home', label:'Module 4 overview' },
      { key:'m4s1', label:'2,3-BPG', checks:['c10','c10b'] },
      { key:'m4s2', label:'The Bohr effect', checks:['c11','c11b'] },
      { key:'m4s3', label:'Two routes for CO₂', checks:['c12','c12b'] },
      { key:'m4s4', label:'Curve simulator', checks:['c13','c13b'], activity:'curveSim' },
      { key:'m4quiz', label:'Module 4 quiz', quiz:'m4' }
    ]},
    { id:'m5', title:'Module 5 · Clinical Pharmacy', summary:"Three short clinical cases that link a change in structure to a patient outcome.",
      sections:[
      { key:'m5home', label:'Module 5 overview' },
      { key:'m5s1', label:'Case: fetal hemoglobin', checks:['c14','c14b'] },
      { key:'m5s2', label:'Case: methemoglobinemia', checks:['c15','c15b'], activity:'metheme' },
      { key:'m5s3', label:'Case: sickle cell anemia', checks:['c16','c16b'], activity:'sickle' },
      { key:'m5quiz', label:'Module 5 quiz', quiz:'m5' }
    ]},
    { id:'lab', title:'Mastery Lab', unlockAfter:["m1","m2","m3","m4","m5"], summary:"An integration area that ties the whole companion together, one molecule at a time.",
      sections:[
      { key:'labhome', label:'Lab overview' },
      { key:'lab1', label:'Integration challenges', checks:['c17','c17b','c17c','c18','c18b'], activity:'lab' },
      { key:'lab2', label:'T ⇌ R equilibrium simulator', checks:['c19','c19b'], activity:'trmeter' }
    ]},
    { id:'flash', title:'Retrieval Practice', summary:"Flashcards for every key term and idea in this companion, for quick retrieval practice.",
      sections:[
      { key:'flashcards', label:'Flashcard deck' }
    ]},
    { id:'final', title:'Final Mastery Exam', unlockAfter:"*", summary:"A mixed exam drawn from every module. It unlocks once all of the modules are complete.",
      sections:[
      { key:'final', label:'25-question Mastery Exam', quiz:'final' }
    ]}
  ],

  /* Content area -> the section key a student should revisit. */
  areaSection: {
    'Hemoglobin vs myoglobin' : 'm1s1',
    'Heme & iron chemistry' : 'm1s2',
    'Oxygen coordination' : 'm2s1',
    'Distal histidine & CO' : 'm2s2',
    'Quaternary structure & cooperativity' : 'm3s1',
    'T and R states' : 'm3s2',
    'Models of cooperativity' : 'm3s3',
    '2,3-BPG' : 'm4s1',
    'Bohr effect' : 'm4s2',
    'CO₂ transport' : 'm4s3',
    'Carbon monoxide (modeled)' : 'm4s4',
    'T⇌R equilibrium (integration)' : 'lab2',
    'Fetal hemoglobin' : 'm5s1',
    'Methemoglobinemia' : 'm5s2',
    'Sickle cell disease' : 'm5s3'
  },
  /* Question-specific lessons. A missed question normally sends the
     student to its concept area's lesson (areaSection above). When an
     area spans several lessons, list a question here to send it to the
     lesson that actually teaches it. Only questions whose lesson differs
     from their area's lesson need to be listed. Question ids here must
     exist in the bank, and lessons must be section keys above. */
  questionSection: {
    /* Hemoglobin vs myoglobin */
    'HGB-007':'m1s3', 'HGB-008':'m1s3',
    /* Oxygen coordination */
    'HGB-016':'m2s3',
    /* T⇌R equilibrium: these are Module 4 quiz questions, and the
       area's own lesson (lab2) stays locked until Modules 1-5 are done,
       so send students to the Module 4 curve simulator instead. */
    'HGB-048':'m4s4',
    'HGB-049':'m4s4'
  },
  /* Study Hub questions (banks/hub.js) whose home companion is this one:
     the lesson a student is sent to after missing each in a Hub exam.
     Every active HUB- question with m:'hemoglobin' needs a line here. */
  hubSection: {
    'HUB-002':'m5s3', 'HUB-004':'m4s1', 'HUB-008':'m4s2',
    'HUB-012':'m4s4', 'HUB-016':'m3s1', 'HUB-020':'m5s1'
  }
};
