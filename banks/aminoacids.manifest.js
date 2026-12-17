/* ============================================================
   MANIFEST — Amino Acids & Protein Structure
   This is the ONLY place the module/section structure is written.
   aminoacids.html derives MODULES, SECTION_REQ, QUIZ_KEY_FOR_SECTION,
   and AREA_SECTION from this at load time; the Study Hub (index.html)
   reads this same file for its dashboard. Edit here, not in the page.
   See README.md, "How the code fits together".

   topic/title match TOPIC_ID/TOPIC_TITLE in banks/aminoacids.js.
   ============================================================ */
var MANIFEST = {
  topic  : 'aminoacids',
  title  : 'Amino Acids & Protein Structure',
  file   : 'aminoacids.html',
  accent : '#0D8C80',
  accentSoft : '#DDF5F1',
  /* One plain sentence under the title on this companion's home page. */
  tagline    : "The twenty amino acids, how their charge follows pH, and how they build proteins.",

  modules: [
    { id:'lab', title:'Amino Acid Reference Lab', summary:"A reference lab for the twenty amino acids: names, abbreviations, classes and side chains.",
      sections:[
      { key:'labhome', label:'About this lab' },
      { key:'lab', label:'Explorer & practice', checks:['cL1','cL2','cL3'], activity:'aapractice' }
    ]},

    { id:'m1', title:'Module 1 · Anatomy & classification', summary:"Given a side chain, predict how the amino acid will behave.",
      sections:[
      { key:'m1home', label:'Module overview' },
      { key:'m1s1', label:'The alpha-amino acid framework', checks:['c1','c1b','c1c'], activity:'buildaa' },
      { key:'m1s2', label:'Grouping the twenty', checks:['c2','c2b'] },
      { key:'m1s3', label:'The polar amino acids', checks:['c3','c3b'], activity:'classify' },
      { key:'m1quiz', label:'Module 1 quiz', quiz:'m1' }
    ]},

    { id:'m2', title:'Module 2 · Ionization & pKa', summary:"Charge is a function of pH. Learn to predict zwitterions and read pKa values.",
      sections:[
      { key:'m2home', label:'Module overview' },
      { key:'m2s1', label:'Backbone & the zwitterion', checks:['c4','c4b'], activity:'chargebb' },
      { key:'m2s2', label:'Acidic side chains', checks:['c5','c5b'], activity:'chargesc' },
      { key:'m2s3', label:'Basic side chains', checks:['c6','c6b','c6c'], activity:'ph' },
      { key:'m2quiz', label:'Module 2 quiz', quiz:'m2' }
    ]},

    { id:'m3', title:'Module 3 · From amino acids to peptides', summary:"How one bond joins amino acids into peptides, and how a sequence is read.",
      sections:[
      { key:'m3home', label:'Module overview' },
      { key:'m3s1', label:'Key terms', checks:['c7','c7b'] },
      { key:'m3s2', label:'Why the peptide bond is rigid', checks:['c8','c8b','c8c'] },
      { key:'m3s3', label:'Termini and direction', checks:['c9','c9b'], activity:'termini' },
      { key:'m3quiz', label:'Module 3 quiz', quiz:'m3' }
    ]},

    { id:'m4', title:'Module 4 · Protein structure', summary:"The four levels of protein structure and what holds each one together.",
      sections:[
      { key:'m4home', label:'Module overview' },
      { key:'m4s1', label:'The four levels', checks:['c10','c10b'], activity:'levels' },
      { key:'m4s2', label:'The alpha helix', checks:['c11','c11b','c11c'], activity:'wheel' },
      { key:'m4s3', label:'The beta sheet', checks:['c12','c12b'] },
      { key:'m4s4', label:'Tertiary structure', checks:['c13','c13b'], activity:'forces' },
      { key:'m4s5', label:'Quaternary structure', checks:['c14','c14b'] },
      { key:'m4quiz', label:'Module 4 quiz', quiz:'m4' }
    ]},

    { id:'m5', title:'Module 5 · Post-translational modifications', summary:"What happens to a protein after it leaves the ribosome, and why so many drugs target those steps.",
      sections:[
      { key:'m5home', label:'Module overview' },
      { key:'m5s1', label:'From gene to mature protein', checks:['c15','c15b'], activity:'pathorder' },
      { key:'m5s2', label:'Phosphorylation', checks:['c16','c16b'] },
      { key:'m5s3', label:'Glycosylation and others', checks:['c17','c17b'], activity:'ptm' },
      { key:'m5quiz', label:'Module 5 quiz', quiz:'m5' }
    ]},

    { id:'flash', title:'Retrieval Practice', summary:"Flashcards for every key term and idea in this companion, for quick retrieval practice.",
      sections:[
      { key:'flashcards', label:'Flashcards · all terms' }
    ]},

    { id:'final', title:'Final Mastery Exam', unlockAfter:'*', summary:"A mixed exam drawn from every module. It unlocks once all of the modules are complete.",
      sections:[
      { key:'final', label:'25-Question Mastery Exam', quiz:'final' }
    ]}
  ],

  areaSection: {
    'Amino acid recognition' : 'm1s2',
    'Ionization & pKa' : 'm2s2',
    'Peptides & peptide bonds' : 'm3s2',
    'Protein structure' : 'm4s2',
    'Post-translational modifications' : 'm5s2',
    'Pharmacy application' : 'm4s5'
  },
  /* Question-specific lessons. A missed question normally sends the
     student to its concept area's lesson (areaSection above). When an
     area spans several lessons, list a question here to send it to the
     lesson that actually teaches it. Only questions whose lesson differs
     from their area's lesson need to be listed. Question ids here must
     exist in the bank, and lessons must be section keys above. */
  questionSection: {
    /* Amino acid recognition */
    'AA-001':'m1s1', 'AA-002':'m1s1', 'AA-003':'m1s1', 'AA-004':'lab',
    'AA-005':'lab', 'AA-007':'m1s3', 'AA-009':'m1s1', 'AA-010':'lab',
    'AA-012':'lab', 'AA-063':'m1s1', 'AA-064':'lab', 'AA-065':'lab',
    'AA-067':'m1s3', 'AA-069':'lab',
    /* Ionization & pKa */
    'AA-013':'m2s1', 'AA-014':'m2s1', 'AA-016':'m2s3', 'AA-017':'m2s1',
    'AA-019':'m2s3', 'AA-020':'m2s1', 'AA-021':'m2s3', 'AA-023':'m2s3',
    'AA-024':'m2s3', 'AA-071':'m2s3', 'AA-072':'m2s1', 'AA-073':'m2s3',
    'AA-074':'m2s3', 'AA-076':'m2s3',
    /* Peptides & peptide bonds */
    'AA-025':'m3s1', 'AA-026':'m3s1', 'AA-032':'m3s3', 'AA-033':'m3s3',
    'AA-034':'m3s3', 'AA-035':'m3s1', 'AA-036':'m3s1', 'AA-077':'m3s1',
    'AA-079':'m3s1', 'AA-080':'m3s3',
    /* Protein structure */
    'AA-037':'m4s1', 'AA-042':'m4s3', 'AA-043':'m4s3', 'AA-044':'m4s4',
    'AA-045':'m4s4', 'AA-046':'m4s4', 'AA-047':'m4s5', 'AA-048':'m4s5',
    'AA-050':'m4s4', 'AA-084':'m4s3', 'AA-085':'m4s3', 'AA-086':'m4s4',
    'AA-087':'m4s4', 'AA-088':'m4s5', 'AA-095':'m4s5',
    /* Post-translational modifications */
    'AA-051':'m5s1', 'AA-056':'m5s3', 'AA-057':'m5s3', 'AA-058':'m5s3',
    'AA-059':'m5s1', 'AA-060':'m5s1', 'AA-061':'m5s3', 'AA-062':'m5s1',
    'AA-091':'m5s3', 'AA-093':'m5s1'
  },
  /* Study Hub questions (banks/hub.js) whose home companion is this one:
     the lesson a student is sent to after missing each in a Hub exam.
     Every active HUB- question with m:'aminoacids' needs a line here. */
  hubSection: {
    'HUB-001':'m2s3', 'HUB-007':'m4s2', 'HUB-010':'m2s1',
    'HUB-014':'m4s4', 'HUB-019':'m1s3'
  }
};
