/* ============================================================
   HEMOGLOBIN QUESTION BANK
   Pure content. No dependency on the engine or on any DOM
   element, so a future hub can read this file on its own to build
   cross-topic exams. Every ID here is permanent: once assigned it
   is never reused and never renumbered, even if the question is
   edited or retired.

   Source: PHA3134 Biochemistry Q2 2026 — Hemoglobin lecture.
   Every item is written to the course question-writing standard:
   single best answer, independent of every other item, positively
   worded stem, 4 homogeneous parallel choices, plausible
   distractors, no absolute or vague terms, no all/none of the
   above, and a teaching rationale on every item.
   ============================================================ */

var TOPIC_ID    = 'hemoglobin';
var TOPIC_TITLE = 'Hemoglobin: Structure, Oxygen Binding & Clinical Relevance';

/* ---------- "Can you predict it?" checkpoints ----------
   Keyed by id. `answer` is an index into `options` BEFORE the
   engine shuffles them at render time. `why` is the teaching
   rationale shown once the student answers correctly. */
var CHECKPOINTS = {

  /* ---- Module 1 · Globin foundations ---- */
  c1: {
    options: [
      'One molecule of O₂',
      'Two molecules of O₂',
      'Four molecules of O₂',
      'Eight molecules of O₂'
    ],
    answer: 0,
    why: 'Myoglobin is a monomer with a single heme group, so it carries one O₂. Hemoglobin is an α₂β₂ tetramer with four heme groups and carries four.'
  },
  c1b: {
    options: [
      'Cardiac and skeletal muscle tissue',
      'Red blood cells',
      'Hepatocytes',
      'Circulating plasma'
    ],
    answer: 1,
    why: 'Hemoglobin is produced and housed in erythrocytes. Myoglobin is the one found in cardiac and skeletal muscle.'
  },

  /* ---- Module 1 · Heme, prosthetic groups, iron ---- */
  c2: {
    options: [
      'A prosthetic group',
      'A coenzyme',
      'A substrate',
      'A signal peptide'
    ],
    answer: 0,
    why: 'A prosthetic group is a non-amino-acid component tightly or covalently bound to a protein. Heme is bound to globin this way, which is why it stays with the protein rather than diffusing away between oxygen deliveries. A coenzyme is usually loosely bound and released, a substrate is consumed, and a signal peptide is part of the amino acid chain itself.'
  },
  c2b: {
    options: [
      'Fe²⁺',
      'Fe³⁺',
      'Either Fe²⁺ or Fe³⁺',
      'Iron in its elemental state'
    ],
    answer: 0,
    why: 'Only the ferrous form, Fe²⁺, binds oxygen within hemoglobin. Iron trapped in the ferric Fe³⁺ state gives you methemoglobin, which is covered in Module 5.'
  },
  c2c: {
    options: [
      'Ferrochelatase inserts iron into the finished porphyrin ring',
      'Ferrochelatase links glycine to acetate',
      'Ferrochelatase removes iron from aged heme',
      'Ferrochelatase converts Fe³⁺ to Fe²⁺ in circulation'
    ],
    answer: 0,
    why: 'The organic scaffold is built first from glycine- and acetate-derived atoms; ferrochelatase then adds the iron atom to the center of that scaffold. It does not build the ring from glycine, remove iron from old heme, or change the iron’s oxidation state.'
  },

  /* ---- Module 1 · Comparison activity ---- */
  c3: {
    options: [
      'Hemoglobin, because its four subunits bind O₂ cooperatively',
      'Myoglobin, because its single site has a very high affinity',
      'Hemoglobin, because each of its heme groups binds two O₂ molecules',
      'Myoglobin, because it is found closer to metabolizing tissue'
    ],
    answer: 0,
    why: 'Cooperativity is the whole point of the tetramer. Under similar conditions hemoglobin uses about 66% of its oxygen capacity while myoglobin uses about 7%, so hemoglobin delivers close to ten times as much oxygen.'
  },

  /* ---- Module 2 · Coordination chemistry ---- */
  c4: {
    options: [
      'Four are held by the heme ring, one by the proximal histidine, one by O₂',
      'Five are held by the heme ring and one by O₂',
      'Four are held by the heme ring and two by O₂',
      'Three are held by the heme ring, two by histidine residues, one by O₂'
    ],
    answer: 0,
    why: 'Fe²⁺ coordinates six groups: four positions are taken by the heme ring itself, the fifth by the imidazole side chain of the proximal histidine, and the sixth is left open for oxygen. Two O₂ molecules cannot share one site, and only one histidine (the proximal one) bonds to the iron.'
  },
  c4b: {
    options: [
      'It moves into the plane of the porphyrin ring',
      'It moves further out of the plane of the porphyrin ring',
      'It leaves the porphyrin ring entirely',
      'It stays exactly where it was'
    ],
    answer: 0,
    why: 'On binding O₂ the iron shifts into the plane of the porphyrin. That small movement drags the proximal histidine with it, and that is the mechanical signal Module 3 builds on. If the iron stayed put or moved further out, there would be no signal to pass on.'
  },

  /* ---- Module 2 · Redox and the distal histidine ---- */
  c5: {
    options: [
      'Superoxide anion, O₂⁻',
      'Water',
      'Hydrogen peroxide',
      'Molecular nitrogen'
    ],
    answer: 0,
    why: 'The iron is temporarily oxidized from Fe²⁺ to Fe³⁺, so something has to be reduced — the bound O₂ becomes superoxide. Both changes reverse when the oxygen is released. One electron gives superoxide; water and hydrogen peroxide would need more, and nitrogen is not involved at all.'
  },
  c5b: {
    options: [
      'It stabilizes the bound O₂ and makes binding of other small molecules less favorable',
      'It occupies the sixth coordination site in deoxyhemoglobin',
      'It donates an electron to the iron atom',
      'It anchors the heme group covalently to the globin chain'
    ],
    answer: 0,
    why: 'The distal histidine is the second histidine near the heme pocket. It steadies bound oxygen and makes the pocket less welcoming to competitors such as CO and isocyanates. It does not bond to the iron, donate electrons or attach the heme; the proximal histidine is the one that bonds to the iron.'
  },
  c5c: {
    options: [
      'CO binds roughly 250 times more strongly than O₂',
      'CO binds roughly as strongly as O₂',
      'CO binds roughly 250 times more weakly than O₂',
      'CO binds only when iron is in the Fe³⁺ state'
    ],
    answer: 0,
    why: 'The distal histidine reduces CO binding but does not prevent it — CO still binds about 250 times more strongly than oxygen, which is why carbon monoxide exposure is so dangerous.'
  },

  /* ---- Module 2 · Sequence activity ---- */
  c6: {
    options: [
      'Iron moves into the porphyrin plane, pulling the proximal histidine with it',
      'The distal histidine swings into the sixth coordination site',
      'The heme group detaches from the globin chain',
      'The α and β chains exchange heme groups'
    ],
    answer: 0,
    why: 'This is the pivot point of the whole lecture: a chemical event at one iron atom becomes a mechanical event in an α helix, and that is how one subunit tells the others what just happened. The distal histidine never takes the sixth site, and the heme groups stay with their own chains.'
  },

  /* ---- Module 3 · Quaternary structure ---- */
  c7: {
    options: [
      'Two αβ dimers that rotate relative to one another',
      'Four identical subunits arranged in a ring',
      'A single long chain folded into four domains',
      'Two α chains bound directly to two heme-free β chains'
    ],
    answer: 0,
    why: 'Hemoglobin is a heterotetramer of two α and two β chains, but it behaves as two αβ dimers. Oxygen binding makes those dimers rotate with respect to each other. Its subunits are not all identical (α and β differ), it is four separate chains rather than one folded chain, and every chain, β included, carries a heme.'
  },
  c7b: {
    options: [
      'About 66% for hemoglobin and about 7% for myoglobin',
      'About 7% for hemoglobin and about 66% for myoglobin',
      'About 50% for each protein',
      'About 100% for hemoglobin and about 50% for myoglobin'
    ],
    answer: 0,
    why: 'Under similar conditions hemoglobin uses roughly 66% of its oxygen capacity against roughly 7% for myoglobin — close to a tenfold difference in delivery, produced entirely by quaternary structure. The reversed pairing is the common slip: myoglobin holds its oxygen tightly and releases little of it.'
  },

  /* ---- Module 3 · T and R states ---- */
  c8: {
    options: [
      'The T state, which has lower affinity and more interactions between subunits',
      'The R state, which has lower affinity and fewer interactions between subunits',
      'The T state, which has higher affinity and fewer interactions between subunits',
      'The R state, which has higher affinity and more interactions between subunits'
    ],
    answer: 0,
    why: 'Deoxyhemoglobin sits almost exclusively in the tense state: more contacts between subunits, more rigidity, lower oxygen affinity. Oxyhemoglobin prefers the relaxed, higher-affinity R state.'
  },
  c8b: {
    options: [
      'Oxygen affinity rises',
      'Oxygen affinity falls',
      'Oxygen affinity is unchanged',
      'The tetramer separates into free subunits'
    ],
    answer: 0,
    why: 'R is the high-affinity state. Anything that pushes the equilibrium toward R makes hemoglobin hold oxygen more tightly; anything that pushes it toward T makes hemoglobin release oxygen.'
  },

  /* ---- Module 3 · Models ---- */
  c9: {
    options: [
      'All four subunits share the same state, with the equilibrium shifting toward R as O₂ binds',
      'Each subunit changes state independently of the others',
      'Subunits alternate between T and R in a fixed rotation',
      'The β subunits convert to R before the α subunits'
    ],
    answer: 0,
    why: 'That is the concerted model. The sequential model is the one that allows each subunit to change independently, passing through an intermediate state that is neither T nor R.'
  },
  c9b: {
    options: [
      'Hemoglobin behaves in a way that supports elements of both models',
      'The concerted model fits the evidence better',
      'The sequential model fits the evidence better',
      'The two models make identical predictions'
    ],
    answer: 0,
    why: 'The lecture gives evidence on both sides: a 20-fold affinity increase when three of four sites are occupied fits the concerted model, while a 3–4 fold increase after just the first O₂ binds fits the sequential model. Real hemoglobin sits between them.'
  },

  /* ---- Module 4 · 2,3-BPG ---- */
  c10: {
    options: [
      'The T state',
      'The R state',
      'Both states with equal affinity',
      'Fully oxygenated hemoglobin'
    ],
    answer: 0,
    why: '2,3-BPG binds hemoglobin only in the T state. By stabilizing the low-affinity conformation it makes the R state harder to reach, which is exactly what forces oxygen release in the tissues. Fully oxygenated hemoglobin is in the R state, where the pocket is too narrow for 2,3-BPG; binding both states equally would not shift the balance at all.'
  },
  c10b: {
    options: [
      'Positively charged residues, because 2,3-BPG is highly negatively charged',
      'Negatively charged residues, because 2,3-BPG is highly positively charged',
      'The heme iron itself, competing directly with O₂',
      'Hydrophobic residues buried in the core of each subunit'
    ],
    answer: 0,
    why: '2,3-BPG carries a strong negative charge and binds a positively charged pocket. Remember this one — Module 5 shows what happens in fetal hemoglobin when a positive histidine in that pocket is replaced by a neutral serine. 2,3-BPG never touches the heme iron, and a charged molecule would not bind a buried hydrophobic core.'
  },

  /* ---- Module 4 · Bohr effect ---- */
  c11: {
    options: [
      'Oxygen affinity falls, favoring release',
      'Oxygen affinity rises, favoring retention',
      'Oxygen affinity is unaffected by pH',
      'Hemoglobin releases its heme groups'
    ],
    answer: 0,
    why: 'Affinity is directly correlated with pH: as pH drops, affinity drops. Metabolically active tissue generates H⁺ and CO₂, and hemoglobin answers by letting go of oxygen exactly where it is needed. Rising affinity at low pH is the reverse of the Bohr effect, and the heme groups stay bound.'
  },
  c11b: {
    options: [
      'A protonated histidine forms a salt bridge with an aspartate in the same β chain',
      'A protonated histidine binds directly to the heme iron',
      'The aspartate is protonated and forms the salt bridge with the heme iron',
      'The β chains dissociate from the α chains'
    ],
    answer: 0,
    why: 'Low pH protonates the imidazole side chain of a β-chain histidine. In deoxyhemoglobin that protonated residue can form a salt bridge with an aspartate in the same chain, stabilizing the T state.'
  },

  /* ---- Module 4 · CO₂ ---- */
  c12: {
    options: [
      'It reacts with water to form carbonic acid, a reaction catalyzed by carbonic anhydrase',
      'It binds the sixth coordination site of the heme iron',
      'It reduces Fe³⁺ back to Fe²⁺',
      'It oxidizes Fe²⁺ to Fe³⁺ in the heme'
    ],
    answer: 0,
    why: 'This is the indirect route: CO₂ acts as a mild acid via carbonic acid, the resulting H⁺ drops the pH, and the Bohr mechanism from the previous section takes over. CO₂ does not take the heme’s sixth site (that is CO), and it does not oxidize or reduce the iron.'
  },
  c12b: {
    options: [
      'Negatively charged carbamates that form salt bridges with the other αβ dimer',
      'Positively charged carbamates that repel the other αβ dimer',
      'Neutral carbamates that displace the proximal histidine',
      'Bicarbonate ions bound directly to the heme iron'
    ],
    answer: 0,
    why: 'This is the direct route: CO₂ reacts with N-terminal amino groups to form negatively charged carbamates, which form salt bridges across to the other αβ dimer and stabilize the T state. Carbamate formation also carries about 15% of total CO₂ back to the lungs. Carbamates are negative, not positive or neutral, and bicarbonate travels mostly dissolved in plasma rather than bound to the iron.'
  },

  /* ---- Module 4 · Control panel ---- */
  c13: {
    options: [
      'Toward the T state, releasing oxygen to the tissue',
      'Toward the R state, holding oxygen more tightly',
      'Toward the T state, holding oxygen more tightly',
      'Toward the R state, releasing oxygen to the tissue'
    ],
    answer: 0,
    why: 'Rising H⁺, rising CO₂ and 2,3-BPG all push the same way — toward T, toward release. That is the single question worth carrying through the whole companion: what shifts hemoglobin toward T or R, and what does that do to affinity? Remember the pairing: T always means lower affinity and release, R always means higher affinity and retention, so the mixed options cannot be right.'
  },
  c13b: {
    options: [
      'Reduced maximum saturation with a left shift of the remaining curve',
      'Increased maximum saturation with a right shift',
      'A right shift only, with no change in maximum saturation',
      'A left shift only, with no change in maximum saturation'
    ],
    answer: 0,
    why: 'CO takes up some of the oxygen-binding seats outright, lowering the ceiling on how much oxygen the molecule can carry, and it also raises the affinity of the remaining sites — a double penalty on delivery that looks different on the curve from the three allosteric effectors, which shift it without lowering the maximum.'
  },

  /* ---- Module 5 · Fetal hemoglobin ---- */
  c14: {
    options: [
      'Two α chains and two γ chains',
      'Two α chains and two β chains',
      'Four γ chains',
      'Two β chains and two γ chains'
    ],
    answer: 0,
    why: 'Fetal hemoglobin is α₂γ₂. The γ chain is about 72% identical to the β chain, and the difference that matters sits in the 2,3-BPG binding site. α₂β₂ is adult hemoglobin; the fetal form keeps the α chains and replaces only the β chains.'
  },
  c14b: {
    options: [
      'Serine is neutral, so the pocket binds 2,3-BPG less well and oxygen affinity rises',
      'Serine is negatively charged, so the pocket binds 2,3-BPG more tightly and affinity rises',
      'Serine blocks the heme pocket, so fewer O₂ molecules can bind',
      'Serine stabilizes the T state, so oxygen affinity falls'
    ],
    answer: 0,
    why: 'Follow the chain of reasoning: histidine → serine means positive → neutral, so a weaker grip on negatively charged 2,3-BPG, less T-state stabilization, higher oxygen affinity — and oxygen transfers from maternal to fetal blood. Serine is neutral, not negative; it does not block the heme pocket; and weaker 2,3-BPG binding means less T stabilization, not more.'
  },

  /* ---- Module 5 · Methemoglobin ---- */
  c15: {
    options: [
      'The heme iron is in the Fe³⁺ state and cannot bind oxygen',
      'The heme iron is in the Fe²⁺ state and binds oxygen irreversibly',
      'The globin chains have lost their heme groups',
      'The tetramer has separated into αβ dimers'
    ],
    answer: 0,
    why: 'Methemoglobin is hemoglobin whose iron has been oxidized to Fe³⁺. About 1–2% of circulating hemoglobin is in this form in a healthy person. The heme stays bound and the tetramer stays intact; only the iron’s oxidation state has changed, and Fe³⁺ cannot bind O₂ at all.'
  },
  c15b: {
    options: [
      'Cytochrome-b₅ reductase',
      'Carbonic anhydrase',
      'Ferrochelatase',
      'Superoxide dismutase'
    ],
    answer: 0,
    why: 'Cytochrome-b₅ reductase (methemoglobin reductase) converts methemoglobin back to functional hemoglobin. A deficiency predisposes to methemoglobinemia, and certain medications and environmental exposures can cause it too. Carbonic anhydrase handles CO₂, ferrochelatase inserts iron during heme synthesis, and superoxide dismutase removes superoxide; none of them reduces Fe³⁺.'
  },

  /* ---- Module 5 · Sickle cell ---- */
  c16: {
    options: [
      'Glutamate at position 6 of the β chain is replaced by valine',
      'Valine at position 6 of the β chain is replaced by glutamate',
      'Histidine in the 2,3-BPG pocket is replaced by serine',
      'A γ chain replaces each β chain'
    ],
    answer: 0,
    why: 'HbS carries a single substitution, Glu6Val, in the β chain. Swapping a charged residue for a hydrophobic one on the protein surface is all it takes. The reverse (valine to glutamate) would add a charge, not remove one, and histidine to serine and the γ chain are the fetal-hemoglobin changes, not HbS.'
  },
  c16b: {
    options: [
      'The T state, because the partner hydrophobic residues are exposed only in that conformation',
      'The R state, because oxygenated hemoglobin packs more tightly',
      'Both states equally, because the valine sits on the surface in both',
      'Neither state, because aggregation requires a second mutation'
    ],
    answer: 0,
    why: 'The surface valine interacts with hydrophobic residues on a neighboring hemoglobin molecule, and those partner residues are exposed only in the T state. That is why deoxyhemoglobin S aggregates and oxygenated HbS largely does not. The valine is indeed on the surface in both states, but it needs a partner surface to stick to; no second mutation is required.'
  },

  /* ---- Mastery Lab ---- */
  c17: {
    options: [
      'Affinity falls and oxygen is released, because H⁺ and CO₂ stabilize the T state',
      'Affinity rises and oxygen is retained, because H⁺ and CO₂ stabilize the R state',
      'Affinity is unchanged, because H⁺ and CO₂ act on the R state as much as the T state',
      'The tetramer dissociates and oxygen diffuses away'
    ],
    answer: 0,
    why: 'Exercising muscle is acidic and CO₂-rich. Both changes stabilize T through salt bridges, affinity falls, and oxygen is delivered precisely to the tissue doing the work. Their salt bridges form only in the T state, so they do not act on both states equally, and the tetramer stays intact.'
  },
  c17b: {
    options: [
      'Oxygen affinity would fall, because 2,3-BPG would bind the pocket more tightly',
      'Oxygen affinity would rise, because 2,3-BPG would bind the pocket more tightly',
      'Oxygen affinity would fall, because the heme iron would be oxidized',
      'Oxygen affinity would be unchanged, because 2,3-BPG binds the heme pocket'
    ],
    answer: 0,
    why: 'Run the fetal-hemoglobin logic in reverse. Adding positive charge strengthens binding of negatively charged 2,3-BPG, which stabilizes T and lowers affinity — the opposite of what the γ chain achieves.'
  },
  c17c: {
    options: [
      'Aggregation increases, because the T state exposes the partner hydrophobic residues',
      'Aggregation decreases, because the T state buries the partner hydrophobic residues',
      'Aggregation is unchanged, because the valine is exposed in both states',
      'Aggregation stops, because 2,3-BPG occupies the valine site'
    ],
    answer: 0,
    why: 'This is the clinical payoff of the T/R framework: anything that drives HbS toward the T state — low oxygen, acidosis, high CO₂ — makes sickling more likely. The T state exposes the partner residues rather than burying them, and 2,3-BPG binds its own pocket, not the valine.'
  },

  /* ---- Mastery Lab · reading the dissociation curve ---- */
  c18: {
    options: [
      '2,3-BPG is absent',
      'CO is present',
      'pH has fallen below 7.4',
      'CO₂ has risen above normal'
    ],
    answer: 0,
    why: 'A left shift with a normal maximum means affinity rose with no loss of capacity. Of these choices, only removing 2,3-BPG does that: less of the T state is stabilized, so affinity climbs. CO would also lower the maximum, which is Curve B. Falling pH and rising CO₂ stabilize the T state, so they shift the curve right.'
  },
  c18b: {
    options: [
      'CO is present',
      '2,3-BPG is absent',
      'pH has dropped',
      'CO₂ has risen'
    ],
    answer: 0,
    why: 'A shortened curve — reduced maximum saturation — is the tell. Of these choices, only CO removes usable capacity outright, on top of left-shifting whatever sites remain. None of the three allosteric effectors change how much oxygen the molecule could carry at best.'
  },

  /* ---- Mastery Lab · T⇌R equilibrium simulator ---- */
  c19: {
    options: [
      'Low O₂, high 2,3-BPG, low pH, high CO₂',
      'High O₂, low 2,3-BPG, high pH, low CO₂',
      'Low O₂, low 2,3-BPG, high pH, high CO₂',
      'High O₂, high 2,3-BPG, low pH, low CO₂'
    ],
    answer: 0,
    why: 'Every one of these four conditions independently favors the T state on its own: low O₂ leaves fewer sites occupied, 2,3-BPG binds only T, low pH protonates the Bohr histidine, and high CO₂ drives both the carbamate and carbonic-acid routes. Set correctly, they all push the same direction at once. Each of the other options mixes in at least one R-favoring setting (high O₂, low 2,3-BPG or high pH), which works against the others.'
  },
  c19b: {
    options: [
      'It simultaneously produces multiple T-stabilizing signals that reinforce each other',
      'It produces one T-stabilizing signal that outweighs the others',
      'It shifts hemoglobin toward the R state, which increases affinity',
      'It has no measurable effect on the T⇌R equilibrium'
    ],
    answer: 0,
    why: 'Low local O₂, rising CO₂, and falling pH all show up together in working muscle, and none of them is acting alone — that overlap is exactly why active tissue is so effective at extracting oxygen from passing blood. Working muscle pushes toward T, not R, and the shift is large, not negligible.'
  }
};

/* ---------- Flashcards ---------- */
var CARDS = [
  { id:'HGB-CARD-01', t:'Prosthetic group', d:'A non-amino-acid component tightly or covalently bound to a protein. Heme is the prosthetic group of hemoglobin and myoglobin.' },
  { id:'HGB-CARD-02', t:'Metalloprotein', d:'A protein containing one or more metal ions. Up to an estimated 50% of all proteins are bound to a metal ion.' },
  { id:'HGB-CARD-03', t:'Heme b', d:'The iron-containing porphyrin responsible for oxygen binding in both hemoglobin and myoglobin.' },
  { id:'HGB-CARD-04', t:'Which iron oxidation state binds oxygen?', d:'Only Fe²⁺. Fe³⁺ hemoglobin is methemoglobin and cannot carry oxygen.', flip:true },
  { id:'HGB-CARD-05', t:'Ferrochelatase', d:'The enzyme that inserts the iron atom into the completed porphyrin scaffold during heme biosynthesis.' },
  { id:'HGB-CARD-06', t:'Sources of heme carbon and nitrogen', d:'Glycine and acetate, per the lecture. Heme is made mainly in the mitochondria of liver and bone marrow cells.', flip:true },
  { id:'HGB-CARD-07', t:'Myoglobin: structure and capacity', d:'A monomer with one heme group; binds one O₂. Located in cardiac and skeletal muscle.' },
  { id:'HGB-CARD-08', t:'Hemoglobin: structure and capacity', d:'An α₂β₂ tetramer with four heme groups; binds four O₂. Located in erythrocytes.' },
  { id:'HGB-CARD-09', t:'Globin family', d:'Oxygen-binding proteins sharing a similar tertiary structure of eight alpha helices.' },
  { id:'HGB-CARD-10', t:'Six coordination sites of Fe²⁺', d:'Four to the heme ring, the fifth to the proximal histidine, the sixth left open for O₂.' },
  { id:'HGB-CARD-11', t:'Proximal histidine', d:'The histidine occupying the fifth coordination site. It sits on an α helix near the αβ dimer interface and moves with the iron — the mechanical basis of cooperativity.' },
  { id:'HGB-CARD-12', t:'Distal histidine', d:'A second histidine near the heme pocket. It stabilizes bound O₂ and makes binding of CO and similar molecules less favorable.' },
  { id:'HGB-CARD-13', t:'CO binding strength', d:'About 250 times stronger than O₂, even with the distal histidine discouraging it.', flip:true },
  { id:'HGB-CARD-14', t:'What happens to the iron on O₂ binding?', d:'It moves into the plane of the porphyrin and is temporarily oxidized Fe²⁺ → Fe³⁺, reducing O₂ to superoxide. Both changes reverse on release.', flip:true },
  { id:'HGB-CARD-15', t:'Cooperativity', d:'Binding of O₂ to one subunit raises the affinity of the others; release from one lowers the affinity of the others.' },
  { id:'HGB-CARD-16', t:'Hemoglobin vs myoglobin oxygen use', d:'Under similar conditions hemoglobin uses about 66% of its capacity, myoglobin about 7% — nearly ten times the delivery.' },
  { id:'HGB-CARD-17', t:'T state', d:'Tense/taut. Low oxygen affinity, more interactions between subunits, more rigid. Deoxyhemoglobin sits almost exclusively here.' },
  { id:'HGB-CARD-18', t:'R state', d:'Relaxed. High oxygen affinity, fewer interactions between subunits, less rigid. Preferred by oxyhemoglobin.' },
  { id:'HGB-CARD-19', t:'Concerted model', d:'All four subunits share one state; the equilibrium shifts toward R as oxygen binding increases.' },
  { id:'HGB-CARD-20', t:'Sequential model', d:'Each subunit changes state independently, passing through an intermediate that is neither T nor R before fully converting.' },
  { id:'HGB-CARD-21', t:'Which model is right?', d:'Both contribute. A 20-fold affinity rise with three of four sites filled supports the concerted model; a 3–4 fold rise after the first O₂ supports the sequential model.', flip:true },
  { id:'HGB-CARD-22', t:'Allosteric effector', d:'A molecule that binds at a site other than the site used by the native ligand, and changes the protein\u2019s behavior from there.' },
  { id:'HGB-CARD-23', t:'2,3-BPG', d:'A glycolytic side product, present at roughly the same concentration as hemoglobin. Binds T-state hemoglobin at a positively charged pocket and drives oxygen release.' },
  { id:'HGB-CARD-24', t:'Hemoglobin without 2,3-BPG', d:'It would release only about 8% of its bound oxygen to tissue.', flip:true },
  { id:'HGB-CARD-25', t:'Bohr effect', d:'H⁺ and CO₂ generated by metabolically active tissue stimulate oxygen release. Affinity is directly correlated with pH.' },
  { id:'HGB-CARD-26', t:'Bohr effect: the salt bridge', d:'Low pH protonates a β-chain histidine, which forms a salt bridge with an aspartate in the same chain and stabilizes the T state.' },
  { id:'HGB-CARD-27', t:'CO₂ mechanism 1 — indirect', d:'CO₂ + H₂O → carbonic acid (via carbonic anhydrase) → H⁺ → Bohr effect → T state.' },
  { id:'HGB-CARD-28', t:'CO₂ mechanism 2 — direct', d:'CO₂ + N-terminal amino groups → negatively charged carbamates → salt bridges to the other αβ dimer → T state.' },
  { id:'HGB-CARD-29', t:'CO₂ transport share', d:'Carbamate formation accounts for about 15% of total CO₂ transport; the rest travels as bicarbonate.', flip:true },
  { id:'HGB-CARD-30', t:'Fetal hemoglobin (HbF)', d:'α₂γ₂. A histidine in the 2,3-BPG site is a serine in the γ chain, so less BPG binds and oxygen affinity rises — enabling maternal-to-fetal transfer.' },
  { id:'HGB-CARD-31', t:'Methemoglobin', d:'Hemoglobin with Fe³⁺ heme iron, unable to bind oxygen. Normally 1–2% of circulating hemoglobin.' },
  { id:'HGB-CARD-32', t:'Methemoglobinemia: enzyme and treatment', d:'Cytochrome-b₅ reductase restores functional hemoglobin; deficiency, medications or environmental exposures can cause the condition. Treated with methylene blue, which an NADPH-dependent reductase converts to leucomethylene blue; that form reduces Fe³⁺ to Fe²⁺. Avoid in G6PD deficiency.' },
  { id:'HGB-CARD-33', t:'Hemoglobin S', d:'Glu6Val in the β chain. The surface valine binds hydrophobic residues on a neighboring hemoglobin — residues exposed only in the T state.' },
  { id:'HGB-CARD-34', t:'Consequences of sickling', d:'Rigid sickled cells clog small capillaries, impairing blood flow and damaging tissue; their shortened lifespan causes anemia. Associated with painful swelling of the extremities, higher stroke risk and bacterial infection.' }
];

/* ---------- Quiz / mastery-exam question pool ----------
   `m` selects which module quiz an item belongs to.
   `area` must match a key in AREA_SECTION (content script).
   `level` is concept | application | integration and drives the
   stratified final exam via FINAL_EXAM_MIX. */
var POOL = [

  /* ================= MODULE 1 ================= */
  { id:'HGB-001', m:'m1', area:'Hemoglobin vs myoglobin', level:'concept',
    stem:'Where is myoglobin produced and located?',
    options:['Cardiac and skeletal muscle tissue','Red blood cells','Bone marrow stroma','Hepatic sinusoids'],
    answer:0,
    why:'Myoglobin resides in myocytes of cardiac and skeletal muscle. Hemoglobin is the one produced and housed in erythrocytes.' },

  { id:'HGB-002', m:'m1', area:'Hemoglobin vs myoglobin', level:'concept',
    stem:'How many oxygen molecules can one hemoglobin tetramer carry when fully saturated?',
    options:['Four','Two','One','Eight'],
    answer:0,
    why:'Each of the four polypeptide chains carries one heme group, and each heme group binds one O₂, giving four per tetramer. One is myoglobin’s capacity, and eight would need each heme to bind two O₂, which it cannot.' },

  { id:'HGB-003', m:'m1', area:'Heme & iron chemistry', level:'concept',
    stem:'Which term describes a non-amino-acid component tightly bound to a protein, such as heme?',
    options:['Prosthetic group','Allosteric effector','Substrate analog','Chaperone'],
    answer:0,
    why:'A prosthetic group is a non-amino-acid part held tightly by its protein. In hemoglobin, heme b is not covalently attached: it sits in a hydrophobic pocket, held by the proximal histidine’s bond to the iron, yet it stays in place for the life of the red cell. An allosteric effector such as 2,3-BPG binds reversibly at a separate site. A substrate analog resembles an enzyme’s substrate and can occupy its active site, often as an inhibitor, and a chaperone helps other proteins fold.' },

  { id:'HGB-004', m:'m1', area:'Heme & iron chemistry', level:'concept',
    stem:'Which feature places hemoglobin in the class of metalloproteins?',
    options:['It contains iron atoms','It contains four polypeptide chains','It is located inside erythrocytes','It binds oxygen reversibly'],
    answer:0,
    why:'Metalloproteins are proteins containing metal ions. Having four chains, living in red cells or binding O₂ reversibly describe hemoglobin, but none of them is what the term "metalloprotein" refers to.' },

  { id:'HGB-005', m:'m1', area:'Heme & iron chemistry', level:'application',
    stem:'A patient’s red-cell precursors accumulate protoporphyrin IX, the finished porphyrin ring with no iron in it. Which enzyme is most likely deficient?',
    options:['Ferrochelatase','Carbonic anhydrase','Cytochrome-b₅ reductase','Superoxide dismutase'],
    answer:0,
    why:'Ferrochelatase is the last step of heme synthesis: it inserts iron into the finished porphyrin ring, so when it fails the iron-free ring piles up. Carbonic anhydrase makes carbonic acid from CO₂ and water, cytochrome-b₅ reductase returns methemoglobin’s Fe³⁺ to Fe²⁺, and superoxide dismutase removes superoxide; none of them builds heme.' },

  { id:'HGB-006', m:'m1', area:'Heme & iron chemistry', level:'application',
    stem:'A sample of hemoglobin has all of its heme iron in the Fe³⁺ state. What is the expected effect on oxygen transport?',
    options:['Oxygen binding is lost, because only Fe²⁺ binds oxygen','Oxygen binding is enhanced, because Fe³⁺ has greater affinity','Oxygen binding continues at the same rate','Oxygen binds but is released more slowly'],
    answer:0,
    why:'Only the ferrous Fe²⁺ form binds oxygen within hemoglobin. Iron held in the ferric state gives methemoglobin, which cannot carry oxygen.' },

  { id:'HGB-007', m:'m1', area:'Hemoglobin vs myoglobin', level:'application',
    stem:'Two oxygen-binding proteins are compared under identical conditions. Protein A uses about 66% of its oxygen capacity and protein B about 7%. Which identification fits?',
    options:['A is hemoglobin and B is myoglobin','A is myoglobin and B is hemoglobin','Both are forms of myoglobin','Both are forms of hemoglobin'],
    answer:0,
    why:'Cooperative binding lets hemoglobin use far more of its capacity, delivering close to ten times as much oxygen as myoglobin under the same conditions. Myoglobin holds its single O₂ tightly and gives up little of it, so it cannot be the protein using 66%.' },

  { id:'HGB-008', m:'m1', area:'Hemoglobin vs myoglobin', level:'integration',
    stem:'Which structural feature best explains why hemoglobin is a more effective oxygen transporter than myoglobin?',
    options:['Its quaternary structure allows cooperative binding among four subunits','Its heme group has a higher intrinsic affinity for oxygen','Its single subunit releases oxygen more readily','Its iron atom occupies eight coordination sites'],
    answer:0,
    why:'Both proteins use the same heme chemistry. The difference is quaternary: four subunits that communicate can load in the lungs and unload in tissue far more efficiently than one that cannot.' },

  /* ================= MODULE 2 ================= */
  { id:'HGB-009', m:'m2', area:'Oxygen coordination', level:'concept',
    stem:'How many groups can the Fe²⁺ atom of heme coordinate?',
    options:['Six','Four','Five','Eight'],
    answer:0,
    why:'Four coordination positions are occupied by the heme ring, the fifth by the proximal histidine, and the sixth is available for oxygen. Four counts only the ring’s bonds, and five leaves out the oxygen site.' },

  { id:'HGB-010', m:'m2', area:'Oxygen coordination', level:'concept',
    stem:'Which residue occupies the fifth coordination site of the heme iron?',
    options:['The proximal histidine','The distal histidine','A β-chain aspartate','An N-terminal valine'],
    answer:0,
    why:'The imidazole side chain of the proximal histidine holds the fifth position, leaving the sixth open for oxygen. The distal histidine sits on the oxygen side and does not bond to the iron; the aspartate and the N-terminal valine take part in salt bridges, not heme binding.' },

  { id:'HGB-011', m:'m2', area:'Oxygen coordination', level:'concept',
    stem:'What happens to the position of the heme iron when oxygen binds?',
    options:['It moves into the plane of the porphyrin ring','It moves further below the porphyrin plane','It exits the porphyrin ring','It rotates without changing position'],
    answer:0,
    why:'Oxygen binding at the sixth site draws the iron into the porphyrin plane, and the proximal histidine moves with it. In deoxyhemoglobin the iron already sits slightly out of the plane, so binding moves it in, not further out, and the iron never leaves the ring.' },

  { id:'HGB-012', m:'m2', area:'Distal histidine & CO', level:'concept',
    stem:'Which species is formed from molecular oxygen when the heme iron is temporarily oxidized?',
    options:['Superoxide anion','Hydrogen peroxide','Hydroxide ion','Water'],
    answer:0,
    why:'Oxidation of Fe²⁺ to Fe³⁺ must be balanced by a reduction, and the bound O₂ becomes superoxide. The process reverses when oxygen is released. Only one electron moves, which gives superoxide; hydrogen peroxide, hydroxide and water would need more electrons and would not release intact O₂.' },

  { id:'HGB-013', m:'m2', area:'Distal histidine & CO', level:'concept',
    stem:'Which role does the distal histidine play in the heme pocket?',
    options:['It stabilizes bound oxygen and disfavors binding of molecules such as CO','It provides the fifth coordination bond to the iron','It transfers electrons to bound oxygen','It anchors the porphyrin ring to the α helix'],
    answer:0,
    why:'The distal histidine steadies the bound O₂ molecule and makes the pocket less accommodating to competitors, although it does not exclude them.' },

  { id:'HGB-014', m:'m2', area:'Distal histidine & CO', level:'application',
    stem:'Air in a closed garage contains far less CO than O₂, yet after an hour a large share of a person’s heme sites hold CO. Which property explains this?',
    options:['CO binds about 250 times more strongly than oxygen','CO binds about 250 times more weakly than oxygen','CO and oxygen bind with equal strength','CO binds heme iron after it is oxidized to Fe³⁺'],
    answer:0,
    why:'Even with the distal histidine reducing its favorability, CO binds roughly 250 times more strongly than oxygen, so even a small amount of CO captures many heme sites. If CO bound weakly or equally, the much more plentiful O₂ would win. CO binds the ferrous Fe²⁺ iron, the same form that binds O₂, not Fe³⁺.' },

  { id:'HGB-015', m:'m2', area:'Oxygen coordination', level:'application',
    stem:'A modified hemoglobin has its proximal histidine replaced by a residue that cannot coordinate iron. Which consequence is expected?',
    options:['The mechanical link between iron movement and the α helix is lost','The sixth coordination site is permanently occupied','The heme group gains a second oxygen-binding site','Iron is locked into the porphyrin plane'],
    answer:0,
    why:'The proximal histidine is the physical connection between the iron and an α helix near the dimer interface. Remove it and the conformational signal that produces cooperativity has no route out of the heme pocket. Losing the fifth ligand does not fill the sixth site, add a second O₂ site or pin the iron in the plane.' },

  { id:'HGB-016', m:'m2', area:'Oxygen coordination', level:'integration',
    stem:'Which sequence describes how oxygen binding at one heme becomes a signal the rest of the tetramer can read?',
    options:['O₂ occupies site six → iron moves into plane → proximal histidine shifts → the α helix moves at the dimer interface','O₂ occupies site five → the distal histidine shifts → heme detaches → subunits separate','O₂ binds the globin surface → the porphyrin flattens → iron is released → affinity rises','O₂ binds two irons at once → both dimers rotate → the tetramer dissociates'],
    answer:0,
    why:'This is the mechanistic bridge from Module 2 to Module 3: a chemical event at the iron becomes a mechanical shift in a helix positioned right at the interface between the two αβ dimers. O₂ binds the sixth site, not the fifth; heme never detaches, and each O₂ binds one iron.' },

  /* ================= MODULE 3 ================= */
  { id:'HGB-017', m:'m3', area:'Quaternary structure & cooperativity', level:'concept',
    stem:'How is the hemoglobin tetramer best described in functional terms?',
    options:['As two αβ dimers that rotate relative to one another','As four independent identical subunits','As a single chain with four folded domains','As two α chains bound to two heme-free β chains'],
    answer:0,
    why:'Hemoglobin is a heterotetramer of two α and two β chains that behaves as two αβ dimers, and oxygen binding makes those dimers rotate with respect to each other. The subunits are not independent (that would remove cooperativity), they are separate chains, and every chain carries a heme.' },

  { id:'HGB-018', m:'m3', area:'Quaternary structure & cooperativity', level:'concept',
    stem:'What does cooperative oxygen binding mean for hemoglobin?',
    options:['Binding at one subunit raises the oxygen affinity of the remaining subunits','Each subunit binds oxygen at a fixed, unchanging affinity','Binding at one subunit blocks binding at the others','All four subunits must bind oxygen simultaneously'],
    answer:0,
    why:'The reverse also holds: release from one subunit lowers the affinity of the others, which is what makes unloading in tissue so efficient.' },

  { id:'HGB-019', m:'m3', area:'T and R states', level:'concept',
    stem:'Which description matches the T state of hemoglobin?',
    options:['Low oxygen affinity, more interactions between subunits, greater rigidity','High oxygen affinity, fewer interactions between subunits, greater flexibility','Low oxygen affinity, fewer interactions between subunits, greater flexibility','High oxygen affinity, more interactions between subunits, greater rigidity'],
    answer:0,
    why:'T is tense: more inter-subunit contacts, more rigidity, lower affinity. Deoxyhemoglobin is found almost exclusively in this state. The three features travel together, so any option that mixes them (low affinity with fewer contacts, or high affinity with more) cannot describe either state.' },

  { id:'HGB-020', m:'m3', area:'T and R states', level:'application',
    stem:'A change in the local environment shifts the hemoglobin equilibrium toward the R state. What is the expected effect?',
    options:['Oxygen affinity rises and oxygen is retained','Oxygen affinity falls and oxygen is released','Oxygen affinity is unchanged','The heme groups are oxidized'],
    answer:0,
    why:'R is the relaxed, high-affinity state. Keep this pairing central: T means release, R means retention. Falling affinity is what a shift toward T does, and changing conformation does not oxidize the iron.' },

  { id:'HGB-021', m:'m3', area:'Models of cooperativity', level:'concept',
    stem:'Which statement describes the concerted model of cooperativity?',
    options:['All four subunits occupy the same state, with the equilibrium shifting toward R as binding increases','Each subunit shifts state independently of the others','Subunits convert to R in a fixed clockwise order','The α subunits convert to R before the β subunits'],
    answer:0,
    why:'The concerted model keeps all four subunits in step. The sequential model is the one permitting independent, subunit-by-subunit change. Neither model has the subunits convert in a fixed order or one type of chain convert first.' },

  { id:'HGB-022', m:'m3', area:'Models of cooperativity', level:'application',
    stem:'Hemoglobin carrying oxygen at three of its four heme groups shows a 20-fold greater affinity for oxygen than deoxyhemoglobin shows for its first oxygen molecule. Which model does this observation support?',
    options:['The concerted model','The sequential model','Neither model','Both models equally'],
    answer:0,
    why:'The large affinity jump at high occupancy fits a whole-tetramer shift toward R. The separate 3–4 fold rise seen right after the first O₂ binds is the observation that supports the sequential model.' },

  { id:'HGB-023', m:'m3', area:'Quaternary structure & cooperativity', level:'concept',
    stem:'Why are conformational changes rather than direct contact responsible for communication between heme groups?',
    options:['The heme groups are too far apart to influence one another directly','The heme groups are shielded by the distal histidine','The heme groups carry identical charges and repel one another','The heme groups are located outside the globin chains'],
    answer:0,
    why:'Distance rules out direct interaction, so the signal travels through quaternary structure — helix movement at the interface between the two αβ dimers. The heme groups sit inside their globin chains, they are not shielded from each other by the distal histidine, and charge repulsion is not what keeps them apart.' },

  { id:'HGB-024', m:'m3', area:'T and R states', level:'integration',
    stem:'A hemoglobin variant is locked permanently in the R state. Which physiological consequence is expected?',
    options:['Oxygen is loaded normally in the lungs but poorly released in tissue','Oxygen is neither loaded nor released','Oxygen is released in the lungs and loaded in tissue','Oxygen delivery increases about tenfold'],
    answer:0,
    why:'A balance between R and T is what makes transport work. Hemoglobin that could only occupy the high-affinity R state would hold onto its oxygen under physiological conditions instead of delivering it.' },

  /* ================= MODULE 4 ================= */
  { id:'HGB-025', m:'m4', area:'2,3-BPG', level:'concept',
    stem:'Which conformation of hemoglobin does 2,3-BPG bind?',
    options:['The T state','The R state','Both states equally','Fully oxygenated hemoglobin'],
    answer:0,
    why:'Binding only the T state is what makes 2,3-BPG an effective promoter of oxygen release — it stabilizes the low-affinity conformation and makes R harder to reach. Fully oxygenated hemoglobin is in the R state, where the pocket is too narrow for 2,3-BPG, and binding both states equally would not shift the balance.' },

  { id:'HGB-026', m:'m4', area:'2,3-BPG', level:'concept',
    stem:'What does the term allosteric effector describe?',
    options:['A molecule binding at a site other than the one used by the native ligand','A molecule binding the same site as the native ligand','A molecule permanently bound to the protein core','A metal ion required for catalysis'],
    answer:0,
    why:'2,3-BPG never touches the heme iron. It works from a separate, positively charged pocket, which is precisely what allosteric means.' },

  { id:'HGB-027', m:'m4', area:'2,3-BPG', level:'application',
    stem:'2,3-BPG is highly negatively charged. Which residues would it be expected to bind within hemoglobin?',
    options:['Positively charged residues','Negatively charged residues','Hydrophobic residues in the protein core','The heme iron directly'],
    answer:0,
    why:'Charge complementarity drives the interaction. This is worth holding onto: fetal hemoglobin weakens exactly this interaction by replacing a positive histidine with a neutral serine. A negative molecule is repelled by negative residues, does not bury itself in a hydrophobic core, and never touches the heme iron.' },

  { id:'HGB-028', m:'m4', area:'Bohr effect', level:'concept',
    stem:'How does hemoglobin oxygen affinity relate to pH?',
    options:['Affinity falls as pH falls','Affinity rises as pH falls','Affinity is independent of pH','Affinity rises and then falls as pH falls'],
    answer:0,
    why:'Affinity is directly correlated with pH. Metabolically active tissue produces H⁺ and CO₂, and the resulting drop in affinity delivers oxygen where demand is highest. Rising affinity at low pH would hold oxygen back in exactly the tissue that needs it.' },

  { id:'HGB-029', m:'m4', area:'Bohr effect', level:'concept',
    stem:'Which molecular event follows protonation of the β-chain histidine as pH falls?',
    options:['A salt bridge forms with an aspartate in the same chain, stabilizing the T state','A salt bridge forms with the heme iron, stabilizing the R state','The histidine is released from the β chain','The β chain dissociates from its α partner'],
    answer:0,
    why:'The protonated imidazole side chain pairs with an aspartate in the same chain. That salt bridge is the physical anchor holding deoxyhemoglobin in its low-affinity state. It stabilizes T, not R; salt bridges form between side chains, not with the heme iron; and the histidine and the chains stay where they are.' },

  { id:'HGB-030', m:'m4', area:'CO₂ transport', level:'concept',
    stem:'By which mechanism does CO₂ act as a mild acid to promote oxygen release?',
    options:['It reacts with water to form carbonic acid, catalyzed by carbonic anhydrase','It binds the sixth coordination site of the heme iron','It reduces Fe³⁺ to Fe²⁺','It oxidizes Fe²⁺ to Fe³⁺ in the heme'],
    answer:0,
    why:'This is the indirect route. The H⁺ released from carbonic acid lowers pH and the Bohr mechanism does the rest. Binding the heme’s sixth site is what CO does, not CO₂; CO₂ does not oxidize or reduce the iron.' },

  { id:'HGB-031', m:'m4', area:'CO₂ transport', level:'concept',
    stem:'CO₂ also reacts with N-terminal amino groups of hemoglobin. What is formed, and what does it do?',
    options:['Negatively charged carbamates that form salt bridges with the other αβ dimer','Positively charged carbamates that repel the other αβ dimer','Neutral carbamates that displace the proximal histidine','Bicarbonate ions that bind the heme iron'],
    answer:0,
    why:'This is the direct route, and it doubles as transport: carbamate formation accounts for about 15% of total CO₂ carried back to the lungs, with the remainder traveling as bicarbonate. Carbamates are negative, which is why they can form salt bridges; they do not repel the other dimer or displace the proximal histidine, and bicarbonate does not bind the iron.' },

  { id:'HGB-032', m:'m4', area:'2,3-BPG', level:'concept',
    stem:'Hemoglobin is studied in the complete absence of 2,3-BPG. Which outcome is expected?',
    options:['Only about 8% of bound oxygen is released to tissue','Oxygen release to tissue is roughly doubled','Oxygen loading in the lungs is prevented','The tetramer separates into αβ dimers'],
    answer:0,
    why:'Without 2,3-BPG the equilibrium sits too far toward R for physiological unloading. Present at roughly the same concentration as hemoglobin itself, it is what makes normal delivery possible. Removing it raises affinity, so release falls rather than doubling; loading in the lungs still works, and the tetramer stays together.' },

  { id:'HGB-046', m:'m4', area:'Carbon monoxide (modeled)', level:'application',
    stem:'CO occupies some heme oxygen-binding sites and raises the oxygen affinity of the remaining sites. Which combined effect on the oxygen dissociation curve is expected?',
    options:['Reduced maximum saturation with a left shift of the remaining curve','Increased maximum saturation with a right shift','Reduced maximum saturation with no change in shift','No change in maximum saturation or shift'],
    answer:0,
    why:'CO occupying heme sites lowers how much oxygen the remaining hemoglobin can carry overall — reduced capacity. By the same cooperative mechanism that makes partly oxygenated hemoglobin bind more tightly, the occupied subunits also raise the affinity of the sites that remain — a left shift, making that oxygen harder to release exactly when tissue needs it most. A right shift or a higher maximum would be the opposite of both effects.' },

  { id:'HGB-047', m:'m4', area:'Carbon monoxide (modeled)', level:'integration',
    stem:'Why is CO modeled separately from pH, CO₂ and 2,3-BPG on an oxygen dissociation curve, even though all four alter oxygen delivery?',
    options:['CO competes directly for the oxygen-binding site rather than binding at a separate site','CO binds the 2,3-BPG pocket and displaces 2,3-BPG','CO acts by lowering the pH inside the red cell','CO binds N-terminal amino groups to form carbamates'],
    answer:0,
    why:'pH, CO₂ and 2,3-BPG are allosteric: they bind away from the heme (at the Bohr histidine, the N-terminal amino groups and the BPG pocket) and slide the curve by shifting the T⇌R balance. CO instead occupies the sixth coordination site itself, so it removes carrying capacity (a lower maximum) as well as shifting the curve left. It does not bind the BPG pocket, change pH or form carbamates; those are how the other three work.' },

  /* ================= MODULE 5 ================= */
  { id:'HGB-033', m:'m5', area:'Fetal hemoglobin', level:'concept',
    stem:'Which subunit composition describes fetal hemoglobin?',
    options:['Two α chains and two γ chains','Two α chains and two β chains','Two β chains and two γ chains','Four γ chains'],
    answer:0,
    why:'HbF is α₂γ₂. The γ chain is about 72% identical to the β chain in primary sequence. α₂β₂ is adult hemoglobin; the fetal form keeps its α chains and swaps only the β chains for γ.' },

  { id:'HGB-034', m:'m5', area:'Fetal hemoglobin', level:'integration',
    stem:'In the γ chain, a histidine of the 2,3-BPG binding site is replaced by serine. Which chain of consequences follows?',
    options:['Less positive charge → weaker 2,3-BPG binding → higher oxygen affinity','More positive charge → stronger 2,3-BPG binding → higher oxygen affinity','Less positive charge → stronger 2,3-BPG binding → lower oxygen affinity','More negative charge → weaker 2,3-BPG binding → lower oxygen affinity'],
    answer:0,
    why:'Serine is neutral where histidine is positive, so the pocket grips negatively charged 2,3-BPG less well, less T state is stabilized, affinity rises, and oxygen moves from maternal to fetal blood. Serine removes positive charge rather than adding negative charge, and weaker 2,3-BPG binding can only raise affinity, never lower it.' },

  { id:'HGB-035', m:'m5', area:'Methemoglobinemia', level:'concept',
    stem:'Which iron oxidation state defines methemoglobin?',
    options:['Fe³⁺','Fe²⁺','Elemental iron','Iron bound to superoxide'],
    answer:0,
    why:'Methemoglobin carries ferric Fe³⁺ heme iron, which cannot bind oxygen. About 1–2% of circulating hemoglobin is in this form in a healthy person. Fe²⁺ is normal, functional hemoglobin, and the superoxide picture describes oxygen briefly bound to working hemoglobin, not methemoglobin.' },

  { id:'HGB-036', m:'m5', area:'Methemoglobinemia', level:'application',
    stem:'A patient has a deficiency of cytochrome-b₅ reductase. Which predisposition follows?',
    options:['Methemoglobinemia','Sickle cell anemia','Persistence of fetal hemoglobin','Hemolysis after oxidant drugs, as in G6PD deficiency'],
    answer:0,
    why:'Cytochrome-b₅ reductase converts methemoglobin back to functional hemoglobin, so a deficiency allows Fe³⁺ hemoglobin to accumulate. Certain medications and environmental exposures cause the same picture. Sickle cell anemia and fetal hemoglobin persistence come from globin gene changes, and drug-induced hemolysis is the hallmark of G6PD deficiency, a different enzyme.' },

  { id:'HGB-037', m:'m5', area:'Methemoglobinemia', level:'application',
    stem:'Methylene blue is used to treat acquired methemoglobinemia. Which action explains its effect?',
    options:['It is converted, using NADPH, into a form that reduces Fe³⁺ to Fe²⁺','It binds Fe³⁺ and pulls it out of the porphyrin ring','It donates new heme groups to the globin chains','It shifts hemoglobin to the R state so Fe³⁺ can carry O₂'],
    answer:0,
    why:'An NADPH-dependent reductase converts methylene blue to leucomethylene blue, which reduces methemoglobin’s Fe³⁺ back to Fe²⁺ without needing cytochrome-b₅ reductase. The NADPH comes from the pentose phosphate pathway, so the drug may fail, and can worsen hemolysis, in G6PD deficiency. The drug does not remove iron or supply heme: the heme stays put and only the iron’s oxidation state changes. Shifting toward R would not help, because Fe³⁺ cannot bind O₂ in either state.' },

  { id:'HGB-038', m:'m5', area:'Sickle cell disease', level:'concept',
    stem:'Which amino acid substitution characterizes hemoglobin S?',
    options:['Glutamate replaced by valine at position 6 of the β chain','Valine replaced by glutamate at position 6 of the β chain','Histidine replaced by serine in the 2,3-BPG pocket','Glycine replaced by alanine at the α-chain N-terminus'],
    answer:0,
    why:'A single substitution, Glu6Val, places a hydrophobic residue on the protein surface where a charged one belonged. The reverse (valine to glutamate) would add a charge rather than remove one, and histidine to serine is the fetal-hemoglobin change, not HbS.' },

  { id:'HGB-039', m:'m5', area:'Sickle cell disease', level:'concept',
    stem:'Why does hemoglobin S aggregate mainly in its deoxygenated form?',
    options:['The partner hydrophobic residues are exposed only in the T state','The valine substitution appears only in the T state','Oxygen binding adds a positive charge to the valine','The R state has a stronger affinity for 2,3-BPG'],
    answer:0,
    why:'The surface valine needs a hydrophobic partner surface on a neighboring molecule, and that surface is available only in the T state. This is why conditions favoring T make sickling more likely. The valine is present in both states (it is in the gene), oxygen does not charge it, and 2,3-BPG binds the T state, not the R state.' },

  { id:'HGB-040', m:'m5', area:'Sickle cell disease', level:'integration',
    stem:'Which sequence describes how the HbS mutation leads to tissue injury?',
    options:['Hydrophobic surface → aggregation of deoxyhemoglobin → rigid sickled cells → capillary obstruction → impaired blood flow','Loss of heme iron → reduced oxygen capacity → anemia → capillary obstruction','Increased oxygen affinity → oxygen retention → tissue hypoxia → cell rigidity','Oxidation of iron to Fe³⁺ → methemoglobin formation → sickling'],
    answer:0,
    why:'The full chain runs from a single amino acid change to a clinical presentation of painful swelling of the extremities, higher stroke risk and infection risk. Shortened red cell lifespan adds anemia on top. HbS keeps its heme iron in the Fe²⁺ state, so heme loss and methemoglobin are not the cause.' },

  /* ===== additional integration items, one per module ===== */
  { id:'HGB-041', m:'m1', area:'Heme & iron chemistry', level:'concept',
    stem:'Heme remains associated with globin across many cycles of oxygen loading and unloading. Which property accounts for this?',
    options:['It is a prosthetic group, tightly bound to the protein','It is a substrate consumed during each cycle','It is a soluble carrier exchanged between chains','It is an allosteric effector binding reversibly'],
    answer:0,
    why:'Tight association is what a prosthetic group means. A heme group that diffused away between deliveries would make an oxygen transporter useless — the iron chemistry has to stay attached to the protein that positions it.' },

  { id:'HGB-042', m:'m2', area:'Distal histidine & CO', level:'integration',
    stem:'The distal histidine disfavors CO binding, yet carbon monoxide poisoning remains clinically serious. Which explanation fits both observations?',
    options:['The distal histidine lowers CO affinity, but CO still binds far more strongly than O₂','The distal histidine acts only in myoglobin, leaving hemoglobin unprotected','CO binds a separate site that the distal histidine cannot reach','CO binds after the iron has been oxidized to Fe³⁺'],
    answer:0,
    why:'Structural discouragement and clinical danger are compatible: the pocket makes CO binding less favorable than it would otherwise be, but the residual affinity is still far above that of oxygen. Hemoglobin has a distal histidine too, and CO binds the same Fe²⁺ sixth site that O₂ uses.' },

  { id:'HGB-043', m:'m3', area:'Models of cooperativity', level:'concept',
    stem:'Evidence supports both the concerted and the sequential model of hemoglobin cooperativity. Which conclusion does this support?',
    options:['Hemoglobin behavior lies between the two models','The concerted model applies to myoglobin and the sequential model to hemoglobin','The two models describe the same mechanism using different terms','Cooperativity arises from direct heme-to-heme contact'],
    answer:0,
    why:'A 20-fold affinity rise at three-of-four occupancy fits the concerted picture; a 3–4 fold rise after the first oxygen fits the sequential one. Real hemoglobin does not obey either model exclusively.' },

  { id:'HGB-044', m:'m4', area:'Bohr effect', level:'integration',
    stem:'Blood passes through skeletal muscle during vigorous exercise, where H⁺ and CO₂ concentrations are elevated. Which combination is expected?',
    options:['The T state is stabilized, affinity falls, and oxygen is delivered to the muscle','The R state is stabilized, affinity rises, and oxygen is retained in the blood','Affinity is unchanged, because H⁺ and CO₂ act on the R state as much as the T state','The R state is stabilized, but oxygen is still delivered because pO₂ is low'],
    answer:0,
    why:'Both effectors push the same direction through salt bridges that stabilize T. The elegance of the Bohr effect is that the tissue signaling its need is the same tissue generating the signal. H⁺ and CO₂ form their salt bridges only in the T state, so they stabilize T rather than R or both states equally.' },

  { id:'HGB-045', m:'m5', area:'Fetal hemoglobin', level:'integration',
    stem:'On one graph, where does the fetal oxygen dissociation curve sit compared with the maternal curve, and why?',
    options:['Left of it, because γ chains bind 2,3-BPG less tightly','Right of it, because γ chains bind 2,3-BPG less tightly','Left of it, because γ chains bind 2,3-BPG more tightly','Right of it, because γ chains bind 2,3-BPG more tightly'],
    answer:0,
    why:'Weaker 2,3-BPG binding means less T-state stabilization and higher affinity, and higher affinity puts a curve to the left. That is what lets oxygen move from maternal to fetal blood across the placenta. A right-shifted fetal curve would send oxygen the wrong way, and tighter 2,3-BPG binding would lower affinity, not raise it.' },

  { id:'HGB-048', m:'m4', area:'T⇌R equilibrium (integration)', level:'application',
    stem:'Rising 2,3-BPG and falling pH are applied to hemoglobin at the same time. What is the combined effect on the T⇌R equilibrium compared with either change alone?',
    options:['Both push toward T, so the shift toward T is larger than either alone','They push in opposite directions and largely cancel out','The pH effect is lost once 2,3-BPG is bound','Falling pH reverses the effect of 2,3-BPG'],
    answer:0,
    why:'2,3-BPG and the Bohr effect act through different sites — a binding pocket and a salt bridge — so neither blocks the other, and both stabilize the T state. Their effects on the equilibrium add. Because both push toward T, they cannot cancel or reverse each other.' },

  { id:'HGB-049', m:'m4', area:'T⇌R equilibrium (integration)', level:'integration',
    stem:'Blood passes through exercising skeletal muscle. Which feature of that tissue best explains why hemoglobin unloads so much oxygen there?',
    options:['Low O₂, high CO₂ and low pH occur together, and each favors the T state','High local O₂ and alkalosis together favor the R state','Muscle fibers release 2,3-BPG, which then enters the red cells','Myoglobin binds hemoglobin and strips its oxygen directly'],
    answer:0,
    why:'None of the three signals is doing this alone. Falling local O₂, rising CO₂, and falling pH all show up together in active tissue, and because they act through different mechanisms, their push toward T adds up. Working muscle is acidic and short of O₂, not alkaline and O₂-rich. 2,3-BPG is made inside red cells, not by muscle, and myoglobin takes up O₂ after it diffuses into the muscle fiber, not by touching hemoglobin.' },

  /* ===== added after the 2026 question review ===== */
  { id:'HGB-050', m:'m4', area:'CO₂ transport', level:'concept',
    stem:'In the lungs, which enzyme converts bicarbonate back to CO₂ for exhalation?',
    options:['Carbonic anhydrase','Cytochrome-b₅ reductase','Ferrochelatase','Superoxide dismutase'],
    answer:0,
    why:'Carbonic anhydrase catalyzes CO₂ + H₂O ⇌ carbonic acid in both directions. In tissue it makes carbonic acid (and so bicarbonate and H⁺); in the lungs, where CO₂ is being breathed out, the same enzyme runs in reverse and releases CO₂. Cytochrome-b₅ reductase reduces methemoglobin, ferrochelatase inserts iron into heme, and superoxide dismutase removes superoxide.' },

  { id:'HGB-051', m:'m4', area:'Carbon monoxide (modeled)', level:'application',
    stem:'A patient’s oxygen dissociation curve sits to the left of normal and levels off well below 100% saturation, even at high pO₂. Which exposure most likely explains this curve?',
    options:['Carbon monoxide','Transfusion of stored blood low in 2,3-BPG','Acidosis from lactic acid build-up','A rise in blood CO₂'],
    answer:0,
    why:'A lower maximum is the tell: of these choices, only CO takes heme sites out of use, so the curve cannot reach full saturation, and the CO-bound subunits raise the affinity of the sites that remain, shifting the curve left. Loss of 2,3-BPG also shifts the curve left, but the maximum stays normal. Acidosis and high CO₂ stabilize the T state and shift the curve right.' }
];
