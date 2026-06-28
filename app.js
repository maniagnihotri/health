/* Knee Recovery Tracker - all data + logic */
'use strict';

// ============================================================
// CONFIG
// ============================================================
const START_DATE_KEY = 'kr_start_date';
const PROGRAM_WEEKS = 12;

function getStartDate(){
  let s = localStorage.getItem(START_DATE_KEY);
  if(!s){
    const today = new Date();
    today.setHours(0,0,0,0);
    s = today.toISOString().slice(0,10);
    localStorage.setItem(START_DATE_KEY, s);
  }
  return new Date(s);
}
function dayDiff(a,b){return Math.floor((a-b)/86400000)}
function todayISO(){const d=new Date();d.setHours(0,0,0,0);return d.toISOString().slice(0,10)}
function currentWeek(){
  const w = Math.floor(dayDiff(new Date(), getStartDate())/7)+1;
  return Math.max(1, Math.min(PROGRAM_WEEKS, w));
}
function currentDayOfWeek(){return new Date().getDay()} // 0=Sun

function storageGet(k,d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch{return d}}
function storageSet(k,v){localStorage.setItem(k, JSON.stringify(v))}

function ytSearch(q){return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`}
function imgSearch(q){return `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`}

// ============================================================
// EXERCISE LIBRARY
// ============================================================
const EX = {
  quadset:{name:'Quad Sets (Isometric)', area:'Quad activation',
    how:'Sit/lie with leg straight. Press the back of your knee firmly into the floor by tightening the front-thigh (quad) muscle. Hold 5 sec, relax.',
    cues:'Push knee down, NOT up. You should see the kneecap glide upward. No movement at the hip.',
    img:'quadriceps set exercise rehab', vid:'quad set exercise after ACL surgery physio'},

  slr:{name:'Straight Leg Raise (SLR)', area:'Quad / hip flexor',
    how:'Lie on back, opposite leg bent. Tighten quad of straight leg first, lift leg ~30cm, hold 2s, lower slowly.',
    cues:'Knee must stay LOCKED straight. If it bends or hyperextends, lower the leg.',
    img:'straight leg raise exercise', vid:'straight leg raise ACL rehab'},

  heelslide:{name:'Heel Slides', area:'Knee flexion ROM',
    how:'Lie on back. Slowly slide the heel toward your butt, bending the knee. Hold 3s, slide back to straight.',
    cues:'Use a towel under heel to reduce friction. No pain - only mild stretch.',
    img:'heel slide knee exercise', vid:'heel slides ACL rehab'},

  glutebridge:{name:'Glute Bridge (Two Leg)', area:'Glutes / posterior chain',
    how:'Lie on back, knees bent, feet flat. Squeeze glutes and lift hips until shoulder-knee is one line. Hold 2s, lower.',
    cues:'Drive through HEELS. Squeeze glutes hard. Don\'t arch the lower back.',
    img:'glute bridge exercise', vid:'glute bridge correct form'},

  bridge_march:{name:'Bridge March', area:'Glutes + core stability',
    how:'In bridge position (hips up), slowly lift one knee toward chest, hold 2s, return. Alternate legs.',
    cues:'Hips must stay LEVEL - don\'t let the loaded side drop.',
    img:'glute bridge march exercise', vid:'glute bridge march'},

  clamshell:{name:'Clamshell', area:'Glute medius (hip stabilizer)',
    how:'Lie on side, knees bent ~45°, heels together. Keep heels touching and rotate top knee open like a clamshell. Lower slow.',
    cues:'Don\'t let the pelvis roll back - top hip stays stacked over bottom.',
    img:'clamshell exercise hip', vid:'clamshell exercise correct form'},

  sideleg:{name:'Side-lying Leg Raise', area:'Glute medius',
    how:'Lie on side, bottom leg bent. Lift top leg straight up to ~30°, toes slightly down. Hold 1s, lower slow.',
    cues:'Lead with the HEEL, not the toes. No hip hike.',
    img:'side lying leg raise', vid:'side lying hip abduction'},

  calf2:{name:'Calf Raises (Two Leg)', area:'Calf + ankle',
    how:'Stand near wall for balance. Rise onto balls of feet, hold 2s at top, lower slow over 3 sec.',
    cues:'Equal weight on both feet. Don\'t roll to the outside.',
    img:'two leg calf raise', vid:'calf raise exercise'},

  calf1:{name:'Single Leg Calf Raise', area:'Calf strength + asymmetry',
    how:'Stand on one foot near wall. Rise up, hold 1s, lower slow over 3 sec.',
    cues:'Aim for SAME height/reps on both sides. Track the weaker side.',
    img:'single leg calf raise', vid:'single leg calf raise'},

  wallsit:{name:'Wall Sit', area:'Quad endurance',
    how:'Back against wall, slide down till knees at ~60° (NOT 90° yet). Hold.',
    cues:'Knees over (not past) toes. Equal weight both legs. Push through HEELS.',
    img:'wall sit exercise', vid:'wall sit knee rehab'},

  minisquat:{name:'Mini Squat (0-45°)', area:'Quad / hip',
    how:'Stand feet shoulder-width. Squat to ~45° knee bend (partial), pause 1s, stand.',
    cues:'Knees track over middle toe. Don\'t cave in. Weight in mid-foot/heel.',
    img:'mini squat partial squat', vid:'mini squat ACL rehab'},

  squat_bw:{name:'Bodyweight Squat (full)', area:'Quad / glute / hip',
    how:'Feet shoulder-width, toes slightly out. Squat as deep as comfortable (aim parallel), stand.',
    cues:'Chest up. Knees track toes. Push the floor away with both feet evenly.',
    img:'bodyweight squat proper form', vid:'bodyweight squat form'},

  stepup_low:{name:'Step-up (Low ~15cm)', area:'Single leg strength',
    how:'Place left foot on step. Drive through left heel to stand fully on step. Lower slow.',
    cues:'Don\'t push off the trailing foot. Knee tracks straight over second toe.',
    img:'step up exercise low box', vid:'step up exercise rehab'},

  stepup_mid:{name:'Step-up (Mid ~25cm)', area:'Single leg strength',
    how:'As above on a knee-height step or stair. 3s up, 3s down.',
    cues:'No knee wobble. If knee caves inward, lower the step.',
    img:'step up exercise', vid:'step up exercise progression'},

  stepdown:{name:'Lateral Step-Down (Eccentric)', area:'Quad + knee control',
    how:'Stand on step, one foot hanging off side. Slowly (4s) bend standing knee till opposite heel taps floor, drive back up.',
    cues:'KEY exercise for your stair issue. Knee must NOT cave inward.',
    img:'lateral step down exercise', vid:'step down exercise ACL knee'},

  stepdown_fwd:{name:'Forward Step-Down', area:'Quad eccentric / stair control',
    how:'Stand on step facing forward. Slowly lower opposite heel to the floor in front, then drive back up.',
    cues:'CRITICAL for normalizing stair descent. Go slow on the way down.',
    img:'forward step down exercise', vid:'forward step down rehab'},

  hamcurl:{name:'Standing Hamstring Curl', area:'Hamstring',
    how:'Hold a chair. Bend one knee, bringing heel toward butt. Squeeze hamstring 1s, lower slow.',
    cues:'Keep thighs parallel. Don\'t swing.',
    img:'standing hamstring curl', vid:'standing hamstring curl'},

  lunge_static:{name:'Static Lunge (partial)', area:'Quad / glute single leg',
    how:'Split stance, front foot forward. Lower back knee toward floor to comfortable range, drive up.',
    cues:'Front knee tracks over second toe. Most weight on front heel.',
    img:'static lunge', vid:'static lunge proper form'},

  lunge_rev:{name:'Reverse Lunge', area:'Quad / glute',
    how:'Stand tall. Step BACK with one leg, lower back knee toward floor, push through front heel to stand.',
    cues:'Easier on the knee than forward lunge. Torso upright.',
    img:'reverse lunge', vid:'reverse lunge form'},

  lunge_walk:{name:'Walking Lunge', area:'Quad / glute dynamic',
    how:'Step forward into lunge, lower, then step the back foot through into next lunge.',
    cues:'Long stride. Front knee over ankle, not past toes.',
    img:'walking lunge exercise', vid:'walking lunge form'},

  bulgarian:{name:'Bulgarian Split Squat', area:'Single leg quad/glute',
    how:'Back foot on couch/chair behind you. Lower front knee toward floor, drive back up.',
    cues:'Most weight on FRONT leg. Front knee can travel slightly past toes - that\'s fine here.',
    img:'bulgarian split squat', vid:'bulgarian split squat form'},

  sldl:{name:'Single Leg RDL (Romanian Deadlift)', area:'Hamstring / glute / balance',
    how:'Stand on one leg. Hinge at hip, lower torso while back leg lifts behind you. Return.',
    cues:'Standing knee STAYS slightly soft (not locked). Hold a chair if needed.',
    img:'single leg romanian deadlift', vid:'single leg RDL form'},

  single_squat:{name:'Assisted Single Leg Squat', area:'Quad single leg max',
    how:'Hold TRX/door handle/chair. Stand on one leg, squat down as far as control allows, stand.',
    cues:'Use arms as little as possible - just for balance. No knee cave.',
    img:'assisted single leg squat', vid:'assisted pistol squat'},

  balance:{name:'Single Leg Balance', area:'Proprioception',
    how:'Stand on one leg, hands on hips. Hold steady. Progress: eyes closed, then on cushion.',
    cues:'Knee soft. Tripod foot (big toe, little toe, heel) firmly down.',
    img:'single leg balance exercise', vid:'single leg balance proprioception'},

  bosu:{name:'Wobble / Cushion Balance', area:'Proprioception advanced',
    how:'Single leg stand on a cushion/folded pillow/wobble board. Hold 30s.',
    cues:'Small ankle adjustments are normal. Keep knee soft.',
    img:'bosu balance single leg', vid:'wobble board balance training'},

  plank:{name:'Plank', area:'Core',
    how:'Forearm plank. Body in straight line from heels to head. Squeeze glutes + brace abs.',
    cues:'Hips don\'t sag or pike up. Breathe.',
    img:'forearm plank exercise', vid:'plank proper form'},

  sideplank:{name:'Side Plank', area:'Lateral core / hip',
    how:'On forearm, body sideways, hips lifted. Hold.',
    cues:'Hips high. If too hard, drop the bottom knee.',
    img:'side plank exercise', vid:'side plank form'},

  deadbug:{name:'Dead Bug', area:'Core anti-extension',
    how:'Lie on back, arms up, knees over hips. Lower opposite arm + leg slowly, return.',
    cues:'Lower back STAYS pressed to floor. Move slow.',
    img:'dead bug exercise', vid:'dead bug exercise form'},

  // Plyometric / running prep
  squat_jump:{name:'Squat Jump (Low)', area:'Power introduction',
    how:'Mini squat, then jump 5-10cm off floor. LAND soft on bent knees.',
    cues:'Landing is more important than jump. Knees track toes. STOP if any pain.',
    img:'squat jump exercise', vid:'squat jump landing mechanics'},

  box_jump:{name:'Low Box Jump (15cm)', area:'Power + landing',
    how:'Stand in front of low step. Swing arms, jump up, land softly on top.',
    cues:'STEP down off box (don\'t jump down). Smooth quiet landings.',
    img:'low box jump', vid:'box jump landing technique'},

  skater:{name:'Skater Hop (slow)', area:'Lateral power, single leg',
    how:'Stand on one leg. Hop sideways, land on the other leg, stick the landing 2s.',
    cues:'Land soft, knee over toes. Quality > distance.',
    img:'skater hop exercise', vid:'skater hops single leg'},

  lateral_bound:{name:'Lateral Bound', area:'Power & control lateral',
    how:'Like skater but more distance + power. Stick each landing.',
    cues:'STICK the landing - no extra hops.',
    img:'lateral bound exercise', vid:'lateral bound jump'},

  bound:{name:'Forward Bounding', area:'Running power',
    how:'Exaggerated running strides - leap forward off one leg, land on opposite, repeat.',
    cues:'Quality of landings. Start slow, build up.',
    img:'forward bounding drill', vid:'bounding drill running'},

  a_skip:{name:'A-Skip Drill', area:'Running form',
    how:'Skip forward driving knee up to hip height, opposite arm forward.',
    cues:'Tall posture. Stay on balls of feet.',
    img:'A skip running drill', vid:'A skip running drill'},

  b_skip:{name:'B-Skip Drill', area:'Running form (hamstring)',
    how:'Like A-skip but after lifting knee, kick lower leg out and pull down through.',
    cues:'Active "claw" of foot toward ground.',
    img:'B skip running drill', vid:'B skip drill technique'},

  walk_jog:{name:'Walk-Jog Intervals', area:'Return to running',
    how:'Alternate 1 min easy jog with 2 min brisk walk. Repeat 6-8 cycles.',
    cues:'STOP if you limp or feel knee pain. Stay on level surface.',
    img:'walk run intervals beginner', vid:'walk jog program return to running'},

  jog_cont:{name:'Continuous Easy Jog', area:'Running endurance',
    how:'Easy conversational pace. Start with the duration in the plan. Add 1 min per session.',
    cues:'Form first. If you start limping, walk it out.',
    img:'easy jogging form', vid:'easy run form beginner'},

  agility:{name:'Agility Ladder / Cone Drills', area:'Quickness + control',
    how:'Use chalk lines or a ladder. In-in-out-out, lateral shuffle, etc. 30s on / 30s off.',
    cues:'Quick feet, knees soft.',
    img:'agility ladder drills', vid:'agility ladder beginner drills'},

  // Mobility / daily
  hamstretch:{name:'Hamstring Stretch', area:'Mobility',
    how:'Lie on back, loop towel around foot, straighten leg up till stretch. Hold 30s/side.',
    cues:'Knee straight. Stretch in hamstring, not behind knee.',
    img:'hamstring stretch towel', vid:'hamstring stretch supine'},

  quadstretch:{name:'Quad Stretch', area:'Mobility',
    how:'Stand, hold one ankle behind you, gently pull heel toward butt. Hold 30s/side.',
    cues:'Knees together, hips forward, no back arch.',
    img:'standing quad stretch', vid:'quad stretch standing'},

  calfstretch:{name:'Calf Stretch (Wall)', area:'Mobility',
    how:'Lunge stance against wall, back leg straight, heel down. Hold 30s/side.',
    cues:'Do twice: once knee straight, once knee bent (for soleus).',
    img:'wall calf stretch', vid:'calf stretch wall'},

  hipflex:{name:'Hip Flexor Stretch', area:'Mobility',
    how:'Half-kneel position, squeeze glute of back leg, gently push hips forward. Hold 30s/side.',
    cues:'No arching the lower back. Feel stretch in front of hip.',
    img:'hip flexor stretch kneeling', vid:'hip flexor stretch kneeling'},

  pigeon:{name:'Figure-4 / Pigeon Stretch', area:'Glute mobility',
    how:'Lie on back, cross right ankle on left knee, pull left thigh in. Hold 30s/side.',
    cues:'Feel stretch in outer/back hip of crossed leg.',
    img:'figure 4 stretch glute', vid:'figure 4 stretch'},
};


// ============================================================
// 12-WEEK PROGRESSION (PHASES)
// ============================================================
const PHASES = [
  { weeks:[1,2], title:'Phase 1 - Reactivate & Re-pattern',
    why:'You\'ve been irregular for a year. We rebuild the quad-glute connection that\'s gone quiet (this is what causes the limp & jerky step-down). Everything is low-load and pain-free.',
    flags:['NO pain during or after','Clicking may stay - we\'ll improve it via stronger quads','Stop if knee swells'],
    dayA:[
      {ex:'quadset', sets:3, reps:'10 × 5s hold'},
      {ex:'slr', sets:3, reps:'12 each leg'},
      {ex:'glutebridge', sets:3, reps:'12'},
      {ex:'clamshell', sets:3, reps:'15 each side'},
      {ex:'calf2', sets:3, reps:'15'},
      {ex:'wallsit', sets:3, reps:'20s hold @ 60°'},
    ],
    dayB:[
      {ex:'heelslide', sets:3, reps:'12 each leg'},
      {ex:'sideleg', sets:3, reps:'12 each side'},
      {ex:'bridge_march', sets:3, reps:'10 (5/side)'},
      {ex:'balance', sets:3, reps:'30s each leg'},
      {ex:'calf2', sets:3, reps:'15'},
      {ex:'plank', sets:3, reps:'20s hold'},
    ]
  },
  { weeks:[3,4], title:'Phase 2 - Build Base Strength',
    why:'Add partial squats, low step-ups and isolated hamstring work. Goal: comfortable mini-squats and start loading the left leg single-sidedly.',
    flags:['Knee tracks over 2nd toe','Symmetry matters more than weight','Add 1 rep/week if easy'],
    dayA:[
      {ex:'minisquat', sets:3, reps:'12'},
      {ex:'stepup_low', sets:3, reps:'10 each leg'},
      {ex:'lunge_static', sets:3, reps:'8 each leg (partial)'},
      {ex:'hamcurl', sets:3, reps:'12 each leg'},
      {ex:'clamshell', sets:3, reps:'15 each side'},
      {ex:'calf1', sets:3, reps:'10 each leg'},
    ],
    dayB:[
      {ex:'glutebridge', sets:3, reps:'15'},
      {ex:'bridge_march', sets:3, reps:'12 (6/side)'},
      {ex:'sideleg', sets:3, reps:'15 each side'},
      {ex:'balance', sets:3, reps:'45s each leg'},
      {ex:'wallsit', sets:3, reps:'30s @ 70°'},
      {ex:'deadbug', sets:3, reps:'10'},
    ]
  },
  { weeks:[5,6], title:'Phase 3 - Progressive Loading',
    why:'Real squats, reverse lunges, and the KEY exercises for your stair issue: lateral & forward step-downs. By end of phase, descending stairs should feel smoother.',
    flags:['Step-down eccentric must be SLOW (4 sec down)','OK to feel muscle fatigue, NOT joint pain','Hold light dumbbells (2-3 kg) if exercises feel easy'],
    dayA:[
      {ex:'squat_bw', sets:3, reps:'12'},
      {ex:'lunge_rev', sets:3, reps:'10 each leg'},
      {ex:'stepup_mid', sets:3, reps:'12 each leg'},
      {ex:'sldl', sets:3, reps:'10 each leg (assisted)'},
      {ex:'calf1', sets:3, reps:'12 each leg'},
      {ex:'plank', sets:3, reps:'30s'},
    ],
    dayB:[
      {ex:'stepdown', sets:3, reps:'8 each leg (4s down)'},
      {ex:'stepdown_fwd', sets:3, reps:'8 each leg (4s down)'},
      {ex:'bosu', sets:3, reps:'30s each leg'},
      {ex:'hamcurl', sets:3, reps:'15 each leg'},
      {ex:'sideleg', sets:3, reps:'15 each side'},
      {ex:'deadbug', sets:3, reps:'12'},
    ]
  },
  { weeks:[7,8], title:'Phase 4 - Single-Leg Power & Control',
    why:'Single-leg dominant work to wipe out the left-vs-right asymmetry. Introduce gentle low jumps to prime the leg for running.',
    flags:['Land SOFT with bent knees','Quality > reps - stop a set if form breaks','Add light DBs if comfortable'],
    dayA:[
      {ex:'bulgarian', sets:3, reps:'8 each leg'},
      {ex:'stepdown_fwd', sets:3, reps:'10 each leg'},
      {ex:'single_squat', sets:3, reps:'6 each leg (assisted)'},
      {ex:'sldl', sets:3, reps:'10 each leg'},
      {ex:'calf1', sets:3, reps:'15 each leg'},
      {ex:'sideplank', sets:3, reps:'20s each side'},
    ],
    dayB:[
      {ex:'squat_jump', sets:3, reps:'8 (low, soft landing)'},
      {ex:'box_jump', sets:3, reps:'6 (low box)'},
      {ex:'skater', sets:3, reps:'8 each side (stick land)'},
      {ex:'lunge_rev', sets:3, reps:'12 each leg'},
      {ex:'bosu', sets:3, reps:'45s each leg'},
      {ex:'deadbug', sets:3, reps:'12'},
    ]
  },
  { weeks:[9,10], title:'Phase 5 - Running Prep',
    why:'Drills + walk-jog intervals. By end you should jog ~10 min continuously pain-free.',
    flags:['Walk-jog on flat surface (track / treadmill)','STOP and walk if limp appears','Rest day if any next-day swelling'],
    dayA:[
      {ex:'walk_jog', sets:1, reps:'6 cycles (1 min jog / 2 min walk)'},
      {ex:'a_skip', sets:3, reps:'20m each'},
      {ex:'b_skip', sets:3, reps:'20m each'},
      {ex:'bulgarian', sets:3, reps:'10 each leg'},
      {ex:'plank', sets:3, reps:'40s'},
    ],
    dayB:[
      {ex:'squat_bw', sets:3, reps:'15'},
      {ex:'single_squat', sets:3, reps:'6 each leg'},
      {ex:'sldl', sets:3, reps:'12 each leg'},
      {ex:'lateral_bound', sets:3, reps:'6 each side'},
      {ex:'bound', sets:3, reps:'10 m'},
      {ex:'sideplank', sets:3, reps:'30s each side'},
    ]
  },
  { weeks:[11,12], title:'Phase 6 - Return to Running',
    why:'Continuous easy jog + agility. Goal: 15-min jog without limping, normal stair descent, no clicking concern.',
    flags:['Run 3 days/week, never back-to-back','Strength on non-run days','If limping persists at 12 weeks, see physio'],
    dayA:[
      {ex:'jog_cont', sets:1, reps:'Start 8 min, add 1 min/session'},
      {ex:'agility', sets:3, reps:'30s on / 30s off'},
      {ex:'bulgarian', sets:3, reps:'10 each leg'},
      {ex:'sldl', sets:3, reps:'12 each leg'},
      {ex:'plank', sets:3, reps:'45s'},
    ],
    dayB:[
      {ex:'squat_bw', sets:4, reps:'12 (hold 2kg DBs if easy)'},
      {ex:'lunge_walk', sets:3, reps:'10 each leg'},
      {ex:'stepdown_fwd', sets:3, reps:'12 each leg'},
      {ex:'lateral_bound', sets:3, reps:'8 each side'},
      {ex:'sideplank', sets:3, reps:'40s each side'},
      {ex:'deadbug', sets:3, reps:'12'},
    ]
  }
];

const MOBILITY = [
  {ex:'hamstretch', sets:1, reps:'30s × 2 each leg'},
  {ex:'quadstretch', sets:1, reps:'30s × 2 each leg'},
  {ex:'calfstretch', sets:1, reps:'30s × 2 each leg'},
  {ex:'hipflex', sets:1, reps:'30s × 2 each leg'},
  {ex:'pigeon', sets:1, reps:'30s × 2 each leg'},
];

// Weekly day pattern: 0=Sun ... 6=Sat
const WEEKLY_PLAN = {
  0:{type:'rest',  label:'Rest + Mobility',  desc:'Mobility routine + 30 min easy walk.'},
  1:{type:'A',     label:'Strength Day A',    desc:'Main session 5:15-6:00 PM.'},
  2:{type:'B',     label:'Strength Day B',    desc:'Main session 5:15-6:00 PM.'},
  3:{type:'A',     label:'Strength Day A',    desc:'Main session 5:15-6:00 PM.'},
  4:{type:'B',     label:'Strength Day B',    desc:'Main session 5:15-6:00 PM.'},
  5:{type:'A',     label:'Strength Day A',    desc:'Main session 5:15-6:00 PM.'},
  6:{type:'walk',  label:'Long Walk Day',     desc:'45-60 min brisk walk + mobility.'},
};


// ============================================================
// DIET - 7-day rotation. Vegetarian + dairy + eggs.
// 73 kg @ 157 cm @ 40F => target ~1500-1600 kcal/day, protein 80-90g, deficit ~400-500 kcal.
// ============================================================
const DIET = [
  { day:'Monday',
    earlyMorning:{time:'7:00 AM', name:'Wake / Pre-thyroid', items:'Warm water + lemon (no sugar). Thyroid tablet on empty stomach, then 30 min gap before tea/food.', note:'No coffee, no milk for 30 min after thyroid.'},
    breakfast:{time:'8:45 AM (office)', name:'Breakfast', items:'2 idli + sambar + ½ ladle coconut chutney + 1 boiled egg (whole) + 1 cup tea (1 tsp sugar max).', note:'Skip the chutney if it looks oily.'},
    midMorning:{time:'10:30 AM', name:'Mid-morning fruit', items:'1 bowl muskmelon (~150g) + a few cucumber sticks.', note:'Fruits before 12 - skip the post-12 juices (sugar bomb).'},
    lunch:{time:'1:00 PM', name:'Lunch - OPTION A (Indian)', items:'1 katori dal + 2 chapati + 1 katori paneer sabji + big bowl salad (cucumber+tomato+onion+chickpeas) + ½ glass buttermilk.', note:'Tip: ask kitchen for chapati without ghee on top. Have salad first.'},
    snack:{time:'4:30 PM', name:'Evening snack (home)', items:'1 cup green tea + roasted chana (handful) OR 1 boiled egg.', note:''},
    dinner:{time:'8:00 PM', name:'Dinner', items:'2 besan chilla (with onion+capsicum+coriander) + green chutney + 1 katori curd.', note:'Light, high-protein, finish 1 hr before meetings.'},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'Take as prescribed, with a sip of water.', note:''}
  },
  { day:'Tuesday',
    earlyMorning:{time:'7:00 AM', name:'Wake / Pre-thyroid', items:'Warm water + lemon. Thyroid tablet. 30 min gap.', note:''},
    breakfast:{time:'8:45 AM', name:'Breakfast', items:'3 idli + sambar (skip extra chutney) + 2 egg whites (skip yolk in summer) + tea.', note:'In winter you can have 1 whole egg + 1 white.'},
    midMorning:{time:'10:30 AM', name:'Mid-morning fruit', items:'1 small apple + 4-5 almonds.', note:''},
    lunch:{time:'1:00 PM', name:'Lunch - OPTION B (combo)', items:'Paneer + quinoa + sauteed veg bowl. Ask for LESS mayo (1 tsp), prefer olive-oil-based dressing. + lemon water + side salad.', note:'Skip the mayo entirely twice a week.'},
    snack:{time:'4:30 PM', name:'Evening snack', items:'1 cup masala chai (no sugar) + 1 multigrain Marie biscuit or 8 roasted peanuts.', note:''},
    dinner:{time:'8:00 PM', name:'Dinner', items:'Vegetable upma (1 medium bowl) with peas+carrot+beans + 1 katori curd.', note:'Use minimal ghee in tempering.'},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
  { day:'Wednesday',
    earlyMorning:{time:'7:00 AM', name:'Wake', items:'Warm water + lemon. Thyroid tablet.', note:''},
    breakfast:{time:'8:45 AM', name:'Breakfast', items:'2 idli + sambar + 1 whole egg omelette (½ tsp oil) + tea.', note:''},
    midMorning:{time:'10:30 AM', name:'Mid-morning fruit', items:'2 slices watermelon + 1 small guava.', note:'High water, low calories - great for summer.'},
    lunch:{time:'1:00 PM', name:'Lunch - OPTION A', items:'1 katori dal + 2 chapati + mixed veg/paneer sabji + salad (focus on beetroot+cucumber+tomato today) + ½ glass buttermilk.', note:''},
    snack:{time:'4:30 PM', name:'Evening snack', items:'Green tea + 1 cucumber + carrot sticks with hummus (2 tbsp) if available.', note:''},
    dinner:{time:'8:00 PM', name:'Dinner', items:'1 multigrain paratha (½ tsp ghee) + paneer bhurji (50g paneer) + curd.', note:''},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
  { day:'Thursday',
    earlyMorning:{time:'7:00 AM', name:'Wake', items:'Warm water + lemon. Thyroid tablet.', note:''},
    breakfast:{time:'8:45 AM', name:'Breakfast', items:'2 idli + sambar + 2 egg whites + 1 yolk + tea.', note:''},
    midMorning:{time:'10:30 AM', name:'Mid-morning fruit', items:'1 bowl muskmelon + walnut (1 whole).', note:''},
    lunch:{time:'1:00 PM', name:'Lunch - OPTION B', items:'Quinoa + paneer + veg bowl. Sauce: salsa or yogurt-mint dressing (skip mayo). Large salad on side.', note:'This option has better protein:carb ratio - prefer 3x a week.'},
    snack:{time:'4:30 PM', name:'Evening snack', items:'Chai (no sugar) + roasted makhana (1 cup).', note:''},
    dinner:{time:'8:00 PM', name:'Dinner', items:'Vegetable poha (with peanuts, peas, onion) + curd. Skip jalebi/sweet on side.', note:'Add lemon for vitamin C.'},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
  { day:'Friday',
    earlyMorning:{time:'7:00 AM', name:'Wake', items:'Warm water + lemon. Thyroid tablet.', note:''},
    breakfast:{time:'8:45 AM', name:'Breakfast', items:'2 idli + sambar + 1 boiled egg + tea.', note:''},
    midMorning:{time:'10:30 AM', name:'Mid-morning fruit', items:'1 apple + 1 small guava.', note:''},
    lunch:{time:'1:00 PM', name:'Lunch - OPTION A', items:'Dal + 2 chapati + paneer sabji + salad (chickpea-rich today for protein) + buttermilk.', note:''},
    snack:{time:'4:30 PM', name:'Evening snack', items:'Green tea + handful sprouts (moong) + chopped onion+lemon.', note:''},
    dinner:{time:'8:00 PM', name:'Dinner', items:'2 multigrain roti + omelette (1 whole egg + veg) + curd.', note:'Winter: 2 whole eggs OK.'},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
  { day:'Saturday',
    earlyMorning:{time:'7:30 AM', name:'Wake', items:'Warm water + lemon. Thyroid tablet.', note:''},
    breakfast:{time:'9:30 AM (home)', name:'Breakfast', items:'Vegetable namkeen sewai (1 bowl) + 1 boiled egg + tea.', note:'Use whole-wheat sewai if available.'},
    midMorning:{time:'11:30 AM', name:'Mid-morning', items:'Cucumber+tomato salad with chaat masala + lemon + 4 almonds.', note:''},
    lunch:{time:'1:30 PM', name:'Lunch (home)', items:'Cook a dal + 1 chapati + brown rice (½ katori) + sabji + salad + buttermilk.', note:'Home cooking - control oil (1 tsp/sabji).'},
    snack:{time:'5:00 PM', name:'Post-workout snack', items:'1 banana + 1 cup curd OR 1 boiled egg + 1 toast (multigrain).', note:'Protein within 1 hr of strength session.'},
    dinner:{time:'8:00 PM', name:'Dinner', items:'1 stuffed paratha (paneer/methi, ½ tsp ghee) + curd + onion salad.', note:''},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
  { day:'Sunday',
    earlyMorning:{time:'7:30 AM', name:'Wake', items:'Warm water + lemon. Thyroid tablet.', note:''},
    breakfast:{time:'9:30 AM', name:'Breakfast', items:'2 vegetable chilla (besan + spinach + onion) + green chutney + tea.', note:''},
    midMorning:{time:'11:30 AM', name:'Mid-morning', items:'1 bowl fruit chaat (apple + guava + muskmelon + chaat masala).', note:''},
    lunch:{time:'1:30 PM', name:'Lunch (home)', items:'1 katori dal + 1 chapati + 1 katori rajma/chana + sauteed veg + cucumber raita.', note:'Cheat-meal friendly day - one indulgence allowed.'},
    snack:{time:'5:00 PM', name:'Evening snack', items:'Masala chai + 1 small bowl bhel (skip sev) OR a slice of melon.', note:''},
    dinner:{time:'8:00 PM', name:'Dinner (light)', items:'2 boiled eggs + 1 multigrain toast + sauteed mushroom/spinach.', note:'Or veg soup + 1 paneer chilla.'},
    nightMeds:{time:'9:00 PM', name:'Sugar tablet', items:'As prescribed.', note:''}
  },
];

const DIET_NOTES = [
  'Daily water target: 2.5-3.0 L. Sip during meetings.',
  'Whole eggs: 1/day in summer (Apr-Sep), 2/day in winter (Oct-Mar). Use egg whites freely.',
  'Coffee/tea: max 2 cups/day, max 1 tsp sugar each.',
  'Pick OPTION A on heavy training days (Mon/Wed/Fri) - needs more carbs. OPTION B on lighter days.',
  'Always: salad first → protein second → carbs last. Stretches the meal, blunts glucose spike.',
  'No fruit juices (high sugar, low fiber). If thirsty after 12pm: buttermilk or lemon water.',
  'NO khichdi - rotation respects this.',
  'After night meetings: only warm water or chamomile tea. No snacking after 9 PM.',
];

// ============================================================
// DAILY CHECKLIST - meds + non-exercise items (exercise auto-added)
// ============================================================
const MEDS = [
  {id:'thyroid', label:'Thyroid tablet', sub:'7:00 AM • empty stomach, 30 min before tea/food', icon:'💊'},
  {id:'bp',      label:'BP tablet (after breakfast)', sub:'~9:00 AM • after idli/eggs', icon:'❤️'},
  {id:'sugar',   label:'Sugar tablet (evening)', sub:'~9:00 PM • with sip of water', icon:'🩸'},
];
const HABITS = [
  {id:'water',    label:'Water 2.5-3 L', sub:'Track sips through the day', icon:'💧'},
  {id:'mobility', label:'Daily mobility (5 stretches)', sub:'8-10 min, after office or before bed', icon:'🧘'},
  {id:'walk_mtg', label:'Walk during 9-11 PM meetings', sub:'Target 3000+ steps during calls', icon:'🚶'},
  {id:'sleep',    label:'Lights out by 11:45 PM', sub:'7 hrs minimum', icon:'😴'},
];

// ============================================================
// STATE
// ============================================================
const state = {
  selectedWeek: currentWeek(),
  selectedDay:  currentDayOfWeek(),
  dietDay:      currentDayOfWeek() === 0 ? 6 : currentDayOfWeek() - 1, // map Mon->0
};

// ============================================================
// HELPERS
// ============================================================
function exCard(item){
  const e = EX[item.ex];
  if(!e) return '';
  return `<div class="exercise">
    <div class="head">
      <div>
        <div class="name">${e.name}</div>
        <small class="pill cool">${e.area}</small>
      </div>
      <div class="sets">${item.sets} × ${item.reps}</div>
    </div>
    <div class="how"><b>How:</b> ${e.how}</div>
    <div class="how"><b>Cues:</b> ${e.cues}</div>
    <div class="links">
      <a href="${ytSearch(e.vid)}" target="_blank">▶ Watch video</a>
      <a href="${imgSearch(e.img)}" target="_blank">🖼 See images</a>
    </div>
  </div>`;
}

function checkRow(id, label, sub, dateKey){
  const done = (storageGet('kr_check_'+dateKey, {})[id]) === true;
  return `<label class="check ${done?'done':''}" data-id="${id}" data-date="${dateKey}">
    <input type="checkbox" ${done?'checked':''} />
    <div><div class="label">${label}</div><span class="sub">${sub||''}</span></div>
  </label>`;
}

function toggleCheck(id, dateKey){
  const k = 'kr_check_'+dateKey;
  const o = storageGet(k, {});
  o[id] = !o[id];
  storageSet(k, o);
}

function setActiveTab(tab){
  document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active', t.dataset.tab===tab));
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active', v.id===tab));
  const r = renderers[tab]; if(r) r();
}

// ============================================================
// RENDERERS
// ============================================================
const renderers = {};

renderers.today = function(){
  const week = currentWeek();
  const dow = currentDayOfWeek();
  const plan = WEEKLY_PLAN[dow];
  const phase = phaseForWeek(week);
  const date = todayISO();
  const dietDay = dow === 0 ? 6 : dow - 1;
  const diet = DIET[dietDay];

  // gather exercise list for today
  let exList = [];
  if(plan.type==='A') exList = phase.dayA;
  else if(plan.type==='B') exList = phase.dayB;
  else if(plan.type==='walk') exList = phase.dayA.slice(0,3);

  // checklist items
  const exItems = exList.map((it,i)=>({id:'ex_'+it.ex, label:EX[it.ex]?.name||it.ex, sub:`${it.sets} × ${it.reps}`}));
  const mobilityItem = {id:'mobility', label:'Mobility - 5 stretches', sub:'8-10 min'};
  const walkItem     = {id:'walk_long', label:'45-60 min brisk walk', sub:''};

  // streak
  let streak = 0;
  for(let i=0;i<60;i++){
    const d = new Date(); d.setDate(d.getDate()-i);
    const key = d.toISOString().slice(0,10);
    const o = storageGet('kr_check_'+key, {});
    if(o.thyroid && o.bp && o.sugar) streak++; else break;
  }

  document.getElementById('weekBadge').textContent =
    `Week ${week} of ${PROGRAM_WEEKS} • ${phase.title.split(' - ')[0]} • ${plan.label}`;

  document.getElementById('today').innerHTML = `
    <div class="card">
      <div class="row spread">
        <div>
          <h2>Today - ${new Date().toLocaleDateString('en-IN',{weekday:'long', day:'numeric', month:'short'})}</h2>
          <p><span class="pill good">Week ${week}</span> <span class="pill cool">${phase.title}</span> <span class="pill warm">${plan.label}</span></p>
        </div>
        <div class="streak">🔥 ${streak}-day med streak</div>
      </div>
      <p style="color:var(--mute);margin-top:8px">${plan.desc}</p>
    </div>

    <div class="grid g2">
      <div class="card">
        <h3>💊 Medicines</h3>
        ${MEDS.map(m=>checkRow(m.id, m.icon+' '+m.label, m.sub, date)).join('')}
      </div>
      <div class="card">
        <h3>✅ Habits</h3>
        ${HABITS.map(h=>checkRow(h.id, h.icon+' '+h.label, h.sub, date)).join('')}
      </div>
    </div>

    <div class="card">
      <h3>🏋️ Today's Exercise Session - ${plan.label}</h3>
      <p style="color:var(--mute);font-size:13px">5:15-6:00 PM. Warm up 5 min (march on spot + arm swings) → main work → cool down with mobility.</p>
      ${plan.type==='rest'
        ? '<div class="note">Rest day. Do mobility only + a relaxed family walk. Recovery = progress.</div>'
        : plan.type==='walk'
          ? '<div class="note">Walk-priority day. Do a 45-60 min brisk walk + the 3 listed exercises lightly.</div>'
          : ''
      }
      ${exItems.length ? exItems.map(it=>checkRow(it.id, '🦵 '+it.label, it.sub, date)).join('') : ''}
      ${checkRow(mobilityItem.id, '🧘 '+mobilityItem.label, mobilityItem.sub, date)}
      ${plan.type==='walk' ? checkRow(walkItem.id, '🚶 '+walkItem.label, walkItem.sub, date) : ''}
      <div style="margin-top:10px"><button class="ghost" id="seeExBtn">See full exercise demos →</button></div>
    </div>

    <div class="card">
      <h3>🍽 Today's Meals (${diet.day})</h3>
      ${['earlyMorning','breakfast','midMorning','lunch','snack','dinner','nightMeds'].map(k=>{
        const m=diet[k]; if(!m) return '';
        return `<div class="meal">
          <span class="time">${m.time}</span>
          <div class="name">${m.name}</div>
          <div class="items">${m.items}</div>
          ${m.note?`<div class="note">${m.note}</div>`:''}
        </div>`;
      }).join('')}
    </div>
  `;

  document.querySelectorAll('#today .check').forEach(el=>{
    el.addEventListener('click', e=>{
      e.preventDefault();
      const id = el.dataset.id;
      const dk = el.dataset.date;
      toggleCheck(id, dk);
      renderers.today();
    });
  });
  document.getElementById('seeExBtn')?.addEventListener('click', ()=>setActiveTab('exercises'));
};

renderers.exercises = function(){
  const w = state.selectedWeek;
  const phase = phaseForWeek(w);

  const weekBtns = Array.from({length:PROGRAM_WEEKS},(_,i)=>i+1)
    .map(n=>`<button data-w="${n}" class="${n===w?'active':''}">W${n}</button>`).join('');

  const dayBtns = ['A','B','Mobility'].map(d=>
    `<button data-d="${d}" class="${state.selectedDayLabel===d?'active':''}">Day ${d}</button>`
  ).join('');
  if(!state.selectedDayLabel) state.selectedDayLabel='A';

  let list;
  if(state.selectedDayLabel==='A') list = phase.dayA;
  else if(state.selectedDayLabel==='B') list = phase.dayB;
  else list = MOBILITY;

  document.getElementById('exercises').innerHTML = `
    <div class="card">
      <h2>Exercise Plan</h2>
      <div class="weekpicker">${weekBtns}</div>
      <p><span class="pill good">${phase.title}</span></p>
      <p style="color:var(--mute)">${phase.why}</p>
      <div class="warn"><b>Watch for:</b><ul class="tight">${phase.flags.map(f=>`<li>${f}</li>`).join('')}</ul></div>
      <div class="day-tabs">${dayBtns}</div>
    </div>
    <div class="card sub">
      <h3>${state.selectedDayLabel==='Mobility' ? 'Daily Mobility (do every day)' : 'Strength - Day '+state.selectedDayLabel}</h3>
      ${list.map(exCard).join('')}
    </div>
    <div class="card">
      <h4>Warm-up (always, 5 min)</h4>
      <ul class="tight">
        <li>1 min march on the spot</li>
        <li>20 arm swings / 20 leg swings each side</li>
        <li>10 mini squats + 10 heel raises</li>
        <li>30s slow knee-to-chest hold each leg</li>
      </ul>
      <h4>Cool-down (always, 5 min)</h4>
      <ul class="tight">
        <li>Do the 5-stretch mobility routine (or 3 of them)</li>
        <li>Ice the knee 10 min only if it feels warm/swollen</li>
      </ul>
    </div>
  `;

  document.querySelectorAll('#exercises .weekpicker button').forEach(b=>{
    b.addEventListener('click', ()=>{ state.selectedWeek=+b.dataset.w; renderers.exercises(); });
  });
  document.querySelectorAll('#exercises .day-tabs button').forEach(b=>{
    b.addEventListener('click', ()=>{ state.selectedDayLabel=b.dataset.d; renderers.exercises(); });
  });
};

renderers.diet = function(){
  const dayBtns = DIET.map((d,i)=>
    `<button data-i="${i}" class="${i===state.dietDay?'active':''}">${d.day.slice(0,3)}</button>`
  ).join('');
  const d = DIET[state.dietDay];

  document.getElementById('diet').innerHTML = `
    <div class="card">
      <h2>Weekly Meal Plan</h2>
      <p style="color:var(--mute)">Daily target ≈ 1500-1600 kcal, 80-90g protein. Combine OPTION A (Mon/Wed/Fri, training days) with OPTION B (Tue/Thu, lighter).</p>
      <div class="day-tabs">${dayBtns}</div>
    </div>
    <div class="card sub">
      <h3>${d.day}</h3>
      ${['earlyMorning','breakfast','midMorning','lunch','snack','dinner','nightMeds'].map(k=>{
        const m=d[k]; if(!m) return '';
        return `<div class="meal">
          <span class="time">${m.time}</span>
          <div class="name">${m.name}</div>
          <div class="items">${m.items}</div>
          ${m.note?`<div class="note">${m.note}</div>`:''}
        </div>`;
      }).join('')}
    </div>
    <div class="card">
      <h3>📌 Diet Rules to Remember</h3>
      <ul class="tight">${DIET_NOTES.map(n=>`<li>${n}</li>`).join('')}</ul>
    </div>
  `;
  document.querySelectorAll('#diet .day-tabs button').forEach(b=>{
    b.addEventListener('click', ()=>{ state.dietDay=+b.dataset.i; renderers.diet(); });
  });
};

renderers.weight = function(){
  const log = storageGet('kr_weight', []); // [{date, kg}]
  const start = 73;
  const ideal = 60;
  const last = log.length ? log[log.length-1].kg : start;
  const lost = (start - last).toFixed(1);

  document.getElementById('weight').innerHTML = `
    <div class="card">
      <h2>Weight Tracker</h2>
      <div class="grid g3">
        <div class="kpi"><div class="v">${last} kg</div><div class="l">Current</div></div>
        <div class="kpi"><div class="v">${lost} kg</div><div class="l">Lost so far</div></div>
        <div class="kpi"><div class="v">${ideal} kg</div><div class="l">Target (BMI 24)</div></div>
      </div>
      <p style="color:var(--mute);margin-top:12px">Healthy loss rate: 0.4-0.6 kg/week. Weigh same time daily (morning, after toilet, before water).</p>
      <div class="row" style="margin-top:10px">
        <input type="number" id="kgIn" step="0.1" placeholder="kg" />
        <button class="primary" id="logKg">Log today's weight</button>
        <button class="ghost" id="undoKg">Undo last</button>
      </div>
      <svg id="chart" viewBox="0 0 600 220" preserveAspectRatio="none"></svg>
    </div>
    <div class="card">
      <h3>📈 History</h3>
      <table>
        <thead><tr><th>Date</th><th>Weight (kg)</th><th>Δ</th></tr></thead>
        <tbody>${log.slice().reverse().map((e,i,arr)=>{
          const prev = arr[i+1];
          const d = prev ? (e.kg - prev.kg).toFixed(1) : '-';
          const cls = prev ? (e.kg<prev.kg?'good':e.kg>prev.kg?'hot':'cool') : '';
          return `<tr><td>${e.date}</td><td>${e.kg}</td><td><span class="pill ${cls}">${d}</span></td></tr>`;
        }).join('') || '<tr><td colspan="3" style="color:var(--mute)">No entries yet.</td></tr>'}</tbody>
      </table>
    </div>
  `;

  // Chart
  const svg = document.getElementById('chart');
  if(svg && log.length){
    const w=600, h=220, pad=30;
    const xs = log.map((_,i)=>pad + i*((w-2*pad)/Math.max(1,log.length-1)));
    const minY = Math.min(...log.map(e=>e.kg), ideal)-1;
    const maxY = Math.max(...log.map(e=>e.kg), start)+1;
    const yScale = v => h - pad - ((v-minY)/(maxY-minY))*(h-2*pad);
    const path = log.map((e,i)=>`${i?'L':'M'}${xs[i]},${yScale(e.kg)}`).join(' ');
    svg.innerHTML = `
      <line x1="${pad}" y1="${yScale(ideal)}" x2="${w-pad}" y2="${yScale(ideal)}" stroke="#4ade80" stroke-dasharray="4 4" opacity=".6"/>
      <text x="${w-pad-5}" y="${yScale(ideal)-5}" fill="#4ade80" font-size="10" text-anchor="end">target ${ideal}kg</text>
      <line x1="${pad}" y1="${yScale(start)}" x2="${w-pad}" y2="${yScale(start)}" stroke="#f87171" stroke-dasharray="4 4" opacity=".4"/>
      <text x="${w-pad-5}" y="${yScale(start)-5}" fill="#f87171" font-size="10" text-anchor="end">start ${start}kg</text>
      <path d="${path}" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
      ${log.map((e,i)=>`<circle cx="${xs[i]}" cy="${yScale(e.kg)}" r="3.5" fill="#38bdf8"/>`).join('')}
    `;
  }

  document.getElementById('logKg').onclick = ()=>{
    const v = parseFloat(document.getElementById('kgIn').value);
    if(!v || v<30 || v>200){alert('Enter a valid weight (30-200 kg)'); return;}
    const log = storageGet('kr_weight', []);
    const date = todayISO();
    const i = log.findIndex(e=>e.date===date);
    if(i>=0) log[i].kg = v; else log.push({date, kg:v});
    log.sort((a,b)=>a.date.localeCompare(b.date));
    storageSet('kr_weight', log);
    renderers.weight();
  };
  document.getElementById('undoKg').onclick = ()=>{
    const log = storageGet('kr_weight', []);
    log.pop();
    storageSet('kr_weight', log);
    renderers.weight();
  };
};

renderers.progress = function(){
  // last 14 days adherence
  const days = [];
  for(let i=13;i>=0;i--){
    const d = new Date(); d.setDate(d.getDate()-i);
    const key = d.toISOString().slice(0,10);
    const o = storageGet('kr_check_'+key, {});
    const meds = ['thyroid','bp','sugar'].filter(k=>o[k]).length;
    const habits = ['water','mobility','walk_mtg','sleep'].filter(k=>o[k]).length;
    const exDone = Object.keys(o).filter(k=>k.startsWith('ex_') && o[k]).length;
    days.push({date:key, label:d.toLocaleDateString('en-IN',{weekday:'short', day:'numeric'}), meds, habits, exDone});
  }
  const totalMedDays = days.filter(d=>d.meds===3).length;
  const totalExDays = days.filter(d=>d.exDone>=3).length;

  document.getElementById('progress').innerHTML = `
    <div class="card">
      <h2>Progress (last 14 days)</h2>
      <div class="grid g3">
        <div class="kpi"><div class="v">${totalMedDays}/14</div><div class="l">Full med days</div></div>
        <div class="kpi"><div class="v">${totalExDays}/14</div><div class="l">Exercise days</div></div>
        <div class="kpi"><div class="v">Week ${currentWeek()}</div><div class="l">Program</div></div>
      </div>
    </div>
    <div class="card">
      <table>
        <thead><tr><th>Date</th><th>Meds</th><th>Habits</th><th>Exercises</th></tr></thead>
        <tbody>${days.slice().reverse().map(d=>`
          <tr>
            <td>${d.label}</td>
            <td><span class="pill ${d.meds===3?'good':d.meds>0?'warm':'hot'}">${d.meds}/3</span></td>
            <td><span class="pill ${d.habits===4?'good':d.habits>0?'warm':'hot'}">${d.habits}/4</span></td>
            <td><span class="pill ${d.exDone>=4?'good':d.exDone>0?'warm':'hot'}">${d.exDone}</span></td>
          </tr>
        `).join('')}</tbody>
      </table>
    </div>
  `;
};

renderers.guide = function(){
  document.getElementById('guide').innerHTML = `
    <div class="card">
      <h2>How to use this tracker</h2>
      <ul class="tight">
        <li><b>Today</b> tab: your daily checklist. Tick items as you do them. Streak counts consecutive full med days.</li>
        <li><b>Exercises</b> tab: jump to any week / Day A / Day B / Mobility. Click "Watch video" to open a YouTube search for that exercise.</li>
        <li><b>Diet</b> tab: 7-day rotation with both lunch options scheduled. Day A training = Option A lunch.</li>
        <li><b>Weight</b> tab: log daily, see trend toward 60 kg target.</li>
        <li><b>Progress</b> tab: 14-day rolling adherence.</li>
      </ul>
    </div>

    <div class="card">
      <h2>Your daily schedule (fit into existing day)</h2>
      <table>
        <thead><tr><th>Time</th><th>What</th></tr></thead>
        <tbody>
          <tr><td>7:00 AM</td><td>Wake. Warm water + lemon. <b>Thyroid tablet</b>. 30-min gap.</td></tr>
          <tr><td>7:30 AM</td><td>Quick 5-min mobility (just hamstring + calf + hip flexor stretch).</td></tr>
          <tr><td>8:00 AM</td><td>Get ready.</td></tr>
          <tr><td>8:45 AM</td><td>Breakfast in office. <b>BP tablet</b> after breakfast.</td></tr>
          <tr><td>10:30 AM</td><td>Mid-morning fruit (before 12 noon).</td></tr>
          <tr><td>1:00 PM</td><td>Lunch (Option A or B).</td></tr>
          <tr><td>4:30 PM</td><td>Reach home. Small snack.</td></tr>
          <tr><td>5:15-6:00 PM</td><td><b>MAIN exercise session</b> (35-45 min). Day A / Day B / Walk.</td></tr>
          <tr><td>6:00-7:00 PM</td><td>Kids play time (standing play OK).</td></tr>
          <tr><td>8:00 PM</td><td>Dinner (light).</td></tr>
          <tr><td>9:00 PM</td><td><b>Sugar tablet</b>. Meetings start.</td></tr>
          <tr><td>9:00-11:00 PM</td><td>During meetings: walk indoors (use a wireless headset). Aim 3000+ steps. Also do 2-3 sets of standing calf raises + standing hip abductions during these 2 hrs.</td></tr>
          <tr><td>11:30 PM</td><td>Full mobility routine (8 min) → bed.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>About your specific symptoms</h2>
      <h4>Clicking / clapping sound when walking</h4>
      <p>Common after ACL + meniscus repair. Usually scar tissue or patellofemoral tracking from quad weakness. <b>NOT dangerous</b> if pain-free. Will reduce as quad strength + glute control improves (Phases 2-4).</p>

      <h4>Limping while running</h4>
      <p>Classic sign that the left quad isn't producing force fast enough. Phases 1-4 fix this with single-leg work (step-ups, Bulgarian, step-downs, SLDLs).</p>

      <h4>Jerky weight-bearing going down stairs</h4>
      <p>This is the #1 marker we'll work on. <b>Forward + lateral step-downs</b> (Phase 3 onwards) directly retrain this. Goal: by week 8, you should be able to walk down stairs one-foot-at-a-time smoothly.</p>

      <h4>Pain near right bottom of left knee</h4>
      <p>Likely pes anserinus area (medial-inferior). Common with overstriding + weak hip stabilizers (glute med). Clamshells, side leg raises, SLDLs all target this. If pain is SHARP or worsening, see your ortho.</p>
    </div>

    <div class="card">
      <h2>Red flags - stop and see physio</h2>
      <ul class="tight">
        <li>Knee swelling (joint feels warm or puffy) lasting &gt;24 hrs after exercise</li>
        <li>Sharp pain (not muscle soreness) during any movement</li>
        <li>Buckling or "giving way" sensation</li>
        <li>Locking - knee gets stuck and won't straighten</li>
        <li>No improvement in limping by Week 8</li>
      </ul>
    </div>

    <div class="card">
      <h2>Goal milestones</h2>
      <ul class="tight">
        <li><b>Week 2:</b> Can do 3×12 SLR with no quad lag. Glute bridges feel easy.</li>
        <li><b>Week 4:</b> Can do 3×12 mini squats and 3×10 low step-ups symmetrically.</li>
        <li><b>Week 6:</b> Walk down stairs noticeably smoother. 3×8 forward step-downs both sides.</li>
        <li><b>Week 8:</b> Bulgarian split squats 3×8 both sides equal. Low jumps with soft landing.</li>
        <li><b>Week 10:</b> Walk-jog 6 cycles without limp. Single-leg balance 60s eyes closed.</li>
        <li><b>Week 12:</b> 15-min easy continuous jog without limping. Stairs normal. 67-68 kg.</li>
      </ul>
    </div>
  `;
};

// ============================================================
// INIT
// ============================================================
function init(){
  document.querySelectorAll('.tab').forEach(t=>{
    t.addEventListener('click', ()=>setActiveTab(t.dataset.tab));
  });
  document.getElementById('resetBtn').addEventListener('click', ()=>{
    if(confirm('Erase all tracker data (checks, weight log, start date)? This cannot be undone.')){
      Object.keys(localStorage).filter(k=>k.startsWith('kr_')).forEach(k=>localStorage.removeItem(k));
      location.reload();
    }
  });
  getStartDate(); // initialize
  renderers.today();
}
document.removeEventListener('DOMContentLoaded', ()=>init());
document.addEventListener('DOMContentLoaded', init);
