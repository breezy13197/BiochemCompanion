/* ============================================================
   COMPANION STORAGE — shared across every topic
   Defines `state`, the one object every other script reads and
   writes progress through. Loads right after the bank file (it
   needs TOPIC_ID for a per-topic storage key) and before both the
   content script and engine.js (they both read/write `state` as
   soon as they run, not just inside click handlers).
   ============================================================ */
var KEY='companion.'+(typeof TOPIC_ID!=='undefined'?TOPIC_ID:'default')+'.v1', memory={};
var storageWorks=(function(){try{localStorage.setItem('__t','1');localStorage.removeItem('__t');return true;}catch(e){return false;}})();
function loadState(){
  /* `flags` holds question ids the student marked "come back to this"
     after grading a quiz or the mastery exam: {questionId: timestamp}.
     It lives here rather than in the hub so a companion stays
     self-contained, and so flags travel automatically with this
     companion's progress in a hub backup file. The hub reads these to
     build its Flagged questions list, and is the one place a flag can
     be cleared from outside this page.

     `lastSection` holds the FLOW key of the section the student was
     last on (e.g. "m2s3"), written by engine.js's goTo() on every
     navigation. It powers "continue where I left off" on the next
     visit — see engine.js for how the starting section is resolved.

     `areaStats` holds real per-concept-area evidence from graded quiz
     questions: {area: {asked, right, lastAcc, lastTs}}. engine.js's
     grade() already computes exactly this breakdown (byArea) for every
     quiz submission to render the "Mastery by concept area" panel —
     this is that same data, kept, instead of discarded once the panel
     is drawn. It's updated on EVERY submission (a retake, a mastery
     round, not just a new personal best), because each one is real
     evidence about specific concepts, even when the overall score
     isn't a new high. The hub's weaknessMap() reads this instead of
     spreading a quiz's single overall score across every area the
     quiz happens to touch.

     `review` is the saved review queue: {area: {ts, quiz}}. A concept
     area joins it when a graded quiz or targeted round misses any
     question in that area, and leaves it ONLY when a later attempt
     answers every question asked about that area correctly. Asking a
     follow-up round is not enough on its own to clear it, so a page can
     never say "all fixed" while a concept is still being missed.

     `seenQ` counts how many times each quiz question id has been graded
     for this student: {questionId: n}. Targeted rounds use it to prefer
     questions the student hasn't met yet.

     `last` holds the most recent normal-attempt score per quiz:
     {quizId: pct}, shown next to the best score.

     `inprogress` holds an unfinished quiz attempt per quiz:
     {quizId: {ids, orders, picks, mode, heading, targets}} — the
     questions, their option order and the answers picked so far, so a
     refresh or a phone closing the tab doesn't lose them. It is
     removed once the attempt is graded.

     `myCards` holds the flashcards the student wrote themselves on the
     Flashcards page: [{id, t, d}], where t is the front and d the back
     (the same letters the bank's CARDS use). engine.js mixes them into
     the deck, and they travel with this companion's progress in a hub
     backup file like everything else in `state`. */
  var blank={checks:{},activities:{},best:{},flags:{},lastSection:null,areaStats:{},
             review:{},seenQ:{},last:{},inprogress:{},myCards:[]};
  try{var raw=storageWorks?localStorage.getItem(KEY):memory[KEY];
      var st=raw?Object.assign(blank,JSON.parse(raw)):blank;
      /* Older saved progress may lack the newer keys, or hold a stray
         non-object in them; make sure each is a usable object. */
      ['review','seenQ','last','inprogress'].forEach(function(k){
        if(!st[k]||typeof st[k]!=='object')st[k]={};
      });
      /* Keep only well-formed student cards, so one damaged entry can
         never stop the flashcard deck from drawing. */
      st.myCards=Array.isArray(st.myCards)?st.myCards.filter(function(c){
        return c&&typeof c==='object'&&typeof c.t==='string'&&typeof c.d==='string';
      }):[];
      return st;}catch(e){return blank;}
}
function saveState(){try{var raw=JSON.stringify(state);
  if(storageWorks){localStorage.setItem(KEY,raw);}else{memory[KEY]=raw;}}catch(e){}}
var state=loadState();
