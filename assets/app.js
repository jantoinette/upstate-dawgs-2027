/* Upstate Trip with the Dawgs

   1. Settings and trip content
   2. Helpers
   3. Shared trip data and syncing
   4. People and dogs
   5. Forms
   6. Sign-in screen
   7. Trip lookups (dates, votes, ideas, money)
   8. Pages and navigation
   9. Drawing each section
  10. Scrapbook
  11. Dogs on the page
  12. Buttons
  13. Form handlers
  14. Start
*/

/* =============================================
   1. Settings and trip content
   ============================================= */

const CONFIG = {
  API_URL: "https://script.google.com/macros/s/AKfycbyNfY9EAr4NK2GjKg6eQbxne42FxEtMrUZOtlFaC1AgxzeDir5bvj0yACOvaoh6Z-4EDg/exec",
  POLL_SECONDS: 15
};

/* -- trip content: edit freely -- */
const WEEKENDS = [
  {start:"2027-02-18", end:"2027-02-21"}, {start:"2027-02-19", end:"2027-02-21"},
  {start:"2027-02-25", end:"2027-02-28"}, {start:"2027-02-26", end:"2027-02-28"},
  {start:"2027-03-04", end:"2027-03-07"}, {start:"2027-03-05", end:"2027-03-07"},
  {start:"2027-03-11", end:"2027-03-14"}, {start:"2027-03-12", end:"2027-03-14"}
];
const DESTS = [
  {id:"hudson", name:"Hudson Valley", town:"Beacon, NY", ll:[41.505,-73.970], drive:"About 1.5 to 2 hrs",
   vibe:"Low-effort getaway: art, food, walkable towns.",
   ideas:["Dia Beacon and the Main Street galleries","Snowshoe at Minnewaska State Park","Dinner and shops on Warren Street in Hudson","Cideries and distilleries"]},
  {id:"catskills", name:"Catskills", town:"Hunter, NY", ll:[42.212,-74.218], drive:"About 2.5 hrs",
   vibe:"Ski days, cabins, fireplace nights.",
   ideas:["Ski or ride Hunter, Windham or Belleayre","Kaaterskill Falls iced over (bring microspikes)","Wander Woodstock and Phoenicia","Cabin night with a fire and board games"]},
  {id:"saratoga", name:"Saratoga Springs", town:"Saratoga Springs, NY", ll:[43.083,-73.785], drive:"About 3 to 3.5 hrs",
   vibe:"Spa town with a real downtown.",
   ideas:["Mineral baths at Saratoga Spa State Park","Cross-country ski the state park trails","Bars and restaurants on Broadway","Day trip to Lake George"]},
  {id:"adirondacks", name:"Lake Placid", town:"Lake Placid, NY", ll:[44.279,-73.980], drive:"About 4.5 to 5 hrs",
   vibe:"Big mountains, real winter, Olympic history.",
   ideas:["Ski Whiteface","Bobsled ride at Mt Van Hoevenberg","Skate or toboggan on Mirror Lake","Olympic Center and the ski jumps"]},
  {id:"fingerlakes", name:"Finger Lakes", town:"Ithaca, NY", ll:[42.443,-76.502], drive:"About 4.5 to 5 hrs",
   vibe:"Wine trail, frozen waterfalls, college-town food.",
   ideas:["Winery tasting rooms on Seneca or Cayuga Lake","Taughannock Falls overlook","Ski Greek Peak","Corning Museum of Glass"]}
];
const GENERIC_ACTS = ["Hot tub under the stars","Big group dinner, everyone cooks one dish","Board game tournament","Brewery crawl (with a sober driver)","Snowball fight and snow-sculpture contest"];
/* What kind of thing, roughly how long, and roughly what it costs a person. These are starting
   guesses for the seeded ideas, not checked prices or hours; anyone can change them. */
const ACT_TYPES = ["outdoors", "snow sports", "food and drink", "culture", "relaxing", "games and hangs"];
const ACT_TIMES = ["1 to 2 hours", "2 to 3 hours", "half day", "full day", "evening"];
/* ballpark cost per person in dollars (0 = free). Rough guesses for the seeded ideas, not checked prices. */
const SEED_META = {
  "s-hudson-0":["culture","half day",20], "s-hudson-1":["outdoors","half day",20], "s-hudson-2":["food and drink","evening",60], "s-hudson-3":["food and drink","2 to 3 hours",30],
  "s-catskills-0":["snow sports","full day",120], "s-catskills-1":["outdoors","2 to 3 hours",0], "s-catskills-2":["culture","half day",25], "s-catskills-3":["games and hangs","evening",0],
  "s-saratoga-0":["relaxing","2 to 3 hours",40], "s-saratoga-1":["snow sports","half day",25], "s-saratoga-2":["food and drink","evening",50], "s-saratoga-3":["outdoors","full day",30],
  "s-adirondacks-0":["snow sports","full day",130], "s-adirondacks-1":["snow sports","1 to 2 hours",100], "s-adirondacks-2":["outdoors","2 to 3 hours",15], "s-adirondacks-3":["culture","2 to 3 hours",20],
  "s-fingerlakes-0":["food and drink","half day",35], "s-fingerlakes-1":["outdoors","1 to 2 hours",0], "s-fingerlakes-2":["snow sports","full day",80], "s-fingerlakes-3":["culture","half day",25],
  "s-any-0":["relaxing","evening",0], "s-any-1":["food and drink","evening",20], "s-any-2":["games and hangs","evening",0], "s-any-3":["food and drink","half day",40], "s-any-4":["outdoors","1 to 2 hours",0]
};
const OLD_TIERS = {free:0, "$":15, "$$":50, "$$$":100};   // ideas saved before budgets were dollar amounts
const costOf = a => a.budget === "" || a.budget == null ? null : typeof a.budget === "number" ? a.budget : a.budget in OLD_TIERS ? OLD_TIERS[a.budget] : (isFinite(+a.budget) ? +a.budget : null);
const costLabel = a => { const c = costOf(a); return c == null ? "" : c === 0 ? "free" : `about $${Math.round(c)}`; };
const SEED_PACK = ["Bluetooth speaker","Board games and cards","Coffee and a pour-over","Breakfast groceries","Firewood and fire starters","Ice scraper and snow brush","First aid kit","Phone chargers and a power strip"];
const BAG = ["Base layers","Waterproof boots","Hat, gloves, scarf","Swimsuit (hot tub!)","Microspikes for icy trails","Ski or snowboard gear","Headlamp","Any meds you need"];
const INKS = ["#0D2418","#A8EB8A","#8AE4EB","#F2A65A","#E86F8B","#FFFFFF"];
const NOTE_COLORS = ["#FFF3A3","#A8EB8A","#8AE4EB","#FFD1BF","#F4F1FF"];

const MOBILE_SLOTS = [[26,40],[72,44],[22,58],[64,62],[30,76],[76,78],[48,50],[50,70],[14,48],[86,60],[40,40],[60,82]];
const HOME_SLOTS = [[17,33],[56,36],[85,31],[38,52],[15,66],[65,68],[30,74],[79,58],[46,22],[91,72],[6,46],[72,46]];   // centers, % of the home screen

/* =============================================
   2. Helpers
   ============================================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2,8) + Date.now().toString(36).slice(-4);
const hash = s => { let h=0; for (const c of String(s)) h = (h*31 + c.charCodeAt(0)) >>> 0; return h; };
const slug = n => { const t = n.trim().toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g,""); const a = t.replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40); return a || (t ? "u" + hash(t).toString(36) : ""); };
const money = n => "$" + (Math.round(n*100)/100).toLocaleString(undefined,{minimumFractionDigits: n%1 ? 2 : 0, maximumFractionDigits:2});
const safeUrl = u => /^https?:\/\//i.test(u||"") ? u : "";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ls = {
  get(k, f){ try{ const v = localStorage.getItem(k); return v == null ? f : JSON.parse(v); }catch(e){ return f; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
};
function toast(msg, undo){
  const t = $("#toast"); t.innerHTML = `<span>${esc(msg)}</span>` + (undo ? `<button type="button" class="toastbtn">undo</button>` : "");
  const host = document.body;
  if (t.parentElement !== host) host.appendChild(t);
  void t.offsetWidth; t.classList.add("show"); t.classList.toggle("act", !!undo); clearTimeout(toast._t);
  if (undo) t.querySelector(".toastbtn").onclick = () => { undo(); t.classList.remove("show", "act"); toast._undone = true; };
  toast._undone = false; toast._t = setTimeout(() => t.classList.remove("show", "act"), undo ? 7000 : 2200);
}
/* apply ops, and offer to put everything back the way it was */
function changeWithUndo(label, ops, after){
  const snap = ops.map(o => [o.p, g(o.p) === undefined ? undefined : JSON.parse(JSON.stringify(g(o.p)))]);
  commit(...ops);
  toast(label, () => { commit(...snap.reverse().map(([p, v]) => v === undefined ? del(p) : set(p, v))); toast("Restored"); });
  if (after) setTimeout(() => { if (!toast._undone) after(); }, 7200);
}

/* =============================================
   3. Shared trip data and syncing
   ============================================= */
let state = {};
let me = ls.get("upstate-me", null);
const g = (path, fb) => { let o = state; for (const k of path){ if (o == null || typeof o !== "object") return fb; o = o[k]; } return o ?? fb; };
function applyOp(s, op){
  const p = op.p; if (!Array.isArray(p) || !p.length) return;
  let o = s;
  for (let i=0; i<p.length-1; i++){ if (typeof o[p[i]] !== "object" || o[p[i]] === null) o[p[i]] = {}; o = o[p[i]]; }
  const last = p[p.length-1];
  if (op.o === "del") delete o[last]; else o[last] = op.v;
}
const REMOTE = !!CONFIG.API_URL;
let tripKey = ls.get("upstate-trip-pw", ""), keyBad = false;
const WRONG_KEY = "Wrong trip key";
// step one on a new device: only the trip password; name and pin come once it's right
function keyStep(on){
  $("#loginForm").classList.toggle("keystep", on); $(".tpwbox").hidden = !on; $("#nameIn").required = !on;
}
function needKey(){
  keyBad = true; state = {}; ls.set("upstate-trip-pw", ""); ls.set("upstate-trip-cache", null); keyStep(true);
  if (landed) toLanding(); else loginMsg("This trip has a password. Ask the group for it, then WOOF.");
}
if (REMOTE && !tripKey){ keyBad = true; keyStep(true); }   // no password on this device yet: ask for it first
let pending = [], inflight = false, lastSync = 0, savedAt = 0, syncErr = false, loadedOnce = !REMOTE;
// the trip as this device last saw it: the page draws from it at once, then refreshes when the server answers
const keepCopy = () => { if (REMOTE) ls.set("upstate-trip-cache", state); };
if (REMOTE && tripKey){ const c = ls.get("upstate-trip-cache", null); if (c){ state = c; loadedOnce = true; } }
async function load(){
  if (!REMOTE){ state = ls.get("upstate-trip-state", {}); render(); return; }
  const asked = Date.now();
  try{
    const r = await fetch(CONFIG.API_URL + "?key=" + encodeURIComponent(tripKey) + "&t=" + Date.now());
    const j = await r.json();
    if (!j.ok && j.error === WRONG_KEY){ needKey(); render(); return; }
    if (!j.ok) throw new Error(j.error || "Load failed");
    if (keyBad){ keyBad = false; keyStep(false); }
    if (inflight || pending.length || savedAt > asked) return;   // a save landed while this was on its way, so this copy is already old
    state = j.state || {}; lastSync = Date.now(); syncErr = false; loadedOnce = true; keepCopy();
  }catch(e){ syncErr = true; console.warn(e); }
  render();
}
function commit(...ops){
  ops.forEach(o => applyOp(state, o));
  if (!REMOTE){ if (!ls.set("upstate-trip-state", state)) toast("This browser is out of space. Connect shared storage to keep more photos."); }
  else { pending.push(...ops); flush(); }
  render();
}
const set = (p, v) => ({o:"set", p, v});
const del = p => ({o:"del", p});
async function post(body){
  const r = await fetch(CONFIG.API_URL, {method:"POST", headers:{"Content-Type":"text/plain;charset=utf-8"}, body: JSON.stringify({key: tripKey, ...body})});
  const j = await r.json(); if (!j.ok && j.error === WRONG_KEY) needKey(); if (!j.ok) throw new Error(j.error || "Request failed"); return j;
}
async function flush(){
  if (inflight || !pending.length) return;
  inflight = true;
  const batch = pending.splice(0);
  try{
    const j = await post({ops: batch});
    state = j.state || {};
    pending.forEach(o => applyOp(state, o)); keepCopy();
    lastSync = savedAt = Date.now(); syncErr = false;
  }catch(e){ if (!syncErr) toast("Couldn't save just now. Retrying…"); pending.unshift(...batch); syncErr = true; console.warn(e); setTimeout(flush, 6000); }
  inflight = false; render();
  if (pending.length && !syncErr) flush();
}
function syncLabel(){
  const el = $("#sync"); el.className = "muted";
  if (!REMOTE){ el.textContent = "this device only"; el.classList.add("local"); return; }
  if (syncErr){ el.textContent = "not saved yet, retrying"; el.classList.add("bad"); return; }
  if (inflight || pending.length){ el.textContent = "saving…"; return; }
  el.classList.add("ok");
  const s = Math.round((Date.now() - lastSync)/1000);
  el.textContent = lastSync ? (s < 5 ? "synced" : `synced ${s < 60 ? s + "s" : Math.round(s/60) + "m"} ago`) : "connecting…";
}

/* =============================================
   4. People and dogs
   ============================================= */
const people = () => g(["people"], {});
const pname = id => people()[id]?.name || id;
const loggedIn = () => !!(me && people()[me]);
const inPeople = () => Object.keys(people());
const headcount = () => Math.max(inPeople().length, 1);
const dogRow = (ids, max = 6, cls = "") => ids.slice(0, max).map(i => `<span class="vdog ${cls}" title="${esc(pname(i))}">${dogOf(i)}</span>`).join("") + (ids.length > max ? `<span class="vmore">+${ids.length - max}</span>` : "");
function voteBtn(bucket, id, max = 6){
  const vs = votersOf(bucket, id), on = iVoted(bucket, id);
  const label = `${on ? "Remove your vote" : "Vote"}. ${vs.length} vote${vs.length === 1 ? "" : "s"}${vs.length ? ": " + vs.map(pname).join(", ") : ""}`;
  return `<button class="vote dogs ${on ? "on" : ""}" data-act="vote" data-b="${bucket}" data-id="${id}" aria-pressed="${on}" aria-label="${esc(label)}">${vs.length ? dogRow(vs, max) : `<span class="vplus">WOOF</span>`}</button>`;
}

const BREEDS = [
  {id:"doxie",   name:"Dachshund",        w:232, h:212, img:"assets/dogs/doxie.svg",       bark:"", hover:"assets/dogs/doxie-paw.svg",         hw:232, hh:212, hx:0, hy:0},
  {id:"poodle",   name:"Toy Poodle",      w:232, h:212, img:"assets/dogs/poodle.svg",      bark:"", hover:"assets/dogs/poodle-paw.svg",        hw:232, hh:212, hx:0, hy:0},
  {id:"bulldog", name:"Bulldog",          w:232, h:212, img:"assets/dogs/bulldog.svg",     bark:"", hover:"assets/dogs/bulldog-paw.svg",       hw:232, hh:212, hx:0, hy:0},
  {id:"jackrussell", name:"Jack Russell", w:232, h:212, img:"assets/dogs/jackrussell.svg", bark:"", hover:"assets/dogs/jackrussell-paw.svg",   hw:232, hh:212, hx:0, hy:0},
  {id:"jindo",   name:"Jindo",            w:232, h:212, img:"assets/dogs/jindo.svg",       bark:"", hover:"assets/dogs/jindo-paw.svg",         hw:232, hh:212, hx:0, hy:0},
  {id:"lab",    name:"Labrador",          w:232, h:212, img:"assets/dogs/lab.svg",         bark:"", hover:"assets/dogs/lab-paw.svg",           hw:232, hh:212, hx:0, hy:0},
  {id:"blacklab",  name:"Black lab",      w:232, h:212, img:"assets/dogs/blacklab.svg",    bark:"", hover:"assets/dogs/blacklab-paw.svg",      hw:232, hh:212, hx:0, hy:0},
  {id:"dalmatian", name:"Dalmatian",      w:232, h:212, img:"assets/dogs/dalmatian.svg",   bark:"", hover:"assets/dogs/dalmatian-paw.svg",     hw:232, hh:212, hx:0, hy:0},
  {id:"huskey", name:"Huskey",            w:232, h:212, img:"assets/dogs/huskey.svg",      bark:"", hover:"assets/dogs/huskey-paw.svg",        hw:232, hh:212, hx:0, hy:0},
];
const DOG_W = 232, DOG_H = 212;
function dogArt(b, attrs = ""){
  const x = (DOG_W - b.w) / 2, y = DOG_H - b.h;
  return `<svg viewBox="0 0 ${DOG_W} ${DOG_H}" ${attrs} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${b.name}" data-breed="${b.id}">
    <image class="dimg" href="${b.img}" x="${x}" y="${y}" width="${b.w}" height="${b.h}"/>${b.hover ? `<image class="dhover" href="${b.hover}" x="${b.hx}" y="${b.hy}" width="${b.hw}" height="${b.hh}"/>` : ""}${b.bark ? `<image class="dbark" href="${b.bark}" x="${x}" y="${y}" width="${b.w}" height="${b.h}"/>` : ""}</svg>`;
}

BREEDS.forEach(b => [b.img, b.hover].forEach(u => { if (u){ const im = new Image(); im.src = u; } }));   // load paw-up drawings early
const breedOf = id => BREEDS.find(b => b.id === people()[id]?.breed) || BREEDS[hash(id) % BREEDS.length];
const dogOf = (id, attrs = "") => dogArt(breedOf(id), attrs);

/* =============================================
   5. Forms
   ============================================= */
/* forms run through JS, which also works in sandboxed previews */
const FORMS = {};
function onSubmit(id, fn){ FORMS[id] = fn; }
function runForm(f){ const fn = f && FORMS[f.id]; if (!fn) return; if (!f.checkValidity()){ f.reportValidity(); return; } fn(f); }
document.addEventListener("click", e => { const b = e.target.closest("form button"); if (!b || b.type === "button" || !FORMS[b.form?.id]) return; e.preventDefault(); runForm(b.form); }, true);
document.addEventListener("keydown", e => { const t = e.target; if (e.key !== "Enter" || e.isComposing || t.tagName !== "INPUT" || !FORMS[t.form?.id]) return; e.preventDefault(); runForm(t.form); }, true);
document.addEventListener("submit", e => { if (FORMS[e.target.id]){ e.preventDefault(); runForm(e.target); } });
const need = fn => (...a) => loggedIn() ? fn(...a) : toLanding();

/* =============================================
   6. Sign-in screen
   ============================================= */
/* -- pin and signing in -- */
const pinHash = (id, pin) => "p" + hash("upstate:" + id + ":" + pin).toString(36) + hash(pin + ":" + id + ":snow").toString(36);
// the trip only stores a scrambled pin; this device remembers your real one so your profile can show it
const myPin = () => { const s = ls.get("upstate-pin", null); return s && s.id === me && people()[me]?.pin === pinHash(me, s.pin) ? s.pin : ""; };
function loginMsg(t, err){ const m = $("#loginMsg"); m.textContent = t; m.classList.toggle("err", !!err); }
let checkingKey = false;
onSubmit("loginForm", () => {
  if (REMOTE && keyBad){
    const pw = $("#tripPw").value; if (!pw) return loginMsg("Type the trip password first.", true);
    if (checkingKey) return; checkingKey = true; tripKey = pw; loginMsg("Checking the password…");
    load().then(() => { checkingKey = false;
      if (keyBad){ loginMsg("That trip password isn't right.", true); $("#tripPw").select(); return; }
      ls.set("upstate-trip-pw", pw); $("#tripPw").value = ""; toLanding(); (loggedIn() ? $(".woof") : $("#nameIn")).focus(); });
    return;
  }
  const name = $("#nameIn").value.trim(), id = existingFor(name) || slug(name), pin = $("#pinIn").value.trim(), p = people()[id];
  if (!id) return loginMsg("Type your name first.", true);
  const askPin = msg => { loginMsg(msg, true); $("#pinIn").focus(); };
  if (pin && !/^\d{4}$/.test(pin)) return askPin("Pins are 4 digits.");
  const breed = newPick || freshPick();
  if (!p){
    const near = nearName(name);
    if (near && nearOk !== id){ nearOk = id; hop(skyDogs[near]); return loginMsg(`Did you mean ${pname(near)}? Pet their dog. Or hit WOOF again to join as ${name}.`, true); }
    if (!pin) return askPin("Pick a 4-digit pin to join. You'll use it to sign in on other devices.");
    commit(set(["people", id], {name, joined: Date.now(), breed, pin: pinHash(id, pin)}));
  } else if (!p.pin){   // joined before pins were required: set one now to come in
    if (!pin) return askPin(`Pick a 4-digit pin for ${p.name}, then WOOF.`);
    commit(set(["people", id, "pin"], pinHash(id, pin)));
  } else if (me !== id){   // a device that remembers you doesn't need your pin again
    if (!pin) return askPin(`${p.name} has a pin. Enter it to come in.`);
    if (pinHash(id, pin) !== p.pin) return askPin("That pin doesn't match.");
  }
  if (pin && people()[id]?.pin === pinHash(id, pin)) ls.set("upstate-pin", {id, pin});
  me = id; ls.set("upstate-me", me); $("#pinIn").value = "";
  const hello = !p ? `Woof! Welcome, ${name}` : `Woof! Welcome back, ${p.name}`;
  enterWorld(hello);
});
/* -- picking a dog -- */
/* breed picker: pet the dog next to the name field to shuffle */
/* A newcomer gets a random dog, picked from the breeds the pack has fewest of, until they tap to change it. */
const pickRoll = Math.random();
let pickTouched = false, newPick = "";
function freshPick(){
  const used = {}; Object.values(people()).forEach(p => { if (p.breed) used[p.breed] = (used[p.breed] || 0) + 1; });
  const least = Math.min(...BREEDS.map(b => used[b.id] || 0)), pool = BREEDS.filter(b => (used[b.id] || 0) === least);
  return pool[Math.floor(pickRoll * pool.length)].id;
}
// people keep the id they joined with; their name can change, so match on either
const existingFor = name => { const k = slug(name || ""); if (!k) return null; return people()[k] ? k : Object.keys(people()).find(id => slug(pname(id)) === k) || null; };
let shownPick = "";
function showPick(){
  if (!pickTouched) newPick = freshPick();
  const ex = existingFor($("#nameIn").value);
  const waiting = !!me && !loadedOnce;   // this device remembers someone but the trip hasn't loaded yet
  $("#dogPick").hidden = !!ex || waiting;   // already in the pack: their dog is out roaming, so no second copy here
  Object.entries(skyDogs).forEach(([id, d]) => d.classList.toggle("on", id === ex));
  const known = !!ex && ex === me && loggedIn() && !!people()[me].pin;   // this device remembers you: no pin needed, so no pin field
  $(".pinbox").hidden = known;
  if (ex) return;   // the picker is only for new people
  const b = BREEDS.find(x => x.id === newPick) || BREEDS[0];
  if (b.id === shownPick) return; shownPick = b.id;
  const el = $("#dogPick"); el.innerHTML = dogArt(b);
  el.setAttribute("aria-label", `Your dog: ${b.name}. Pet to change.`); el.title = "Pet to change your dog";
}
$("#dogPick").addEventListener("click", e => {
  const i = BREEDS.findIndex(x => x.id === newPick); newPick = BREEDS[(i + 1) % BREEDS.length].id; pickTouched = true; showPick();
  hop(e.currentTarget);
});
$("#nameIn").addEventListener("input", () => { showPick(); nearOk = ""; if (loggedIn()) loginMsg(existingFor($("#nameIn").value) === me ? rememberedMsg() : NEW_HERE); });   // on a remembered device, the message follows the name
// a typed name that's one or two letters off someone in the pack: ask before making a new person
let nearOk = "";
function nearName(name){
  const a = slug(name); if (!a || existingFor(name)) return null;
  const d = (x, y) => { const m = Array.from({length: y.length + 1}, (_, j) => j); for (let i = 1; i <= x.length; i++){ let prev = m[0]; m[0] = i; for (let j = 1; j <= y.length; j++){ const t = m[j]; m[j] = Math.min(m[j] + 1, m[j-1] + 1, prev + (x[i-1] === y[j-1] ? 0 : 1)); prev = t; } } return m[y.length]; };
  let best = null, bd = 9; Object.keys(people()).forEach(id => { const k = d(a, slug(pname(id))); if (k < bd){ bd = k; best = id; } });
  return best && bd <= Math.min(2, Math.floor(Math.max(a.length, slug(pname(best)).length) / 3)) ? best : null;
}
let landed = false;
const NEW_HERE = $("#loginMsg").textContent.trim();   // the welcome line: edit it in index.html
/* -- roaming dogs -- */
/* the pack wanders behind the sign-in, clear of the title and the form */
const skyDogs = {};
function roamSpot(self){   // the most open of a few random spots, so dogs don't pile up and stay easy to tap
  let best = null, bestGap = -1;
  for (let i = 0; i < 12; i++){
    const [x, y] = roamPick(), gap = Math.min(Infinity, ...Object.values(skyDogs).filter(d => d !== self && d._x !== undefined).map(d => Math.hypot((x - d._x) * innerWidth, (y - d._y) * innerHeight)));
    if (gap > bestGap){ bestGap = gap; best = [x, y]; }
  }
  return best;
}
function roamPick(){
  const mobile = innerWidth < 760, r = Math.random();
  if (mobile) return [10 + Math.random() * 80, 9 + Math.random() * 22];   // phones: the strip above the title
  if (r < .45) return [6 + Math.random() * 88, 8 + Math.random() * 20];          // above the title
  return [Math.random() < .5 ? 4 + Math.random() * 14 : 82 + Math.random() * 14, 34 + Math.random() * 56];   // either side
}
function renderSkyDogs(){
  const box = $("#skyDogs"), ids = Object.keys(people());
  Object.keys(skyDogs).forEach(id => { if (!ids.includes(id)){ skyDogs[id].remove(); delete skyDogs[id]; } });
  ids.forEach(id => {
    let d = skyDogs[id];
    if (!d){ d = document.createElement("button"); d.type = "button"; d.className = "skydog"; d.dataset.id = id; const [x, y] = roamSpot(d); d.style.left = x + "%"; d.style.top = y + "%"; d._x = x; d._y = y; box.appendChild(d); skyDogs[id] = d; }
    d.setAttribute("aria-label", `Sign in as ${pname(id)}`);
    const key = breedOf(id).id + "|" + pname(id); if (d._k !== key){ d._k = key; d.innerHTML = `<div class="sdw">${dogOf(id)}</div><span>${esc(pname(id))}</span>`; }
  });
  showPick();
}
// tap a roaming dog: it jumps and barks, and its name goes in the sign-in
$("#skyDogs").addEventListener("click", e => {
  const d = e.target.closest(".skydog"); if (!d) return;
  const id = d.dataset.id, p = people()[id]; if (!p) return;
  playBark(id); hop(d); $("#nameIn").value = p.name; $("#pinIn").value = ""; nearOk = ""; showPick();
  if (loggedIn() && id === me && p.pin){ loginMsg(rememberedMsg()); $(".woof").focus(); }   // this device already knows you: no pin needed
  else if (p.pin){ loginMsg(`Hi ${p.name}. Enter your pin, then WOOF.`); $("#pinIn").focus(); }
  else { loginMsg(`Hi ${p.name}. Pick a 4-digit pin, then WOOF.`); $("#pinIn").focus(); }
});
// pointer lands on a walking dog: it stops right where it is
$("#skyDogs").addEventListener("pointerover", e => {
  const d = e.target.closest(".skydog"); if (!d || !d.classList.contains("moving")) return;
  const box = $("#skyDogs").getBoundingClientRect(), cs = getComputedStyle(d);
  const x = parseFloat(cs.left) / box.width * 100, y = parseFloat(cs.top) / box.height * 100;
  d.style.transitionDuration = "0s"; d.style.left = x + "%"; d.style.top = y + "%"; d._x = x; d._y = y; d.classList.remove("moving");
});
setInterval(() => {
  if (landed || reduced || document.hidden) return;
  const ids = Object.keys(skyDogs); if (!ids.length) return;
  const d = skyDogs[ids[Math.floor(Math.random() * ids.length)]]; if (d.classList.contains("moving") || d.matches(":hover")) return;
  const [x, y] = roamSpot(d), dist = Math.hypot((x - d._x) * innerWidth / 100, (y - parseFloat(d.style.top)) * innerHeight / 100), dur = Math.min(9, Math.max(2.5, dist / 70));
  d.classList.toggle("flip", x < d._x); d.classList.add("moving"); d.style.transitionDuration = dur + "s";
  d.style.left = x + "%"; d.style.top = y + "%"; d._x = x; d._y = y;
  setTimeout(() => d.classList.remove("moving"), dur * 1000);
}, 1400);
/* -- pin show/hide -- */
// an eye button that names the field it controls
const EYE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_SHUT = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg>`;
const pinBtn = id => `<button type="button" class="pinshow" data-act="pinshow" aria-controls="${id}" aria-pressed="false" aria-label="Show pin">${EYE}</button>`;
function setPinShown(btn, show){ if (!btn) return; const f = document.getElementById(btn.getAttribute("aria-controls")), what = f.id === "tripPw" ? "password" : "pin"; f.type = show ? "text" : "password"; btn.innerHTML = show ? EYE_SHUT : EYE; btn.setAttribute("aria-label", (show ? "Hide " : "Show ") + what); btn.setAttribute("aria-pressed", show); }
/* -- going in and coming back -- */
const rememberedMsg = () => people()[me].pin ? `Hi ${pname(me)}. This device remembers you, so just hit woof.` : `Hi ${pname(me)}. Pick a 4-digit pin, then WOOF.`;
function toLanding(){
  closeOverlay(true); goPanel("home", true);
  landed = false; document.documentElement.classList.add("locked", "sky"); $("#land").classList.remove("in"); followDogs();
  document.querySelectorAll(".login .pinshow").forEach(b => setPinShown(b, false));
  if (loggedIn()){ $("#nameIn").value = pname(me); loginMsg(rememberedMsg()); }
  else { loginMsg(NEW_HERE); }
  if (REMOTE && keyBad) loginMsg("This trip has a password. Ask the group for it, then WOOF.");
  showPick(); renderSkyDogs();
}
function enterWorld(msg){
  const from = {}; Object.entries(skyDogs).forEach(([id, d]) => { const r = d.getBoundingClientRect(), s = d.querySelector(".sdw svg")?.getBoundingClientRect(); if (r.width) from[id] = [r.left + r.width/2, r.bottom, s ? s.width : 60]; });
  landed = true; document.documentElement.classList.remove("locked", "sky"); $("#land").classList.add("in"); arriveDogs(from);
  render();
  if (msg) setTimeout(() => toast(msg), reduced ? 0 : 500);
  // everyone starts on the land with the dogs, wherever they were last time
  closeOverlay(true); track.scrollTo({left: 0, behavior: "auto"}); settle();
  try{ history.replaceState(null, "", location.pathname + location.search); }catch(e){}
}
try{ history.scrollRestoration = "manual"; }catch(e){}
$("#switchBtn").addEventListener("click", () => { $("#nameIn").value = ""; toLanding(); loginMsg("Pet your dog, or type your name."); $("#nameIn").focus(); });

/* =============================================
   7. Trip lookups (dates, votes, ideas, money)
   ============================================= */
/* -- dates -- */
const pad = n => String(n).padStart(2,"0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); };
const fmt = (d, o={month:"short", day:"numeric"}) => d.toLocaleDateString(undefined, o);
const dateOpts = () => [...WEEKENDS.map(w => ({id:"w"+w.start, ...w})), ...Object.entries(g(["dates","extra"],{})).map(([id,v]) => ({id, ...v, custom:true}))].sort((a,b) => a.start.localeCompare(b.start));
const WINDOW = ["2027-02-15", "2027-03-21"];
function timeOptions(sel){ let o = `<option value="" ${!sel ? "selected" : ""}>any time</option>`; for (let m = 7*60; m <= 23*60+30; m += 30){ const v = pad(Math.floor(m/60)) + ":" + pad(m%60); o += `<option value="${v}" ${v === sel ? "selected" : ""}>${fmtTime(v)}</option>`; } return o; }
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const nightsBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const dateById = id => dateOpts().find(d => d.id === id);
const dateLabel = d => { const s = parse(d.start), e = parse(d.end); return s.getMonth()===e.getMonth() ? `${fmt(s)} to ${e.getDate()}` : `${fmt(s)} to ${fmt(e)}`; };
function dateScore(id){ const v = g(["dates","votes",id],{}); let y=0,m=0; Object.values(v).forEach(x => x==="y"?y++: x==="m"?m++:0); return {y, m, score: y*2+m}; }

/* -- votes -- */
const votersOf = (bucket, id) => Object.keys(g(["votes",bucket,id],{}));
const iVoted = (bucket, id) => !!g(["votes",bucket,id,me], false);
function leader(items, bucket){ let best=null, n=0; items.forEach(it => { const c = votersOf(bucket, it.id).length; if (c > n){ n=c; best=it; } }); return best; }
const currentDest = () => DESTS.find(d => d.id === g(["locks","dest"])) || leader(DESTS, "dest");
const stays = () => Object.entries(g(["stays"],{})).map(([id,v]) => ({id,...v}));

/* -- ideas -- */
function acts(){
  const removed = g(["acts","removed"],{});
  const seeds = [];
  DESTS.forEach(d => d.ideas.forEach((t,i) => seeds.push({id:`s-${d.id}-${i}`, title:t, dest:d.id, seed:true})));
  GENERIC_ACTS.forEach((t,i) => seeds.push({id:`s-any-${i}`, title:t, dest:"any", seed:true}));
  const custom = Object.entries(g(["acts","items"],{})).map(([id,v]) => ({id, ...v}));
  const over = g(["acts","over"],{});
  return [...seeds, ...custom].filter(a => !removed[a.id]).map(a => { const m = SEED_META[a.id]; const b = m ? {...a, type:m[0], time:m[1], budget:m[2]} : a; return over[a.id] ? {...b, ...over[a.id]} : b; });
}
let actFilter = "auto";
const actFilterNow = () => actFilter === "auto" ? (currentDest()?.id || "all") : actFilter;
const visibleActs = () => { const f = actFilterNow(); return acts().filter(a => f === "all" || a.dest === f || a.dest === "any"); };
function tripDays(){
  const d = dateById(g(["locks","dates"]));
  if (!d) return ["Day 1","Day 2","Day 3"].map((l,i) => ({key:"d"+i, label:l}));
  const out = []; for (let x = parse(d.start), i=0; x <= parse(d.end); x.setDate(x.getDate()+1), i++) out.push({key:"d"+i, label: fmt(x,{weekday:"long", month:"short", day:"numeric"})});
  return out;
}
function fmtTime(t){ const [h,m] = t.split(":").map(Number); return `${(h%12)||12}${m?":"+pad(m):""}${h<12?"am":"pm"}`; }

/* -- map, money, music, gear -- */
let mapQ = null, lastMapSrc = "";
function mapSrc(){
  const mm = g(["map","mymaps"],""), mid = (mm.match(/[?&]mid=([\w-]+)/) || [])[1];
  if (mapQ === "__mymap" && mid) return `https://www.google.com/maps/d/embed?mid=${encodeURIComponent(mid)}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(mapQ || currentDest()?.town || "Upstate New York")}&output=embed`;
}
function showMap(q){ mapQ = q; openRoom("where"); setTab("where", "map"); }
function ledger(){
  const exps = Object.entries(g(["money"],{})).map(([id,v]) => ({id, ...v})).sort((a,b)=>b.ts-a.ts);
  const bal = {};
  exps.forEach(e => { const split = (e.split||[]).filter(Boolean); if (!split.length) return; bal[e.payer] = (bal[e.payer]||0) + e.amount; split.forEach(p => bal[p] = (bal[p]||0) - e.amount/split.length); });
  const cred = [], debt = [];
  Object.entries(bal).forEach(([p,v]) => { if (v > .005) cred.push([p,v]); else if (v < -.005) debt.push([p,-v]); });
  cred.sort((a,b)=>b[1]-a[1]); debt.sort((a,b)=>b[1]-a[1]);
  const pays = []; let i=0, j=0;
  while (i < debt.length && j < cred.length){ const x = Math.min(debt[i][1], cred[j][1]); pays.push({from:debt[i][0], to:cred[j][0], amt:x}); debt[i][1] -= x; cred[j][1] -= x; if (debt[i][1] < .005) i++; if (cred[j][1] < .005) j++; }
  return {exps, bal, pays, total: exps.reduce((s,e)=>s+e.amount,0)};
}
function packItems(){
  const removed = g(["pack","removed"],{}), over = g(["pack","over"],{}), order = g(["pack","order"],[]);
  const list = [...SEED_PACK.map((t,i) => ({id:"s"+i, t: over["s"+i] || t, seed:true})), ...Object.entries(g(["pack","items"],{})).map(([id,v]) => ({id, t:v.t}))].filter(i => !removed[i.id]);
  const at = id => { const k = Array.isArray(order) ? order.indexOf(id) : -1; return k < 0 ? 1e6 : k; };
  return list.map((x, n) => ({...x, n})).sort((a,b) => at(a.id) - at(b.id) || a.n - b.n);
}

/* =============================================
   8. Pages and navigation
   ============================================= */
/* The page is one horizontal track: home, then each section. "scene" is the section in view
   (null on home). The profile opens over it as an overlay. */
const PANELS = ["home", "where", "dates", "plan", "bring", "money", "scrapbook"];
const FLOWERS = [["where","Location"], ["dates","Dates"], ["plan","Plan"], ["bring","Pack"], ["money","Money"], ["scrapbook","Scrapbook"]];
let scene = null, overlay = null;
const track = $("#track");
const panelEl = id => id === "home" ? $("#land") : document.getElementById("room-" + id);
const panelNow = () => PANELS[Math.max(0, Math.min(PANELS.length - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))))];
function goPanel(id, instant){
  if (id !== "home" && !landed){ toast("Say woof first"); $("#nameIn").focus(); return; }
  const i = PANELS.indexOf(id); if (i < 0) return;
  closeOverlay(true); hideDogCard();
  trip = {from: PANELS.indexOf(scene || "home"), to: i};   // dogs walk straight from this page's spots to that page's
  track.scrollTo({left: i * track.clientWidth, behavior: instant || reduced ? "auto" : "smooth"});
  if (instant) settle();
}
function settle(){
  const id = panelNow(), next = id === "home" ? null : id;
  trip = null; const L = $("#dogLayer");
  if (next === scene){ if (!arriving) L.classList.remove("travel"); placeDogs(true); return; }
  if (scene) panelEl(scene).dispatchEvent(new Event("close"));
  scene = next;
  try{ history.replaceState(null, "", scene ? "#" + scene : location.pathname + location.search); }catch(e){}
  document.querySelectorAll("#flowers .flw").forEach(b => { const on = b.dataset.go === scene; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); });
  if (scene === "where") renderMap();
  if (scene === "scrapbook") renderScrap();
  if (scene === "dates") renderDates();
  // a new section: the dogs are already standing in their spots there, no walking across
  L.classList.add("travel"); renderSeats(); placeDogs(false);   // copies for extra votes pop into place, no resizing
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!arriving) L.classList.remove("travel"); }));
}
let settleT = 0;
track.addEventListener("scroll", () => { clearTimeout(settleT); settleT = setTimeout(settle, 110); hideDogCard(); travelDogs(); }, {passive:true});
let trip = null;
function travelDogs(){
  if (!landed || overlay) return;
  const L = $("#dogLayer"), f = track.scrollLeft / Math.max(1, track.clientWidth), here = PANELS.indexOf(scene || "home");
  if (Math.abs(f - here) < .001) return;   // sitting still on a page
  const from = trip ? trip.from : here, to = trip ? trip.to : (f > here ? Math.min(PANELS.length - 1, here + 1) : Math.max(0, here - 1));   // a swipe goes one page over
  if (from === to) return;
  const p = Math.max(0, Math.min(1, (f - from) / (to - from)));
  L.classList.add("travel"); renderSeats();
  const spot = (i, id) => { const st = [...panelEl(PANELS[i]).querySelectorAll(".seat-slot")].find(x => x.dataset.dog === id && x.offsetParent); if (!st) return null; const r = st.getBoundingClientRect(); return [r.left + r.width/2, r.bottom, r.width]; };
  L.querySelectorAll(".wdog:not(.dying)").forEach(d => {
    if (d.classList.contains("clone")){ d.classList.add("gone"); return; }   // extra copies come back when the page lands
    const A = spot(from, d.dataset.id), B = spot(to, d.dataset.id);
    if (!A && !B){ d.classList.add("gone"); return; }
    const [x, y, w] = A && B ? A.map((v, k) => v + (B[k] - v) * p) : (A || B);   // on both pages: walk across; on one: ride along with it
    if (A && B && Math.abs(B[0] - A[0]) > 6) d.classList.toggle("left", B[0] < A[0]);
    d.classList.remove("gone", "clipped"); d.classList.toggle("walking", !!(A && B) && p < 1);
    d.style.transitionDuration = "0s"; d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; d.style.setProperty("--w", w.toFixed(1) + "px"); d.classList.toggle("small", w < 40);
    d._x = x; d._y = y;
  });
}
track.addEventListener("scrollend", () => { clearTimeout(settleT); settle(); });
addEventListener("resize", () => { const i = PANELS.indexOf(scene || "home"); track.scrollTo({left: i * track.clientWidth, behavior: "auto"}); });
// a vertical wheel turns into a step sideways, unless something under the pointer can still scroll that way
/* Sections move sideways only: horizontal swipe or trackpad scroll, the arrow keys, or the flowers.
   A vertical wheel just scrolls the section you are in. */
document.addEventListener("keydown", e => {
  if (e.key === "Escape"){ if (overlay) closeOverlay(); else if (scene) goPanel("home"); return; }
  if (overlay || !["ArrowLeft","ArrowRight"].includes(e.key) || e.target.closest("input, textarea, select, [contenteditable]")) return;
  const i = PANELS.indexOf(scene || "home") + (e.key === "ArrowRight" ? 1 : -1); if (i >= 0 && i < PANELS.length){ e.preventDefault(); goPanel(PANELS[i]); }
});
function openRoom(id){
  if (PANELS.includes(id)){ goPanel(id); return; }
  const el = document.getElementById("room-" + id); if (!el || overlay === id) return;
  closeOverlay(true); hideDogCard();
  overlay = id; document.documentElement.classList.add("in-scene"); document.documentElement.classList.toggle("on-crew", id === "crew");
  el.hidden = false; void el.offsetWidth; el.classList.add("on");
  renderSeats(); setTimeout(() => placeDogs(true), reduced ? 0 : 120);
  setTimeout(() => el.querySelector(".stitle")?.focus({preventScroll:true}), 60);
}
function closeOverlay(quick){
  if (!overlay) return;
  const el = document.getElementById("room-" + overlay), was = overlay; overlay = null;
  el.classList.remove("on"); el.dispatchEvent(new Event("close"));
  document.documentElement.classList.remove("in-scene", "on-crew"); hideDogCard(); updateBlooms();
  setTimeout(() => { if (overlay !== was) el.hidden = true; }, quick || reduced ? 0 : 420);
  setTimeout(() => placeDogs(true), quick ? 0 : 160);
}
/* -- flower nav -- */
/* drawn once: loose blue loops on stems, standing in a line of grass */
function flowerSvg(seed, color = "#6E9CEA", bud = false){
  const r = n => ((Math.sin(seed * 97.1 + n * 13.7) + 1) / 2);
  const loops = [0,1,2,3,4].map(k => { const a = k * 72 + r(k) * 26 - 13, rx = 8 + r(k + 5) * 4, ry = 17 + r(k + 9) * 6;
    return `<ellipse cx="50" cy="${(40 - ry).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${a.toFixed(1)} 50 40)"/>`; }).join("");
  const sx = 50 + (r(20) - .5) * 8;
  // a closed bud: three narrow petals folded upward, shown until it blooms
  const budSvg = bud ? `<g class="bud"><path d="M50 44 C40 34 42 20 50 12 C58 20 60 34 50 44Z"/><path d="M50 44 C36 38 34 26 38 18"/><path d="M50 44 C64 38 66 26 62 18"/></g>` : "";
  return `<svg class="fl" viewBox="0 0 100 160" overflow="visible" aria-hidden="true"><g fill="none" stroke="${color}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 46 C${(50 + (r(21) - .5) * 6).toFixed(1)} 90 ${sx.toFixed(1)} 120 ${sx.toFixed(1)} 160"/>${budSvg}<g class="petals">${loops}<ellipse cx="50" cy="40" rx="5" ry="4"/></g></g></svg>`;
}
function grassSvg(){
  let d = "M0 40", x = 0, k = 0;
  while (x < 1000){ const up = 6 + ((Math.sin(k * 2.3) + 1) / 2) * 30, w = 9 + ((Math.cos(k * 1.7) + 1) / 2) * 12; d += ` L${(x + w/2).toFixed(1)} ${(46 - up).toFixed(1)} L${(x + w).toFixed(1)} 46`; x += w; k++; }
  return `<svg class="grass" viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="#A8EB8A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
/* Location, Dates and Plan are pink buds that bloom once you've made your picks there */
const BUDS = {where:1, dates:1, plan:1};
$("#flowers").innerHTML = grassSvg() + `<div class="flrow">${FLOWERS.map(([id, lab], k) => `<button type="button" class="flw ${BUDS[id] ? "budding" : "bloom"}" data-go="${id}">${flowerSvg(k + 1, BUDS[id] ? "#E86F8B" : "#6E9CEA", !!BUDS[id])}<span class="fll">${lab}</span><span class="flp" data-sec="${id}" aria-hidden="true"></span></button>`).join("")}</div>`;
function picked(sec, who = me){
  if (!who || !people()[who]) return false;
  const me = who;   // check this person's picks
  if (sec === "where") return DESTS.some(d => g(["votes","dest",d.id,me])) || stays().some(x => g(["votes","stay",x.id,me]));
  if (sec === "dates") return Object.values(g(["dates","votes"],{})).some(v => v[me] && v[me] !== "n");
  if (sec === "plan") return Object.values(g(["itin"],{})).some(i => i.by === me) || Object.values(g(["acts","items"],{})).some(a => a.by === me);
  return true;
}
function updateBlooms(){ const who = overlay === "crew" && viewing ? viewing : me;
  document.querySelectorAll("#flowers .flw.budding").forEach(b => { const on = picked(b.dataset.go, who); b.classList.toggle("bloom", on); b.setAttribute("aria-label", `${b.querySelector(".fll").textContent}${on ? "" : ", not picked yet"}`); }); }
$("#flowers").addEventListener("click", e => { const b = e.target.closest(".flw"); if (!b) return; goPanel(b.dataset.go === scene ? "home" : b.dataset.go); });
/* -- section headers and tabs -- */
/* section headers: title and tabs share a row, and each section has a yard where dogs wait */
document.querySelectorAll(".scene.panel").forEach(pn => {
  const sc = pn.querySelector(".scin"), h = sc.querySelector(".stitle"), tabs = sc.querySelector(".rbody > .tabs"), strip = pn.querySelector(".strip");
  const head = document.createElement("div"); head.className = "shead"; h.before(head); head.append(h); if (tabs) head.append(tabs);
  strip.classList.add("yard"); head.after(strip);
});
$("#room-bring").addEventListener("close", () => { editGear = editBag = false; renderPack(); });
$("#room-where").addEventListener("close", () => { editingStay = null; renderStays(); });
$("#room-plan").addEventListener("close", () => { editBalls = false; editDays.clear(); renderActs(); renderPlan(); });
document.addEventListener("change", e => { if (e.target.id === "wxSel"){ wxDest = e.target.value; ls.set("upstate-wx", wxDest); renderDates(); placeDogs(false); } });
$("#room-dates").addEventListener("close", () => { draft = null; renderDates(); });
document.addEventListener("keydown", e => { const b = e.target.closest?.(".rbar[data-pick]"); if (b && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); ACT.pick({b:"dates", id:b.dataset.id}); } });
document.addEventListener("keydown", e => { const c = e.target.matches?.(".opt[data-pick]") && e.target; if (c && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); ACT.pick({b:c.dataset.pick, id:c.dataset.id}); } });   // area cards vote from the keyboard too
$("#room-money").addEventListener("close", () => { editingExp = null; renderMoney(); });
function setTab(group, tab){
  document.querySelectorAll(`[data-tabs="${group}"] [data-tab]`).forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
  const room = document.querySelector(`[data-tabs="${group}"]`).closest(".scene");
  room.querySelectorAll("[data-pane]").forEach(p => p.hidden = p.dataset.pane !== tab); room.dataset.tab = tab;
  if (tab === "map") renderMap();
  renderSeats(); placeDogs(true);
}
document.querySelectorAll("[data-tabs]").forEach(t => t.addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) setTab(t.dataset.tabs, b.dataset.tab); }));

/* =============================================
   9. Drawing each section
   ============================================= */
function render(){
  setTimeout(() => { renderSeats(); placeDogs(true); }, 0);
  if (!landed){ showPick(); renderSkyDogs(); }
  syncLabel(); renderWorld(); renderCrew(); renderDates(); renderDests(); renderStays(); renderActs();
  renderMap(); renderPlan(); renderPack(); renderMoney(); renderScrap();
}

/* -- home -- */
function renderWorld(){
  updateBlooms();
  const ld = dateById(g(["locks","dates"]));
  if (ld){ const days = Math.ceil((parse(ld.start) - new Date().setHours(0,0,0,0)) / 864e5); $("#cornerL").innerHTML = `<span>${days > 0 ? `<b>${days} days</b> to ${esc(dateLabel(ld))}` : esc(dateLabel(ld))}</span>`; }
  else $("#cornerL").innerHTML = "";
  const wide = matchMedia("(min-width:761px)").matches;
  // the pack of dogs
  const ids = Object.keys(people()).sort((a,b) => (people()[a].joined||0) - (people()[b].joined||0));
  $("#pack").classList.toggle("many", ids.length > 8);
  $("#pack").innerHTML = ids.map((id, k) => { const [x,y] = HOME_SLOTS[k % HOME_SLOTS.length], jitter = k >= HOME_SLOTS.length ? 4 : 0;
    const p = roamPos[id] || (wide ? [x + jitter, y - jitter] : MOBILE_SLOTS[k % MOBILE_SLOTS.length]);
    return `<span class="seat-slot wseat" data-dog="${esc(id)}" style="left:${p[0]}%; top:${p[1]}%;"></span>`; }).join("");
}
let wasWide = matchMedia("(min-width:761px)").matches;
addEventListener("resize", () => { const w = matchMedia("(min-width:761px)").matches; if (w !== wasWide){ wasWide = w; renderWorld(); placeDogs(false); } });

/* -- profile -- */
let viewing = null;   // whose picks the crew panel shows (defaults to you)
/* The dawgs: the dog you're looking at on the left (you, unless you tapped someone else),
   the rest of the pack on the right, and their picks sitting above each flower. */
/* The rest of the pack gathers toward the right: columns fill from the right edge leftward,
   rows staggered like dogs milling about, and dogs get smaller once the pack is big. */
function packSpots(n){
  const rows = n <= 4 ? 2 : n <= 9 ? 3 : 4, cols = Math.ceil(n / rows), step = Math.min(24, 84 / Math.max(1, cols));
  return Array.from({length:n}, (_, k) => { const c = Math.floor(k / rows), r = k % rows;
    return [92 - c * step - (r % 2) * step * .45, 6 + r * (86 / rows) + ((c * 37 + r * 13) % 9)]; });
}
function pickSummary(id){
  const dv = g(["dates","votes"],{}), lbl = list => list.length > 2 ? `${list.slice(0,2).join(", ")} +${list.length - 2}` : list.join(", ");
  const L = ledger(), bal = L.bal[id] || 0;
  const sc = Object.values(g(["scrap","items"],{})).filter(x => x.by === id).length + Object.values(g(["scrap","strokes"],{})).filter(x => x.by === id && !x.erase).length;
  return {
    where: lbl([...DESTS.filter(d => g(["votes","dest",d.id,id])).map(d => d.name), ...stays().filter(x => g(["votes","stay",x.id,id])).map(x => x.name)]),
    dates: dateOpts().filter(d => dv[d.id]?.[id] && dv[d.id][id] !== "n").map(d => dateLabel(d)),
    plan: lbl(acts().filter(a => g(["votes","act",a.id,id])).map(a => a.title)),
    bring: lbl(packItems().filter(i => g(["pack","claims",i.id]) === id).map(i => i.t)),
    money: Math.abs(bal) > .005 ? (bal > 0 ? `gets back ${money(bal)}` : `owes ${money(-bal)}`) : "",
    scrapbook: sc ? `${sc} on the board` : ""
  };
}
function renderCrew(){
  setTimeout(updateBlooms, 0);
  const ids = Object.keys(people()).sort((a,b) => (people()[a].joined||0) - (people()[b].joined||0));
  if (!viewing || !people()[viewing]) viewing = me;
  const v = viewing, pv = people()[v];
  // the rest of the pack
  const others = ids.filter(id => id !== v), spots = packSpots(others.length), small = others.length > 8;
  $("#crewList").innerHTML = others.map((id, k) => { const [x, y] = spots[k];
    return `<span class="pfspot ${small ? "small" : ""}" data-id="pf-${k}" style="left:${x.toFixed(1)}%; top:${y.toFixed(1)}%">${seat(id)}</span>`; }).join("")
    || `<p class="empty">The pack fills in as people join.</p>`;
  // their picks, above the flowers
  const sum = pv ? pickSummary(v) : {};
  // on wide screens the picks grow out of each flower; on phones they're a list on the page
  FLOWERS.forEach(([sec]) => { const val = sum[sec], list = Array.isArray(val) ? val : val ? [val] : [], el = document.querySelector(`#flowers .flp[data-sec="${sec}"]`); if (el) el.innerHTML = list.map(t => `<span>${esc(t)}</span>`).join(""); });
  $("#pfPicks").innerHTML = FLOWERS.map(([sec, lab]) => { const val = sum[sec], list = Array.isArray(val) ? val : val ? [val] : [];
    return `<div class="pfp" data-sec="${sec}"><span class="sr">${lab}: </span>${list.map(t => `<span>${esc(t)}</span>`).join("")}</div>`; }).join("");
  const box = $("#myCrew");
  if (box.contains(document.activeElement) && document.activeElement.tagName === "INPUT"){ placeDogs(true); return; }
  if (!pv){ box.innerHTML = ""; return; }
  setTimeout(() => { if (overlay === "crew") placeDogs(true); }, 0);
  const big = `<span class="pfbig" data-id="pf-big">${seat(v)}</span>`;
  if (v !== me){
    box.innerHTML = `${big}${pv.note ? `<p class="pfnote">${esc(pv.note)}</p>` : ""}
      <div class="pfbtns">${pv.bark ? `<button class="pill" data-act="barkonly" data-id="${esc(v)}">▶ hear ${esc(pname(v))}'s bark</button>` : ""}</div>`;
    return;
  }
  box.innerHTML = `${big}
    <div class="pfbtns"><button class="pill" data-act="nextdog">change breed</button>${barkUI(pv)}</div>
    <form class="add pfform" id="nameForm"><label class="fld"><span class="fldlab">Your name</span><input class="line" id="nameNew" maxlength="30" value="${esc(pv.name || "")}" autocomplete="off"></label><button class="pill">rename</button></form>
    <form class="add pfform" id="noteForm"><label class="fld"><span class="fldlab">Note for the group</span><input class="line" id="noteIn" maxlength="120" value="${esc(pv.note||"")}" placeholder="e.g. arriving late, no skiing"></label><button class="pill">save note</button></form>
    <form class="add pfform" id="pinForm"><input class="line narrow" id="pinNew" type="password" inputmode="numeric" maxlength="4" autocomplete="off" value="${esc(myPin())}" placeholder="${pv.pin && !myPin() ? "Not saved on this device" : "Pin (4 digits)"}" aria-label="Pin (4 digits)">${pinBtn("pinNew")}<button class="pill">${pv.pin ? "change pin" : "set pin"}</button></form>
    <p class="meta">${pv.pin ? "Your pin lets you come in from any device." : "Set a pin so only you can sign in as you."}</p>
    <p class="pfdel"><button type="button" class="textbtn danger" data-act="delme">delete this account</button></p>`;
}

/* -- dates and weather -- */
/* Dates as a calendar. The window (Mon Feb 15 to Sun Mar 21) is exactly five weeks.
   Every option is a bar across its days, and dogs stand on the bar their owner picked.
   Tap a day to arrive and another to leave to add a range of your own. */
let draft = null, focusDate = null;
/* Weather from Open-Meteo (free, no key). Until a day is within the 16-day forecast it
   shows what that date was typically like over the last five winters. */
const WX = {}, WX_YEARS = [2021, 2022, 2023, 2024, 2025];
let wxDest = ls.get("upstate-wx", "");
const wxArea = () => DESTS.find(d => d.id === wxDest) || currentDest() || DESTS[1];
function wxCache(key, maxAge, url){
  try{ const c = JSON.parse(localStorage.getItem(key) || "null"); if (c && Date.now() - c.t < maxAge) return Promise.resolve(c.d); }catch(e){}
  return fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { try{ localStorage.setItem(key, JSON.stringify({t: Date.now(), d})); }catch(e){} return d; });
}
const wxCat = c => c == null ? "cloud" : c <= 1 ? "sun" : c <= 48 ? "cloud" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : "rain";
const CAT_WORD = {sun:"sunny", cloud:"cloudy", rain:"rain", snow:"snow"};
const WINDY = 20;   // mph, daily max
function loadWx(area){
  if (WX[area.id]) return; WX[area.id] = {state: "loading"};
  const [la, lo] = area.ll, q = `latitude=${la}&longitude=${lo}&temperature_unit=fahrenheit&precipitation_unit=inch&wind_speed_unit=mph&timezone=America%2FNew_York`;
  const norm = wxCache(`wx2-norm-${area.id}`, 30*864e5, `https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${WX_YEARS[0]}-02-15&end_date=${WX_YEARS.at(-1)}-03-21&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_speed_10m_max`).then(d => {
    const by = {}, D = d.daily; D.time.forEach((t, i) => { const md = t.slice(5); if (md < "02-15" || md > "03-21") return;
      const hi = D.temperature_2m_max[i], lw = D.temperature_2m_min[i]; if (hi == null || lw == null) return;
      const o = by[md] ||= {hi:0, lo:0, n:0, snowy:0, windy:0, cats:{sun:0, cloud:0, rain:0, snow:0}};
      const cat = (D.snowfall_sum[i] || 0) >= 0.1 ? "snow" : wxCat(D.weather_code[i]);
      o.hi += hi; o.lo += lw; o.n++; o.cats[cat]++; if (cat === "snow") o.snowy++; if ((D.wind_speed_10m_max[i] || 0) >= WINDY) o.windy++; });
    Object.values(by).forEach(o => { o.hi = Math.round(o.hi / o.n); o.lo = Math.round(o.lo / o.n);
      o.cat = ["snow","rain","cloud","sun"].reduce((b, c) => o.cats[c] > o.cats[b] ? c : b, "snow"); });
    return by; });
  const today = new Date(); today.setHours(0,0,0,0);
  const inRange = (parse(WINDOW[0]) - today) / 864e5 <= 15 && parse(WINDOW[1]) >= today;
  const fc = !inRange ? Promise.resolve({}) : wxCache(`wx2-fc-${area.id}`, 3*36e5, `https://api.open-meteo.com/v1/forecast?${q}&forecast_days=16&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,precipitation_probability_max,wind_speed_10m_max`).then(d => {
    const by = {}, D = d.daily; D.time.forEach((t, i) => by[t] = {hi: Math.round(D.temperature_2m_max[i]), lo: Math.round(D.temperature_2m_min[i]), snow: D.snowfall_sum[i] || 0, pp: D.precipitation_probability_max[i], cat: (D.snowfall_sum[i] || 0) >= 0.1 ? "snow" : wxCat(D.weather_code[i]), wind: Math.round(D.wind_speed_10m_max[i] || 0)}); return by; });
  Promise.allSettled([norm, fc]).then(([n, f]) => {
    WX[area.id] = n.status === "fulfilled" ? {state: "ok", norm: n.value, fc: f.status === "fulfilled" ? f.value : {}} : {state: "error"};
    if (scene === "dates"){ renderDates(); placeDogs(false); }
  });
}
const WXI = {   // small line icons drawn on a 12 by 12 grid
  sun:   `<circle cx="6" cy="6" r="2.3"/><path d="M6 .8v1.4M6 9.8v1.4M.8 6h1.4M9.8 6h1.4M2.3 2.3l1 1M8.7 8.7l1 1M2.3 9.7l1-1M8.7 3.3l1-1"/>`,
  cloud: `<path d="M3.4 9.2h5.4a2.2 2.2 0 0 0 .2-4.4A3 3 0 0 0 3.2 5.6a1.8 1.8 0 0 0 .2 3.6Z"/>`,
  rain:  `<path d="M3.4 7h5.4a2 2 0 0 0 .2-4A2.8 2.8 0 0 0 3.6 3.6a1.7 1.7 0 0 0-.2 3.4ZM4 8.8l-.6 1.8M6.4 8.8l-.6 1.8M8.8 8.8l-.6 1.8"/>`,
  snow:  `<path d="M6 1v10M1.7 3.5l8.6 5M1.7 8.5l8.6-5"/>`,
  wind:  `<path d="M1 4.4h6.4a1.6 1.6 0 1 0-1.6-1.6M1 7.4h8.6a1.6 1.6 0 1 1-1.6 1.6"/>`
};
const wxIcon = k => `<svg class="wi" viewBox="0 0 12 12" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">${WXI[k]}</svg>`;
function wxDay(day){   // {hi, lo, cat, windy, live, text}
  const w = WX[wxArea().id]; if (!w || w.state !== "ok") return null;
  const f = w.fc[day];
  if (f) return {hi: f.hi, lo: f.lo, cat: f.cat, windy: f.wind >= WINDY, live: true,
    text: `Forecast: high ${f.hi}°, low ${f.lo}°, ${f.cat === "snow" ? `snow, ${f.snow.toFixed(1)} in` : CAT_WORD[f.cat]}${f.pp != null && f.cat !== "sun" ? ` (${f.pp}% chance of precipitation)` : ""}${f.wind >= WINDY ? `, windy (gusting to ${f.wind} mph)` : ""}`};
  const o = w.norm[day.slice(5)]; if (!o) return null;
  return {hi: o.hi, lo: o.lo, cat: o.cat, windy: o.windy / o.n >= .5, live: false,
    text: `Typical: high ${o.hi}°, low ${o.lo}°, usually ${CAT_WORD[o.cat]}${o.cat !== "snow" && o.snowy ? `, snow in ${o.snowy} of the last ${o.n} years` : o.cat === "snow" ? ` (${o.snowy} of the last ${o.n} years)` : ""}${o.windy / o.n >= .5 ? ", often windy" : ""}`};
}
function wxRange(d){
  const days = []; for (let x = d.start; x <= d.end; x = addDays(x, 1)) days.push(x);
  const ws = days.map(wxDay).filter(Boolean); if (!ws.length) return "";
  const avg = k => Math.round(ws.reduce((a, w) => a + w[k], 0) / ws.length), cnt = c => ws.filter(w => w.cat === c).length, live = ws.filter(w => w.live).length;
  const main = ["sun","cloud"].sort((a,b) => cnt(b) - cnt(a))[0], bits = [];
  if (cnt("sun") + cnt("cloud")) bits.push(`mostly ${CAT_WORD[main]}`);
  if (cnt("snow")) bits.push(`snow on ${cnt("snow")} of ${ws.length} days`);
  if (cnt("rain")) bits.push(`rain on ${cnt("rain")}`);
  const wd = ws.filter(w => w.windy).length; if (wd) bits.push(`windy on ${wd}`);
  return `${WX[wxArea().id]?.sample ? "Sample, " : ""}${esc(wxArea().name)}${live === ws.length ? " forecast" : live ? " (partly forecast)" : ", typically"}: highs around ${avg("hi")}°F, lows around ${avg("lo")}°F, ${bits.join(", ")}.`;
}
const DOW = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const dayIdx = s0 => Math.round((parse(s0) - parse(WINDOW[0])) / 864e5);   // 0..34

/* Two ways to mark the calendar: WOOF the ranges that work, or tap single days you can't make. */
let calMode = "woof";
const awayOn = day => Object.keys(g(["dates","away"],{})).filter(id => people()[id] && g(["dates","away",id,day]));
function renderDates(){
  $("#dateList").classList.toggle("awaymode", calMode === "away");
  $("#dogLayer").classList.toggle("awaydim", calMode === "away" && scene === "dates");
  document.querySelectorAll("[data-act=calmode]").forEach(b => { const on = b.dataset.m === calMode; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
  $("#calHint").textContent = calMode === "away" ? "Tap each day you can't make it. Tap again to clear it." : "Tap every range that works for you. To suggest other dates, tap the day you'd arrive and the day you'd leave.";
  const opts = dateOpts(), locked = g(["locks","dates"]), area = wxArea();
  if (scene === "dates") loadWx(area);
  const w = WX[area.id], live = w?.state === "ok" && Object.keys(w.fc).length;
  if (!$("#wxHead").contains(document.activeElement))
    $("#wxHead").innerHTML = `<label class="wxpick"><select class="line narrow" id="wxSel" aria-label="Weather for">${DESTS.map(d => `<option value="${d.id}" ${d.id === area.id ? "selected" : ""}>weather in ${esc(d.name)}</option>`).join("")}</select></label>
      ${w?.state === "error" ? `<p class="wxnote">Weather can't load in this preview. It loads on your own site. <button class="textbtn" data-act="wxsample">show sample weather</button></p>` : w?.sample ? `<p class="wxnote">Sample weather for this preview, not real data. <button class="textbtn" data-act="wxreal">hide sample</button></p>` : ""}`;
  const lead = !locked && opts.map(d => ({d, y: dateScore(d.id).y})).sort((a,b) => b.y - a.y)[0];
  const leadId = lead && lead.y ? lead.d.id : null;
  const [ds, de] = draft ? [dayIdx(draft.start), dayIdx(draft.end || draft.start)] : [-1, -1];
  $("#calHead").innerHTML = DOW.map(d => `<span>${d}</span>`).join("");
  let html = "";
  for (let w = 0; w < 5; w++){
    let cells = "";
    for (let k = 0; k < 7; k++){
      const n = w*7 + k, day = addDays(WINDOW[0], n), dt = parse(day), first = n === 0 || dt.getDate() === 1;
      const cls = n === ds || n === de ? "edge" : (n > ds && n < de ? "in" : ""), wd = wxDay(day);
      const aw = awayOn(day), meAway = aw.includes(me), awTxt = aw.length ? `${aw.map(pname).join(", ")} away` : "";
      cells += `<button type="button" class="cday ${cls} ${meAway ? "awayme" : ""}" style="grid-row:1; grid-column:${k+1}" data-act="day" data-d="${day}" aria-label="${esc(fmt(dt,{weekday:"long", month:"long", day:"numeric"}))}${wd ? ". " + esc(wd.text) : ""}${awTxt ? ". " + esc(awTxt) : ""}" ${wd || awTxt ? `title="${esc([wd?.text, awTxt].filter(Boolean).join(". "))}"` : ""}>${aw.length ? `<span class="awc">${aw.length} away</span>` : ""}<span class="dn">${first ? `<small>${esc(fmt(dt,{month:"short"}))}</small>` : ""}${dt.getDate()}</span>${wd ? `<span class="wx ${wd.live ? "live" : ""}">${wxIcon(wd.cat)}${wd.hi}°${wd.windy ? wxIcon("wind") : ""}</span>` : ""}</button>`;
    }
    // bar segments for every option touching this week, stacked into lanes
    const segs = opts.map(d => { const a = dayIdx(d.start), b = dayIdx(d.end), lo = Math.max(a, w*7), hi = Math.min(b, w*7+6); return lo <= hi ? {d, lo: lo - w*7, hi: hi - w*7, head: a >= w*7} : null; }).filter(Boolean).sort((x,y) => x.lo - y.lo || y.hi - x.hi);
    const lanes = [];
    segs.forEach(sg => { let l = lanes.findIndex(end => end < sg.lo); if (l < 0){ l = lanes.length; lanes.push(-1); } lanes[l] = sg.hi; sg.lane = l; });
    const bars = segs.map(({d, lo, hi, head, lane}) => {
      const on = iPicked("dates", d.id), lk = locked === d.id;
      const out = [...new Set(Array.from({length: nightsBetween(d.start, d.end) + 1}, (_, i) => awayOn(addDays(d.start, i))).flat())];
      return `<div class="rbar ${on ? "mine" : ""} ${lk ? "locked" : ""} ${focusDate === d.id ? "focus" : ""} ${head ? "" : "cont"}" data-pick="dates" data-id="${d.id}" style="grid-row:${lane+2}; grid-column:${lo+1} / ${hi+2}" role="button" tabindex="0" aria-label="${esc(dateLabel(d))}${on ? ", your pick" : ""}${lk ? ", locked" : ""}">
        ${head ? `<span class="rl">${esc(dateLabel(d))}${lk ? ` <span class="lead">locked</span>` : leadId === d.id ? ` <span class="lead">leading</span>` : ""}${out.length ? ` <span class="awn" title="${esc(out.map(pname).join(", "))} away on some of these days">${out.length} away</span>` : ""}</span><span class="seats">${pickedBy("dates", d.id).map(seat).join("")}</span>${lk || focusDate === d.id || (leadId === d.id && !focusDate) ? `<span class="bctl">${lockCtl("dates", d.id)}${d.custom && !lk ? `<button class="textbtn danger" data-act="datedel" data-id="${d.id}">remove</button>` : ""}</span>` : ""}` : ""}
      </div>`; }).join("");
    html += `<div class="cweek">${cells}${bars}</div>`;
  }
  $("#dateList").innerHTML = html;
  // while drawing a range, a card floats above the dogs to confirm it
  $("#calFloat").hidden = !draft; if (!draft) return;
  const bar = $("#calFloat");
  if (!draft.end){ bar.innerHTML = `<p class="hint">Arriving ${esc(fmt(parse(draft.start),{weekday:"short", month:"short", day:"numeric"}))}. Now tap the day you leave.</p><button class="textbtn" data-act="daycancel">cancel</button>`; return; }
  const dup = opts.find(d => d.start === draft.start && d.end === draft.end), nn = nightsBetween(draft.start, draft.end), wr = wxRange(draft);
  bar.innerHTML = `<div class="cbl"><span class="big disp">${esc(dateLabel(draft))}</span><span class="sub">${nn} night${nn > 1 ? "s" : ""}${wr ? `. ${wr}` : ""}</span></div>
    ${dup ? sendBtn("dates", dup.id) : `<button class="pill solid sm" data-act="dateadd">add these dates</button>`}<button class="textbtn" data-act="daycancel">cancel</button>`;
}

/* -- location -- */
function renderDests(){
  const lead = leader(DESTS,"dest");
  $("#destList").innerHTML = DESTS.map(d => `<article class="opt ${g(["locks","dest"])===d.id?"locked":""} ${iPicked("dest", d.id)?"mine":""}" data-pick="dest" data-id="${d.id}" tabindex="0" role="button" aria-pressed="${iPicked("dest", d.id)}" aria-label="${esc(d.name)}: ${iPicked("dest", d.id) ? "your pick, tap to take it back" : "tap to pick"}">
      <div class="meta">${esc(d.drive)} from NYC${!g(["locks","dest"]) && lead?.id===d.id ? ` <span class="lead">leading</span>` : ""}</div>
      <div class="namerow"><h4 class="optname">${esc(d.name)}</h4>${mapBtn(d.town, d.name)}</div>
      <ul class="dots">${d.ideas.map(i=>`<li>${esc(i)}</li>`).join("")}</ul>
      <div class="seats">${pickedBy("dest", d.id).map(seat).join("")}</div>
    </article>`).join("");
}
function destOptions(){ const cd = currentDest()?.id || "any"; return `<option value="any">Anywhere</option>` + DESTS.map(d => `<option value="${d.id}" ${d.id===cd?"selected":""}>${esc(d.name)}</option>`).join(""); }
let editingStay = null, editingExp = null;
const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11.2A6.5 6.5 0 0 1 18.5 9.8C18.5 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/></svg>`;
const mapBtn = (q, what) => `<button class="iconbtn mapbtn" type="button" data-act="map" data-q="${esc(q)}" aria-label="Show ${esc(what)} on the map" title="Show on map">${PIN}</button>`;
const lockCtl = (kind, id) => `<span class="lockctl">${g(["locks", kind]) === id
  ? `<span class="lockmark">locked</span><button class="textbtn" data-act="unlock" data-k="${kind}">unlock</button>`
  : `<button class="pill sm" data-act="lock" data-k="${kind}" data-id="${id}">lock in</button>`}</span>`;
const editBtn = (act, id, what) => `<button class="iconbtn" type="button" data-act="${act}" data-id="${id}" aria-label="Edit ${esc(what)}">${PENCIL}</button>`;
/* Give every field in the panels a visible label (from data-label), keeping placeholders as examples. */
const FIELD_LABELS = {sName:"Name", sUrl:"Link", sPrice:"Total price ($)", sSleeps:"Sleeps", sDest:"Area", aTitle:"Idea", aDest:"Area", mapQ:"Search the map", myMapUrl:"Shared Google My Map (optional)",
  pItem:"Item", bItem:"Item", eDesc:"What for", eAmt:"Amount ($)", ePayer:"Paid by",
  noteIn:"Note for the group", pinNew:"Pin (4 digits)", esName:"Name", esUrl:"Link", esPrice:"Total price ($)", esSleeps:"Sleeps", esDest:"Area", eaTitle:"Idea", eaDest:"Area"};
function labelFields(root = document){   // fields carry no visible caption; screen readers still get a name
  root.querySelectorAll(".scene .line, .editform .line").forEach(el => {
    const text = el.dataset.label || FIELD_LABELS[el.id]; if (text && !el.getAttribute("aria-label")) el.setAttribute("aria-label", text);
  });
}
function renderStays(){
  ["#sDest","#aDest"].forEach(s => { const el = $(s); if (document.activeElement !== el && !el.dataset.touched) el.innerHTML = destOptions(); });
  const box = $("#stayList"); if (editingStay && box.querySelector("#editStayForm")?.contains(document.activeElement)) return;
  const locked = g(["locks","stay"]);
  const list = stays().sort((a,b) => votersOf("stay",b.id).length - votersOf("stay",a.id).length);
  box.innerHTML = list.length ? list.map(s => {
    const dn = DESTS.find(d=>d.id===s.dest), url = safeUrl(s.url);
    if (editingStay === s.id) return `<li class="stack"><form class="add editform" id="editStayForm" data-id="${s.id}">
        <input class="line" id="esName" value="${esc(s.name)}" required maxlength="80" aria-label="Name">
        <input class="line" type="url" id="esUrl" value="${esc(s.url||"")}" placeholder="Link" maxlength="400" aria-label="Link">
        <input class="line narrow" type="number" id="esPrice" value="${s.price||""}" placeholder="e.g. 1800" min="0" step="1" aria-label="Total price">
        <input class="line narrow" type="number" id="esSleeps" value="${s.sleeps||""}" placeholder="e.g. 8" min="1" step="1" aria-label="Sleeps">
        <select class="line narrow" id="esDest" aria-label="Area" style="flex-basis:160px">${`<option value="any">Anywhere</option>` + DESTS.map(d => `<option value="${d.id}" ${d.id===s.dest?"selected":""}>${esc(d.name)}</option>`).join("")}</select>
        <div class="btnrow" style="width:100%"><button class="pill solid sm">save</button><button class="textbtn" type="button" data-act="stayedit" data-id="">cancel</button><span style="flex:1"></span><button class="textbtn danger" type="button" data-act="staydel" data-id="${s.id}">delete</button></div>
      </form></li>`;
    const pp = s.price ? money(s.price / (s.sleeps ? Math.min(headcount(), s.sleeps) : headcount())) : "";
    const meta = [dn?.name, s.price ? `${money(s.price)} total, about ${pp} each` : "", s.sleeps ? `sleeps ${s.sleeps}` : "", `added by ${esc(pname(s.by))}`].filter(Boolean).join(", ");
    const who = pickedBy("stay", s.id);
    return `<li class="stack stayrow ${locked===s.id?"locked":""} ${iPicked("stay", s.id)?"mine":""}">
      <div class="namerow"><span class="grow"><b>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}</b>${locked===s.id ? ` <span class="lead">booked</span>` : ""}<span class="meta">${meta}</span></span>${dn ? mapBtn(dn.town, s.name) : ""}${editBtn("stayedit", s.id, s.name)}</div>
      <div class="btnrow">${sendBtn("stay", s.id)}${who.length ? `<span class="vdogs" aria-label="${esc(who.map(pname).join(", "))}">${dogRow(who, 8)}</span>` : ""}<span style="flex:1"></span>${lockCtl("stay", s.id)}</div>
    </li>`; }).join("") : `<li class="empty">No places yet. Add the first listing above.</li>`;
}

/* -- plan -- */
/* things to do are balls: drag one onto a day (or tap it and pick the day) to put it on the plan */
let editBalls = false, actSort = "votes";
const TIME_RANK = Object.fromEntries(ACT_TIMES.map((t,i) => [t, i]));
const actSorter = () => (a, b) => {
  const k = actSort, v = x => k === "votes" ? -votersOf("act", x.id).length : k === "budget" ? costOf(x) ?? 1e6 : k === "time" ? TIME_RANK[x.time] ?? 9 : k === "type" ? (ACT_TYPES.indexOf(x.type) + 1 || 99) : x.title.toLowerCase();
  const va = v(a), vb = v(b); return va < vb ? -1 : va > vb ? 1 : a.title.localeCompare(b.title);
};
function renderActs(){
  const filt = actFilterNow();
  $("#actFilter").innerHTML = [["all","all"], ...DESTS.map(d=>[d.id,d.name])].map(([k,l]) => `<button class="pill sm ${filt===k?"on":""}" data-act="afilt" data-v="${k}" aria-pressed="${filt===k}">${esc(l)}</button>`).join("");
  setEditIcon($("#editBallsBtn"), editBalls, "things to do");
  const used = {}; Object.values(g(["itin"],{})).forEach(i => { if (i.act) used[i.act] = (used[i.act]||0) + 1; });
  const box = $("#balls"); box.classList.toggle("editing", editBalls);
  const list = visibleActs().slice().sort(actSorter());
  const head = `<div class="acthead" role="presentation">${[["votes","woofs"],["title","idea"],["type","type"],["time","how long"],["budget","a person"]].map(([k,l]) => `<button type="button" class="textbtn ${actSort === k ? "on" : ""}" data-act="actsort" data-k="${k}" aria-label="Sort by ${l}">${l}${actSort === k ? " ↓" : ""}</button>`).join("")}<span></span></div>`;
  box.innerHTML = list.length ? head + list.map(a => `<div class="actrow ${used[a.id] ? "used" : ""}" role="listitem" data-id="${a.id}" ${editBalls ? "" : `data-drag="ball" data-act="actinfo" tabindex="0"`} aria-label="${esc(a.title)}${used[a.id] ? ", on the plan" : ""}">
      <span class="av">${editBalls ? "" : voteBtn("act", a.id, 4)}</span>
      <span class="at">${used[a.id] ? `<span class="onplan" aria-hidden="true">${CHECK}</span>` : ""}${esc(a.title)}</span>
      <span class="ak">${a.type ? `<span class="tag">${esc(a.type)}</span>` : `<span class="meta">no type</span>`}</span>
      <span class="ad">${a.time ? esc(a.time) : "<span class='meta'>?</span>"}</span>
      <span class="ab">${costLabel(a) ? `${esc(costLabel(a))}<span class="sr"> a person</span>` : "<span class='meta'>?</span>"}</span>

      <span class="ae">${editBalls ? `<button class="x" type="button" data-act="actrm" data-id="${a.id}" data-seed="${a.seed?1:""}" aria-label="Remove ${esc(a.title)}">×</button>` : ""}</span></div>`).join("")
    : `<p class="empty">No ideas yet. Add the first one below.</p>`;
  ["#aType","#aTime"].forEach((q, k) => { const el = $(q); if (!el.options.length) el.innerHTML = `<option value="">${["type","how long"][k]}</option>` + [ACT_TYPES.map(t => [t,t]), ACT_TIMES.map(t => [t,t])][k].map(([v,l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join(""); });
  $("#ballHint").textContent = editBalls ? "Tap × to take one away. Tap the check when you're done." : "Drag one onto a day, or tap it for details.";
  if ($("#actModal").open) renderActModal();
}
/* details for one thing to do */
let infoAct = null;
function renderActModal(){
  const m = $("#actModal"), a = acts().find(x => x.id === infoAct); if (!a){ if (m.open) m.close(); return; }
  const dn = DESTS.find(d => d.id === a.dest), days = tripDays();
  const on = Object.values(g(["itin"],{})).filter(i => i.act === a.id).map(i => days.find(d => d.key === i.day)?.label).filter(Boolean);
  const q = a.title.replace(/\(.*?\)/g, "").trim() + (dn ? " near " + dn.town : " upstate New York");
  const notes = g(["acts","notes",a.id], "");
  if (m.dataset.for !== a.id){   // build once per activity; later updates change parts in place so clicks don't get lost
    m.dataset.for = a.id;
    m.innerHTML = `<div class="amhead"><h3 class="disp" id="amTitle"></h3><button class="xclose" type="button" data-act="actinfoclose" aria-label="Close">×</button></div>
      <p class="meta" id="amMeta"></p>
      <div class="amfacts">
        <select class="line" data-am="type" aria-label="Type"></select>
        <select class="line" data-am="time" aria-label="How long"></select>
        <input class="line" data-am="budget" type="number" min="0" step="5" inputmode="numeric" placeholder="$ a person" aria-label="Ballpark cost per person in dollars">
      </div>
      <div id="amVote" class="amvote"></div>
      <p class="amon"></p>
      <div class="btnrow" id="amDays"></div>
      <textarea class="line amnotes" id="amNotes" maxlength="600" rows="3" aria-label="Details" placeholder="Details, like price, booking or opening hours"></textarea>
      <p class="amlinks"><a id="amMap" target="_blank" rel="noopener">open in Google Maps</a><a id="amWeb" target="_blank" rel="noopener">search the web</a></p>`;
    m.querySelector("#amNotes").value = notes;
    const opts = {type: ACT_TYPES.map(t => [t,t]), time: ACT_TIMES.map(t => [t,t])};
    const blank = {type:"type", time:"how long"};
    m.querySelectorAll("select[data-am]").forEach(sel => sel.innerHTML = `<option value="">${blank[sel.dataset.am]}</option>` + opts[sel.dataset.am].map(([v,l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join(""));
  }
  m.querySelectorAll("[data-am]").forEach(el => { if (document.activeElement !== el) el.value = el.dataset.am === "budget" ? (costOf(a) ?? "") : a[el.dataset.am] || ""; });
  const vb = voteBtn("act", a.id, 6); if (m.querySelector("#amVote")._h !== vb){ m.querySelector("#amVote").innerHTML = vb; m.querySelector("#amVote")._h = vb; }
  const put = (sel, v) => { const el = m.querySelector(sel); if (el.textContent !== v) el.textContent = v; };
  put("#amTitle", a.title); put("#amMeta", (dn ? dn.name : "Anywhere") + (a.by ? `, added by ${pname(a.by)}` : ""));
  put(".amon", on.length ? `On ${on.join(", ")}.` : "Not on a day yet.");
  const dh = days.map(d => `<button class="pill sm" type="button" data-act="ballto" data-id="${a.id}" data-day="${d.key}">add to ${esc(d.label)}</button>`).join("");
  if (m.querySelector("#amDays")._h !== dh){ m.querySelector("#amDays").innerHTML = dh; m.querySelector("#amDays")._h = dh; }
  const ta = m.querySelector("#amNotes"); if (document.activeElement !== ta && ta.value !== notes) ta.value = notes;
  m.querySelector("#amMap").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  m.querySelector("#amWeb").href = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
function openActModal(id){ infoAct = id; renderActModal(); const m = $("#actModal"); if (!m.open){ try{ m.showModal(); }catch(e){ m.setAttribute("open", ""); } } }
$("#actModal").addEventListener("click", e => { if (e.target === e.currentTarget) e.currentTarget.close(); });   // a click on the backdrop closes it
$("#actModal").addEventListener("change", e => {
  const f = e.target.dataset.am; if (f && infoAct){ if (!loggedIn()) return toLanding(); const a = acts().find(x => x.id === infoAct); if (!a) return;
    const v = f === "budget" ? (e.target.value === "" ? "" : Math.max(0, Math.round(+e.target.value))) : e.target.value;
    commit(a.seed ? set(["acts","over",a.id,f], v) : set(["acts","items",a.id,f], v)); return; } if (e.target.id === "amNotes" && infoAct && loggedIn()){ const v = e.target.value.trim(); commit(v ? set(["acts","notes",infoAct], v) : del(["acts","notes",infoAct])); toast("Saved"); } });
const itinOrd = i => i.ord ?? (i.time ? (+i.time.slice(0,2)) * 60 + (+i.time.slice(3)) : 2000);
function addToDay(day, title, act, ord, time = ""){
  if (!loggedIn()) return toLanding();
  const its = Object.values(g(["itin"],{})).filter(i => i.day === day);
  const o = ord ?? (its.length ? Math.max(...its.map(itinOrd)) + 100 : 1000);
  commit(set(["itin", uid()], {day, time, title, ...(act ? {act} : {}), ord:o, by:me}));
}

function renderMap(){
  const mm = g(["map","mymaps"],"");
  const chips = DESTS.map(d => `<button class="pill sm" data-act="map" data-q="${esc(d.town)}">${esc(d.name)}</button>`);
  if (/[?&]mid=/.test(mm)) chips.unshift(`<button class="pill sm" data-act="map" data-q="__mymap">our shared map</button>`);
  $("#mapChips").innerHTML = chips.join("");
  const myIn = $("#myMapUrl"); if (document.activeElement !== myIn) myIn.value = mm;
  if (scene !== "where" || $('[data-pane="map"]').hidden) return;
  const src = mapSrc(); if (src !== lastMapSrc){ $("#mapFrame").src = src; lastMapSrc = src; }
}

let editDays = new Set(), daysPress = false, daysLater = false;
// while a finger or mouse is down on the days, hold re-renders so the button being pressed isn't swapped out
document.addEventListener("pointerdown", e => { if (e.target.closest?.("#days")) daysPress = true; }, true);
const daysRelease = () => { if (!daysPress) return; daysPress = false; if (daysLater){ daysLater = false; setTimeout(renderPlan, 0); } };
document.addEventListener("pointerup", daysRelease, true); document.addEventListener("pointercancel", daysRelease, true);
function renderPlan(){
  if (daysPress){ daysLater = true; return; }
  const days = tripDays(), items = Object.entries(g(["itin"],{})).map(([id,v])=>({id,...v}));
  const box = $("#days");
  if (box.contains(document.activeElement) && document.activeElement.matches("input.itxt")) return;   // don't wipe what someone is typing
  const fa = document.activeElement?.closest?.(".dayadd"), keep = fa && {id: fa.id, v: fa.querySelector("input").value, t: fa.querySelector("select").value};
  const tm = i => `<span class="time">${i.time ? esc(fmtTime(i.time)) : "any time"}</span>`;
  const row = (i, ed) => ed
    ? `<li class="itrow editing" data-id="${i.id}"><select class="itime" data-itin-time="${i.id}" aria-label="Time">${timeOptions(i.time)}</select><input class="itxt" data-itin-title="${i.id}" value="${esc(i.title)}" maxlength="100" aria-label="What's happening"><button class="x" type="button" data-act="itindel" data-id="${i.id}" aria-label="Remove ${esc(i.title)}">×</button></li>`
    : `<li class="itrow" data-id="${i.id}" data-drag="row" ${i.act ? `data-act="actinfo" data-id-act="${i.act}"` : ""}>${tm(i)}<span class="ititle">${esc(i.title)}</span></li>`;
  const sorted = list => list.sort((a,b) => itinOrd(a) - itinOrd(b) || a.title.localeCompare(b.title));
  const card = (key, label, its, canEdit) => { const ed = canEdit && editDays.has(key);
    return `<div class="day ${ed ? "editing" : ""}" data-day="${key}"><div class="dayhead"><h3>${esc(label)}</h3>${canEdit ? `<button class="iconbtn" type="button" data-act="dayedit" data-day="${key}" aria-label="${ed ? "Done editing" : "Edit"} ${esc(label)}" aria-pressed="${ed}">${ed ? CHECK : PENCIL}</button>` : ""}</div>
      <ul class="rows">${its.length ? sorted(its).map(i => row(i, ed)).join("") : `<li class="empty">${ed ? "nothing yet, add something below" : "drag ideas here"}</li>`}</ul>
      ${ed ? `<form class="add dayadd" id="dayadd-${key}"><select class="itime" aria-label="Time">${timeOptions("")}</select><input class="line" maxlength="100" required placeholder="add something" aria-label="Add to ${esc(label)}"><button class="pill sm">add</button></form>` : ""}</div>`; };
  box.innerHTML = days.map(d => card(d.key, d.label, items.filter(i => i.day === d.key), true)).join("");
  days.forEach(d => onSubmit("dayadd-" + d.key, need(f => {
    const inp = f.querySelector("input"), sel = f.querySelector("select"), v = inp.value.trim(), t = sel.value; if (!v) return;
    inp.value = ""; sel.value = "";   // clear first, so the re-render doesn't put the old text back
    addToDay(d.key, v, null, t ? timeMin(t) : undefined, t);
    document.querySelector(`#dayadd-${d.key} input`)?.focus();
  })));
  const orphans = items.filter(i => !days.some(d => d.key === i.day));
  if (orphans.length) box.insertAdjacentHTML("beforeend", card("none", "needs a day", orphans, false));
  if (keep){ const f = document.getElementById(keep.id); if (f){ const inp = f.querySelector("input"); inp.value = keep.v; f.querySelector("select").value = keep.t; inp.focus({preventScroll:true}); } }
}
const timeMin = t => (+t.slice(0,2)) * 60 + (+t.slice(3));
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.itinTime){ if (!loggedIn()) return toLanding(); const id = t.dataset.itinTime; commit(set(["itin",id,"time"], t.value), ...(t.value ? [set(["itin",id,"ord"], timeMin(t.value))] : [])); }
  if (t.dataset.itinTitle){ const id = t.dataset.itinTitle, v = t.value.trim(); if (!v){ t.value = g(["itin",id,"title"],""); return; } if (loggedIn() && v !== g(["itin",id,"title"])) commit(set(["itin",id,"title"], v)); }
});
/* dragging on the plan: balls onto days, and rows within or between days */
let pdrag = null, pdragJust = 0;
document.addEventListener("pointerdown", e => {
  const h = e.target.closest("#room-plan [data-drag]"); if (!h || e.button > 0 || e.target.closest(".x, input, select, textarea, button")) return;
  const src = h.closest(".actrow, .itrow"); if (!src) return;
  const touch = e.pointerType !== "mouse";
  pdrag = {kind: h.dataset.drag, id: src.dataset.id, src, x0: e.clientX, y0: e.clientY, on: false, touch, armed: !touch};
  if (touch){ const d = pdrag; d.holdT = setTimeout(() => { if (pdrag === d){ d.armed = true; src.classList.add("armed"); navigator.vibrate?.(10); } }, 260); }
});
// while a touch drag is armed, stop the page from scrolling under the finger
document.addEventListener("touchmove", e => { if (pdrag?.armed && pdrag.touch) e.preventDefault(); }, {passive:false});
function pdragTarget(x, y){
  const day = document.elementFromPoint(x, y)?.closest("#room-plan .day[data-day]");
  document.querySelectorAll("#room-plan .day.over").forEach(d => d !== day && d.classList.remove("over"));
  document.querySelectorAll("#room-plan .dropmark").forEach(m => m.remove());
  if (!day || day.dataset.day === "none") return null;
  day.classList.add("over");
  const ul = day.querySelector(".rows"), rows = [...ul.querySelectorAll(".itrow")].filter(r => r !== pdrag.src);
  let k = rows.findIndex(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; }); if (k < 0) k = rows.length;
  const mark = document.createElement("li"); mark.className = "dropmark";
  if (rows[k]) rows[k].before(mark); else if (rows.length) rows[rows.length - 1].after(mark); else ul.prepend(mark);
  return {day: day.dataset.day, rows, k};
}
document.addEventListener("pointermove", e => {
  const d = pdrag; if (!d) return;
  if (!d.on){
    if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
    if (!d.armed){ clearTimeout(d.holdT); pdrag = null; return; }   // a touch that moves right away is a scroll
    if (!loggedIn()){ pdrag = null; return toLanding(); }
    d.on = true; const r = d.src.getBoundingClientRect(); d.ox = d.x0 - r.left; d.oy = d.y0 - r.top;
    d.ghost = d.src.cloneNode(true); d.ghost.classList.add("dragghost"); d.ghost.style.width = r.width + "px"; d.ghost.removeAttribute("id");
    if (d.kind === "row") d.ghost.style.cssText += "; list-style:none; background:var(--paper); border-radius:6px; padding:6px 10px";
    document.body.appendChild(d.ghost); d.src.classList.add("dragsrc"); document.documentElement.classList.add("pdragging");
  }
  e.preventDefault();
  d.ghost.style.transform = `translate(${e.clientX - d.ox}px, ${e.clientY - d.oy}px) rotate(${d.kind === "ball" ? -3 : -1.5}deg)`;
  d.tgt = pdragTarget(e.clientX, e.clientY);
  // near an edge, scroll the section (or the row of days) so far-away days can be reached
  clearInterval(d.auto); const sc = $("#room-plan .scin"), row = $("#days"), rr = row.getBoundingClientRect(), ex = e.clientX, ey = e.clientY;
  const dy = ey < 90 ? -14 : ey > innerHeight - 110 ? 14 : 0, dx = ey > rr.top && ey < rr.bottom && row.scrollWidth > row.clientWidth ? (ex < rr.left + 50 ? -14 : ex > rr.right - 50 ? 14 : 0) : 0;
  if (dx || dy) d.auto = setInterval(() => { sc.scrollTop += dy; row.scrollLeft += dx; if (pdrag === d) d.tgt = pdragTarget(ex, ey); }, 30);
}, {passive:false});
function pdragEnd(drop){
  const d = pdrag; pdrag = null; if (!d) return; clearTimeout(d.holdT); d.src.classList.remove("armed"); if (!d.on) return;
  clearInterval(d.auto);
  pdragJust = Date.now();
  d.ghost.remove(); d.src.classList.remove("dragsrc"); document.documentElement.classList.remove("pdragging");
  document.querySelectorAll("#room-plan .day.over").forEach(x => x.classList.remove("over"));
  document.querySelectorAll("#room-plan .dropmark").forEach(m => m.remove());
  const t = drop && d.tgt; if (!t) return;
  const ordOf = r => itinOrd(g(["itin", r.dataset.id], {}));
  const prev = t.rows[t.k - 1], next = t.rows[t.k];
  const ord = prev && next ? (ordOf(prev) + ordOf(next)) / 2 : prev ? ordOf(prev) + 100 : next ? ordOf(next) - 100 : 1000;
  const label = tripDays().find(x => x.key === t.day)?.label || "the plan";
  if (d.kind === "ball"){ const a = acts().find(x => x.id === d.id); if (a){ addToDay(t.day, a.title, a.id, ord); toast(`Added to ${label}`); } }
  else { const it = g(["itin", d.id]); if (it) commit(set(["itin", d.id, "day"], t.day), set(["itin", d.id, "ord"], ord)); }
}
document.addEventListener("pointerup", () => pdragEnd(true));
document.addEventListener("pointercancel", () => pdragEnd(false));
document.addEventListener("click", e => { if (Date.now() - pdragJust < 350 && e.target.closest("#room-plan")){ e.stopPropagation(); e.preventDefault(); } }, true);

/* -- pack -- */
let editGear = false, editBag = false;
const PENCIL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14.5 6.5l3 3"/></svg>`;
const CHECK  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
function setEditIcon(btn, on, what){ btn.innerHTML = on ? CHECK : PENCIL; btn.classList.toggle("on", on); btn.setAttribute("aria-label", on ? `Done editing ${what}` : `Edit ${what}`); btn.setAttribute("aria-pressed", on); }
/* your bag lives on this device only: items + checked state */
function bagItems(){ const saved = ls.get("upstate-bag-items", null); return Array.isArray(saved) ? saved : BAG.map((t,i) => ({id:"b"+i, t})); }
const GRIP = `<span class="grip" data-rgrip aria-hidden="true">⋮⋮</span>`;
function renderPack(){
  const claims = g(["pack","claims"],{});
  setEditIcon($("#editGearBtn"), editGear, "group gear");
  const typing = el => el.contains(document.activeElement) && document.activeElement.matches("input.itxt");
  if (!typing($("#packList"))) $("#packList").innerHTML = packItems().map(i => { const who = claims[i.id];
    const claim = who ? `<span class="meta"><span class="mini" aria-hidden="true">${dogOf(who)}</span>${esc(pname(who))}</span>${who===me ? `<button class="pill sm" data-act="unclaim" data-id="${i.id}">unclaim</button>` : ""}` : `<button class="pill sm" data-act="claim" data-id="${i.id}">claim</button>`;
    return editGear
      ? `<li class="erow" data-id="${i.id}">${GRIP}<input class="itxt" data-gear="${i.id}" data-seed="${i.seed?1:""}" value="${esc(i.t)}" maxlength="80" aria-label="Item"><button class="x" data-act="packrm" data-id="${i.id}" data-seed="${i.seed?1:""}" aria-label="Remove ${esc(i.t)}">×</button></li>`
      : `<li><span class="grow">${esc(i.t)}</span>${claim}</li>`; }).join("") || `<li class="empty">${editGear ? "Add the first item above." : "Nothing on the list yet. Tap the pencil to add items."}</li>`;
  $("#packForm").hidden = !editGear;
  setEditIcon($("#editBagBtn"), editBag, "your bag"); $("#bagForm").hidden = !editBag;
  const bag = ls.get("upstate-bag", {});
  if (!typing($("#bagList"))) $("#bagList").innerHTML = bagItems().map(it => editBag
    ? `<li class="erow" data-id="${it.id}">${GRIP}<input class="itxt" data-bagtxt="${it.id}" value="${esc(it.t)}" maxlength="80" aria-label="Item"><button class="x" data-act="bagrm" data-id="${it.id}" aria-label="Remove ${esc(it.t)}">×</button></li>`
    : `<li><button type="button" class="bagitem ${bag[it.id]?"done":""}" data-act="bagtoggle" data-id="${it.id}" aria-pressed="${!!bag[it.id]}">${esc(it.t)}</button></li>`).join("") || `<li class="empty">Your bag list is empty. Tap edit to add things.</li>`;
}
/* edit mode on the packing lists: type to rename, drag the handle to reorder */
function saveGearText(el){
  const id = el.dataset.gear, t = el.value.trim(), cur = packItems().find(i => i.id === id); if (!cur || !loggedIn()) return;
  if (!t){ el.value = cur.t; return; }
  if (t !== cur.t) commit(el.dataset.seed ? set(["pack","over",id], t) : set(["pack","items",id,"t"], t));
}
function saveBagText(el){
  const id = el.dataset.bagtxt, t = el.value.trim(), items = bagItems(), it = items.find(i => i.id === id); if (!it) return;
  if (!t){ el.value = it.t; return; }
  if (t !== it.t){ it.t = t; ls.set("upstate-bag-items", items); }
}
document.addEventListener("change", e => { if (e.target.dataset.gear) saveGearText(e.target); if (e.target.dataset.bagtxt) saveBagText(e.target); });
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".actrow[data-act]")){ e.preventDefault(); openActModal(e.target.dataset.id); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches?.("input.itxt")){ e.preventDefault(); e.target.blur(); } });
let rdrag = null;
document.addEventListener("pointerdown", e => {
  const h = e.target.closest("[data-rgrip]"); if (!h || e.button > 0) return;
  const li = h.closest("li[data-id]"), ul = li.closest("ul"); e.preventDefault();
  rdrag = {li, ul, y0: e.clientY, on: false};
});
document.addEventListener("pointermove", e => {
  const d = rdrag; if (!d) return;
  if (!d.on){ if (Math.abs(e.clientY - d.y0) < 5) return; d.on = true; d.li.classList.add("lifting"); document.documentElement.classList.add("pdragging"); }
  e.preventDefault();
  const rows = [...d.ul.querySelectorAll("li[data-id]")].filter(r => r !== d.li);
  const after = rows.find(r => { const b = r.getBoundingClientRect(); return e.clientY < b.top + b.height / 2; });
  if (after) { if (after.previousElementSibling !== d.li) after.before(d.li); } else if (d.ul.lastElementChild !== d.li) d.ul.appendChild(d.li);
}, {passive:false});
function rdragEnd(){
  const d = rdrag; rdrag = null; if (!d || !d.on) return;
  d.li.classList.remove("lifting"); document.documentElement.classList.remove("pdragging");
  const ids = [...d.ul.querySelectorAll("li[data-id]")].map(r => r.dataset.id);
  if (d.ul.id === "packList"){ if (loggedIn()) commit(set(["pack","order"], ids)); }
  else if (d.ul.id === "bagList"){ const by = Object.fromEntries(bagItems().map(i => [i.id, i])); ls.set("upstate-bag-items", ids.map(id => by[id]).filter(Boolean)); renderPack(); }
}
document.addEventListener("pointerup", rdragEnd); document.addEventListener("pointercancel", rdragEnd);

/* -- money -- */
let splitTouched = {};
function renderMoney(){
  const ids = Object.keys(people()), payer = $("#ePayer");
  if (document.activeElement !== payer){ const pv = payer.value || me; payer.innerHTML = ids.map(i => `<option value="${esc(i)}">${esc(pname(i))} paid</option>`).join(""); if (pv && ids.includes(pv)) payer.value = pv; }
  const box = $("#eSplit"), ins = inPeople(), isOn = i => i in splitTouched ? splitTouched[i] : (ins.length ? ins.includes(i) : true);
  if (!box.contains(document.activeElement)) box.innerHTML = ids.length ? ids.map(i => `<label><input type="checkbox" data-split value="${esc(i)}" ${isOn(i) ? "checked" : ""}>${esc(pname(i))}</label>`).join("") : "";
  const L = ledger();
  $("#spent").textContent = money(L.total);
  $("#spentSub").textContent = L.total ? `logged so far, about ${money(L.total / headcount())} each` : "logged so far";
  const list = $("#expList"); if (!(editingExp && list.querySelector("#editExpForm")?.contains(document.activeElement))){
    list.innerHTML = L.exps.length ? L.exps.map(e => editingExp === e.id
      ? `<li class="stack"><form class="add editform" id="editExpForm" data-id="${e.id}">
          <input class="line" id="exDesc" data-label="What for" value="${esc(e.desc)}" required maxlength="80">
          <input class="line narrow" type="number" id="exAmt" data-label="Amount ($)" value="${e.amount}" min="0.01" step="0.01" required>
          <select class="line narrow" id="exPayer" data-label="Paid by">${ids.map(i => `<option value="${esc(i)}" ${i===e.payer?"selected":""}>${esc(pname(i))} paid</option>`).join("")}</select>
          <div class="splitbox" id="exSplit" aria-label="Split between">${ids.map(i => `<label><input type="checkbox" value="${esc(i)}" ${(e.split||[]).includes(i) ? "checked" : ""}>${esc(pname(i))}</label>`).join("")}</div>
          <div class="btnrow" style="width:100%"><button class="pill solid sm">save</button><button class="textbtn" type="button" data-act="expedit" data-id="">cancel</button><span style="flex:1"></span><button class="textbtn danger" type="button" data-act="expdel" data-id="${e.id}">delete</button></div>
        </form></li>`
      : `<li><div class="grow"><b>${esc(e.desc)}</b><div class="meta">${esc(pname(e.payer))} paid, split ${e.split.length} ways</div></div><b>${money(e.amount)}</b>${editBtn("expedit", e.id, e.desc)}</li>`).join("") : `<li class="empty">Add the first expense, like the house deposit.</li>`;
    labelFields(list);
  }
  const bal = ids.map(p => [p, L.bal[p] || 0]).sort((a,b) => b[1] - a[1]);
  $("#balances").innerHTML = bal.length ? bal.map(([p,v]) => `<div class="bal"><span class="balwho"><span class="baldog" aria-hidden="true">${dogOf(p)}</span>${esc(pname(p))}</span><span>${Math.abs(v) > .005 ? `<b>${v>0?"gets back":"owes"}</b> ${money(Math.abs(v))}` : `<span class="meta">all square</span>`}</span></div>`).join("") : `<p class="empty">The pack shows up here as people join.</p>`;
  $("#settle").innerHTML = L.pays.length ? L.pays.map(x => `<li><span class="grow"><b>${esc(pname(x.from))}</b> pays <b>${esc(pname(x.to))}</b></span><b>${money(x.amt)}</b></li>`).join("") : `<li class="empty">Nothing to settle.</li>`;
}

/* =============================================
   10. Scrapbook
   ============================================= */
/* photos, drawing and notes on one shared board. Board space is 1600 x 1000; items store x, y, w in that space. */
const BW = 1600, BH = 1000;
let selectedItem = null, heldItem = null, holdT = 0;
let tool = "move", inkColor = INKS[0], thick = false, dragging = null, drawing = null;
$("#swatches").innerHTML = INKS.map((c,i) => `<button class="swatch ${i?"":"on"}" type="button" data-ink="${c}" style="background:${c}" aria-label="Ink color"></button>`).join("");
$("#swatches").addEventListener("click", e => { const b = e.target.closest("[data-ink]"); if (!b) return; inkColor = b.dataset.ink; document.querySelectorAll("[data-ink]").forEach(x => x.classList.toggle("on", x === b)); setTool("draw"); });
let noteColor = ls.get("upstate-notecolor", NOTE_COLORS[0]);
$("#noteColors").insertAdjacentHTML("beforeend", NOTE_COLORS.map(c => `<button class="swatch nsw" type="button" data-ncol="${c}" style="background:${c}" aria-label="Note colour"></button>`).join(""));
const noteTarget = () => { const el = editingNote() || (selectedItem && $(`#board .snote[data-id="${selectedItem}"]`)); return el ? el.dataset.id : null; };
function syncNoteColors(){
  const id = noteTarget(), cur = id ? g(["scrap","items",id,"color"]) || NOTE_COLORS[0] : noteColor, show = tool === "note" || !!id;
  const ink = tool === "draw" || tool === "erase";
  $("#noteColors").hidden = !show || ink; $("#swatches").hidden = $("#thickBtn").hidden = $(".erasebtn").hidden = $("#inkUndo").hidden = !ink;
  document.querySelectorAll("[data-ink]").forEach(x => x.classList.toggle("on", tool === "draw" && x.dataset.ink === inkColor));
  $(".erasebtn").setAttribute("aria-pressed", tool === "erase");
  $("#tools .sep").hidden = !ink && (!show || ink);
  document.querySelectorAll("[data-ncol]").forEach(b => { b.classList.toggle("on", b.dataset.ncol === cur); b.setAttribute("aria-pressed", b.dataset.ncol === cur); });
}
$("#noteColors").addEventListener("pointerdown", e => { if (e.target.closest("[data-ncol]")) e.preventDefault(); });   // keep typing in the note
$("#noteColors").addEventListener("click", e => {
  const b = e.target.closest("[data-ncol]"); if (!b) return;
  const id = noteTarget(); noteColor = b.dataset.ncol; ls.set("upstate-notecolor", noteColor);
  if (id && loggedIn()){ const el = $(`#board [data-id="${id}"]`); if (el) el.style.background = noteColor; commit(set(["scrap","items",id,"color"], noteColor)); }
  syncNoteColors();
});
$("#thickBtn").addEventListener("click", () => { thick = !thick; $("#thickBtn").textContent = thick ? "thick" : "thin"; setTool(tool === "erase" ? "erase" : "draw"); });
function setTool(t){
  tool = t; document.querySelectorAll("[data-tool]").forEach(b => b.classList.toggle("on", b.dataset.tool === t));
  const B = $("#board"); ["move","draw","note","erase"].forEach(c => B.classList.toggle(c, c === t));
  const touch = matchMedia("(pointer:coarse)").matches;
  $("#boardHint").textContent = {move: touch ? "Drag photos and notes around. Hold one to remove it. Drag the corner to resize." : "Drag photos and notes around. Drag the corner to resize. Select one, then × to remove it.", draw:"Draw anywhere on the board.", note:"Pick a colour, then tap the board to stick a note and type.", erase:"Rub out any part of a drawing. Pick a colour to go back to the pen."}[t];
  syncNoteColors();
}
document.querySelectorAll("[data-tool]").forEach(b => b.addEventListener("click", () => setTool(b.dataset.tool)));
const toBoard = e => { const r = $("#board").getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * BW), Math.round((e.clientY - r.top) / r.height * BH)]; };
const editingNote = () => document.activeElement?.closest?.("#board .snote");

function renderScrap(){
  if (scene !== "scrapbook" || dragging || drawing || editingNote()) return;
  const B = $("#board"), items = Object.entries(g(["scrap","items"],{})).map(([id,v]) => ({id,...v})).sort((a,b) => (a.z||a.ts||0) - (b.z||b.ts||0));
  B.querySelectorAll(".item").forEach(el => el.remove());
  items.forEach((it, k) => {
    const el = document.createElement("div");
    el.className = "item " + (it.type === "photo" ? "photo" : "snote") + (it.id === selectedItem ? " sel" : "") + (it.id === heldItem ? " held" : ""); el.dataset.id = it.id;
    el.style.cssText = `left:${it.x/BW*100}%; top:${it.y/BH*100}%; width:${(it.w || (it.type==="photo"?300:220))/BW*100}%; transform:rotate(${it.rot||0}deg); z-index:${k+1};` + (it.type === "note" ? `background:${it.color || NOTE_COLORS[0]};` + (it.h ? `height:${it.h/BH*100}%;` : "") : "");
    el.innerHTML = it.type === "photo"
      ? `<img src="${esc(it.url)}" alt="${esc(it.cap || "Trip photo")}" loading="lazy"><span class="cap">${esc(it.cap || pname(it.by))}</span>`
      : `<textarea aria-label="Note" maxlength="280" placeholder="Write something…">${esc(it.text || "")}</textarea><span class="by">${esc(pname(it.by))}</span>`;
    el.insertAdjacentHTML("beforeend", `<button class="del" type="button" data-del="${it.id}" aria-label="Remove"><span aria-hidden="true">×</span><span class="dl">remove</span></button><span class="rsz" aria-hidden="true"></span>`);
    B.appendChild(el);
  });
  syncNoteColors(); drawInk();
}
/* Ink, in the order it was drawn. An eraser stroke masks out whatever was drawn before it,
   so later lines drawn over an erased spot still show. */
function drawInk(){
  const strokes = Object.entries(g(["scrap","strokes"],{})).map(([id,v], n) => ({id, n, ...v})).sort((a,b) => (a.ts||0) - (b.ts||0) || a.n - b.n);
  const d = st => `d="M${st.pts.replace(/ /g," L")}" fill="none" stroke-width="${st.w}" stroke-linecap="round" stroke-linejoin="round"`;
  let body = "", defs = "", k = 0;
  strokes.forEach(st => {
    if (st.erase){ k++; defs += `<mask id="em${k}" maskUnits="userSpaceOnUse" x="0" y="0" width="${BW}" height="${BH}"><rect width="${BW}" height="${BH}" fill="#fff"/><path ${d(st)} stroke="#000"/></mask>`; body = `<g mask="url(#em${k})">${body}</g>`; }
    else body += `<path data-sid="${st.id}" ${d(st)} stroke="${esc(st.c)}"/>`;
  });
  $("#ink").innerHTML = `<defs>${defs}</defs>${body}`;
  undoUI();
}
let myStrokes = [];   // what you drew this visit, newest last, for the undo button
function undoUI(){ const b = $("#inkUndo"); if (!b) return; myStrokes = myStrokes.filter(id => g(["scrap","strokes",id])); b.disabled = !myStrokes.length; }

// move / note placing
$("#board").addEventListener("pointerdown", e => {
  if (!loggedIn()) return;
  const delBtn = e.target.closest("[data-del]");
  if (delBtn){ e.preventDefault(); e.stopPropagation(); const id = delBtn.dataset.del, it = g(["scrap","items",id]); selectedItem = heldItem = null;
    if (editingNote()) document.activeElement.blur();   // so a note can go while you're typing in it
    changeWithUndo("Removed from the scrapbook", [del(["scrap","items",id])], () => { if (REMOTE && it?.fid) post({trash: it.fid}).catch(()=>{}); }); return; }
  if (!e.target.closest(".item")){ selectedItem = heldItem = null; $("#board").querySelectorAll(".item.sel, .item.held").forEach(x => x.classList.remove("sel", "held")); syncNoteColors(); }
  const item = e.target.closest(".item");
  // drag the corner to resize (notes get taller or shorter too; photos keep their shape)
  if (item && e.target.closest(".rsz") && (tool === "move" || tool === "note")){
    e.preventDefault(); const it = g(["scrap","items",item.dataset.id]); if (!it) return;
    const br = $("#board").getBoundingClientRect(), [px,py] = toBoard(e);
    dragging = {mode:"resize", el:item, id:item.dataset.id, note: it.type === "note", px, py, w0: it.w || (it.type==="photo"?300:220), h0: item.offsetHeight / br.height * BH, w:0, h:0, moved:false};
    item.classList.add("drag"); try{ item.setPointerCapture(e.pointerId); }catch(_){} return;
  }
  // hold a note or photo on a touch screen to remove it
  if (item && e.pointerType !== "mouse" && (tool === "move" || tool === "note")){
    clearTimeout(holdT); const sx = e.clientX, sy = e.clientY, id = item.dataset.id;
    holdT = setTimeout(() => {
      if (dragging && dragging.id === id && dragging.dist > 10) return;
      if (dragging){ dragging.el.classList.remove("drag"); dragging = null; }
      if (editingNote()) document.activeElement.blur();
      heldItem = selectedItem = id; navigator.vibrate?.(15);
      $("#board").querySelectorAll(".item").forEach(x => { x.classList.toggle("held", x.dataset.id === id); x.classList.toggle("sel", x.dataset.id === id); });
      syncNoteColors();
    }, 520);
    item._hold = {sx, sy};
  }
  if (tool === "move" && item){
    if (e.target.tagName === "TEXTAREA" && document.activeElement === e.target) return;
    e.preventDefault();
    const it = g(["scrap","items",item.dataset.id]); if (!it) return;
    const [px,py] = toBoard(e);
    dragging = {el:item, id:item.dataset.id, dx:px - it.x, dy:py - it.y, x:it.x, y:it.y, sx:e.clientX, sy:e.clientY, dist:0, moved:false};
    item.classList.add("drag"); try{ item.setPointerCapture(e.pointerId); }catch(_){}
    return;
  }
  if (tool === "note" && !item){
    e.preventDefault();
    const [x,y] = toBoard(e), id = uid(), small = $("#board").getBoundingClientRect().width < 1000, w = small ? 360 : 240, h = small ? 300 : 200;
    commit(set(["scrap","items",id], {type:"note", x: Math.max(0, Math.min(x - w/2, BW - w - 10)), y: Math.max(0, Math.min(y - 40, BH - h - 10)), w, h, rot: (Math.random()*6-3).toFixed(1)*1, color: noteColor, text:"", by:me, ts:Date.now()}));
    $(`#board [data-id="${id}"] textarea`)?.focus();
  }
});
$("#board").addEventListener("pointermove", e => {
  if (!dragging) return;
  if (dragging.mode === "resize"){
    const d = dragging, [px,py] = toBoard(e);
    d.w = Math.max(d.note ? 130 : 120, Math.min(BW, d.w0 + px - d.px)); d.el.style.width = d.w/BW*100 + "%";
    if (d.note){ d.h = Math.max(100, Math.min(BH, d.h0 + py - d.py)); d.el.style.height = d.h/BH*100 + "%"; }
    d.moved = true; return;
  }
  dragging.dist = Math.max(dragging.dist, Math.hypot(e.clientX - dragging.sx, e.clientY - dragging.sy));
  if (dragging.dist > 10) clearTimeout(holdT);
  if (dragging.dist < 4) return;
  const [px,py] = toBoard(e); dragging.x = Math.max(-100, Math.min(BW - 60, px - dragging.dx)); dragging.y = Math.max(-60, Math.min(BH - 40, py - dragging.dy)); dragging.moved = true;
  dragging.el.style.left = dragging.x/BW*100 + "%"; dragging.el.style.top = dragging.y/BH*100 + "%";
});
$("#board").addEventListener("pointerup", () => {
  clearTimeout(holdT);
  if (!dragging) return;
  const d = dragging; dragging = null; d.el.classList.remove("drag");
  if (d.mode === "resize"){ if (d.moved) commit(set(["scrap","items",d.id,"w"], Math.round(d.w)), ...(d.note ? [set(["scrap","items",d.id,"h"], Math.round(d.h))] : [])); return; }
  if (d.moved) commit(set(["scrap","items",d.id,"x"], Math.round(d.x)), set(["scrap","items",d.id,"y"], Math.round(d.y)), set(["scrap","items",d.id,"z"], Date.now()));
  else {   // a tap selects (shows its remove button); tapping a note also lets you type
    selectedItem = d.id; heldItem = null; $("#board").querySelectorAll(".item").forEach(x => { x.classList.toggle("sel", x.dataset.id === d.id); x.classList.remove("held"); });
    if (d.el.classList.contains("snote")) d.el.querySelector("textarea").focus();
    syncNoteColors();
  }
});
$("#board").addEventListener("pointercancel", () => { clearTimeout(holdT); if (dragging){ dragging.el.classList.remove("drag"); dragging = null; } });
$("#board").addEventListener("focusin", () => syncNoteColors());
$("#board").addEventListener("contextmenu", e => { if (e.target.closest(".item")) e.preventDefault(); });
$("#board").addEventListener("focusout", e => {
  if (e.target.tagName !== "TEXTAREA") return;
  const id = e.target.closest(".item").dataset.id, t = e.target.value.trim();
  setTimeout(syncNoteColors, 0);
  if (!g(["scrap","items",id])) return;   // it was just removed
  if (!t) commit(del(["scrap","items",id])); else if (t !== g(["scrap","items",id,"text"])) commit(set(["scrap","items",id,"text"], t));
});
// drawing
const penW = () => thick ? 14 : 5, eraserW = () => thick ? 64 : 28;
$("#ink").addEventListener("pointerdown", e => {
  if (!loggedIn()) return;
  if (tool !== "draw" && tool !== "erase") return;
  e.preventDefault(); try{ $("#ink").setPointerCapture(e.pointerId); }catch(_){}
  const er = tool === "erase", pt = toBoard(e), path = document.createElementNS("http://www.w3.org/2000/svg","path");
  path.setAttribute("fill","none"); path.setAttribute("stroke", er ? "#F3F6F1" : inkColor); path.setAttribute("stroke-width", er ? eraserW() : penW()); path.setAttribute("stroke-linecap","round"); path.setAttribute("stroke-linejoin","round");
  $("#ink").appendChild(path); drawing = {path, pts:[pt], erase: er};
  path.setAttribute("d", `M${pt}`);
});
$("#ink").addEventListener("pointermove", e => {
  if (!drawing) return;
  const pt = toBoard(e), last = drawing.pts[drawing.pts.length-1];
  if (Math.hypot(pt[0]-last[0], pt[1]-last[1]) < 4) return;
  drawing.pts.push(pt); drawing.path.setAttribute("d", "M" + drawing.pts.map(p => p.join(",")).join(" L"));
});
function endStroke(){
  if (!drawing) return; const d = drawing; drawing = null;
  let pts = d.pts; if (pts.length === 1) pts = [pts[0], [pts[0][0]+1, pts[0][1]+1]];
  if (pts.length > 600){ const step = Math.ceil(pts.length / 600); pts = pts.filter((_, i) => i % step === 0 || i === pts.length - 1); }
  const id = uid(); myStrokes.push(id);
  commit(set(["scrap","strokes",id], d.erase ? {pts: pts.map(p => p.join(",")).join(" "), erase: true, w: eraserW(), by: me, ts: Date.now()} : {pts: pts.map(p => p.join(",")).join(" "), c: inkColor, w: penW(), by: me, ts: Date.now()}));
}
$("#inkUndo").addEventListener("click", () => { const id = myStrokes.pop(); if (id && loggedIn()) commit(del(["scrap","strokes",id])); undoUI(); });
$("#ink").addEventListener("pointerup", endStroke); $("#ink").addEventListener("pointercancel", endStroke);
// photos
async function shrink(file, max, q){
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  return c.toDataURL("image/jpeg", q);
}
$("#photoIn").addEventListener("change", async e => {
  const files = [...e.target.files]; e.target.value = ""; if (!files.length || !loggedIn()) return;
  const badge = document.createElement("div"); badge.className = "uploading"; $("#board").appendChild(badge);
  for (const [k, f] of files.entries()){
    badge.textContent = `adding photo ${k+1} of ${files.length}…`;
    try{
      let url, fid;
      if (REMOTE){ const data = await shrink(f, 1600, .82); const j = await post({upload:{name: f.name, data: data.split(",")[1]}}); url = j.url; fid = j.id; }
      else url = await shrink(f, 800, .7);
      commit(set(["scrap","items",uid()], {type:"photo", url, fid, x: 220 + Math.random()*900, y: 120 + Math.random()*420, w: 300, rot: +(Math.random()*10-5).toFixed(1), cap:"", by:me, ts:Date.now()}));
    }catch(err){ console.warn(err); toast(`Couldn't add ${f.name}. Try a JPG or PNG.`); }
  }
  badge.remove(); setTool("move");
});

/* =============================================
   11. Dogs on the page
   ============================================= */
/* -- barks -- */
/* Everyone can record their own bark (up to 2 s). It's saved with the trip as a small audio clip. */
const BARK_MAX_MS = 2000, BARK_MAX_CHARS = 55000;
let rec = {state:"idle", data:null, err:""}, recMR = null, recStream = null, recTimer = null;
/* -- where dogs stand, and walking between pages -- */
/* Dogs live in one fixed layer and walk to "seats": spots in the world, under the option
   their owner picked, or the row along the bottom of a section. */
const seat = id => `<span class="seat-slot" data-dog="${esc(id)}"></span>`;
function renderSeats(){   // the Location yard is kept ready even off-screen, so dogs can walk to it while the page slides in
  const root = $("#room-where"), strip = root.querySelector(".strip");
  const seated = new Set([...root.querySelectorAll(".opts .seat-slot")].map(x => x.dataset.dog));   // dogs on a vote card wait there, not in the yard
  const html = root.dataset.tab !== "area" ? "" : Object.keys(people()).filter(id => !seated.has(id)).sort((a,b) => (people()[a].joined||0) - (people()[b].joined||0)).map(seat).join("");
  if (strip._h === html) return;
  const was = strip.offsetHeight, grows = strip._h !== undefined && !strip._h !== !html;   // the yard is about to appear or empty out
  strip.innerHTML = html; strip._h = html;
  if (grows && strip.offsetParent && !reduced){ const now = strip.offsetHeight; strip.animate([{height: was + "px", minHeight: was + "px"}, {height: now + "px", minHeight: now + "px"}], {duration: 450, easing: "ease"}); glueDogs(520); }
}
// while the layout slides (the yard opening or closing), dogs stay on their spots; one already walking is steered to where its spot is now
function glueDogs(ms){
  const end = performance.now() + ms;
  const step = () => {
    if (!landed || arriving || $("#dogLayer").classList.contains("travel")) return;   // arrivals and page slides move the dogs themselves
    $("#dogLayer").querySelectorAll(".wdog:not(.dying):not(.gone)").forEach(d => {
      const st = d._st; if (!st || !st.isConnected || !st.offsetParent) return;
      const r = st.getBoundingClientRect(), x = r.left + r.width/2, y = r.bottom;
      if (Math.abs(x - d._x) < .5 && Math.abs(y - d._y) < .5) return;
      d.style.transitionDelay = "0s"; if (!d.classList.contains("walking")) d.style.transitionDuration = "0s";
      d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; d._x = x; d._y = y;
    });
    if (performance.now() < end) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function ensureDogs(){
  const L = $("#dogLayer"), ids = Object.keys(people());
  L.querySelectorAll(".wdog").forEach(d => { if (!people()[d.dataset.id]) d.remove(); });
  ids.forEach(id => {
    let d = [...L.children].find(x => x.dataset.id === id && !x.classList.contains("clone"));
    if (!d){ d = document.createElement("button"); d.type = "button"; d.className = "wdog gone"; d.dataset.id = id; d.dataset.act = "bark";
      d.innerHTML = `<span class="pos"><span class="flip"><span class="walk"></span></span><span class="nm"></span><span class="nt"></span></span>`; L.appendChild(d); }
    const note = people()[id]?.note || "", key = breedOf(id).id + "|" + pname(id) + "|" + (id === me) + "|" + note;
    if (d._key !== key){ d._key = key; d.querySelector(".walk").innerHTML = dogOf(id); d.querySelector(".nm").textContent = pname(id); const nt = d.querySelector(".nt"); if (nt){ nt.textContent = note; nt.hidden = !note; } d.classList.toggle("me", id === me); d.setAttribute("aria-label", `${pname(id)}'s dog. Press to bark.`); }
  });
}
function placeDogs(animate = true){
  if (arriving) animate = false;
  ensureDogs();
  const root = overlay ? document.getElementById("room-" + overlay) : scene ? document.getElementById("room-" + scene) : $("#land"), L = $("#dogLayer");
  L.classList.toggle("home", !overlay && !scene);
  const seatsBy = {}; if (root) root.querySelectorAll(".seat-slot").forEach(x => { if (x.offsetParent) (seatsBy[x.dataset.dog] ||= []).push(x); });
  const keyOf = st => st.closest("[data-id]:not(.seat-slot)")?.dataset.id || (st.closest(".strip") ? "strip" : "world");
  const plan = new Map();
  [...L.querySelectorAll(".wdog:not(.clone):not(.dying)")].forEach(main => {
    const id = main.dataset.id, free = [...(seatsBy[id] || [])], dogs = [...L.querySelectorAll(".wdog:not(.dying)")].filter(d => d.dataset.id === id);
    if (!free.length){ dogs.forEach(d => d === main ? d.classList.add("gone") : kill(d)); return; }
    // a dog already standing on one of these seats stays there
    const rest = [];
    dogs.forEach(d => { const k = free.findIndex(st => keyOf(st) === d._seat); if (k >= 0) plan.set(d, free.splice(k, 1)[0]); else rest.push(d); });
    rest.sort((a, b) => (b === main) - (a === main)).forEach(d => { if (free.length) plan.set(d, free.shift()); });
    free.forEach(st => { const c = main.cloneNode(true); c.classList.add("clone"); c._key = main._key; c._x = main._x; c._y = main._y; c._seat = main._seat;
      c.classList.toggle("gone", main.classList.contains("gone")); L.appendChild(c); void c.offsetWidth; plan.set(c, st); });
    if (!plan.has(main)){   // the dog's own spot went away: a copy that stays takes over as the dog
      const heir = dogs.find(d => d !== main && plan.has(d)); if (heir){ heir.classList.remove("clone"); main.classList.add("clone"); }
    }
    dogs.forEach(d => { if (!plan.has(d)) kill(d); });
    dogs.forEach(d => { if (plan.has(d) && d.classList.contains("clone") === false) return; if (plan.has(d) && d._key !== main._key && d !== main){ d._key = main._key; d.querySelector(".walk").innerHTML = main.querySelector(".walk").innerHTML; const a = d.querySelector(".nt"), b = main.querySelector(".nt"); if (a && b){ a.textContent = b.textContent; a.hidden = b.hidden; } } });
  });
  function kill(d){ d.classList.add("dying"); d.style.transitionDuration = "0s, .35s"; d.style.transitionDelay = "0s"; d.classList.add("gone"); setTimeout(() => d.remove(), 450); }
  let k = 0;
  L.querySelectorAll(".wdog:not(.dying)").forEach(d => {
    const id = d.dataset.id, st = plan.get(d);
    if (!st){ d.classList.add("gone"); return; }
    const r = st.getBoundingClientRect(), x = r.left + r.width/2, y = r.bottom, w = r.width;
    const first = d._x === undefined, wasGone = d.classList.contains("gone"); d.classList.remove("gone");
    const dist = first ? 0 : Math.hypot(x - d._x, y - d._y);
    const stroll = d._stroll; d._stroll = false;
    const sameSpot = !stroll && d._seat === keyOf(st);   // its bar only moved because the layout changed: keep up, don't walk
    if (animate && !reduced && !first && !wasGone && dist > 6 && !sameSpot){
      const dur = stroll ? Math.min(4.5, Math.max(1.4, dist / 170)) : Math.min(1.5, Math.max(.55, dist / 650)), delay = stroll ? 0 : (k++ % 8) * 70;
      d.style.transitionDuration = dur + "s, " + dur + "s"; d.style.transitionDelay = delay + "ms, " + delay + "ms";
      if (Math.abs(x - d._x) > 6) d.classList.toggle("left", x < d._x);
      d.classList.add("walking"); clearTimeout(d._w); d._w = setTimeout(() => d.classList.remove("walking"), dur*1000 + delay);
    } else { d.style.transitionDuration = "0s"; d.style.transitionDelay = "0s"; clearTimeout(d._w); d.classList.remove("walking"); }   // placed, not walked: no trotting in place
    d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; d.style.setProperty("--w", w.toFixed(1) + "px"); d.classList.toggle("small", w < 40);
    d._x = x; d._y = y; d._seat = keyOf(st); d._st = st;
    const clip = st.closest(".cal, .opts");   // hide dogs whose spot is scrolled out of view
    if (clip){ const c = clip.getBoundingClientRect(); d.classList.toggle("clipped", r.top < c.top - 4 || r.bottom > c.bottom - 40 && clip.classList.contains("cal") || x < c.left || x > c.right); }
    else if (st.closest(".panel .scin")){ const nav = innerHeight - $("#flowers").offsetHeight * .55, sc = st.closest(".scin").getBoundingClientRect(); d.classList.toggle("clipped", r.bottom > nav || r.top < sc.top - 4); }
    else d.classList.remove("clipped");
  });
  if (arriving) arrivalStep();
}
let placeRaf = 0;
/* while the landing slides away (or back), the dogs ride along with the land */
function followDogs(ms = 1200){ const end = performance.now() + (reduced ? 0 : ms); const step = () => { placeDogs(false); if (performance.now() < end) requestAnimationFrame(step); }; step(); }
let arriving = null;   // {from, t0, ms} while the dogs walk from the sign-in screen to the green
function arriveDogs(from, ms = 1050){
  if (reduced) return followDogs();
  arriving = {from, t0: performance.now(), ms}; $("#dogLayer").classList.add("travel");
  const step = () => { placeDogs(false); if (arriving) requestAnimationFrame(step); };
  step();
}
function arrivalStep(){
  const a = arriving, L = $("#dogLayer"), p = Math.min(1, (performance.now() - a.t0) / a.ms), e = p < .5 ? 4*p*p*p : 1 - Math.pow(2 - 2*p, 3) / 2;   // matches the sign-in screen's slide
  if (p >= 1){ arriving = null; L.classList.remove("travel"); return; }
  L.querySelectorAll(".wdog:not(.clone):not(.dying):not(.gone)").forEach(d => {
    const s = a.from[d.dataset.id]; if (!s) return;
    const w0 = parseFloat(d.style.getPropertyValue("--w")) || s[2], x = s[0] + (d._x - s[0]) * e, y = s[1] + (d._y - s[1]) * e, w = s[2] + (w0 - s[2]) * e;
    d.classList.add("walking"); if (Math.abs(d._x - s[0]) > 6) d.classList.toggle("left", d._x < s[0]);
    d.style.transitionDuration = "0s"; d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; d.style.setProperty("--w", w.toFixed(1) + "px");
  });
}
/* on the land, the dogs wander: every couple of seconds one of them trots somewhere new */
const roamPos = {};
function roam(){
  if (reduced || !landed || scene || overlay || document.hidden) return;
  const seats = [...document.querySelectorAll("#pack .seat-slot")]; if (!seats.length) return;
  const st = seats[Math.floor(Math.random() * seats.length)], id = st.dataset.dog;
  const others = seats.filter(x => x !== st).map(x => [parseFloat(x.style.left), parseFloat(x.style.top)]);
  const wide = matchMedia("(min-width:761px)").matches, [y0, y1] = wide ? [36, 74] : [34, 78];
  let best = null;
  const [x0, x1] = wide ? [6, 94] : [16, 84];
  for (let t = 0; t < 12; t++){ const c = [x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0)]; const d = Math.min(99, ...others.map(o => Math.hypot((o[0] - c[0]) * (wide ? 1 : .6), o[1] - c[1]))); if (!best || d > best[1]) best = [c, d]; if (d > 18) break; }
  const dog = [...document.querySelectorAll("#dogLayer .wdog:not(.clone)")].find(d => d.dataset.id === id);
  if (dog?.classList.contains("walking") || dog?.matches(":hover")) return;   // let it finish its walk first; leave a hovered dog be
  if (dog) dog._stroll = true;
  roamPos[id] = best[0]; st.style.left = best[0][0].toFixed(1) + "%"; st.style.top = best[0][1].toFixed(1) + "%";
  placeDogs(true);
}
setInterval(roam, 2200);
// on the home green, a strolling dog stops where it is when the pointer lands on it (and lifts a paw)
$("#dogLayer").addEventListener("click", e => {
  const d = e.target.closest(".wdog"); if (!e.target.closest(".nm") || !d || overlay !== "crew" || d.dataset.id !== me || (viewing && viewing !== me)) return;
  e.stopPropagation(); const f = $("#nameNew"); if (f){ f.focus(); f.select(); }
}, true);
$("#dogLayer").addEventListener("pointerover", e => {
  const d = e.target.closest(".wdog"); if (!d || !d.classList.contains("walking") || !landed || scene || overlay || arriving || $("#dogLayer").classList.contains("travel")) return;   // only strolls on the green, not dogs walking between pages
  const st = [...document.querySelectorAll("#pack .seat-slot")].find(x => x.dataset.dog === d.dataset.id); if (!st) return;
  const m = new DOMMatrix(getComputedStyle(d).transform), x = m.m41, y = m.m42;   // where it is mid-walk
  const r = st.getBoundingClientRect(), pk = $("#pack").getBoundingClientRect();
  const left = parseFloat(st.style.left) + (x - (r.left + r.width/2)) / pk.width * 100, top = parseFloat(st.style.top) + (y - r.bottom) / pk.height * 100;
  st.style.left = left.toFixed(2) + "%"; st.style.top = top.toFixed(2) + "%"; roamPos[d.dataset.id] = [left, top];   // its spot moves to here
  d.style.transitionDuration = "0s"; d.style.transitionDelay = "0s"; d.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  d._x = x; d._y = y; clearTimeout(d._w); d.classList.remove("walking");
});
const placeSoon = e => { if (e && e.target === track) return; cancelAnimationFrame(placeRaf); placeRaf = requestAnimationFrame(() => placeDogs(false)); };
addEventListener("scroll", placeSoon, {passive:true, capture:true});
addEventListener("resize", placeSoon);
/* -- dog card -- */
/* the little card that appears when you pet a dog */
function showDogCard(id, el){
  const c = $("#dogCard"), p = people()[id] || {}, r = el.querySelector(".walk").getBoundingClientRect(), w = {left:0, top:0, width:innerWidth};
  c.innerHTML = `<button class="pill gooddawg" data-act="dogpicks" data-id="${esc(id)}" aria-label="See ${esc(p.name || id)}'s profile">who's a good dawg?</button>`;
  c.hidden = false;
  const cw = c.offsetWidth, ch = c.offsetHeight;
  let x = r.left - w.left + r.width/2 - cw/2, y = r.top - w.top - ch - 8;
  x = Math.max(8, Math.min(w.width - cw - 8, x)); if (y < 60) y = r.bottom - w.top + 8;
  c.style.left = x + "px"; c.style.top = y + "px"; c.classList.remove("show"); void c.offsetWidth; c.classList.add("show");
  clearTimeout(c._t); c._t = setTimeout(hideDogCard, 5000);
}
function hideDogCard(){ const c = $("#dogCard"); if (c){ c.classList.remove("show"); c.hidden = true; } }
document.addEventListener("pointerdown", e => { if (!e.target.closest("#dogCard, .wdog")) hideDogCard(); });
function hop(el){ if (!el || reduced) return; el.classList.remove("hopping","barking"); void el.offsetWidth; el.classList.add("hopping","barking"); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove("hopping","barking"), 700); }
function playBark(id){
  const u = people()[id]?.bark; if (!u) return false;
  try{ new Audio(u).play().catch(() => {}); }catch(e){}
  return true;
}
async function startRec(){
  rec = {state:"asking", data:null, err:""}; renderCrew();
  try{
    recStream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:true}});
    let mr; try{ mr = new MediaRecorder(recStream, {audioBitsPerSecond: 32000}); }catch(e){ mr = new MediaRecorder(recStream); }
    const chunks = []; recMR = mr;
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    mr.onstop = () => {
      recStream.getTracks().forEach(t => t.stop()); clearTimeout(recTimer);
      const blob = new Blob(chunks, {type: mr.mimeType || "audio/webm"}), fr = new FileReader();
      fr.onload = () => { rec = {state:"review", data: fr.result, err:""}; renderCrew(); new Audio(fr.result).play().catch(() => {}); };
      fr.readAsDataURL(blob);
    };
    mr.start(); rec.state = "rec"; renderCrew();
    recTimer = setTimeout(() => mr.state === "recording" && mr.stop(), BARK_MAX_MS);
  }catch(e){
    rec = {state:"idle", data:null, err: location.protocol === "https:" || location.hostname === "localhost" ? "Couldn't use the microphone. Check that this site is allowed to use it." : "Recording needs the page on https (your hosted site), with microphone access allowed."};
    renderCrew();
  }
}
function barkUI(p){
  const has = !!p.bark;
  const hint = rec.err ? `<p class="meta" style="color:#7A1E12">${esc(rec.err)}</p>` : `<p class="meta" style="margin-top:6px">${has ? "Your dog barks with your voice when anyone presses it." : "You haven't recorded a bark yet. Press record and bark (up to 2 seconds)."}</p>`;
  if (rec.state === "asking") return `<div class="seg"><button class="pill" disabled>allow the mic…</button></div>`;
  if (rec.state === "rec") return `<div class="seg"><button class="pill solid" data-act="recstop">● recording… stop</button></div><p class="meta" style="margin-top:6px">Bark now!</p>`;
  if (rec.state === "review") return `<div class="seg"><button class="pill" data-act="recplay">▶ play</button><button class="pill solid" data-act="recsave">use this bark</button><button class="pill" data-act="recstart">redo</button><button class="pill" data-act="reccancel">cancel</button></div>`;
  return `<div class="seg"><button class="pill" data-act="recstart">● ${has ? "re-record" : "record your bark"}</button>${has ? `<button class="pill" data-act="barkme">▶ play</button><button class="pill" data-act="recdel">remove</button>` : ""}</div>${hint}`;
}
/* =============================================
   12. Buttons
   ============================================= */
/* areas and dates take several votes each (your dog stands on every one); a place to stay takes one */
function pickOps(bucket, id){
  const ops = [];
  if (bucket === "dates"){   // dates take several votes: toggle just this one
    ops.push(g(["dates","votes",id,me]) === "y" ? del(["dates","votes",id,me]) : set(["dates","votes",id,me], "y"));
  } else if (bucket === "dest"){   // so do areas
    ops.push(iVoted("dest", id) ? del(["votes","dest",id,me]) : set(["votes","dest",id,me], true));
  } else {
    const mine = iVoted(bucket, id);
    Object.keys(g(["votes",bucket],{})).forEach(o => { if (g(["votes",bucket,o,me])) ops.push(del(["votes",bucket,o,me])); });
    if (!mine) ops.push(set(["votes",bucket,id,me], true));
  }
  return ops;
}
const pickedBy = (bucket, id) => bucket === "dates" ? Object.keys(g(["dates","votes",id],{})).filter(p => people()[p] && g(["dates","votes",id,p]) === "y").sort((a,b) => (people()[a].joined||0) - (people()[b].joined||0)) : bucket === "dest" ? votersOf("dest", id).filter(p => people()[p]).sort((a,b) => (people()[a].joined||0) - (people()[b].joined||0)) : votersOf(bucket, id).filter(p => firstPick(bucket, p) === id);
function firstPick(bucket, p){   // places to stay take one vote; if older data has several, the dog stands at the first
  return stays().find(o => g(["votes",bucket,o.id,p]))?.id;
}
const iPicked = (bucket, id) => !!me && (bucket === "dates" ? g(["dates","votes",id,me]) === "y" : bucket === "dest" ? iVoted("dest", id) : firstPick(bucket, me) === id);
const sendBtn = (bucket, id) => `<button class="pill sm" data-act="pick" data-b="${bucket}" data-id="${id}">${iPicked(bucket, id) ? "undo" : "WOOF"}</button>`;
const ACT = {
  pick: need(d => { if (d.b === "dates"){ focusDate = d.id; draft = null; } commit(...pickOps(d.b, d.id)); }),
    calmode: d => { calMode = d.m; draft = null; renderDates(); placeDogs(true); },
  day: d => { const v = d.d;
    if (calMode === "away"){ if (!loggedIn()) return toLanding(); const p = ["dates","away",me,v]; commit(g(p) ? del(p) : set(p, true)); return; }
    if (!draft || draft.end || v <= draft.start) draft = {start: v};
    else if (nightsBetween(draft.start, v) > 7){ toast("Pick up to 7 nights"); return; }
    else draft.end = v;
    renderDates(); placeDogs(false); },
  wxsample: () => {   // made-up numbers so the calendar can be seen without a connection
    DESTS.forEach((a, ai) => { const norm = {}, fc = {};
      for (let n = 0; n < 35; n++){ const day = addDays(WINDOW[0], n), hi = Math.round(27 + n*.32 - ai*2 + ((n*7 + ai*3) % 5) - 2), snowy = (n*5 + ai) % 7 < 3;
        const cat = snowy ? "snow" : ["sun","cloud","cloud","rain","sun"][(n + ai) % 5], windy = (n*3 + ai) % 6 === 0;
        norm[day.slice(5)] = {hi, lo: hi - 15, snowy: snowy ? 4 : 1, windy: windy ? 3 : 0, n: 5, cat};
        if (n < 9) fc[day] = {hi: hi - 3, lo: hi - 19, snow: snowy ? +(0.4 + (n % 3) * .6).toFixed(1) : 0, pp: snowy || cat === "rain" ? 70 : 20, cat, wind: windy ? 26 : 9}; }
      WX[a.id] = {state: "ok", sample: true, norm, fc}; });
    renderDates(); placeDogs(false); },
  wxreal: () => { DESTS.forEach(a => delete WX[a.id]); renderDates(); placeDogs(false); },
  daycancel: () => { draft = null; renderDates(); placeDogs(false); },
  dateadd: need(() => { if (!draft?.end) return; const id = uid(), d0 = draft; draft = null; focusDate = id;
    commit(set(["dates","extra",id], {start:d0.start, end:d0.end, flag:"from " + pname(me)}), ...pickOps("dates", id)); toast("Dates added"); }),
  recstart: need(() => startRec()),
  recstop: () => { if (recMR && recMR.state === "recording") recMR.stop(); },
  recplay: () => { if (rec.data) new Audio(rec.data).play().catch(() => {}); },
  reccancel: () => { rec = {state:"idle", data:null, err:""}; renderCrew(); },
  recsave: need(() => {
    if (!rec.data) return;
    if (rec.data.length > BARK_MAX_CHARS){ rec = {state:"idle", data:null, err:"That clip came out too big. Try a shorter bark."}; return renderCrew(); }
    commit(set(["people", me, "bark"], rec.data)); rec = {state:"idle", data:null, err:""}; renderCrew();
    toast("Bark saved. Press your dog to hear it.");
  }),
  recdel: need(() => changeWithUndo("Bark removed", [del(["people", me, "bark"])])),
  barkme: () => playBark(me),
  // for a second account made by mistake: removes you and your votes, keeps what you added
  delme: need(() => {
    const id = me, name = pname(id);
    if (ledger().exps.some(e => e.payer === id || (e.split || []).includes(id))) return toast(`${name} is on expenses in Money. Remove those first.`);
    const ops = [del(["people", id]), del(["dates", "away", id])];
    Object.keys(g(["dates","votes"], {})).forEach(d => { if (g(["dates","votes",d,id]) !== undefined) ops.push(del(["dates","votes",d,id])); });
    Object.entries(g(["votes"], {})).forEach(([b, items]) => Object.keys(items || {}).forEach(it => { if (items[it]?.[id] !== undefined) ops.push(del(["votes",b,it,id])); }));
    Object.entries(g(["pack","claims"], {})).forEach(([it, who]) => { if (who === id) ops.push(del(["pack","claims",it])); });
    me = null; ls.set("upstate-me", null); ls.set("upstate-pin", null);
    changeWithUndo(`Deleted ${name}`, ops); toLanding(); $("#nameIn").value = ""; loginMsg(NEW_HERE); showPick();
  }),
  pinshow: (d, el) => setPinShown(el, document.getElementById(el.getAttribute("aria-controls")).type === "password"),
  barkonly: (d, el) => {
    playBark(d.id);
    hop(el);
  },
  nextdog: need(() => { const i = BREEDS.findIndex(b => b.id === breedOf(me).id), nb = BREEDS[(i + 1) % BREEDS.length].id; commit(set(["people", me, "breed"], nb)); }),
  bark: (d, el) => {
    if (overlay === "crew"){ if (d.id !== viewing){ viewing = d.id; renderCrew(); } else { playBark(d.id); hop(el); } return; }
    if (scene || overlay){ playBark(d.id); hop(el); return; }   // the "who's a good dawg?" button is for the home page only
    playBark(d.id); hop(el);
    showDogCard(d.id, el);
  },
  dogpicks: d => { hideDogCard(); viewing = d.id; openRoom("crew"); renderCrew(); },
  vote: need(d => commit(iVoted(d.b, d.id) ? del(["votes",d.b,d.id,me]) : set(["votes",d.b,d.id,me], true))),
  lock: need(d => { commit(set(["locks",d.k], d.id)); toast("Locked in!"); }),
  unlock: d => commit(del(["locks",d.k])),
  map: d => showMap(d.q),
  afilt: d => { actFilter = d.v; renderActs(); },
  editballs: () => { editBalls = !editBalls; renderActs(); },
  actinfo: d => openActModal(d.idAct || d.id),
  actsort: d => { actSort = d.k; renderActs(); },
  dayedit: d => { editDays.has(d.day) ? editDays.delete(d.day) : editDays.add(d.day); renderPlan(); if (editDays.has(d.day)) document.querySelector(`#dayadd-${d.day} input`)?.focus(); },
  actinfoclose: () => $("#actModal").close(),
  ballto: need(d => { const a = acts().find(x => x.id === d.id); if (a){ addToDay(d.day, a.title, a.id); toast(`Added to ${tripDays().find(x => x.key === d.day)?.label || "the plan"}`); } renderActs(); }),
  actrm: d => changeWithUndo("Idea deleted", [d.seed ? set(["acts","removed",d.id], true) : del(["acts","items",d.id]), del(["votes","act",d.id])]),
  claim: need(d => commit(set(["pack","claims",d.id], me))),
  unclaim: d => commit(del(["pack","claims",d.id])),
  stayedit: d => { editingStay = d.id || null; renderStays(); if (editingStay) $("#esName")?.focus(); },
  staydel: d => { editingStay = null; const ops = [del(["stays", d.id]), del(["votes","stay",d.id])]; if (g(["locks","stay"]) === d.id) ops.push(del(["locks","stay"])); changeWithUndo("Place deleted", ops); },
  datedel: d => { const ops = [del(["dates","extra",d.id]), del(["dates","votes",d.id])]; if (g(["locks","dates"]) === d.id) ops.push(del(["locks","dates"])); changeWithUndo("Dates deleted", ops); },
  itindel: d => { changeWithUndo("Removed from the plan", [del(["itin", d.id])]); },
  expedit: d => { editingExp = d.id || null; renderMoney(); if (editingExp) $("#exDesc")?.focus(); },
  expdel: d => { editingExp = null; changeWithUndo("Expense deleted", [del(["money", d.id])]); },
  editgear: () => { editGear = !editGear; renderPack(); if (editGear) $("#pItem").focus(); },
  editbag: () => { editBag = !editBag; renderPack(); if (editBag) $("#bItem").focus(); },
  bagtoggle: d => { const b = ls.get("upstate-bag",{}); b[d.id] = !b[d.id]; ls.set("upstate-bag", b); renderPack(); },
  bagrm: d => { const before = bagItems(); ls.set("upstate-bag-items", before.filter(i => i.id !== d.id)); renderPack(); toast("Removed from your bag", () => { ls.set("upstate-bag-items", before); renderPack(); }); },
  packrm: d => changeWithUndo("Removed from group gear", [d.seed ? set(["pack","removed",d.id], true) : del(["pack","items",d.id]), del(["pack","claims",d.id])])
};
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]")){ closeOverlay(); return; }
  const o = e.target.closest("[data-open]"); if (o){ openRoom(o.dataset.open); return; }
  const col = e.target.closest(".opt[data-pick], .rbar[data-pick]");
  if (col && !e.target.closest("button, a, input, select, textarea, label, form")){ ACT.pick({b: col.dataset.pick, id: col.dataset.id}); return; }
  const b = e.target.closest("[data-act]"); if (!b) return;
  const f = ACT[b.dataset.act]; if (f){ e.preventDefault(); f({...b.dataset}, b); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.split != null) splitTouched[t.value] = t.checked;
  if (t.id === "sDest" || t.id === "aDest") t.dataset.touched = "1";
});
/* =============================================
   13. Form handlers
   ============================================= */
onSubmit("nameForm", need(() => {
  const v = $("#nameNew").value.trim(), other = existingFor(v);
  if (!v) return toast("Type a name");
  if (other && other !== me) return toast(`${pname(other)} is already in the pack`);
  if (v === pname(me)) return;
  commit(set(["people", me, "name"], v)); document.activeElement.blur(); toast(`You're ${v} now`);
}));
onSubmit("noteForm", need(() => { commit(set(["people",me,"note"], $("#noteIn").value.trim())); document.activeElement.blur(); renderCrew(); toast("Saved"); }));
onSubmit("pinForm", need(() => { const v = $("#pinNew").value.trim(); if (!/^\d{4}$/.test(v)) return toast("Pins are 4 digits"); commit(set(["people",me,"pin"], pinHash(me, v))); ls.set("upstate-pin", {id: me, pin: v}); document.activeElement.blur(); renderCrew(); toast("Pin set"); }));

onSubmit("editExpForm", f => {
  const id = f.dataset.id, split = [...$("#exSplit").querySelectorAll("input:checked")].map(i => i.value);
  if (!split.length) return toast("Pick at least one person to split with");
  editingExp = null; commit(set(["money",id,"desc"], $("#exDesc").value.trim()), set(["money",id,"amount"], Math.round(+$("#exAmt").value*100)/100), set(["money",id,"payer"], $("#exPayer").value), set(["money",id,"split"], split)); toast("Saved");
});
onSubmit("stayForm", need(f => { commit(set(["stays",uid()], {name:$("#sName").value.trim(), url:safeUrl($("#sUrl").value.trim()), price:+$("#sPrice").value||0, sleeps:+$("#sSleeps").value||0, dest:$("#sDest").value, by:me, ts:Date.now()})); f.reset(); delete $("#sDest").dataset.touched; renderStays(); toast("Place added"); }));
onSubmit("actForm", need(f => { const id = uid(); commit(set(["acts","items",id], {title:$("#aTitle").value.trim(), dest:$("#aDest").value, type:$("#aType").value, time:$("#aTime").value, budget: $("#aBudget").value === "" ? "" : Math.max(0, Math.round(+$("#aBudget").value)), by:me}), set(["votes","act",id,me], true)); f.reset(); delete $("#aDest").dataset.touched; renderActs(); toast("Idea added"); }));
onSubmit("mapForm", () => { const q = $("#mapQ").value.trim(); if (q){ mapQ = q; renderMap(); } });
onSubmit("myMapForm", () => { const u = $("#myMapUrl").value.trim(); if (u && !/google\.[a-z.]+\/maps\/d\/.*[?&]mid=/.test(u)) return toast("That doesn't look like a My Maps link"); commit(u ? set(["map","mymaps"], u) : del(["map","mymaps"])); if (u){ mapQ = "__mymap"; renderMap(); } toast(u ? "Shared map saved" : "Shared map removed"); });
onSubmit("editStayForm", f => {
  const id = f.dataset.id; editingStay = null;
  commit(set(["stays",id,"name"], $("#esName").value.trim()), set(["stays",id,"url"], safeUrl($("#esUrl").value.trim())), set(["stays",id,"price"], +$("#esPrice").value || 0), set(["stays",id,"sleeps"], +$("#esSleeps").value || 0), set(["stays",id,"dest"], $("#esDest").value));
  toast("Saved");
});
onSubmit("bagForm", f => { const t = $("#bItem").value.trim(); if (!t) return; ls.set("upstate-bag-items", [...bagItems(), {id: "b" + uid(), t}]); f.reset(); renderPack(); $("#bItem").focus(); });
onSubmit("packForm", need(f => { commit(set(["pack","items",uid()], {t:$("#pItem").value.trim(), by:me})); f.reset(); }));
onSubmit("expForm", need(() => {
  const split = [...$("#eSplit").querySelectorAll("input:checked")].map(i => i.value), payer = $("#ePayer").value;
  if (!payer) return toast("Pick who paid"); if (!split.length) return toast("Pick at least one person to split with");
  commit(set(["money",uid()], {desc:$("#eDesc").value.trim(), amount: Math.round(+$("#eAmt").value*100)/100, payer, split, by:me, ts:Date.now()}));
  $("#eDesc").value = ""; $("#eAmt").value = ""; splitTouched = {}; renderMoney(); toast("Logged");
}));

/* =============================================
   14. Start
   ============================================= */
labelFields();
setTool("move");
toLanding();
load().then(() => { if (!landed) toLanding(); });   // refresh the sign-in message, but never pull back someone who already went in
if (REMOTE) setInterval(() => { if (!inflight && !pending.length && !dragging && !drawing && document.visibilityState === "visible") load(); }, CONFIG.POLL_SECONDS*1000);
setInterval(syncLabel, 5000);
document.addEventListener("visibilitychange", () => { if (REMOTE && document.visibilityState === "visible") load(); });
