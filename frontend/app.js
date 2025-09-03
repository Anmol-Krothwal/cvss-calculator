/* CVSS 3.1 calculator — teal/emerald UI — by Anmol */

const state = {
  // Base
  AV:"N", AC:"L", PR:"N", UI:"N", S:"U", C:"N", I:"N", A:"N",
  // Temporal
  E:"X", RL:"X", RC:"X",
  // Environmental
  CR:"X", IR:"X", AR:"X", MS:"X",
  MAV:"X", MAC:"X", MPR:"X", MUI:"X",
  MC:"X", MI:"X", MA:"X",
};

const weights = {
  AV:{N:0.85,A:0.62,L:0.55,P:0.2},
  AC:{L:0.77,H:0.44},
  PRu:{N:0.85,L:0.62,H:0.27}, // Scope Unchanged
  PRc:{N:0.85,L:0.68,H:0.5},  // Scope Changed
  UI:{N:0.85,R:0.62},
  CIA:{N:0.00,L:0.22,H:0.56},
  // Temporal
  E:{X:1,U:0.91,P:0.94,F:0.97,H:1},
  RL:{X:1,O:0.95,T:0.96,W:0.97,U:1},
  RC:{X:1,U:0.92,R:0.96,C:1},
  // Requirements
  REQ:{X:1,L:0.5,M:1,H:1.5}
};

const $ = (q)=>document.querySelector(q);
const $$ = (q)=>[...document.querySelectorAll(q)];
const toast = (m)=>{ const t=$("#toast"); t.textContent=m; t.classList.remove("hidden"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.add("hidden"),1400); };

function roundUp1(x){ return Math.ceil((x+1e-10)*10)/10; }

/* ---------- Scoring ---------- */
function baseScore(st=state){
  const AV = weights.AV[st.AV];
  const AC = weights.AC[st.AC];
  const PR = (st.S==="U" ? weights.PRu[st.PR] : weights.PRc[st.PR]);
  const UI = weights.UI[st.UI];
  const C = weights.CIA[st.C], I = weights.CIA[st.I], A = weights.CIA[st.A];

  const ISC = 1 - (1-C)*(1-I)*(1-A);
  const impact = st.S==="U" ? 6.42*ISC : 7.52*(ISC-0.029) - 3.25*Math.pow(ISC-0.02,15);
  const exploit = 8.22 * AV * AC * PR * UI;
  const impactC = Math.max(impact,0);
  let score = 0;
  if (impactC<=0) score = 0;
  else if (st.S==="U") score = Math.min(impactC + exploit, 10);
  else score = Math.min(1.08*(impactC + exploit), 10);
  return roundUp1(score);
}
function temporalScore(){
  const b = baseScore();
  const t = b * weights.E[state.E] * weights.RL[state.RL] * weights.RC[state.RC];
  return roundUp1(t);
}
function envScore(){
  const MS = state.MS==="X" ? state.S : state.MS;
  const MAV = (state.MAV==="X"? state.AV : state.MAV);
  const MAC = (state.MAC==="X"? state.AC : state.MAC);
  const MPR = (state.MPR==="X"? state.PR : state.MPR);
  const MUI = (state.MUI==="X"? state.UI : state.MUI);
  const MC = (state.MC==="X"? state.C : state.MC);
  const MI = (state.MI==="X"? state.I : state.MI);
  const MA = (state.MA==="X"? state.A : state.MA);

  const CR = weights.REQ[state.CR], IR = weights.REQ[state.IR], AR = weights.REQ[state.AR];

  const C = weights.CIA[MC]*CR;
  const I = weights.CIA[MI]*IR;
  const A = weights.CIA[MA]*AR;

  const ISC = Math.min(1 - (1-C)*(1-I)*(1-A), 0.915);
  const impact = MS==="U" ? 6.42*ISC : 7.52*(ISC-0.029) - 3.25*Math.pow(ISC-0.02,15);

  const AV = weights.AV[MAV];
  const AC = weights.AC[MAC];
  const PR = (MS==="U" ? weights.PRu[MPR] : weights.PRc[MPR]);
  const UI = weights.UI[MUI];

  const exploit = 8.22 * AV * AC * PR * UI;

  let tempBase = 0;
  if (impact<=0) tempBase = 0;
  else if (MS==="U") tempBase = Math.min(impact + exploit, 10);
  else tempBase = Math.min(1.08*(impact + exploit), 10);

  const temp = roundUp1(tempBase);
  const withTemporal = temp * weights.E[state.E] * weights.RL[state.RL] * weights.RC[state.RC];
  return roundUp1(withTemporal);
}

function severity(score){
  if (score===0) return ["None","none"];
  if (score<=3.9) return ["Low","low"];
  if (score<=6.9) return ["Medium","medium"];
  if (score<=8.9) return ["High","high"];
  return ["Critical","critical"];
}

/* ---------- UI ---------- */
function updateUI(){
  const b = baseScore();
  const t = temporalScore();
  const e = envScore();
  const final = e>0 ? e : (t>0 ? t : b);

  $("#score").textContent = final.toFixed(1);
  $("#baseVal").textContent = b.toFixed(1);
  $("#tempVal").textContent = t.toFixed(1);
  $("#envVal").textContent = e.toFixed(1);

  const [label, cls] = severity(final);
  const sev = $("#severity"); sev.textContent = label; sev.className = "severity " + cls;

  $("#gaugeFill").style.width = `${(final/10)*100}%`;

  const vec = toVector();
  $("#vector").textContent = vec;
  $("#vectorInput").placeholder = vec;

  $$(".pills").forEach(group=>{
    const m = group.dataset.m, v = state[m];
    group.querySelectorAll("button").forEach(btn=>btn.classList.toggle("active", btn.dataset.v===v));
  });

  history.replaceState(null, "", `?vector=${encodeURIComponent(vec)}`);
}

function setMetric(m, v){ state[m] = v; updateUI(); }
function bindPills(){
  $$(".pills").forEach(group=>{
    group.addEventListener("click", e=>{
      const btn = e.target.closest("button"); if(!btn) return;
      setMetric(group.dataset.m, btn.dataset.v);
    });
  });
}
function openTab(btn){
  $$(".tab").forEach(t=>t.classList.remove("active"));
  btn.classList.add("active");
  const id = btn.dataset.tab;
  $$(".tabpane").forEach(p=>p.classList.remove("active"));
  $(`#tab-${id}`).classList.add("active");
}

function toggleTheme(){
  const html = document.documentElement;
  html.setAttribute("data-theme", html.getAttribute("data-theme")==="dark"?"light":"dark");
}

function toVector(){
  const parts = [
    `CVSS:3.1`,
    `AV:${state.AV}`, `AC:${state.AC}`, `PR:${state.PR}`, `UI:${state.UI}`, `S:${state.S}`,
    `C:${state.C}`, `I:${state.I}`, `A:${state.A}`,
    `E:${state.E}`, `RL:${state.RL}`, `RC:${state.RC}`,
    `CR:${state.CR}`, `IR:${state.IR}`, `AR:${state.AR}`,
    `MS:${state.MS}`, `MAV:${state.MAV}`, `MAC:${state.MAC}`, `MPR:${state.MPR}`,
    `MUI:${state.MUI}`, `MC:${state.MC}`, `MI:${state.MI}`, `MA:${state.MA}`
  ];
  return parts.join("/");
}
function parseVector(vec){
  try{
    if(!vec.startsWith("CVSS:3.1/")) return false;
    const parts = vec.split("/").slice(1);
    parts.forEach(p=>{
      const [k,v] = p.split(":");
      if (state.hasOwnProperty(k) && v) state[k]=v;
    });
    return true;
  }catch{ return false; }
}

/* Actions */
function loadVectorFromInput(){
  const s = $("#vectorInput").value.trim();
  if(parseVector(s)){ updateUI(); toast("Vector loaded"); }
  else toast("Invalid CVSS:3.1 vector");
}
function copyVector(){
  const text = $("#vector").textContent;
  navigator.clipboard?.writeText(text).then(()=>toast("Vector copied"));
}
function copyPermalink(){
  navigator.clipboard?.writeText(location.href).then(()=>toast("Permalink copied"));
}
function exportJSON(){
  const data = {
    vector: toVector(),
    base: baseScore(),
    temporal: temporalScore(),
    environmental: envScore(),
    metrics: {...state}
  };
  const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "cvss-report.json"; a.click();
}
function resetAll(){
  Object.assign(state, {AV:"N",AC:"L",PR:"N",UI:"N",S:"U",C:"N",I:"N",A:"N",E:"X",RL:"X",RC:"X",CR:"X",IR:"X",AR:"X",MS:"X",MAV:"X",MAC:"X",MPR:"X",MUI:"X",MC:"X",MI:"X",MA:"X"});
  $("#vectorInput").value = "";
  updateUI();
}
function loadSample(v){ parseVector(v); updateUI(); }

/* Legend modal */
function openLegend(){ $("#legend").classList.remove("hidden"); }
function closeLegend(){ $("#legend").classList.add("hidden"); }
window.openLegend = openLegend; window.closeLegend = closeLegend;

/* Hotkeys: 1/2/3 tabs, T theme, R reset, C copy vector, P permalink */
document.addEventListener("keydown", (e)=>{
  if (e.target.tagName === "INPUT") return;
  const k = e.key.toLowerCase();
  if (k==="1") openTab(document.querySelector('[data-tab="base"]'));
  else if (k==="2") openTab(document.querySelector('[data-tab="temporal"]'));
  else if (k==="3") openTab(document.querySelector('[data-tab="env"]'));
  else if (k==="t") toggleTheme();
  else if (k==="r") resetAll();
  else if (k==="c") copyVector();
  else if (k==="p") copyPermalink();
});

/* Boot */
bindPills();
const params = new URLSearchParams(location.search);
const v = params.get("vector"); if (v) parseVector(v);
updateUI();

/* expose for inline buttons */
window.toggleTheme = toggleTheme;
window.resetAll = resetAll;
window.copyVector = copyVector;
window.copyPermalink = copyPermalink;
window.exportJSON = exportJSON;
window.loadVectorFromInput = loadVectorFromInput;
window.loadSample = loadSample;
window.openTab = openTab;
