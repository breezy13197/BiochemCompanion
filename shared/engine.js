/* ============================================================
   COMPANION ENGINE — shared across every topic
   This file knows nothing about enzymes, kinetics, or any other
   subject. It reads generic globals that other files are expected
   to define before this script runs:
     TOPIC_ID, TOPIC_TITLE   (banks/<topic>.js)
     CHECKPOINTS, POOL, CARDS (banks/<topic>.js)
     state, saveState(), storageWorks (shared/storage.js)
     el(), shuffle(), order(), LETTERS (shared/helpers.js)
   This file also reads/writes state.lastSection (shared/storage.js)
   and a `?s=<sectionKey>` query param on the page's own URL, to
   resume a student's last section on return and to let a section be
   linked to directly — see "SECTION URLS" below goTo().
     MODULES, UNGRADED, FLOW, AREA_SECTION,
     SECTION_REQ, QUIZ_KEY_FOR_SECTION,
     FINAL_EXAM_MIX, MODULE_QUIZ_SIZE (optional)  (the page's own content script)
   Any MODULES entry may also carry an optional `unlockAfter` field —
   see "MODULE LOCKING" below — to gate that module behind others.
   Load order in the HTML file should be:
     1. shared/styles.css
     2. banks/<topic>.js       (TOPIC_ID, CHECKPOINTS, POOL, CARDS)
     3. shared/storage.js      (defines `state` — needs TOPIC_ID)
     4. shared/helpers.js      (el, shuffle, order — no dependencies)
     5. the page's own inline content script (module figures, etc.
        — several figures call el()/shuffle() and read
        `state.activities.*` as soon as they run, not just inside
        click handlers, so both must exist by this point)
     6. shared/engine.js       (this file — must load last; builds
        the nav from MODULES and wires every section up)
   ============================================================ */
var current=0,navEl=document.getElementById('nav');
var navLockBadges={};
MODULES.forEach(function(mod,mi){
  var row=el('div','mod-row');
  var head=el('button','mod-head','<span class="mod-badge">'+mod.badge+'</span><span class="mod-title-text">'+mod.title+'</span>');
  var chev=el('button','chev-btn','▶');
  chev.setAttribute('aria-label','Expand '+mod.title);
  var list=el('ul','sub');
  mod.sections.forEach(function(s){
    var li=el('li');
    var b=el('button',null,'<span class="dot"></span><span>'+s.label+'</span>');
    b.onclick=function(){goTo(FLOW.findIndex(function(f){return f.key===s.key;}));};
    li.appendChild(b);list.appendChild(li);
  });
  /* Clicking the module title navigates to that module's landing page.
     The chevron is a separate control so a student can preview the
     sub-section list without leaving the page they're on. */
  head.onclick=function(){goTo(FLOW.findIndex(function(f){return f.key===mod.sections[0].key;}));};
  chev.onclick=function(){list.classList.toggle('open');chev.classList.toggle('open');};
  /* Optional module lock (see MODULE LOCKING below): a small badge next
     to the title, shown only while this module is still locked. */
  if(mod.unlockAfter){
    var lockBadge=el('span','nav-lock','&#128274;');
    lockBadge.setAttribute('aria-label','Locked until other modules are complete');
    head.appendChild(lockBadge);
    navLockBadges[mod.id]=lockBadge;
  }
  row.appendChild(head);row.appendChild(chev);
  navEl.appendChild(row);navEl.appendChild(list);
});

/* ------------------------------------------------------------
   MODULE LOCKING (optional, opt-in per module)
   Any module in MODULES can declare `unlockAfter` to gate it behind
   other modules:
     unlockAfter: ['lab','m1','m2','m3','m4','m5']   an explicit list, or
     unlockAfter: '*'                                every other module
                                                       that has gradable
                                                       content
   A module without `unlockAfter` is never locked, so companions that
   don't use this field (including ones already built) are unaffected.
   A locked module's sections have their normal `.card` children hidden
   and replaced with one generic lock card built here — nothing about
   it is topic-specific, so no companion needs its own markup or script
   for this; adding `unlockAfter` to a MODULES entry is the whole job.
   ------------------------------------------------------------ */
function buildLockCard(mod){
  var card=el('div','card lock-card');
  card.innerHTML=
    '<div class="lock-icon" aria-hidden="true">&#128274;</div>'+
    '<h2>Locked</h2>'+
    '<p>&#8220;'+mod.title+'&#8221; unlocks once the following are complete:</p>'+
    '<ul class="lock-list"></ul>'+
    '<button class="btn lock-go" type="button">Take me to what\u2019s left</button>';
  return card;
}
var LOCKED_SECTIONS={};
MODULES.forEach(function(mod){
  if(!mod.unlockAfter)return;
  mod.sections.forEach(function(s){
    var sectionEl=document.querySelector('.section[data-key="'+s.key+'"]');
    if(!sectionEl)return;
    var cards=Array.prototype.slice.call(sectionEl.children).filter(function(c){return c.classList.contains('card');});
    var lockCard=buildLockCard(mod);
    sectionEl.insertBefore(lockCard,sectionEl.firstChild);
    var rec={cards:cards,lockCard:lockCard,
             list:lockCard.querySelector('.lock-list'),
             btn:lockCard.querySelector('.lock-go')};
    rec.btn.onclick=function(){
      var target=firstIncompleteFor(mod);
      if(target)goTo(FLOW.findIndex(function(f){return f.key===target;}));
    };
    LOCKED_SECTIONS[s.key]=rec;
  });
});

/* ------------------------------------------------------------
   SECTION URLS ("continue where I left off" + direct linking)
   The current section is mirrored into a `?s=<key>` query param via
   history.replaceState (never pushState — in-page Back/Next already
   has its own pager, so this deliberately doesn't add a browser-
   history entry per section). That makes the address bar always a
   valid, shareable, bookmarkable link straight to what's on screen,
   which is what lets an instructor link a specific section from
   Brightspace instead of only ever linking the companion's front page.

   On load, resolveStartSection() below picks the section to open:
   an explicit `?s=` in the URL wins first (so a Brightspace link
   always lands where it says it will), otherwise `state.lastSection`
   resumes wherever the student stopped, otherwise section 0. A
   locked module's sections already degrade to a lock card via
   refreshLocks() regardless of how the student arrived there, so
   landing on one directly (a stale link, a link shared before that
   module unlocked) is already handled with no extra guard needed
   here.
   ------------------------------------------------------------ */
function sectionKeyFromURL(){
  try{
    var m=/[?&]s=([^&]+)/.exec(location.search);
    return m?decodeURIComponent(m[1]):null;
  }catch(e){return null;}
}
function setSectionParam(key){
  try{
    var url=new URL(location.href);
    url.searchParams.set('s',key);
    history.replaceState(null,'',url);
  }catch(e){/* URL API missing or blocked — resume from storage still works */}
}
function resolveStartSection(){
  var fromURL=sectionKeyFromURL();
  if(fromURL && FLOW.some(function(f){return f.key===fromURL;})){
    return FLOW.findIndex(function(f){return f.key===fromURL;});
  }
  /* A companion with a home page (shared/home.js) opens there; the home
     page's own "Continue" button picks up from state.lastSection. */
  if(FLOW.length && FLOW[0].key==='home')return 0;
  if(state.lastSection && FLOW.some(function(f){return f.key===state.lastSection;})){
    return FLOW.findIndex(function(f){return f.key===state.lastSection;});
  }
  return 0;
}

function goTo(i){
  if(i<0||i>=FLOW.length)return;
  current=i;var key=FLOW[i].key;
  document.querySelectorAll('.section').forEach(function(s){s.classList.toggle('active',s.dataset.key===key);});
  paintNav();
  window.scrollTo({top:0,behavior:'smooth'});
  /* Remember the last STUDY section for the Home page's "Continue"
     button. Home itself is never recorded: visiting it would otherwise
     overwrite the student's real place, and the next visit would offer
     "Start the first module" instead of "Continue". */
  if(key!=='home'){state.lastSection=key;saveState();}
  setSectionParam(key);
}

/* ------------------------------------------------------------
   COMPLETION RULES
   A section only counts toward progress once the student has
   earned it: every "Can You Predict It?" checkpoint in that
   section answered CORRECTLY, plus any hands-on activity checked
   at least once. Quiz sections and the final exam count once
   submitted a first time. Just opening a section no longer moves
   the needle. Module landing pages and the flashcard deck are
   reference pages, not graded content, so they never block a
   module from reading "done" and never show a status dot.
   ------------------------------------------------------------ */
function sectionComplete(key){
  if(QUIZ_KEY_FOR_SECTION[key]!==undefined){
    return state.best[QUIZ_KEY_FOR_SECTION[key]]!==undefined;
  }
  var req=SECTION_REQ[key];
  if(!req)return true; /* landing pages & flashcards never block progress */
  var checksOK=req.checks.every(function(id){
    return state.checks[id]!==undefined && state.checks[id]===CHECKPOINTS[id].answer;
  });
  var activityOK=!req.activity || (state.activities[req.activity]!==null && state.activities[req.activity]!==undefined);
  return checksOK && activityOK;
}
function isGradable(key){return SECTION_REQ[key]!==undefined || QUIZ_KEY_FOR_SECTION[key]!==undefined;}

/* A module counts as complete once every gradable section inside it
   does — the same rule the sidebar badge uses, pulled out here so the
   lock logic reuses it exactly rather than recomputing it separately. */
function moduleComplete(mod){
  var g=mod.sections.filter(function(s){return isGradable(s.key);});
  return g.length>0 && g.every(function(s){return sectionComplete(s.key);});
}
function requiredIdsFor(mod){
  if(!mod.unlockAfter)return [];
  if(mod.unlockAfter==='*'){
    return MODULES.filter(function(m){
      return m.id!==mod.id && m.sections.some(function(s){return isGradable(s.key);});
    }).map(function(m){return m.id;});
  }
  return mod.unlockAfter;
}
function moduleLocked(mod){
  var ids=requiredIdsFor(mod);
  if(!ids.length)return false;
  return ids.some(function(id){
    var target=MODULES.filter(function(m){return m.id===id;})[0];
    return target && !moduleComplete(target);
  });
}
function firstIncompleteFor(mod){
  var ids=requiredIdsFor(mod);
  for(var i=0;i<ids.length;i++){
    var m=MODULES.filter(function(x){return x.id===ids[i];})[0];
    if(m && !moduleComplete(m)){
      for(var j=0;j<m.sections.length;j++){
        if(isGradable(m.sections[j].key)&&!sectionComplete(m.sections[j].key))return m.sections[j].key;
      }
      return m.sections[0].key; /* fallback: that module's landing page */
    }
  }
  return null;
}
/* Re-checks every locked module's status. Called at the end of
   paintNav(), so a lock lifts the instant its last requirement is met,
   in step with everything else paintNav already recalculates. */
function refreshLocks(){
  MODULES.forEach(function(mod){
    if(!mod.unlockAfter)return;
    var locked=moduleLocked(mod);
    if(navLockBadges[mod.id])navLockBadges[mod.id].style.display=locked?'':'none';
    mod.sections.forEach(function(s){
      var rec=LOCKED_SECTIONS[s.key];
      if(!rec)return;
      rec.lockCard.style.display=locked?'':'none';
      rec.cards.forEach(function(c){c.style.display=locked?'none':'';});
      if(locked){
        rec.list.innerHTML='';
        requiredIdsFor(mod).forEach(function(id){
          var m=MODULES.filter(function(x){return x.id===id;})[0];
          if(!m)return;
          var done=moduleComplete(m);
          var li=document.createElement('li');
          li.className=done?'done':'';
          li.innerHTML='<span class="lock-dot'+(done?' done':'')+'"></span>'+m.title;
          rec.list.appendChild(li);
        });
      }
    });
  });
}

function paintNav(){
  MODULES.forEach(function(mod,mi){
    var row=navEl.children[mi*2],list=navEl.children[mi*2+1];
    var head=row.children[0],chev=row.children[1];
    var inMod=mod.sections.some(function(s){return s.key===FLOW[current].key;});
    list.classList.toggle('open',inMod);
    chev.classList.toggle('open',inMod);
    head.classList.toggle('current',inMod);
    var allDone=moduleComplete(mod);
    head.querySelector('.mod-badge').classList.toggle('done',allDone);
    mod.sections.forEach(function(s,si){
      var b=list.children[si].firstChild;
      b.classList.toggle('current',s.key===FLOW[current].key);
      b.classList.toggle('done',isGradable(s.key)&&sectionComplete(s.key));
    });
  });
  var gradableFlow=FLOW.filter(function(f){return isGradable(f.key);});
  var done=gradableFlow.filter(function(s){return sectionComplete(s.key);}).length;
  var pct=gradableFlow.length?Math.round(done/gradableFlow.length*100):0;
  document.getElementById('ringPct').textContent=pct+'%';
  document.getElementById('ringFill').style.strokeDashoffset=113-(113*pct/100);
  document.getElementById('topTitle').textContent=FLOW[current].label;
  var pill=document.getElementById('topPill');
  if(state.best.final!==undefined){pill.textContent='Final exam best: '+state.best.final+'%';}
  else if(pct===0){pill.textContent='Not started';}
  else{pill.textContent=pct+'% complete';}

  /* Keep any landing-page checklist in sync with real completion,
     including the one the student is currently looking at. */
  document.querySelectorAll('.home-item[data-goto]').forEach(function(btn){
    var key=btn.dataset.goto,done2=sectionComplete(key);
    var num=btn.querySelector('.home-num'),st=btn.querySelector('.home-status');
    num.classList.toggle('done',done2);
    st.classList.toggle('done',done2);
    /* Quiz rows keep completion, score and review separate, e.g.
       "Done · best 75% · review pending". */
    var qk=QUIZ_KEY_FOR_SECTION[key],txt=done2?'Done':'Not started';
    if(qk!==undefined){
      var pend=reviewPendingFor(qk).length;
      if(done2)txt='Done · best '+state.best[qk]+'%';
      if(pend)txt+=' · review pending';
    }
    st.classList.toggle('long',txt.length>12);
    st.textContent=txt;
  });
  (QUIZ_STRIPS||[]).forEach(function(f){f();});
  refreshLocks();
  /* The companion home page (shared/home.js), if this page has one,
     redraws itself from the same progress numbers used above. */
  if(typeof renderCompanionHome==='function')renderCompanionHome();
}

/* Back / Next follow the study path in FLOW, not the order the
   sections happen to appear in the file. */
document.querySelectorAll('.section').forEach(function(sec){
  var p=sec.querySelector('.pager');if(!p)return;
  var i=FLOW.findIndex(function(f){return f.key===sec.dataset.key;});
  var back=el('button','btn ghost','← Back');
  back.onclick=function(){goTo(i-1);};
  if(i<=0)back.style.visibility='hidden';
  var next=el('button','btn',i>=0&&FLOW[i+1]?('Next: '+FLOW[i+1].label+' →'):'Next →');
  next.onclick=function(){goTo(i+1);};
  if(i===FLOW.length-1)next.style.visibility='hidden';
  p.appendChild(back);p.appendChild(next);
});
document.querySelectorAll('[data-check]').forEach(function(host){
  var id=host.dataset.check,cp=CHECKPOINTS[id];
  var box=host.classList.contains('choices')?host:host.querySelector('.choices');
  var fb=host.classList.contains('choices')?host.parentElement.querySelector('.feedback'):host.querySelector('.feedback');
  var ord=order(cp.options.length);
  ord.forEach(function(realIdx,pos){
    var b=el('button','choice','<span class="mark">'+LETTERS[pos]+'</span>'+cp.options[realIdx]);
    b.onclick=function(){answer(realIdx);};
    box.appendChild(b);
  });
  /* These are retry-until-correct: a wrong pick shows a nudge and stays
     open for another try, so one slip never blocks a section from being
     marked complete. Only a correct answer locks the question and saves
     it — which is also what "done" in the sidebar is built from. */
  /* Draws the question as answered correctly: locks the choices and
     shows the explanation. Used both after a fresh correct pick and when
     a saved answer is put back on the page. */
  function showCorrect(){
    box.querySelectorAll('.choice').forEach(function(b,pos){
      b.disabled=true;b.classList.remove('wrong');
      if(ord[pos]===cp.answer)b.classList.add('right');
    });
    fb.className='feedback show';
    fb.innerHTML='<strong>That\u2019s it.</strong>'+cp.why;
  }
  /* A student's click. Only this saves and redraws the sidebar. */
  function answer(realIdx){
    if(realIdx===cp.answer){
      showCorrect();
      state.checks[id]=realIdx;saveState();paintNav();
    }else{
      box.querySelectorAll('.choice').forEach(function(b){b.classList.remove('right','wrong');});
      box.querySelectorAll('.choice')[ord.indexOf(realIdx)].classList.add('wrong');
      fb.className='feedback show miss';
      fb.innerHTML='<strong>Not quite — try again.</strong>';
    }
  }
  /* Restoring saved progress only draws. Nothing has changed, so there
     is nothing to save, and goTo() at the end of this file redraws the
     sidebar once for the whole page. Only correct answers are ever
     saved, so a saved pick that no longer matches the key (because the
     question was re-keyed in the bank) is simply left open for the
     student to answer again. */
  if(state.checks[id]===cp.answer)showCorrect();
});
/* ============================================================
   FLASHCARDS — the course deck plus the student's own cards
   The course deck is CARDS from the bank. Students can also write
   their own cards; those live in state.myCards (see storage.js), never
   in the bank file, so BankBridge can't touch them and they're saved
   with the rest of this student's progress. Everything below the card
   (the deck switch and the "make your own" form) is built here, so
   every companion page gets it without any change to its HTML.
   Student text is only ever placed with textContent, never innerHTML.
   ============================================================ */
/* FC_MAX_CARDS caps how many cards a student can make in one companion.
   Every companion shares the browser's storage (about 5 MB per site), so
   the cap keeps all ten companions' cards, at full length, well under a
   quarter of it and leaves room for quiz progress. */
var FC_MAX_FRONT=150,FC_MAX_BACK=400,FC_MAX_CARDS=200;
var fcIdx=0,fcCard=document.getElementById('fcCard'),fcDeck='all',fcList=[],fcEditId=null;
var fcSection=fcCard.closest('.card');
var fcMineTag=el('div','fc-mine','Your card');
var fcFrontBox=document.getElementById('fcFront').parentNode;
fcFrontBox.insertBefore(fcMineTag,fcFrontBox.firstChild);

/* Deck switch: All / Course cards / My cards */
var fcDecks=el('div','fc-decks');
fcDecks.setAttribute('role','group');fcDecks.setAttribute('aria-label','Which cards to study');
var fcDeckBtns={};
[['all','All cards'],['course','Course cards'],['mine','My cards']].forEach(function(d){
  var b=el('button','btn ghost fc-deck-btn');b.type='button';b.dataset.deck=d[0];b.dataset.label=d[1];
  b.onclick=function(){fcDeck=d[0];fcIdx=0;refreshDeck();};
  fcDeckBtns[d[0]]=b;fcDecks.appendChild(b);
});
fcSection.insertBefore(fcDecks,fcSection.querySelector('.fc-stage'));

/* "Make your own flashcard" form and the list of the student's cards */
var fcMake=el('div','fc-make');
fcMake.innerHTML=
  '<h3>Make your own flashcard</h3>'+
  '<p class="caption fc-make-intro">Writing a card is practice in itself: putting an idea into your own '+
  'words shows you whether you really understand it. Good cards ask one thing each, and the back should '+
  'be short enough to say out loud. Your cards are saved in this browser with the rest of your progress, '+
  'and you can also study them in the Study Hub\u2019s Flashcards, alongside cards from other topics. '+
  'You can make up to '+FC_MAX_CARDS+' cards per topic, and they are included when you download a backup from the Study Hub. In a private or incognito '+
  'window, everything is erased when you close it, so use a normal window for cards you want to keep.</p>'+
  (storageWorks?'':'<p class="fc-warn">This browser is not letting the page save (for example, Private '+
  'Browsing on an iPhone). You can still make cards, but they will disappear when you close this page.</p>')+
  '<label class="fc-label" for="fcNewFront">Front: a term or a question</label>'+
  '<textarea class="fc-input" id="fcNewFront" rows="2" maxlength="'+FC_MAX_FRONT+'" aria-describedby="fcFrontLeft"></textarea>'+
  '<div class="fc-left" id="fcFrontLeft"></div>'+
  '<label class="fc-label" for="fcNewBack">Back: the answer, in your own words</label>'+
  '<textarea class="fc-input" id="fcNewBack" rows="3" maxlength="'+FC_MAX_BACK+'" aria-describedby="fcBackLeft"></textarea>'+
  '<div class="fc-left" id="fcBackLeft"></div>'+
  '<div class="controls">'+
    '<button class="btn" type="button" id="fcAdd">Add card</button>'+
    '<button class="btn ghost" type="button" id="fcCancel" style="display:none">Cancel</button>'+
    '<span class="fc-msg" id="fcMsg" role="status" aria-live="polite"></span>'+
  '</div>'+
  '<h3 class="fc-mine-head" id="fcMineHead"></h3>'+
  '<ul class="fc-mylist" id="fcMyList"></ul>';
fcSection.appendChild(fcMake);
var fcInFront=document.getElementById('fcNewFront'),fcInBack=document.getElementById('fcNewBack');
var fcAddBtn=document.getElementById('fcAdd'),fcCancelBtn=document.getElementById('fcCancel');
var fcMsg=document.getElementById('fcMsg');
/* "23 / 150 characters" under each box, so the limit is never a surprise */
function paintLeft(input,id,max){
  var n=input.value.length,box=document.getElementById(id);
  box.textContent=n+' / '+max+' characters';
  box.classList.toggle('near',n>=max*0.9);
}
function paintCounters(){
  paintLeft(fcInFront,'fcFrontLeft',FC_MAX_FRONT);
  paintLeft(fcInBack,'fcBackLeft',FC_MAX_BACK);
}
fcInFront.oninput=paintCounters;fcInBack.oninput=paintCounters;
/* Turns "Add card" off once the student reaches the cap (editing still works) */
function paintAddState(){
  var full=fcEditId===null&&state.myCards.length>=FC_MAX_CARDS;
  fcAddBtn.disabled=full;
  if(full)say('You\u2019ve reached the limit of '+FC_MAX_CARDS+' cards for this topic. Delete one to add another.');
}

function buildDeck(){
  var mine=state.myCards.map(function(c){return {t:c.t,d:c.d,id:c.id,mine:true};});
  fcList=fcDeck==='course'?CARDS.slice():fcDeck==='mine'?mine:CARDS.concat(mine);
  if(fcIdx>=fcList.length)fcIdx=Math.max(0,fcList.length-1);
}
/* A flipped card waits 250 ms for the flip-back before its text changes.
   fcPaintSeq makes sure only the newest paint lands, so a quick double
   tap on Next (or a deck switch) can't leave an older card on screen. */
var fcPaintSeq=0;
/* Screen readers. The card is one button, and its name is whatever side
   is showing: the side turned away is hidden from screen readers
   (aria-hidden), so the answer is never read out before the flip.
   A hidden status line (fcLive) reads the newly shown side aloud after
   a flip, and the new prompt after Next or Previous. */
var fcFrontFace=fcCard.querySelector('.fc-front'),fcBackFace=fcCard.querySelector('.fc-back');
var fcLive=el('div','sr-only');fcLive.setAttribute('aria-live','polite');
fcCard.parentNode.appendChild(fcLive);
/* The page's old fixed label hid both sides from screen readers; the
   card's name now comes from the side on screen instead. */
fcCard.removeAttribute('aria-label');
var fcHowTo=el('span','sr-only',' (press Enter to flip)');
fcHowTo.id='fcHowTo';fcCard.parentNode.appendChild(fcHowTo);
fcCard.setAttribute('aria-describedby','fcHowTo');
var fcAnnounce=false;
function fcSay(msg){fcLive.textContent='';setTimeout(function(){fcLive.textContent=msg;},60);}
function fcSetFlipped(on){
  fcCard.classList.toggle('flipped',on);
  if(fcFrontFace)fcFrontFace.setAttribute('aria-hidden',on?'true':'false');
  if(fcBackFace)fcBackFace.setAttribute('aria-hidden',on?'false':'true');
}
function fcFlip(){
  var on=!fcCard.classList.contains('flipped');
  fcSetFlipped(on);
  fcSay((on?'Answer: ':'Prompt: ')+document.getElementById(on?'fcBack':'fcFront').textContent);
}
function paintCard(){
  var wasFlipped=fcCard.classList.contains('flipped');
  fcSetFlipped(false);
  var c=fcList[fcIdx],seq=++fcPaintSeq,say=fcAnnounce;fcAnnounce=false;
  setTimeout(function(){
    if(seq!==fcPaintSeq)return;
    document.getElementById('fcFront').textContent=c?c.t:'You haven’t made any cards yet';
    document.getElementById('fcBack').textContent=c?c.d:
      'Write one in “Make your own flashcard” below and it will show up here.';
    fcMineTag.style.display=(c&&c.mine)?'':'none';
    if(say&&c)fcSay('Card '+(fcIdx+1)+' of '+fcList.length+'. Prompt: '+c.t);
  },wasFlipped?250:0);
  document.getElementById('fcCount').textContent=fcList.length?'Card '+(fcIdx+1)+' of '+fcList.length:'No cards';
  document.getElementById('fcPrev').disabled=fcList.length<2;
  document.getElementById('fcNext').disabled=fcList.length<2;
}
function paintDeckButtons(){
  var n={all:CARDS.length+state.myCards.length,course:CARDS.length,mine:state.myCards.length};
  Object.keys(fcDeckBtns).forEach(function(k){
    var b=fcDeckBtns[k];
    b.textContent=b.dataset.label+' ('+n[k]+')';
    b.classList.toggle('on',k===fcDeck);
    b.setAttribute('aria-pressed',k===fcDeck?'true':'false');
  });
}
function paintMyList(){
  var list=document.getElementById('fcMyList');list.innerHTML='';
  document.getElementById('fcMineHead').textContent='Your cards ('+state.myCards.length+' of '+FC_MAX_CARDS+')';
  if(!state.myCards.length){
    list.appendChild(el('li','fc-empty','None yet. Cards you add will be listed here, where you can edit or delete them.'));
    return;
  }
  state.myCards.forEach(function(c){
    var li=el('li','fc-myitem'+(c.id===fcEditId?' editing':''));
    var txt=el('div','fc-mytext');
    txt.appendChild(el('div','fc-myfront')).textContent=c.t;
    txt.appendChild(el('div','fc-myback')).textContent=c.d;
    var acts=el('div','fc-myacts');
    var edit=el('button','btn ghost','Edit');edit.type='button';
    edit.setAttribute('aria-label','Edit card: '+c.t);
    edit.onclick=function(){startEdit(c.id);};
    var del=el('button','btn ghost fc-del','Delete');del.type='button';
    del.setAttribute('aria-label','Delete card: '+c.t);
    del.onclick=function(){deleteCard(c.id);};
    acts.appendChild(edit);acts.appendChild(del);
    li.appendChild(txt);li.appendChild(acts);list.appendChild(li);
  });
}
function refreshDeck(){buildDeck();paintDeckButtons();paintCard();paintMyList();paintCounters();paintAddState();}
function findMine(id){
  for(var i=0;i<state.myCards.length;i++){if(state.myCards[i].id===id)return i;}
  return -1;
}
function say(text){fcMsg.textContent=text;}
function resetForm(){
  fcEditId=null;fcInFront.value='';fcInBack.value='';
  fcAddBtn.textContent='Add card';fcCancelBtn.style.display='none';
  paintCounters();paintAddState();
}
function startEdit(id){
  var i=findMine(id);if(i<0)return;
  fcEditId=id;fcInFront.value=state.myCards[i].t;fcInBack.value=state.myCards[i].d;
  fcAddBtn.textContent='Save changes';fcCancelBtn.style.display='';fcAddBtn.disabled=false;
  say('');paintMyList();paintCounters();
  fcMake.scrollIntoView({behavior:'smooth',block:'start'});
  fcInFront.focus();
}
function deleteCard(id){
  var i=findMine(id);if(i<0)return;
  if(!window.confirm('Delete this card?\n\n'+state.myCards[i].t))return;
  state.myCards.splice(i,1);saveState();
  if(fcEditId===id)resetForm();
  say('Card deleted.');refreshDeck();
}
fcAddBtn.onclick=function(){
  var t=fcInFront.value.replace(/\s+/g,' ').trim().slice(0,FC_MAX_FRONT);
  var d=fcInBack.value.trim().slice(0,FC_MAX_BACK);
  if(!t||!d){
    say(!t&&!d?'Write something on both sides first.':!t?'The front is empty.':'The back is empty.');
    (!t?fcInFront:fcInBack).focus();
    return;
  }
  var id;
  if(fcEditId!==null&&findMine(fcEditId)>=0){
    id=fcEditId;var c=state.myCards[findMine(id)];c.t=t;c.d=d;
    say('Changes saved.');
  }else{
    if(state.myCards.length>=FC_MAX_CARDS){paintAddState();return;}
    id='my-'+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
    state.myCards.push({id:id,t:t,d:d});
    say('Card added. It’s now in your deck.');
  }
  saveState();resetForm();
  /* Show the card that was just written, so the student can check it. */
  if(fcDeck==='course')fcDeck='mine';
  buildDeck();
  for(var k=0;k<fcList.length;k++){if(fcList[k].id===id){fcIdx=k;break;}}
  paintDeckButtons();paintCard();paintMyList();paintAddState();
};
fcCancelBtn.onclick=function(){resetForm();say('');paintMyList();};

fcCard.onclick=fcFlip;
fcCard.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fcFlip();}};
document.getElementById('fcNext').onclick=function(){if(!fcList.length)return;fcIdx=(fcIdx+1)%fcList.length;fcAnnounce=true;paintCard();};
document.getElementById('fcPrev').onclick=function(){if(!fcList.length)return;fcIdx=(fcIdx-1+fcList.length)%fcList.length;fcAnnounce=true;paintCard();};
refreshDeck();
/* ------------------------------------------------------------
   QUIZ SAMPLING
   Module quizzes: every concept area the module's questions cover
   gets at least one question (when the quiz is long enough), so a
   module quiz can't quietly skip a whole area. Areas take turns in a
   random order, so the questions spread evenly across them.

   Final exam: the module-coverage rule. The companion promises "a
   mixed exam drawn from every module", so the questions are first
   shared out evenly across the modules, and FINAL_EXAM_MIX (the
   concept / application / integration mix) is then matched as
   closely as each module's questions allow. Within that, a concept
   area not yet on the exam is preferred, so areas are spread too.
   ------------------------------------------------------------ */
/* Graded module ids in the manifest (no landing pages, flashcards
   or the final exam itself). */
function gradedModuleIds(){
  var ids=[];
  if(typeof MANIFEST!=='undefined'&&MANIFEST&&MANIFEST.modules){
    MANIFEST.modules.forEach(function(m){if(m.id!=='final')ids.push(m.id);});
  }
  return ids;
}
/* Which module a question belongs to for the coverage rule. A few
   banks have exam-only questions (m:'final'); those count toward the
   module whose lesson teaches them. */
function moduleOfQ(q){
  var ids=gradedModuleIds();
  if(ids.indexOf(q.m)>-1)return q.m;
  var key=lessonFor(q),found=null;
  if(key&&typeof MANIFEST!=='undefined'){
    MANIFEST.modules.forEach(function(m){
      m.sections.forEach(function(s){if(s.key===key&&m.id!=='final')found=m.id;});
    });
  }
  return found||q.m;
}
/* n questions from list, taking turns across the groups that
   groupOf() puts them in, so each group gets one before any gets two. */
function sampleCovering(list,n,groupOf){
  var groups={},keys=[];
  shuffle(list).forEach(function(q){
    var g=groupOf(q);
    if(!groups[g]){groups[g]=[];keys.push(g);}
    groups[g].push(q);
  });
  var out=[],round=0,more=true;
  while(more&&out.length<n){
    more=false;
    for(var k=0;k<keys.length&&out.length<n;k++){
      var c=groups[keys[k]];
      if(c.length>round){out.push(c[round]);more=true;}
    }
    round++;
  }
  return shuffle(out);
}
function buildFinalSet(){
  var mix=(typeof FINAL_EXAM_MIX!=='undefined')?FINAL_EXAM_MIX:{concept:8,application:10,integration:7};
  var total=Object.keys(mix).reduce(function(s,k){return s+mix[k];},0);
  total=Math.min(total,POOL.length);
  var levelLeft={};Object.keys(mix).forEach(function(k){levelLeft[k]=mix[k];});
  /* 1. Group the questions by module. */
  var byMod={},mods=[];
  shuffle(POOL).forEach(function(q){
    var m=moduleOfQ(q);
    if(!byMod[m]){byMod[m]=[];mods.push(m);}
    byMod[m].push(q);
  });
  /* 2. Share the exam's length out evenly across the modules (a module
     with too few questions gives its spare share to the others). */
  var quota={},left=total,grew=true;
  mods.forEach(function(m){quota[m]=0;});
  while(left>0&&grew){
    grew=false;
    shuffle(mods).forEach(function(m){
      if(left>0&&quota[m]<byMod[m].length){quota[m]++;left--;grew=true;}
    });
  }
  /* 3. Fill each module's share one question at a time, taking turns,
     choosing the level the mix still needs most and then an area the
     exam doesn't have yet. */
  var picked=[],areaIn={},more=true;
  while(more){
    more=false;
    mods.forEach(function(m){
      if(quota[m]<=0)return;
      var c=byMod[m],best=-1,bestScore=-1;
      for(var i=0;i<c.length;i++){
        var s=Math.max(0,levelLeft[c[i].level]||0)*10+(areaIn[c[i].area]?0:5);
        if(s>bestScore){bestScore=s;best=i;}
      }
      if(best<0)return;
      var q=c.splice(best,1)[0];
      picked.push(q);quota[m]--;
      if(levelLeft[q.level]!==undefined)levelLeft[q.level]--;
      areaIn[q.area]=true;
      more=true;
    });
  }
  return shuffle(picked);
}
function buildSet(quizId){
  if(quizId==='final')return buildFinalSet();
  var n=(typeof MODULE_QUIZ_SIZE!=='undefined')?MODULE_QUIZ_SIZE:8;
  return sampleCovering(POOL.filter(function(q){return q.m===quizId;}),n,function(q){return q.area;});
}

/* ------------------------------------------------------------
   REVIEW QUEUE (state.review — see shared/storage.js)
   A concept area that is missed in any graded attempt goes on a
   saved queue, and it stays there until a LATER attempt answers every
   question it asks about that area correctly. A follow-up round that
   happens not to ask about a queued area leaves it pending and says
   so ("not yet reassessed") instead of quietly calling it fixed.
   ------------------------------------------------------------ */
function quizPool(quizId){
  return quizId==='final'?POOL:POOL.filter(function(q){return q.m===quizId;});
}
function areasOf(list){
  var out=[];
  list.forEach(function(q){if(q.area&&out.indexOf(q.area)===-1)out.push(q.area);});
  return out;
}
/* Queued areas, oldest first. With a quizId, only areas that quiz can
   ask about; without one, every queued area in this companion. Areas
   no longer in the bank at all are skipped so they can't get stuck. */
function reviewPendingFor(quizId){
  var q=state.review||{};
  var scope=areasOf(quizId?quizPool(quizId):POOL);
  return Object.keys(q).filter(function(a){return scope.indexOf(a)>-1;})
    .sort(function(a,b){return ((q[a]&&q[a].ts)||0)-((q[b]&&q[b].ts)||0);});
}
function seenQCount(id){return (state.seenQ&&state.seenQ[id])||0;}

/* Finds the hands-on part of a section (its activity, else its first
   checkpoint) so "Review next" can land the student right on it. */
function activityTarget(sectionEl){
  var zones='[data-zone], .dnd-slot, .baa-slot, .ord-item, .coord-slot, .seq-slot, [draggable="true"]';
  var cands=sectionEl.querySelectorAll(zones+', input, select, textarea, button:not(.choice)');
  for(var i=0;i<cands.length;i++){
    var c=cands[i];
    if(c.closest('.pager')||c.closest('.lock-card')||c.closest('[data-check]'))continue;
    return c.closest('.figure')||c.closest('.lab')||c.closest('.sim-wrap')||c.closest('.sim')||c;
  }
  return sectionEl.querySelector('[data-check]');
}
function goToActivity(key){
  var i=FLOW.findIndex(function(f){return f.key===key;});
  if(i<0)return;
  goTo(i);
  var sec=document.querySelector('.section[data-key="'+key+'"]');
  var t=sec&&activityTarget(sec);
  if(!t)return;
  setTimeout(function(){
    try{t.scrollIntoView({behavior:'smooth',block:'start'});}
    catch(e){try{t.scrollIntoView(true);}catch(e2){}}
  },80);
}
function sectionLabelFor(key){
  var f=FLOW.find(function(x){return x.key===key;});
  return f?f.label:null;
}
/* The lessons to practice for one queued concept area. The review
   queue remembers which questions were missed (state.review[a].ids),
   so a broad area that spans several lessons sends the student to the
   lesson(s) that teach the questions they actually missed, not just
   the area's general lesson. Falls back to the area's lesson. */
function lessonsForArea(a){
  var keys=[],r=state.review&&state.review[a];
  if(r&&r.ids&&r.ids.length){
    r.ids.forEach(function(id){
      var q=POOL.find(function(x){return x.id===id;});
      var k=q?lessonFor(q):null;
      if(k&&keys.indexOf(k)===-1&&sectionLabelFor(k))keys.push(k);
    });
  }
  if(!keys.length){
    var k2=(typeof AREA_SECTION!=='undefined'&&AREA_SECTION)?AREA_SECTION[a]:null;
    if(k2&&sectionLabelFor(k2))keys.push(k2);
  }
  return keys;
}
/* Lesson keys ('' for none) of the questions still pending in one
   queued area. Empty when the entry has no ids (older saved progress). */
function pendingLessons(a){
  var r=state.review&&state.review[a],out=[];
  if(!r||!Array.isArray(r.ids))return out;
  r.ids.forEach(function(id){
    var q=POOL.find(function(x){return x.id===id;});
    var k=q?(lessonFor(q)||''):null;
    if(k!==null&&out.indexOf(k)===-1)out.push(k);
  });
  return out;
}
/* A button that opens one lesson, scrolled to its activity. */
function lessonButton(key,cls){
  var b=el('button','btn ghost '+(cls||'rn-go'),'Open “'+sectionLabelFor(key)+'”');
  b.type='button';
  b.onclick=function(){goToActivity(key);};
  return b;
}
/* "Review next" list: one row per queued concept, with a button for
   each lesson that teaches what was missed. */
function reviewNextEl(areas){
  var box=el('div','review-next');
  box.appendChild(el('div','review-next-h','<strong>Review next: '+areas.length+' concept'+(areas.length===1?'':'s')+'</strong>'));
  areas.forEach(function(a){
    var row=el('div','review-next-row','<span class="rn-area">'+a+'</span>');
    lessonsForArea(a).forEach(function(key){row.appendChild(lessonButton(key));});
    box.appendChild(row);
  });
  return box;
}
function plural(n,one,many){return n+' '+(n===1?one:many);}

var QUIZ_STRIPS=[];
document.querySelectorAll('.quiz-body').forEach(function(body){
  var quizId=body.dataset.quiz;
  var sec=body.closest('.section');
  var resultCard=sec.querySelector('.q-result');
  var warn=sec.querySelector('.q-warn');
  var submitBtn=sec.querySelector('.q-submit');
  var submitLabel=submitBtn.innerHTML;
  var questions=[],picks=[],orders=[],mode='normal',heading=null,targets=[],graded=false;

  /* ---- three separate indicators above the quiz ----
     Practice completed (submitted at least once, at any score — a 0%
     submission still counts), assessment result (best and latest
     score), and review pending (concepts still on the review queue). */
  var strip=el('div','q-status');
  body.parentNode.insertBefore(strip,body);
  function paintStrip(){
    var best=state.best[quizId],last=state.last?state.last[quizId]:undefined;
    var pending=reviewPendingFor(quizId);
    var done=best!==undefined;
    strip.innerHTML='';
    var row=el('div','q-ind-row');
    row.appendChild(el('div','q-ind'+(done?' ok':''),
      '<span class="q-ind-k">Practice</span><span class="q-ind-v">'+(done?'Completed':'Not yet submitted')+'</span>'));
    row.appendChild(el('div','q-ind'+(done?' ok':''),
      '<span class="q-ind-k">Assessment result</span><span class="q-ind-v">'+
      (done?('Best '+best+'%'+(last!==undefined&&last!==best?' · last '+last+'%':'')):'No score yet')+'</span>'));
    row.appendChild(el('div','q-ind'+(pending.length?' warn':(done?' ok':'')),
      '<span class="q-ind-k">Review</span><span class="q-ind-v">'+
      (pending.length?plural(pending.length,'concept','concepts')+' pending':'Nothing pending')+'</span>'));
    strip.appendChild(row);
    if(pending.length){
      var det=el('details','q-review-det');
      det.appendChild(el('summary',null,'Show the concepts to review'));
      det.appendChild(reviewNextEl(pending));
      var tb=el('button','btn ghost','Start a targeted round on these');
      tb.type='button';tb.style.marginTop='10px';
      tb.onclick=function(){
        var started=!graded&&picks.some(function(p){return p!==null;});
        if(started&&!confirm('Replace the quiz you have started with a targeted round?'))return;
        startMastery(reviewPendingFor(quizId));
      };
      det.appendChild(tb);
      strip.appendChild(det);
    }
  }
  QUIZ_STRIPS.push(paintStrip);

  /* ---- saving an unfinished attempt (state.inprogress) ---- */
  function saveProgress(){
    if(!state.inprogress||typeof state.inprogress!=='object')state.inprogress={};
    state.inprogress[quizId]={ids:questions.map(function(q){return q.id;}),orders:orders,
      picks:picks,mode:mode,heading:heading,targets:targets};
    saveState();
  }
  function clearProgress(){
    if(state.inprogress&&state.inprogress[quizId]){delete state.inprogress[quizId];saveState();}
  }

  function render(list,head,opts){
    opts=opts||{};
    questions=list;heading=head||null;mode=opts.mode||'normal';
    targets=opts.targets?opts.targets.slice():reviewPendingFor(quizId);
    picks=opts.picks?opts.picks.slice():new Array(list.length).fill(null);
    orders=[];graded=false;
    submitBtn.disabled=false;submitBtn.innerHTML=submitLabel;
    body.innerHTML='';
    if(heading)body.appendChild(el('h3',null,heading));
    if(opts.restored&&picks.some(function(p){return p!==null;})){
      body.appendChild(el('p','caption q-restored','Picked up where you left off. Your answers so far were saved.'));
    }
    list.forEach(function(q,i){
      var ord=(opts.orders&&opts.orders[i])?opts.orders[i]:order(q.options.length);orders.push(ord);
      var wrap=el('div','q');
      wrap.id='qjump-'+quizId+'-'+i;
      wrap.appendChild(el('div','q-num','Question '+(i+1)+' of '+list.length+
        '<span class="q-level">'+q.level+'</span>'));
      var stemId=wrap.id+'-stem';
      var stem=el('p','q-stem',q.stem);stem.id=stemId;
      wrap.appendChild(stem);
      /* The answers behave like radio buttons, the same pattern as the
         Study Hub's exam: screen readers hear which one is chosen, Tab
         enters the set once, and the arrow keys move between answers.
         A tap, Enter or Space chooses one. */
      var box=el('div','choices');
      box.setAttribute('role','radiogroup');
      box.setAttribute('aria-labelledby',stemId);
      var btns=[];
      function choose(realIdx,focus){
        if(graded)return;
        picks[i]=realIdx;
        btns.forEach(function(x,pos){
          var on=ord[pos]===realIdx;
          x.classList.toggle('picked',on);
          x.setAttribute('aria-checked',on?'true':'false');
          x.tabIndex=on?0:-1;
          if(on&&focus){try{x.focus();}catch(e){}}
        });
        wrap.classList.remove('q-missing');
        saveProgress();
      }
      var hasPick=ord.indexOf(picks[i])>-1;
      ord.forEach(function(realIdx,pos){
        var on=picks[i]===realIdx;
        var b=el('button','choice'+(on?' picked':''),'<span class="mark" aria-hidden="true">'+LETTERS[pos]+'</span>'+q.options[realIdx]);
        b.type='button';
        b.setAttribute('role','radio');
        b.setAttribute('aria-checked',on?'true':'false');
        b.tabIndex=(on||(!hasPick&&pos===0))?0:-1;
        b.onclick=function(){choose(realIdx,false);};
        b.onkeydown=function(e){
          var step=(e.key==='ArrowDown'||e.key==='ArrowRight')?1:(e.key==='ArrowUp'||e.key==='ArrowLeft')?-1:0;
          if(!step||graded)return;
          e.preventDefault();
          choose(ord[(pos+step+ord.length)%ord.length],true);
        };
        btns.push(b);box.appendChild(b);
      });
      wrap.appendChild(box);wrap.appendChild(el('div','feedback'));
      body.appendChild(wrap);
    });
    resultCard.classList.add('hidden');resultCard.innerHTML='';warn.textContent='';
    /* A brand-new set replaces any older unfinished attempt; it is only
       saved again once the student actually picks an answer. */
    if(!opts.restored)clearProgress();
  }

  /* Rebuilds an unfinished attempt saved before a refresh. Returns
     false (so a fresh set is drawn) if anything about it no longer
     matches the bank, e.g. a question was edited out. */
  function restore(){
    var s=state.inprogress&&state.inprogress[quizId];
    if(!s||!s.ids||!s.ids.length||!s.orders||!s.picks)return false;
    if(s.orders.length!==s.ids.length||s.picks.length!==s.ids.length)return false;
    var list=[];
    for(var i=0;i<s.ids.length;i++){
      var q=POOL.find(function(x){return x.id===s.ids[i];});
      var o=s.orders[i],p=s.picks[i];
      if(!q||!o||o.length!==q.options.length)return false;
      if(p!==null&&(typeof p!=='number'||p<0||p>=q.options.length))return false;
      list.push(q);
    }
    render(list,s.heading,{mode:s.mode==='mastery'?'mastery':'normal',targets:s.targets||[],
      picks:s.picks,orders:s.orders,restored:true});
    return true;
  }

  function grade(){
    /* An attempt is graded exactly once. A second tap on Submit (or a
       double tap on a phone) used to re-count every answer into the
       concept stats and add a second Flag button to every question. */
    if(graded)return;
    var qWraps=body.querySelectorAll('.q');
    var missingIdx=[];
    picks.forEach(function(p,i){if(p===null)missingIdx.push(i);});
    qWraps.forEach(function(wrap,i){wrap.classList.toggle('q-missing',missingIdx.indexOf(i)>-1);});
    if(missingIdx.length>0){
      var n=missingIdx.length;
      warn.textContent=n+' question'+(n>1?'s still need':' still needs')+' an answer.';
      var first=qWraps[missingIdx[0]];
      first.setAttribute('tabindex','-1');
      try{first.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
      try{first.focus();}catch(e){}
      return;
    }
    graded=true;
    submitBtn.disabled=true;submitBtn.innerHTML='Submitted';
    warn.textContent='';
    var byArea={},correct=0,missed=[],missedIds={};
    if(!state.seenQ||typeof state.seenQ!=='object')state.seenQ={};
    qWraps.forEach(function(wrap,i){
      var q=questions[i],right=(picks[i]===q.answer);
      if(right)correct++;
      else{
        missed.push({num:i+1,area:q.area,stem:q.stem,id:wrap.id});
        (missedIds[q.area]=missedIds[q.area]||[]).push(q.id);
      }
      if(!byArea[q.area])byArea[q.area]={got:0,total:0};
      byArea[q.area].total++;if(right)byArea[q.area].got++;
      state.seenQ[q.id]=seenQCount(q.id)+1;
      /* Grading says which answer was yours and which is correct in
         words as well as color, so it reads the same in grayscale and
         to a screen reader. */
      wrap.querySelectorAll('.choice').forEach(function(b,pos){
        b.disabled=true;b.classList.remove('picked');
        var real=orders[i][pos],tag=null;
        if(real===q.answer){b.classList.add('right');tag=real===picks[i]?'Your answer · correct':'Correct answer';}
        else if(real===picks[i]){b.classList.add('wrong');tag='Your answer';}
        if(tag)b.appendChild(el('span','ans-tag',tag));
      });
      var fb=wrap.querySelector('.feedback');
      fb.className='feedback show'+(right?'':' miss');
      fb.innerHTML='<strong>'+(right?'Correct.':'Not quite. The correct answer is marked above.')+'</strong>'+q.why;
      /* Flagging is offered only once an answer has been graded and its
         explanation is on screen, so it is a considered "come back to
         this", not a distraction mid-quiz. Flags are stored per question
         id in state.flags and read by the hub's Flagged questions list. */
      if(!state.flags)state.flags={};
      var flagBtn=el('button','btn ghost q-flag'+(state.flags[q.id]?' on':''),
        state.flags[q.id]?'★ Flagged for review':'☆ Flag for review');
      flagBtn.style.marginTop='12px';
      flagBtn.setAttribute('aria-pressed',state.flags[q.id]?'true':'false');
      flagBtn.onclick=function(){
        if(state.flags[q.id]){delete state.flags[q.id];}
        else{state.flags[q.id]=Date.now();}
        saveState();
        var on=!!state.flags[q.id];
        flagBtn.className='btn ghost q-flag'+(on?' on':'');
        flagBtn.innerHTML=on?'★ Flagged for review':'☆ Flag for review';
        flagBtn.setAttribute('aria-pressed',on?'true':'false');
      };
      wrap.appendChild(flagBtn);
      /* A missed question links straight to the lesson that teaches it. */
      var lesson=right?null:lessonFor(q);
      if(lesson&&sectionLabelFor(lesson)){
        var lb=lessonButton(lesson,'q-lesson');
        lb.style.marginTop='12px';lb.style.marginLeft='8px';
        lb.innerHTML='Practice this: “'+sectionLabelFor(lesson)+'” &rarr;';
        wrap.appendChild(lb);
      }
    });
    var pct=Math.round(correct/questions.length*100);
    /* Persist this attempt's real per-area right/wrong, on every
       submission — a retake or a mastery round included, not only a
       new personal best — since each is genuine evidence about
       specific concepts even when the overall score doesn't improve.
       This is what lets the hub's weaknessMap() work from actual
       question-level evidence instead of spreading this quiz's one
       overall score across every area it happens to touch. */
    if(!state.areaStats)state.areaStats={};
    Object.keys(byArea).forEach(function(a){
      var b=byArea[a];
      var s=state.areaStats[a]||(state.areaStats[a]={asked:0,right:0,lastAcc:null,lastTs:0});
      s.asked+=b.total;s.right+=b.got;
      s.lastAcc=b.got/b.total;s.lastTs=Date.now();
    });
    /* Review queue, kept per LESSON inside each concept area. A broad
       area can span several lessons (e.g. Phosphorylation and
       Glycosylation), so a missed question stays queued until a later
       attempt answers every question it asks from that same lesson
       correctly. A right answer about one lesson no longer clears a
       miss about another. An area leaves the queue once none of its
       missed questions is still pending. Older saved entries without
       question ids are treated at the area level, as before. */
    if(!state.review||typeof state.review!=='object')state.review={};
    var byLesson={};   /* area -> lesson key -> {got,total} for this attempt */
    questions.forEach(function(q,i){
      var L=lessonFor(q)||'',A=byLesson[q.area]||(byLesson[q.area]={});
      var b=A[L]||(A[L]={got:0,total:0});
      b.total++;if(picks[i]===q.answer)b.got++;
    });
    var hadMiss={};
    Object.keys(byArea).forEach(function(a){
      var b=byArea[a],prev=state.review[a];
      var prevIds=(prev&&Array.isArray(prev.ids))?prev.ids:[];
      var now=missedIds[a]||[];
      hadMiss[a]=now.length>0;
      if(!prev||!prevIds.length){
        if(b.got===b.total){delete state.review[a];}
        else{state.review[a]={ts:(prev&&prev.ts)||Date.now(),quiz:quizId,ids:now.slice()};}
        return;
      }
      var keep=prevIds.filter(function(id){
        if(now.indexOf(id)>-1)return false;   /* re-added below */
        var q=POOL.find(function(x){return x.id===id;});
        if(!q)return false;                   /* retired from the bank */
        var s2=byLesson[a]&&byLesson[a][lessonFor(q)||''];
        return !(s2&&s2.got===s2.total);      /* still pending unless its lesson was cleared */
      });
      var ids=keep.concat(now);
      if(!ids.length){delete state.review[a];}
      else{state.review[a]={ts:prev.ts||Date.now(),quiz:quizId,ids:ids};}
    });
    /* How the concepts that were already queued when this attempt began
       came out: cleared, missed again, or still waiting on a lesson
       this attempt didn't ask about. */
    var outcome={improved:[],still:[],notYet:[]};
    targets.forEach(function(a){
      if(!state.review[a])outcome.improved.push(a);
      else if(hadMiss[a])outcome.still.push(a);
      else outcome.notYet.push(a);
    });
    if(state.inprogress)delete state.inprogress[quizId];
    if(mode==='normal'){
      if(!state.last||typeof state.last!=='object')state.last={};
      state.last[quizId]=pct;
      if(state.best[quizId]===undefined||pct>state.best[quizId])state.best[quizId]=pct;
    }
    saveState();paintNav();
    /* Which of this quiz's concept areas this attempt actually asked
       about. A targeted round only sets out to cover the review list,
       so it is not held to the whole quiz's areas. */
    var scope=mode==='mastery'?Object.keys(byArea):areasOf(quizPool(quizId));
    var notAsked=scope.filter(function(a){return !byArea[a];});
    showResult(pct,correct,byArea,missed,outcome,{scope:scope,notAsked:notAsked});
  }

  /* Scrolls straight to a specific graded question and gives it a brief
     highlight pulse, so clicking a row in the "Questions to review" list
     actually lands the student on that question instead of leaving them
     to scroll and hunt for it. */
  function jumpToMissed(id){
    var target=document.getElementById(id);
    if(!target)return;
    target.scrollIntoView({behavior:'smooth',block:'center'});
    target.classList.remove('q-jumped');
    void target.offsetWidth; /* restart the animation if clicked twice */
    target.classList.add('q-jumped');
  }

  /* "Enzyme basics", "A and B", "A, B and C" */
  function listJoin(a){
    return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
  }
  function showResult(pct,correct,byArea,missed,outcome,cover){
    resultCard.classList.remove('hidden');resultCard.innerHTML='';
    var asked=Object.keys(byArea).length,notAsked=cover.notAsked;
    var hero=el('div','score-hero');
    hero.appendChild(el('div','big',pct+'%'));
    /* Say exactly what this attempt assessed: e.g. "8 of 8 correct
       across 3 of 4 concept areas. Enzyme basics was not asked about
       this time." A perfect score never implies untested areas were
       checked. */
    var line='<strong>'+correct+' of '+questions.length+' correct</strong>'+
      (notAsked.length?' across '+asked+' of '+cover.scope.length+' concept areas':
        asked===1?' on '+Object.keys(byArea)[0]:
        ' across '+(mode==='mastery'?'':'all ')+asked+' concept areas')+'.';
    hero.appendChild(el('div','q-coverage',line));
    if(notAsked.length){
      hero.appendChild(el('p','q-not-asked',listJoin(notAsked)+' '+(notAsked.length===1?'was':'were')+
        ' not asked about this time, so this score says nothing about '+(notAsked.length===1?'it':'them')+
        '. Retake for a fresh set of questions.'));
    }
    hero.appendChild(el('p',null,
      pct>=88?(notAsked.length?'Strong on the areas this attempt asked about.':'Strong command of this material.'):
      pct>=63?'A solid foundation with a few gaps worth closing.':
              'Worth another pass through the sections before moving on.'));
    resultCard.appendChild(hero);

    /* Report on the concepts that were on the review list going in.
       "Improved" needs a correct answer on that concept in this attempt;
       a concept this attempt didn't ask about is never counted as fixed. */
    var nT=outcome.improved.length+outcome.still.length+outcome.notYet.length;
    if(nT){
      var parts=[];
      if(outcome.improved.length)parts.push(plural(outcome.improved.length,'concept','concepts')+' improved');
      if(outcome.still.length)parts.push(outcome.still.length+' still '+(outcome.still.length===1?'needs':'need')+' practice');
      if(outcome.notYet.length)parts.push(outcome.notYet.length+' not yet reassessed');
      var oc=el('div','review-outcome','<strong>From your review list:</strong> '+parts.join('; ')+'.');
      var detail=[];
      if(outcome.still.length)detail.push('Still needs practice: '+outcome.still.join(', ')+'.');
      if(outcome.notYet.length)detail.push('Still pending, because this round did not ask about the lesson you missed: '+outcome.notYet.join(', ')+'.');
      if(detail.length)oc.appendChild(el('div','review-outcome-detail',detail.join(' ')));
      resultCard.appendChild(oc);
    }

    if(missed&&missed.length){
      resultCard.appendChild(el('h3',null,'Questions to review ('+missed.length+')'));
      var ml=el('div','missed-list');
      missed.forEach(function(m){
        var row=el('button','missed-row');
        row.type='button';
        row.title=m.stem;
        row.innerHTML='<span class="missed-num">Q'+m.num+'</span>'+
          '<span class="missed-stem">'+m.stem+'</span>'+
          '<span class="missed-area">'+m.area+'</span>'+
          '<span class="missed-arrow">Review &darr;</span>';
        row.onclick=function(){jumpToMissed(m.id);};
        ml.appendChild(row);
      });
      resultCard.appendChild(ml);
    }

    resultCard.appendChild(el('h3',null,'Mastery by concept area'));
    var bd=el('div','bd');
    Object.keys(byArea).forEach(function(area){
      var a=byArea[area],p=Math.round(a.got/a.total*100);
      var label=p===100?'Strong':(p>=50?'Developing':'Needs review');
      var cls=p===100?'s-strong':(p>=50?'s-dev':'s-review');
      var color=p===100?'#2FA97A':(p>=50?'#E0A73C':'#D4536B');
      bd.appendChild(el('div','bd-row',
        '<span class="bd-name">'+area+'</span>'+
        '<span class="bd-bar"><span class="bd-fill" style="width:'+p+'%;background:'+color+'"></span></span>'+
        '<span class="bd-state '+cls+'">'+label+' · '+a.got+'/'+a.total+'</span>'));
    });
    notAsked.forEach(function(area){
      bd.appendChild(el('div','bd-row bd-not-asked',
        '<span class="bd-name">'+area+'</span>'+
        '<span class="bd-bar"></span>'+
        '<span class="bd-state">Not asked this time</span>'));
    });
    resultCard.appendChild(bd);

    var pending=reviewPendingFor(quizId);
    if(!pending.length){
      var ns=el('div','next-step');
      ns.innerHTML='<strong>Nothing is waiting on your review list.</strong> '+
        (notAsked.length?'Every concept area this attempt asked about was answered correctly. '+
          listJoin(notAsked)+' '+(notAsked.length===1?'was':'were')+' not asked, so '+
          (notAsked.length===1?'it has':'they have')+' not been checked yet.':
          (mode==='mastery'?'Every concept area this round asked about was answered correctly.':
            'Every concept area this quiz covers was asked about, and each was answered correctly.'));
      resultCard.appendChild(ns);
    }else{
      resultCard.appendChild(reviewNextEl(pending));
      var mb=el('button','btn','Practice the concepts on your review list ('+pending.length+')');
      mb.style.marginTop='16px';
      mb.onclick=function(){startMastery(reviewPendingFor(quizId));};
      resultCard.appendChild(mb);
    }
    resultCard.scrollIntoView({behavior:'smooth',block:'start'});
  }

  /* A targeted round asks about EVERY concept on the review list (at
     least one question each), preferring questions not on screen right
     now and then the ones this student has been graded on least. */
  function startMastery(areas){
    if(!areas.length)return;
    var onScreen=questions.slice();
    function rank(list){
      return shuffle(list).sort(function(a,b){
        var sa=onScreen.indexOf(a)>-1?1:0,sb=onScreen.indexOf(b)>-1?1:0;
        if(sa!==sb)return sa-sb;
        return seenQCount(a.id)-seenQCount(b.id);
      });
    }
    /* Within each area, questions from the lessons still pending come
       first, and a different question from that lesson is preferred to
       the one that was missed (rank() puts the least-seen first). */
    var byA={};
    areas.forEach(function(a){
      var pend=pendingLessons(a);
      var list=rank(POOL.filter(function(q){return q.area===a;}));
      if(pend.length){
        var hit=list.filter(function(q){return pend.indexOf(lessonFor(q)||'')>-1;});
        list=hit.concat(list.filter(function(q){return hit.indexOf(q)===-1;}));
      }
      byA[a]=list;
    });
    var size=Math.max(areas.length,8),set=[],round=0,more=true;
    while(more&&set.length<size){
      more=false;
      for(var k=0;k<areas.length&&set.length<size;k++){
        var c=byA[areas[k]];
        if(c.length>round){set.push(c[round]);more=true;}
      }
      round++;
    }
    if(!set.length)return;
    render(shuffle(set),'Targeted round · '+set.length+' questions on '+plural(areas.length,'concept','concepts')+
      ' from your review list',{mode:'mastery',targets:areas});
    paintStrip();
    try{body.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){}
  }

  submitBtn.onclick=grade;
  sec.querySelector('.q-retake').onclick=function(){render(buildSet(quizId));
    window.scrollTo({top:0,behavior:'smooth'});};
  if(!restore())render(buildSet(quizId));
  paintStrip();
});
document.getElementById('resetBtn').onclick=function(){
  if(!confirm('Clear all saved progress on this device? This cannot be undone.'))return;
  try{if(storageWorks){localStorage.removeItem(KEY);}else{delete memory[KEY];}}catch(e){}
  location.reload();
};

/* Module landing-page checklist rows navigate like any other nav item. */
document.querySelectorAll('.home-item[data-goto]').forEach(function(btn){
  btn.onclick=function(){goTo(FLOW.findIndex(function(f){return f.key===btn.dataset.goto;}));};
});
var jumpFlash=document.getElementById('jumpFlash');
if(jumpFlash){jumpFlash.onclick=function(){goTo(FLOW.findIndex(function(f){return f.key==='flashcards';}));};}

goTo(resolveStartSection());
if(!storageWorks){
  document.getElementById('topMeta').textContent=
    (typeof TOPIC_TITLE!=='undefined'?TOPIC_TITLE:'This companion')+
    ' · This browser is blocking saved progress, so this session will not be remembered.';
}
