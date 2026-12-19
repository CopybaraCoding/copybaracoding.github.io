// App detail page: app.html?id=<service id>. Data comes from copybara-services.json (GA-managed, read only).
// Optional per-service fields (GA rule 4, version 2): icon "img/icons/<id>-512.png", detail{long{ko,en,ja}, shots[image paths], video "https://youtu.be/..." or {ko,en,ja}}.
// Old top-level long/screens/video are still read as a fallback.
const words={ko:{back:'목록으로',soon:'준비 중',web:'웹에서 하기',phone:'폰으로 열기',video:'소개 영상',about:'게임 소개',screens:'스크린샷',other:'다른 앱도 만나 보세요',privacy:'개인정보처리방침',contact:'문의',error:'앱 정보를 불러오지 못했어요.',dev:'곧 나와요',as:'App Store에서 다운로드',gp:'Google Play에서 다운로드',legal:'Apple, Apple 로고, App Store는 미국 및 기타 국가에 등록된 Apple Inc.의 상표입니다. Google Play 및 Google Play 로고는 Google LLC의 상표입니다.'},
en:{back:'Back to apps',soon:'Coming soon',web:'Play on the web',phone:'Open on your phone',video:'Meet the game',about:'About',screens:'Screenshots',other:'Explore more apps',privacy:'Privacy policy',contact:'Contact',error:'Could not load the app.',dev:'Coming soon',as:'Download on the App Store',gp:'Get it on Google Play',legal:'Apple, the Apple logo, and App Store are trademarks of Apple Inc., registered in the U.S. and other countries. Google Play and the Google Play logo are trademarks of Google LLC.'},
ja:{back:'一覧へ戻る',soon:'準備中',web:'ウェブで遊ぶ',phone:'スマホで開く',video:'紹介動画',about:'ゲーム紹介',screens:'スクリーンショット',other:'ほかのアプリを見る',privacy:'プライバシーポリシー',contact:'お問い合わせ',error:'アプリ情報を読み込めませんでした。',dev:'近日公開',as:'App Storeからダウンロード',gp:'Google Playで手に入れよう',legal:'Apple、Appleロゴ、App Storeは、米国およびその他の国で登録されたApple Inc.の商標です。Google PlayおよびGoogle PlayロゴはGoogle LLCの商標です。'}};
const icons={myanimalfarm:'myanimalfarm.webp',zooracle:'zooracle.png',reelyouin:'reelyouin.webp',gloryatlas:'gloryatlas.svg',snowbound:'snowbound.svg'};
const iconOf=s=>s.icon||(icons[s.id]?'img/services/'+icons[s.id]:'');
// video may be a YouTube URL (watch, youtu.be, shorts, embed) or a bare id
const ytId=v=>{v=String(v||'');const m=v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/);return m?m[1]:/^[\w-]{11}$/.test(v)?v:''};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search);
const isSupportedLanguage=l=>Object.prototype.hasOwnProperty.call(words,l);
let lang=params.get('lang');
if(!isSupportedLanguage(lang)){
  try{lang=localStorage.getItem('copybara-language')}catch(e){}
  if(!isSupportedLanguage(lang))lang=/^ko/i.test(navigator.language)?'ko':/^ja/i.test(navigator.language)?'ja':'en';
}
const STORE_CC=['kr','us','ca','au','nz','sg','my','ph'];
// Apple links without a country open the US store on PC browsers; pick the visitor's launch country (browser region, else KR for Korean)
function iosLink(u){if(!/^https:\/\/apps\.apple\.com\/app\//.test(u||''))return u;let cc='';for(const l of (navigator.languages||[navigator.language||''])){const m=/-([a-z]{2})$/i.exec(l);if(m&&STORE_CC.includes(m[1].toLowerCase())){cc=m[1].toLowerCase();break}}if(!cc)cc=lang==='ko'?'kr':'';return cc?u.replace('apps.apple.com/app/',`apps.apple.com/${cc}/app/`):u}
const ua=navigator.userAgent,android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),mobile=android||ios;
const id=params.get('id');let data;
const pick=v=>v&&typeof v==='object'&&!Array.isArray(v)?(v[lang]||v.en||v.ko||''):v||'';
const playIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 2.6v18.8L15 12 4 2.6zm12.3 10.5L6 22l12.5-7.1-2.2-1.8zm3.4-3L6 2l10.3 8.9 3.4-2c1-.5 1.7.6 1.7 1.1s-.7 1.6-1.7 2.1l-2.1 1.2-1.3-1.3 3.4-1.9z"/></svg>';
const appleIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.5 12.7c0-2 1.6-3 1.7-3.1-.9-1.3-2.4-1.5-2.9-1.5-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.8 1.1 9 .7 1 1.5 2.1 2.6 2.1 1 0 1.5-.6 2.8-.6s1.7.6 2.8.6c1.1 0 1.8-1 2.5-2 .8-1.2 1.2-2.3 1.2-2.4-.1 0-2.1-.8-2.1-3.3zM14.5 6.7c.6-.8 1.1-1.9 1-3-.9 0-2 .6-2.7 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2-.5 2.7-1.3z"/></svg>';
const webIcon='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>';
// same tab on phones so the OS hands store links to the Play/App Store app
const tgt=mobile?'':' target="_blank" rel="noopener"';
function store(label,url,icon,preferred){let c='store'+(preferred?' preferred':'')+(!url?' disabled':'');let inner=`${icon}<span><strong>${label}</strong>${url?'':`<small>${words[lang].soon}</small>`}</span>`;return url?`<a class="${c}" href="${esc(url)}"${tgt}>${inner}</a>`:`<span class="${c}" aria-disabled="true">${inner}</span>`}
// official badge files only, App Store first, no recolor or effects (GA 스토어_배지_규칙.md). No Japanese files yet, so ja uses the English badges
function badge(kind,url){const l=lang==='ko'?'ko':'en';return `<a class="badge-link" href="${esc(url)}"${tgt}><img class="${kind}-${l}" src="img/badges/${kind==='as'?`AppStore_badge_${l==='ko'?'ko-kr':'en-us'}_black.svg`:`GooglePlay_badge_${l}.png`}" alt="${words[lang][kind]}"></a>`}
function buttons(s,w){if(s.web&&!s.android&&!s.ios)return store(w.web,s.web,webIcon,true);if(!s.android&&!s.ios&&!s.web)return store(w.dev,'',webIcon,false);return `<div class="badges">${s.ios?badge('as',iosLink(s.ios)):store('App Store','',appleIcon,false)}${s.android?badge('gp',s.android):store('Google Play','',playIcon,false)}</div>`}
function render(){const w=words[lang],s=data.services.find(x=>x.id===id),app=document.querySelector('#app');document.documentElement.lang=lang;
  if(!s){app.textContent=w.error;return}
  document.title=s.name[lang]+' | Copybara Coding';
  const icon=`<img class="app-icon" src="${esc(iconOf(s))}" alt="">`,d=s.detail||{},
    qr=mobile?'':`<div class="qr"><div class="qr-placeholder" aria-hidden="true"><span></span><span></span><span></span></div><small>${w.phone}</small></div>`,
    download=`<section class="download"><div class="identity">${icon}<div><h1>${esc(s.name[lang])}</h1><p>${esc(s.about[lang])}</p></div></div><div class="download-actions"><div class="stores">${buttons(s,w)}</div>${qr}</div></section>`,
    vid=ytId(pick(d.video||s.video)),
    video=vid?`<section class="video-section"><h2>${w.video}</h2><div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}" title="${esc(s.name[lang])}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div></section>`:'',
    long=pick(d.long||s.long),shots=Array.isArray(d.shots)?d.shots:Array.isArray(s.screens)?s.screens:[],
    description=`<section class="description"><h2>${w.about}</h2><p class="lead">${esc(s.about[lang])}</p>${long?`<p>${esc(long)}</p>`:''}${shots.length?`<h3>${w.screens}</h3><div class="screens" tabindex="0" aria-label="${w.screens}">${shots.map(p=>`<img src="${esc(p)}" alt="" loading="lazy">`).join('')}</div>`:''}</section>`,
    other=`<section class="other"><h2>${w.other}</h2><div class="other-list">${data.services.filter(x=>x.id!==s.id).map(x=>`<a href="app.html?id=${esc(x.id)}" title="${esc(x.name[lang])}" aria-label="${esc(x.name[lang])}"><img src="${esc(iconOf(x))}" alt=""></a>`).join('')}</div></section>`,
    pol=['myanimalfarm','zooracle','reelyouin'].includes(s.id)?`<a href="${s.id}-privacy-policy${lang==='ko'?'':'-en'}.html">${w.privacy}</a>`:'',
    // phone-only bar that follows the scroll, with the store button for this device
    bar=mobile&&(s.android||s.ios||s.web)?`<div class="sticky-bar">${icon}<strong>${esc(s.name[lang])}</strong>${s.web&&!s.android&&!s.ios?store(w.web,s.web,webIcon,true):ios?store('App Store',iosLink(s.ios),appleIcon,true):store('Google Play',s.android,playIcon,true)}</div>`:'';
  app.innerHTML=`<header class="top wrap"><a class="back" href="./">← ${w.back}</a><nav class="langs" aria-label="Language">${['ko','en','ja'].map(l=>`<button data-lang="${l}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('')}</nav></header><main class="detail wide"><div class="color-hero" style="--app-color:${esc(s.color||'#e3ddd2')}"><div class="inner">${download}</div></div><div class="content-cards">${video}${description}</div><div class="lower">${other}<footer><a href="./#support">${w.contact}</a>${pol}<span>© Copybara Coding</span>${s.ios||s.android?`<small class="legal">${w.legal}</small>`:''}</footer></div></main>${bar}`;
  document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{
    lang=b.dataset.lang;try{localStorage.setItem('copybara-language',lang)}catch(e){}
    if(params.has('lang')){
      params.set('lang',lang);
      history.replaceState(null,'',`${location.pathname}?${params}${location.hash}`);
    }
    render();
  })}
fetch('copybara-services.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data=d;render()}).catch(()=>{document.querySelector('#app').textContent=words[lang].error});
