"use strict";
(function(){
const POS_LABEL={GK:"ゴールキーパー",DF:"ディフェンダー",MF:"ミッドフィルダー",FW:"フォワード"};
const DETAIL_LABEL={GK:"ゴールキーパー",LB:"左サイドバック",RB:"右サイドバック",CB:"センターバック",DM:"ボランチ",CM:"セントラルミッドフィルダー",AM:"攻撃的ミッドフィルダー",RW:"右ウイング",LW:"左ウイング",ST:"ストライカー",DF:"ディフェンダー",MF:"ミッドフィルダー",FW:"フォワード"};
const POS_XY={GK:[50,90],LB:[17,72],RB:[83,72],CB:[50,77],DM:[50,59],CM:[50,47],AM:[50,35],LW:[17,21],RW:[83,21],ST:[50,13],DF:[50,74],MF:[50,46],FW:[50,16]};
const teams=MEIKAN_TEAMS.map(t=>({...t,players:t.players.map(a=>({no:a[0],name:a[1],en:a[2],pos:a[3],detail:a[4],dob:a[5],h:a[6],w:a[7],foot:a[8],nat:a[9],origin:a[10],apps:a[11],goals:a[12],assists:a[13],headline:a[14],intro:a[15],tags:a[16]||[],stats:a[17]||{},hg:a[18],id:a[19]}))}));
let team=teams.find(t=>t.slug==="kashima")||teams[0];
let current=null,currentTab="profile";
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function age(dob){if(!dob)return null;const b=new Date(dob+"T00:00:00"),n=new Date("2026-12-19T00:00:00");let a=n.getFullYear()-b.getFullYear();if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate()))a--;return a;}
function initials(p){return p.name.replace(/\s/g,"").slice(0,2);}
function mins(p){const v=p.stats["出場時間"];return v?v[0]:"—";}
function statVal(p,k){const v=p.stats[k];return v?v[0]:null;}
function teamRank(key,p){const vals=team.players.map(x=>x[key]??-1);const v=p[key]??-1;return vals.filter(x=>x>v).length+1;}

function renderTeams(){
 $("#mkTeams").innerHTML=teams.map(t=>`<button type="button" class="mk-team${t.slug===team.slug?" on":""}" data-slug="${t.slug}" style="--club:${t.color}" aria-pressed="${t.slug===team.slug}">
  <span class="mk-team-rank">${t.rank}位</span><span class="mk-team-name">${esc(t.short)}</span><span class="mk-team-pts">勝点${t.pts}</span></button>`).join("");
 $("#mkTeams").querySelectorAll(".mk-team").forEach(b=>b.addEventListener("click",()=>{
  team=teams.find(t=>t.slug===b.dataset.slug);current=null;
  $("#mkDetail").classList.add("mk-hidden");$("#mkList").classList.remove("mk-hidden");
  renderTeams();renderList();
const hm=location.hash.match(/^#player-([a-z]+)-(\d+)$/);
if(hm){const t=teams.find(x=>x.slug===hm[1]);if(t){team=t;renderTeams();renderList();openPlayer(hm[2]);}}
 }));
}
function card(p){
 const a=age(p.dob);
 return `<button type="button" class="mk-card" data-id="${p.id}" aria-label="${esc(p.name)}のページを開く">
  <span class="mk-avatar" aria-hidden="true">${esc(initials(p))}</span>
  <span class="mk-card-main"><span class="mk-card-name"><span class="mk-no">${p.no??"—"}</span>${esc(p.name)}</span>
  <span class="mk-card-sub">${esc(p.origin||"")} ・ ${esc(DETAIL_LABEL[p.detail]||p.pos)}${p.hg?" ・ クラブ育成":""}</span></span>
  <span class="mk-mini"><span><strong>${p.apps}</strong><span>試合</span></span><span><strong>${p.goals}</strong><span>得点</span></span><span><strong>${p.assists??"—"}</strong><span>アシスト</span></span></span>
  <span class="mk-age"><strong>${a??"—"}</strong><span>年齢</span></span></button>`;
}
function renderList(){
 $("#mkTeamHead").innerHTML=`<div class="mk-hero" style="--club:${team.color}">
  <div><p class="mk-kicker">J1 ${team.rank}位 ・ 勝点${team.pts} ・ ${team.w}勝${team.d}分け${team.l}敗</p>
  <h3>${esc(team.name)}</h3><p class="mk-lead">登録選手${team.players.length}名をポジション別に掲載。選手を選ぶと、プロフィール、試合、スタッツ、成績と選手紹介が開きます。</p></div>
  <div class="mk-hero-stats"><div><strong>${team.players.length}</strong><span>登録選手</span></div><div><strong>${team.gf}</strong><span>得点</span></div><div><strong>${team.ga}</strong><span>失点</span></div><div><strong>${team.rank}位</strong><span>J1順位</span></div></div></div>`;
 const q=$("#mkSearch").value.trim().toLowerCase(),sort=$("#mkSort").value;
 let list=team.players.filter(p=>!q||p.name.toLowerCase().includes(q)||(p.en||"").toLowerCase().includes(q)||String(p.no)===q);
 const wrap=$("#mkPlayers");
 if(!list.length){wrap.innerHTML='<div class="mk-empty">該当する選手がいません。検索の言葉を変えてみてください。</div>';return;}
 if(sort==="pos"){
  wrap.innerHTML=["GK","DF","MF","FW"].map(pos=>{
   const g=list.filter(p=>p.pos===pos).sort((x,y)=>(x.no??999)-(y.no??999));
   if(!g.length)return"";
   return `<div class="mk-pos-group"><div class="mk-pos-head"><span class="mk-pos-en">${pos}</span><h4>${POS_LABEL[pos]}</h4><span>${g.length}名 ・ 年齢</span></div><div class="mk-grid">${g.map(card).join("")}</div></div>`;
  }).join("");
 }else{
  const key={no:p=>p.no??999,goals:p=>-p.goals,apps:p=>-p.apps,assists:p=>-(p.assists??-1),age:p=>age(p.dob)??999}[sort];
  list=list.slice().sort((x,y)=>key(x)-key(y)||(x.no??999)-(y.no??999));
  wrap.innerHTML=`<div class="mk-grid">${list.map(card).join("")}</div>`;
 }
 wrap.querySelectorAll(".mk-card").forEach(b=>b.addEventListener("click",()=>openPlayer(b.dataset.id)));
}
function openPlayer(id){
 current=team.players.find(p=>p.id===id);if(!current)return;currentTab="profile";
 $("#mkList").classList.add("mk-hidden");$("#mkTeams").classList.add("mk-hidden");$("#mkDetail").classList.remove("mk-hidden");
 renderDetail();
 requestAnimationFrame(()=>{const d=$("#mkDetail");if(d)window.scrollTo({top:Math.max(0,d.getBoundingClientRect().top+window.scrollY-70),behavior:"instant"});});
}
function closePlayer(){current=null;$("#mkDetail").classList.add("mk-hidden");$("#mkTeams").classList.remove("mk-hidden");$("#mkList").classList.remove("mk-hidden");renderList();}
function pitch(p){
 const xy=POS_XY[p.detail]||POS_XY[p.pos]||[50,50];
 return `<div class="mk-pitch" aria-label="ポジション図"><div class="mk-pitch-lines"></div><span class="mk-pitch-dot" style="left:${xy[0]}%;top:${xy[1]}%">${esc(p.detail||p.pos)}</span></div>`;
}
function profileTab(p){
 const a=age(p.dob);
 const fields=[[p.h?p.h+" cm":"—","身長"],[a!=null?a+" 歳":"—","年齢"],[p.origin||"—","出身地"],[p.no??"—","背番号"],[DETAIL_LABEL[p.detail]||p.pos,"ポジション"],[p.w?p.w+" kg":"—","体重"]];
 if(p.foot&&p.foot!=="—")fields.push([p.foot,"利き足"]);
 if(p.nat)fields.push([p.nat,"国籍"]);
 return `<div class="mk-season"><div><strong>${p.apps}</strong><span>試合</span></div><div><strong>${p.goals}</strong><span>ゴール</span></div><div><strong>${p.assists??"—"}</strong><span>アシスト</span></div><div><strong>${esc(mins(p))}</strong><span>出場時間</span></div></div>
 <div class="mk-profile-grid">${fields.map(f=>`<div><strong>${esc(f[0])}</strong><span>${esc(f[1])}</span></div>`).join("")}</div>
 <div class="mk-two"><div class="mk-box"><h4>ポジション</h4><p class="mk-pos-main">● 主要ポジション<br><strong>${esc(DETAIL_LABEL[p.detail]||p.pos)}</strong></p>${pitch(p)}</div>
 <div class="mk-box"><h4>選手紹介</h4><p class="mk-headline">${esc(p.headline)}</p>${p.intro.map(x=>`<p>${esc(x)}</p>`).join("")}
 <div class="mk-tags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div></div></div>`;
}
function matchesTab(p){
 return `<div class="mk-box"><h4>今季の出場</h4>
 <div class="mk-season"><div><strong>${team.played}</strong><span>チーム試合数</span></div><div><strong>${p.apps}</strong><span>出場</span></div><div><strong>${p.goals}</strong><span>ゴール</span></div><div><strong>${esc(mins(p))}</strong><span>出場時間</span></div></div>
 <p>${esc(team.name)}はJ1 ${team.played}試合で${team.w}勝${team.d}分け${team.l}敗、${team.rank}位（勝ち点${team.pts}）です。${esc(p.name.replace(/\s/g,""))}はそのうち${p.apps}試合に出場しています。</p>
 <p class="mk-note">試合ごとの出場時間は、公式集計の範囲外のため掲載していません。成績は2026年12月17日時点です。</p></div>`;
}
function statsTab(p){
 const rows=[["シュート総数（枠内シュート総数）","シュート"],["ゴール期待値","ゴール期待値"],["チャンスクリエイト総数","チャンスクリエイト"],["クロス総数（クロス成功率）","クロス"],["パス総数（パス成功率）","パス"],["ドリブル総数（ドリブル成功率）","ドリブル"],["タックル総数（タックル成功率）","タックル"],["インターセプト総数","インターセプト"],["クリア総数","クリア"],["デュエル勝利総数","デュエル勝利"],["空中戦勝利数（空中戦勝率）","空中戦勝利"],["総走行距離","総走行距離"],["総スプリント回数","スプリント"],["トップスピード","トップスピード km/h"],["クリーンシート総数","クリーンシート"],["セーブ総数 (セーブ率)","セーブ"],["PA内シュートセーブ率","PA内セーブ率"],["クロスキャッチ率","クロスキャッチ率"],["被ファウル総数","被ファウル"],["警告数","警告"],["退場数","退場"]];
 const items=rows.map(r=>[r[1],statVal(p,r[0])]).filter(r=>r[1]!=null);
 if(!items.length)return `<div class="mk-box"><h4>スタッツ</h4><p>今季J1での出場がないため、詳細スタッツはありません。</p></div>`;
 const max=Math.max(...items.map(r=>parseFloat(r[1])||0),1);
 return `<div class="mk-box"><h4>J1スタッツ（2026年12月17日時点）</h4><div class="mk-stats">${items.map(r=>{
  const num=parseFloat(r[1])||0;const w=Math.max(4,Math.round(Math.sqrt(num/max)*100));
  return `<div class="mk-stat-row"><span>${esc(r[0])}</span><span class="mk-bar"><i style="width:${w}%"></i></span><strong>${esc(r[1])}</strong></div>`;}).join("")}</div></div>`;
}
function recordTab(p){
 return `<div class="mk-box"><h4>成績</h4>
 <table class="mk-table"><thead><tr><th>大会</th><th>出場</th><th>得点</th><th>アシスト</th><th>出場時間</th></tr></thead>
 <tbody><tr><td>J1リーグ 2026/27</td><td>${p.apps}</td><td>${p.goals}</td><td>${p.assists??"—"}</td><td>${esc(mins(p))}</td></tr></tbody></table>
 <div class="mk-ranks"><div><strong>チーム内 ${teamRank("apps",p)}位</strong><span>出場</span></div><div><strong>チーム内 ${teamRank("goals",p)}位</strong><span>得点</span></div><div><strong>チーム内 ${teamRank("assists",p)}位</strong><span>アシスト</span></div></div>
 <p>${esc(team.name)}は${team.rank}位、勝ち点${team.pts}（${team.w}勝${team.d}分け${team.l}敗、${team.gf}得点${team.ga}失点）です。</p></div>`;
}
function renderDetail(){
 const p=current;if(!p)return;
 const idx=team.players.indexOf(p);
 const prev=team.players[idx-1],next=team.players[idx+1];
 const tabs=[["profile","プロフィール"],["matches","試合"],["stats","スタッツ"],["record","成績"]];
 const body={profile:profileTab,matches:matchesTab,stats:statsTab,record:recordTab}[currentTab](p);
 $("#mkDetail").innerHTML=`<div class="mk-detail-head" style="--club:${team.color}">
  <button type="button" class="mk-back" id="mkBack">← 一覧へ</button>
  <div class="mk-detail-main"><span class="mk-avatar mk-avatar-lg" aria-hidden="true">${esc(initials(p))}</span>
  <div><h3>${esc(p.name)}</h3><p>${esc(team.name)} ・ #${p.no??"—"} ${esc(p.detail||p.pos)}${p.en?" ・ "+esc(p.en):""}</p></div></div>
  <div class="mk-prevnext">${prev?`<button type="button" data-nav="${prev.id}">‹ ${esc(prev.name)}</button>`:"<span></span>"}${next?`<button type="button" data-nav="${next.id}">${esc(next.name)} ›</button>`:"<span></span>"}</div>
 </div>
 <nav class="mk-tabs" role="tablist">${tabs.map(t=>`<button type="button" role="tab" data-mktab="${t[0]}" aria-selected="${currentTab===t[0]}" class="${currentTab===t[0]?"on":""}">${t[1]}</button>`).join("")}</nav>
 <div class="mk-tab-body">${body}</div>`;
 $("#mkBack").addEventListener("click",closePlayer);
 $("#mkDetail").querySelectorAll("[data-nav]").forEach(b=>b.addEventListener("click",()=>openPlayer(b.dataset.nav)));
 $("#mkDetail").querySelectorAll("[data-mktab]").forEach(b=>b.addEventListener("click",()=>{currentTab=b.dataset.mktab;renderDetail();}));
}
$("#mkSearch").addEventListener("input",renderList);
$("#mkSort").addEventListener("change",renderList);
renderTeams();renderList();
const hm=location.hash.match(/^#player-([a-z]+)-(\d+)$/);
if(hm){const t=teams.find(x=>x.slug===hm[1]);if(t){team=t;renderTeams();renderList();openPlayer(hm[2]);}}
})();
