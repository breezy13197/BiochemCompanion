/* ============================================================
   banks/enzymes.manifest.js
   The single source of truth for this companion's module and
   section structure. enzymes.html derives MODULES, FLOW,
   SECTION_REQ, QUIZ_KEY_FOR_SECTION and AREA_SECTION from it when
   the page loads, and the Study Hub (index.html) reads the same
   file for its dashboard. Edit the layout here, never in the page.
   See README.md, "How the code fits together".

   It is deliberately NOT part of banks/enzymes.js: BankBridge
   rewrites bank files from scratch and would delete anything it
   does not have a field for.
   ============================================================ */
var MANIFEST = {
  topic  : 'enzymes',
  title  : 'Biochemistry of Enzymes',
  file   : 'enzymes.html',          /* link the hub sends students to */
  accent : '#2FA97A',   /* this companion’s colour, for the dashboard */
  accentSoft : '#E7F6EF',
  /* One plain sentence under the title on this companion's home page. */
  tagline    : "How enzymes speed up reactions, how fast they work, and how drugs and cells switch them off.",

  /* Every module, in study order. `quiz` names the POOL `m` value
     for that module’s quiz; `checks` are the checkpoint ids that
     gate a section; `activity` is a key in state.activities. */
  modules: [
    { id:'m1', title:'Module 1 · Fundamentals & catalysis', summary:"What an enzyme does, why reactions need a push, and how the active site picks its substrate.",
      sections:[
      { key:'m1home', label:'Module overview' },
      { key:'m1s1', label:'What enzymes do', checks:['c1','c1b','c1c'] },
      { key:'m1s2', label:'Energetics of catalysis', checks:['c2','c2b','c2c'] },
      { key:'m1s3', label:'Specificity & active site', checks:['c3','c3b','c3c'] },
      { key:'m1s4', label:'Enzyme terminology', checks:['c4','c4b'], activity:'sort' },
      { key:'m1quiz', label:'Module 1 quiz', quiz:'m1' }
    ]},
    { id:'m2', title:'Module 2 · Kinetics & rate factors', summary:"Michaelis-Menten kinetics: what Km and kcat tell you, and how substrate, temperature and pH change the rate.",
      sections:[
      { key:'m2home', label:'Module overview' },
      { key:'m2s1', label:'Michaelis-Menten curve', checks:['c5','c5b','c5c'] },
      { key:'m2s2', label:'kcat & efficiency', checks:['c6','c6b'], activity:'bench' },
      { key:'m2s3', label:'Enzyme, temperature, pH', checks:['c7','c7b','c7c'] },
      { key:'m2s4', label:'Putting it together', checks:['c8','c9','c10'] },
      { key:'m2quiz', label:'Module 2 quiz', quiz:'m2' }
    ]},
    { id:'m3', title:'Module 3 · The seven classes', summary:"One question that sorts any reaction into one of the seven enzyme classes.",
      sections:[
      { key:'m3home', label:'Module overview' },
      { key:'m3s1', label:'One question tells you the class', checks:['c11','c11b','c11c'], activity:'tree' },
      { key:'m3s2', label:'The seven classes', checks:['c16','c17'], activity:'inspect' },
      { key:'m3s3', label:'Classification challenge', checks:['c12','c12b'], activity:'cls' },
      { key:'m3quiz', label:'Module 3 quiz', quiz:'m3' }
    ]},
    { id:'m4', title:'Module 4 · Inhibition & regulation', summary:"How inhibitors change Km and Vmax, reversible versus covalent inhibition, and allosteric control.",
      sections:[
      { key:'m4home', label:'Module overview' },
      { key:'m4s1', label:'Competitive & uncompetitive', checks:['c13','c13b'], activity:'tbl' },
      { key:'m4s2', label:'Identify the inhibitor', checks:['c17b','c17c'], activity:'inh' },
      { key:'m4s3', label:'Irreversible & mechanism-based', checks:['c14','c14b'], activity:'pcn' },
      { key:'m4s4', label:'Allosteric control & isozymes', checks:['c15','c15b'] },
      { key:'m4quiz', label:'Module 4 quiz', quiz:'m4' }
    ]},
    { id:'flash', title:'Retrieval Practice', summary:"Flashcards for every key term and idea in this companion, for quick retrieval practice.",
      sections:[
      { key:'flashcards', label:'Flashcards · all terms' }
    ]},
    { id:'final', title:'Final Mastery Exam', unlockAfter:"*", summary:"A mixed exam drawn from every module. It unlocks once all of the modules are complete.",
      sections:[
      { key:'final', label:'25-question mastery exam', quiz:'final' }
    ]}
  ],

  /* Content area -> the section key a student should revisit. */
  areaSection: {
    'Enzyme basics' : 'm1s1',
    'Energetics & catalysis' : 'm1s2',
    'Specificity' : 'm1s3',
    'Cofactors & terminology' : 'm1s4',
    'Michaelis-Menten & Km' : 'm2s1',
    'Catalytic efficiency' : 'm2s2',
    'Enzyme, temperature & pH' : 'm2s3',
    'Enzyme classification' : 'm3s2',
    'Hydrolase vs lyase' : 'm3s2',
    'Competitive vs uncompetitive' : 'm4s1',
    'Irreversible & mechanism-based' : 'm4s3',
    'Allosteric & isozymes' : 'm4s4'
  },
  /* Question-specific lessons. A missed question normally sends the
     student to its concept area's lesson (areaSection above). When an
     area spans several lessons, list a question here to send it to the
     lesson that actually teaches it. Only questions whose lesson differs
     from their area's lesson need to be listed. Question ids here must
     exist in the bank, and lessons must be section keys above. */
  questionSection: {
    /* Competitive vs uncompetitive */
    'ENZ-028':'m4s2', 'ENZ-029':'m4s2'
  },
  /* Study Hub questions (banks/hub.js) whose home companion is this one:
     the lesson a student is sent to after missing each in a Hub exam.
     Every active HUB- question with m:'enzymes' needs a line here. */
  hubSection: {
    'HUB-003':'m4s1', 'HUB-009':'m4s4', 'HUB-013':'m2s2',
    'HUB-017':'m4s1', 'HUB-031':'m2s1'
  }
};
