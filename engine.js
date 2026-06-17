/* ================================================================
   FLASH BRAIN — engine.js
   Moteur principal : profil, XP, rangs, Firebase, narrateur, utils
================================================================ */

/* ── FIREBASE CONFIG ─────────────────────────────────────────── */
// ⚠️  REMPLACE CES VALEURS par celles de ton projet Firebase
// Guide : https://firebase.google.com/docs/web/setup
// 1. Va sur https://console.firebase.google.com
// 2. Crée un projet "flashbrain"
// 3. Ajoute une app Web
// 4. Copie ta config ici
// 5. Active Realtime Database dans le menu à gauche
// 6. Dans les règles (Rules), mets : { "rules": { ".read": true, ".write": true } }

const FB_CONFIG = {
  apiKey:            "AIzaSyDDc-eOnEaF5U4pMqXJsXRSB17NyC9yNjw",
  authDomain:        "flashbrain-b2ec2.firebaseapp.com",
  databaseURL:       "https://flashbrain-b2ec2-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:         "flashbrain-b2ec2",
  storageBucket:     "flashbrain-b2ec2.firebasestorage.app",
  messagingSenderId: "1061042756502",
  appId:             "1:1061042756502:web:39f87f9a1606fda21b9bb7",
};

/* ── FIREBASE INIT ───────────────────────────────────────────── */
let _db = null;  // Firebase Database instance
let _firebaseReady = false;

function initFirebase() {
  if (_firebaseReady) return;
  try {
    if (typeof firebase !== 'undefined') {
      if (!firebase.apps.length) firebase.initializeApp(FB_CONFIG);
      _db = firebase.database();
      _firebaseReady = true;
      console.log('[FB] Firebase connecté ✓');
    }
  } catch (e) {
    console.warn('[FB] Firebase non disponible, mode local activé', e.message);
  }
}

/* ── LEADERBOARD FIREBASE ─────────────────────────────────────── */
async function fbUpdateLeaderboard(pseudo, xp, rankId) {
  if (!_db) return;
  try {
    const ref = _db.ref(`leaderboard/${encodeURIComponent(pseudo)}`);
    await ref.set({ pseudo, xp, rank: rankId, updatedAt: Date.now() });
  } catch {}
}

async function fbGetLeaderboard(limit=20) {
  if (!_db) return null;
  try {
    const snap = await _db.ref('leaderboard').orderByChild('xp').limitToLast(limit).once('value');
    const data = snap.val();
    if (!data) return [];
    return Object.values(data).sort((a,b) => b.xp - a.xp);
  } catch { return null; }
}

/* ── SALLES ONLINE FIREBASE ──────────────────────────────────── */
async function fbCreateRoom(roomCode, hostName, mode) {
  if (!_db) return false;
  try {
    await _db.ref(`rooms/${roomCode}`).set({
      code: roomCode, host: hostName, mode,
      createdAt: Date.now(), status: 'waiting',
      players: { [hostName]: { score:0, streak:0, status:'wait', ready:true } },
    });
    return true;
  } catch { return false; }
}

async function fbJoinRoom(roomCode, pseudo) {
  if (!_db) return false;
  try {
    await _db.ref(`rooms/${roomCode}/players/${encodeURIComponent(pseudo)}`).set({
      score:0, streak:0, status:'wait', ready:true,
    });
    return true;
  } catch { return false; }
}

function fbListenRoom(roomCode, callback) {
  if (!_db) return () => {};
  const ref = _db.ref(`rooms/${roomCode}/players`);
  ref.on('value', snap => callback(snap.val() || {}));
  return () => ref.off('value');
}

async function fbUpdatePlayer(roomCode, pseudo, data) {
  if (!_db) return;
  try {
    await _db.ref(`rooms/${roomCode}/players/${encodeURIComponent(pseudo)}`).update(data);
  } catch {}
}

async function fbLeaveRoom(roomCode, pseudo) {
  if (!_db) return;
  try {
    await _db.ref(`rooms/${roomCode}/players/${encodeURIComponent(pseudo)}`).remove();
  } catch {}
}

async function fbGetPublicRooms() {
  if (!_db) return null;
  try {
    const snap = await _db.ref('rooms')
      .orderByChild('status').equalTo('waiting')
      .limitToLast(10).once('value');
    const data = snap.val();
    if (!data) return [];
    return Object.values(data).sort((a,b) => b.createdAt - a.createdAt);
  } catch { return null; }
}

/* ── RANGS ────────────────────────────────────────────────────── */
const RANKS = [
  { id:'recrue',  label:'Recrue',  minXP:0,    icon:'🪖', css:'rank-recrue'  },
  { id:'agent',   label:'Agent',   minXP:100,  icon:'🔵', css:'rank-agent'   },
  { id:'expert',  label:'Expert',  minXP:300,  icon:'💜', css:'rank-expert'  },
  { id:'elite',   label:'Elite',   minXP:700,  icon:'⭐', css:'rank-elite'   },
  { id:'legende', label:'Légende', minXP:1500, icon:'🔥', css:'rank-legende' },
];
function getRank(xp) { let r=RANKS[0]; for(const k of RANKS){if(xp>=k.minXP)r=k;} return r; }
function getNextRank(xp) { for(const k of RANKS){if(xp<k.minXP)return k;} return null; }
function getXPProgress(xp) {
  const r=getRank(xp),n=getNextRank(xp);
  if(!n) return 100;
  return Math.round(((xp-r.minXP)/(n.minXP-r.minXP))*100);
}

/* ── PROFIL ───────────────────────────────────────────────────── */
const DEFAULT_PROFILE = {
  pseudo:'', xp:0, gamesPlayed:0, wins:0, bestStreak:0,
  totalCorrect:0, firstTime:true, achievements:[], createdAt:null, lang:'fr',
};
function loadProfile() {
  try { const r=localStorage.getItem('fb_profile'); return r?{...DEFAULT_PROFILE,...JSON.parse(r)}:{...DEFAULT_PROFILE}; }
  catch { return {...DEFAULT_PROFILE}; }
}
function saveProfile(p) { try { localStorage.setItem('fb_profile',JSON.stringify(p)); } catch {} }

function addXP(amount) {
  const p=loadProfile(), oldRank=getRank(p.xp);
  p.xp+=amount;
  const newRank=getRank(p.xp);
  saveProfile(p);
  // Mettre à jour le leaderboard Firebase
  fbUpdateLeaderboard(p.pseudo, p.xp, newRank.id);
  if(oldRank.id!==newRank.id) {
    showToast(`🎉 Nouveau rang : ${newRank.icon} ${newRank.label} !`,'flash',3500);
    SFX.levelup?.(); Audio?.SFX?.levelup?.();
    vibrate([100,50,200,50,300]);
  }
  return p;
}

/* ── PREFERENCES ─────────────────────────────────────────────── */
const DEFAULT_PREFS = {
  lang:'fr', sfxEnabled:true, musicEnabled:true,
  musicVol:0.35, sfxVol:0.7, narratorEnabled:true, vibrateEnabled:true,
};
function loadPrefs() {
  try { const r=localStorage.getItem('fb_prefs'); return r?{...DEFAULT_PREFS,...JSON.parse(r)}:{...DEFAULT_PREFS}; }
  catch { return {...DEFAULT_PREFS}; }
}
function savePrefs(p) { try { localStorage.setItem('fb_prefs',JSON.stringify(p)); } catch {} }
function applyPrefs() {
  const prefs=loadPrefs();
  if(typeof Audio!=='undefined') {
    Audio.setSFXEnabled(prefs.sfxEnabled);
    Audio.setMusicEnabled(prefs.musicEnabled);
    Audio.setMusicVol(prefs.musicVol);
    Audio.setSFXVol(prefs.sfxVol);
  }
  _narratorEnabled = prefs.narratorEnabled;
  _vibrateEnabled  = prefs.vibrateEnabled;
}

/* ── ACHIEVEMENTS ─────────────────────────────────────────────── */
const ACHIEVEMENTS = [
  { id:'first_game',   label:'Première mission',      icon:'🎮', check:p=>p.gamesPlayed>=1  },
  { id:'first_win',    label:'Première victoire',     icon:'🏆', check:p=>p.wins>=1         },
  { id:'streak_3',     label:'Série de 3',            icon:'🔥', check:p=>p.bestStreak>=3   },
  { id:'streak_5',     label:'Machine à feu',         icon:'💥', check:p=>p.bestStreak>=5   },
  { id:'streak_10',    label:'Inarrêtable',           icon:'⚡', check:p=>p.bestStreak>=10  },
  { id:'games_10',     label:'Joueur assidu',         icon:'🎯', check:p=>p.gamesPlayed>=10 },
  { id:'games_50',     label:'Vétéran',               icon:'🎖️', check:p=>p.gamesPlayed>=50 },
  { id:'correct_50',   label:'50 bonnes réponses',    icon:'🧠', check:p=>p.totalCorrect>=50},
  { id:'correct_200',  label:'200 bonnes réponses',   icon:'🔬', check:p=>p.totalCorrect>=200},
  { id:'rank_agent',   label:'Agent confirmé',        icon:'🔵', check:p=>p.xp>=100        },
  { id:'rank_expert',  label:'Expert mental',         icon:'💜', check:p=>p.xp>=300        },
  { id:'rank_elite',   label:'Élite cérébral',        icon:'⭐', check:p=>p.xp>=700        },
  { id:'rank_legende', label:'Légende vivante',       icon:'👑', check:p=>p.xp>=1500       },
];
function checkAchievements(profile) {
  const newOnes=[];
  for(const a of ACHIEVEMENTS){
    if(!profile.achievements.includes(a.id)&&a.check(profile)){
      profile.achievements.push(a.id); newOnes.push(a);
    }
  }
  if(newOnes.length){
    saveProfile(profile);
    newOnes.forEach((a,i)=>setTimeout(()=>{
      showToast(`${a.icon} Succès : ${a.label}`,'warn',3000);
      Audio?.SFX?.achieve?.();
    },i*1400));
  }
}

/* ── TOAST ────────────────────────────────────────────────────── */
let _toastTimer=null;
function showToast(msg,type='neutral',duration=1800){
  let t=document.getElementById('fb-toast');
  if(!t){
    t=document.createElement('div'); t.id='fb-toast';
    t.style.cssText='position:fixed;bottom:90px;left:50%;transform:translateX(-50%) translateY(20px);padding:12px 22px;border-radius:14px;font-weight:700;font-size:0.93rem;pointer-events:none;opacity:0;transition:opacity 0.2s ease,transform 0.2s ease;z-index:9999;white-space:nowrap;backdrop-filter:blur(12px);font-family:Inter,sans-serif;max-width:90vw;text-align:center;';
    document.body.appendChild(t);
  }
  clearTimeout(_toastTimer);
  t.textContent=msg;
  const styles={success:'rgba(6,214,160,0.2)',danger:'rgba(239,71,111,0.2)',flash:'rgba(255,75,0,0.2)',warn:'rgba(255,209,102,0.2)',neutral:'rgba(255,255,255,0.08)',info:'rgba(0,229,255,0.12)'};
  const borders={success:'#06d6a0',danger:'#ef476f',flash:'#ff4b00',warn:'#ffd166',neutral:'rgba(0,229,255,0.2)',info:'#00e5ff'};
  const colors={success:'#06d6a0',danger:'#ef476f',flash:'#ff4b00',warn:'#ffd166',neutral:'#dde8ff',info:'#00e5ff'};
  t.style.background=styles[type]||styles.neutral;
  t.style.border=`1px solid ${borders[type]||borders.neutral}`;
  t.style.color=colors[type]||colors.neutral;
  t.style.opacity='1'; t.style.transform='translateX(-50%) translateY(0)';
  _toastTimer=setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(-50%) translateY(10px)';},duration);
}

/* ── VIBRATION ────────────────────────────────────────────────── */
let _vibrateEnabled=true;
function vibrate(p){ if(_vibrateEnabled&&'vibrate' in navigator) navigator.vibrate(p); }

/* ── NARRATEUR ────────────────────────────────────────────────── */
let _narratorEnabled=true;
const LINES_FR = {
  welcome   :["Bienvenue, Agent. Ton cerveau est prêt ?","FLASH BRAIN en ligne. Prépare-toi !","Bonne chance, Agent."],
  go        :["GO ! MAINTENANT !","Allez, c'est parti !","C'est parti, Agent !","En route !"],
  correct   :["Excellent !","Bien joué !","Neurones en feu !","Parfait !","Bravo !","Impressionnant !"],
  wrong     :["Raté !","Trop lent !","Erreur critique !","Recalcul...","Dommage !"],
  flash     :["FLASH activé ! Réponds vite !","FLASH ! Maintenant ou jamais !","Go go go !"],
  streak3   :["Série de 3 ! Tu es en feu !","Incroyable, continue !"],
  streak5   :["5 de suite ! Tu es une machine !","Incroyable performance !"],
  streak10  :["10 consécutives ! TU ES LÉGENDAIRE !"],
  levelup   :["Rang supérieur ! Tu évolues !","Nouveau niveau, Agent !","Monte encore !"],
  win       :["Mission accomplie !","Performance exceptionnelle !","Tu es le meilleur !"],
  lose      :["Entraînement terminé. Recommence !","Ton cerveau a besoin de repos.","Prochaine fois !"],
  countdown3:["3"],countdown2:["2"],countdown1:["1"],
};
const LINES_EN = {
  welcome   :["Welcome, Agent. Is your brain ready?","FLASH BRAIN online. Get ready!"],
  go        :["GO! NOW!","Let's go, Agent!","GO GO GO!"],
  correct   :["Excellent!","Well played!","Neurons on fire!","Perfect!","Amazing!"],
  wrong     :["Missed!","Too slow!","Critical error!","Recalculating..."],
  flash     :["FLASH active! Answer fast!","FLASH! Now or never!"],
  streak3   :["3 in a row! You're on fire!"],
  streak5   :["5 in a row! You're a machine!"],
  streak10  :["10 consecutive! YOU ARE LEGENDARY!"],
  levelup   :["New rank! You're evolving!","Next level, Agent!"],
  win       :["Mission complete!","Exceptional performance!"],
  lose      :["Training over. Try again!","Rest your brain."],
  countdown3:["3"],countdown2:["2"],countdown1:["1"],
};

function narrate(key) {
  if(!_narratorEnabled||!('speechSynthesis' in window)) return;
  const prefs=loadPrefs();
  const lines=(prefs.lang==='en'?LINES_EN:LINES_FR)[key];
  if(!lines?.length) return;
  const txt=lines[Math.floor(Math.random()*lines.length)];
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(txt);
  u.lang=prefs.lang==='en'?'en-US':'fr-FR';
  u.rate=1.1; u.pitch=1.1; u.volume=0.85;
  window.speechSynthesis.speak(u);
}

/* ── ROUTING ──────────────────────────────────────────────────── */
function goTo(page){ Audio?.SFX?.navigate?.(); window.location.href=page; }

/* ── NAV ACTIVE ───────────────────────────────────────────────── */
function setActiveNav(id){
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.nav===id));
}

/* ── UTILS ────────────────────────────────────────────────────── */
function pickRandom(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function el(id){ return document.getElementById(id); }

/* ── BOT ENGINE (fallback si pas Firebase) ─────────────────────── */
const RoomEngine = {
  roomCode:null, myName:null, players:{}, bots:[],
  onUpdate:null, _unsubscribe:null,

  async join(roomCode, pseudo) {
    this.roomCode=roomCode; this.myName=pseudo; this.players={};
    this.players[pseudo]={score:0,streak:0,status:'wait',isMe:true};

    // Tenter Firebase
    if(_db) {
      const joined = await fbJoinRoom(roomCode, pseudo);
      if(joined) {
        this._unsubscribe = fbListenRoom(roomCode, (players) => {
          this.players = players;
          // Marquer le joueur local
          if(this.players[pseudo]) this.players[pseudo].isMe=true;
          if(this.onUpdate) this.onUpdate(this.players);
        });
        return;
      }
    }

    // Fallback local + bots
    this._addBots();
  },

  _addBots() {
    const BOTS=['NeuronX','FlashQueen','BrainStorm','EliteZero','MindBot'];
    const n=1+Math.floor(Math.random()*2);
    for(let i=0;i<n;i++){
      const name=BOTS[i];
      if(!this.players[name]){
        this.players[name]={score:0,streak:0,status:'wait',isBot:true};
        this.bots.push(name);
      }
    }
    if(this.onUpdate) this.onUpdate(this.players);
  },

  async broadcast(update) {
    if(this.players[this.myName]) Object.assign(this.players[this.myName],update);
    if(_db && this.roomCode) {
      await fbUpdatePlayer(this.roomCode, this.myName, update);
    } else {
      if(this.onUpdate) this.onUpdate(this.players);
    }
  },

  simulateBotRound() {
    this.bots.forEach(bot=>{
      if(!this.players[bot]) return;
      this.players[bot].status='typing';
      if(this.onUpdate) this.onUpdate(this.players);
      const delay=1200+Math.random()*2800;
      setTimeout(()=>{
        if(!this.players[bot]) return;
        const ok=Math.random()>0.38;
        this.players[bot].status=ok?'correct':'wrong';
        if(ok){this.players[bot].score++;this.players[bot].streak=(this.players[bot].streak||0)+1;}
        else this.players[bot].streak=0;
        if(this.onUpdate) this.onUpdate(this.players);
        setTimeout(()=>{if(this.players[bot]){this.players[bot].status='wait';if(this.onUpdate)this.onUpdate(this.players);}},800);
      },delay);
    });
  },

  async leave() {
    if(this._unsubscribe) this._unsubscribe();
    if(_db && this.roomCode) await fbLeaveRoom(this.roomCode, this.myName);
  },
};

/* ── INIT ─────────────────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  initFirebase();
  applyPrefs();
});
