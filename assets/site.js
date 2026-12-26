// 공통: 머리말/꼬리말, 금액 표시, 매물 카드
// 사무소 법정 표시 항목: 확인된 값만 채움. 빈 값('')은 화면에 표시하지 않음 (확인되면 채우기)
const OFFICE = {name:'용산 호반J부동산', legal:'용산호반제이공인중개사사무소', ceo:'송영주', reg:'11170-2025-00042', addr:'서울특별시 용산구 한강대로 66, 1층 107호 (한강로2가, 용산호반써밋에이디션)', tel:'02-797-3575', mobile:'010-9524-6002', fax:'02-790-3575', email:'jeie3575@gmail.com', hours:''};
function won(v){if(v==null||v==='')return '';v=Math.round(v);const e=Math.floor(v/10000),m=v%10000;return e&&m?`${e}억 ${m.toLocaleString()}`:e?`${e}억`:`${m.toLocaleString()}만`}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// 실제 데이터(data/listings.json) → 카드용 모양으로. 로컬 시안(파일로 열 때)은 가짜 데이터로 대체
function norm(x){if(x.deal)return x; // 시안 데이터
 const M={'임대월세':'월세','반전세':'월세','단기':'월세','임대전세':'전세','급매':'매매','지분매매':'매매'},raw=x.deals||[];
 x={...x,deals:[...new Set(raw.map(d=>M[d]||d))],points:[...(x.points||[]),...raw.filter(d=>['급매','반전세','단기','지분매매'].includes(d))]};
 if(!x.jeonse&&x.deals.includes('전세')&&!x.deals.includes('월세'))x.jeonse=x.deposit;
 const p=[];for(const d of x.deals||[]){if(d==='매매'&&x.sale)p.push(['매매',won(x.sale)]);else if(d==='전세'&&x.jeonse)p.push(['전세',won(x.jeonse)]);else if(d==='월세'&&(x.deposit||x.rent))p.push(['월세',`${won(x.deposit)||0} / ${x.rent??'-'}만`]);else if(!['매매','전세','월세'].includes(d))p.push([d,''])}
 return {...x,deal:(x.deals||[])[0]||'',prices:p,area:x.pyeong?Math.round(x.pyeong*3.3058*10)/10:null}}
function splitDeal(x){const ds=x.deals||[];if(ds.length<2)return [x];const ps=x.prices||[];
 const own={'반전세':'월세','단기':'월세','급매':'매매','지분매매':'매매'}; // 12/26 표시는 그 거래 카드에만(전세 카드에 '반전세'가 붙던 것)
 return ds.map((d,i)=>({...x,id:(x.id||'')+(i?'-'+i:''),deals:[d],deal:d,prices:ps.filter(([k])=>k===d),points:(x.points||[]).filter(p=>!own[p]||own[p]===d)}))}
async function loadListings(){try{const r=await fetch('data/listings.json',{cache:'no-store'});if(!r.ok)throw 0;const j=await r.json();window.LIST_UPDATED=j.updated;return j.items.map(norm).flatMap(splitDeal)}catch(e){return (window.DEMO_LISTINGS||[]).map(norm)}}
const flr=x=>x.floor&&x.top?`${x.floor} / ${x.top}`:x.floor||(x.top?`건물 ${x.top}`:'');
function priceHtml(x){if(x.prices)return x.prices.length?x.prices.map(([d,v])=>`<div class="price">${esc(v||'가격 상담')} <small>${esc(d)}</small></div>`).join(''):'<div class="price">가격 상담</div>';
 return `<div class="price">${esc(x.deal==='월세'?`${won(x.price)} / ${x.rent}만`:won(x.price))} <small>${esc(x.deal)}</small></div>`}
const HUES={'매매':160,'전세':210,'월세':30};
function photo(x){const h=HUES[x.deal]||200;return `<div class="ph" style="background:linear-gradient(135deg,hsl(${h} 35% 42%),hsl(${h+30} 40% 28%))" role="img" aria-label="${esc(x.complex)}">
 <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"><path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-6h6v6"/></svg>
 <span class="tag">${esc(x.cat||x.deal)}</span><span class="cnt">${x.vr?'VR 있음':'사진 준비 중'}</span></div>`}
function card(x,extra=''){const sz=x.pyeong?`${x.pyeongKind||'전용'} ${x.pyeong}평${x.area?` (${x.area}㎡)`:''}`:'';
 const nv=(x.nos||[]).find(n=>/^\d{10}$/.test(n));
 return `<article class="card" data-id="${esc(x.id||'')}"><div class="b"><div class="ct"><span class="chip">${esc(x.cat||'')}</span>${x.lk?'<span class="chip">광고 중</span>':''}</div>${priceHtml(x)}
 <div><b>${esc(x.complex)}</b>${x.type?` <span class="mut">· ${esc(x.type)}타입</span>`:''}</div>
 <div class="mut" style="font-size:14px">${[sz,flr(x),x.dir?x.dir+'향':''].filter(Boolean).map(esc).join(' · ')}</div>
 ${x.addr?`<div class="mut" style="font-size:13px">소재지 ${esc(x.addr)}</div>`:''}
 <div class="chips">${(x.points||[]).map(p=>`<span class="chip">${esc(p)}</span>`).join('')}</div>${x.vr&&/^https:\/\//.test(x.vr)?`<a class="vrbtn" href="${esc(x.vr)}" target="_blank" rel="noopener noreferrer">VR 보기 <small>${/matterport\.com/.test(x.vr)?'(같은 타입 3D)':'(네이버·같은 평형)'}</small></a>`:''}${nv?`<a class="nvbtn" href="https://fin.land.naver.com/articles/${nv}" target="_blank" rel="noopener noreferrer">네이버 상세보기</a>`:''}${extra}</div></article>`}
const NAVER='https://m.land.naver.com/agency/info/jeie3575';
function chrome(active){
 const sub=(href,l)=>`<a href="${href}">${l}</a>`;
 document.body.insertAdjacentHTML('afterbegin',`<header class="top"><div class="wrap">
 <a class="logo" href="index.html"><img class="lt" src="assets/logo.svg" alt="용산 호반J부동산" width="190" height="46"><img class="dk" src="assets/logo-dark.svg" alt="용산 호반J부동산" width="190" height="46"></a>
 <nav class="main" aria-label="주 메뉴">
  <details class="dd${['listings','client'].includes(active)?' on':''}"><summary>매물</summary><div class="menu">${sub('listings.html','매물 보기')}${sub('index.html#complex','전문단지안내')}${sub('client.html','내 매물 보기')}</div></details>
  <details class="dd"><summary>사무소 소개</summary><div class="menu">${sub('index.html#about','중개사소개')}${sub('index.html#process','중개프로세스')}</div></details>
  <a href="info.html" class="${active==='info'?'on':''}">부동산 정보실</a>
  <a href="index.html#contact">매물접수/상담</a>
 </nav>
 <div class="hbtn"><button type="button" class="theme" id="themeBtn" aria-label="야간 모드 켜기"></button><a class="pill" href="client.html">내 매물 보기</a><a class="pill naver" href="${NAVER}" rel="noopener">네이버부동산</a></div>
 </div></header>`);
 const tb=document.getElementById('themeBtn'),MOON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',SUN='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
 const mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null,isDark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':!!(mq&&mq.matches)};
 const paint=()=>{const d=isDark();tb.innerHTML=(d?SUN:MOON)+`<span>${d?'주간':'야간'}</span>`;tb.setAttribute('aria-label',d?'야간 모드 끄기':'야간 모드 켜기')};paint();
 if(mq&&mq.addEventListener)mq.addEventListener('change',paint);
 tb.onclick=()=>{const d=isDark()?'light':'dark';document.documentElement.dataset.theme=d;try{localStorage.setItem('theme',d)}catch(e){}paint()};
 const dds=[...document.querySelectorAll('details.dd')];
 dds.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)dds.forEach(o=>{if(o!==d)o.open=false})}));
 document.addEventListener('click',e=>{if(!e.target.closest('details.dd'))dds.forEach(d=>d.open=false)});
 document.querySelectorAll('details.dd .menu a').forEach(a=>a.addEventListener('click',()=>dds.forEach(d=>d.open=false)));
 const line=[OFFICE.ceo&&`대표 ${OFFICE.ceo}`,OFFICE.reg&&`등록번호 ${OFFICE.reg}`].filter(Boolean).join(' · '),line2=[OFFICE.addr,OFFICE.tel&&`전화 ${OFFICE.tel}`,OFFICE.mobile&&`휴대폰 ${OFFICE.mobile}`,OFFICE.fax&&`팩스 ${OFFICE.fax}`,OFFICE.email&&`이메일 ${OFFICE.email}`,OFFICE.hours].filter(Boolean).join(' · ');
 document.body.insertAdjacentHTML('beforeend',`<footer><div class="wrap"><b>${OFFICE.legal||OFFICE.name}</b>${OFFICE.legal?` · ${OFFICE.name}`:''}<br>${line}${line2?'<br>'+line2:''}
 <div class="legal">매물 정보는 공인중개사법 제18조의2에 따른 중개대상물 표시·광고 명시사항(소재지·면적·가격·거래형태·층·방향 등)을 반영해 표시하며, 정확한 호수는 공개하지 않아요. 실제 거래 조건은 상담으로 확인해 주세요.${window.LIST_UPDATED?` · 매물 갱신 ${window.LIST_UPDATED}`:''}</div></div></footer>`)}

function openDetail(x){const nd=x.nd||{},tx=x.tx||{},nv=(x.nos||[]).find(n=>/^\d{10}$/.test(n));const sz=x.pyeong?`${x.pyeongKind||'전용'} ${x.pyeong}평${x.area?` (${x.area}㎡)`:''}`:'';
 const row=(k,v)=>v?`<tr><th>${k}</th><td>${v}</td></tr>`:'';
 const o=document.createElement('div');o.className='dmask';o.innerHTML=`<div class="dbox" role="dialog" aria-modal="true"><button class="dx" aria-label="닫기">✕</button><h3>매물 요약</h3><table class="dt">${row('매물명',esc(x.complex)+(x.type?` · ${esc(x.type)}타입`:''))}${row('가격',priceHtml(x))}${row('상세정보',[x.cat,sz,flr(x),x.dir?x.dir+'향':''].filter(Boolean).map(esc).join('<br>'))}${row('매물특징',tx.f?esc(tx.f):(nd.desc?esc(nd.desc):''))}${row('상세설명',tx.m?esc(tx.m).replace(/\n/g,'<br>'):'')}${(x.info||[]).map(([k,v])=>row(esc(k),esc(v))).join('')}${row('소재지',esc(x.addr||''))}</table>${x.lk?'<p class="mut" style="font-size:13px">광고 중인 매물이에요. 현재 거래 가능 여부는 문의로 확인해 주세요.</p>':''}<div class="dbt">${nv?`<a class="nvbtn" style="margin:0" href="https://fin.land.naver.com/articles/${nv}" target="_blank" rel="noopener noreferrer">네이버 상세보기</a>`:''}${x.vr&&/^https:\/\//.test(x.vr)?`<a class="vrbtn" style="margin:0" href="${esc(x.vr)}" target="_blank" rel="noopener noreferrer">VR 보기</a>`:''}<a class="pill" href="tel:027973575">전화 02-797-3575</a></div>${(x.vrc||[]).length?`<p class="mut" style="font-size:13px;margin:12px 0 6px">건물 공용공간 3D 둘러보기</p><div class="dbt">${x.vrc.filter(c=>/^https:\/\//.test(c.u)).map(c=>`<a class="pill" href="${esc(c.u)}" target="_blank" rel="noopener noreferrer">${esc(c.l)}</a>`).join('')}</div>`:''}</div>`;
 const close=()=>{o.remove();document.removeEventListener('keydown',kd)},kd=e=>{if(e.key==='Escape')close()};o.onclick=e=>{if(e.target===o||e.target.closest('.dx'))close()};document.addEventListener('keydown',kd);document.body.appendChild(o)}

// 방문 집계(12/12): 날짜·페이지·유입처별 숫자만 보냄. 이름·IP·기기 정보 없음. 내 기기는 ?me=1로 한 번 열면 제외
(function(){try{if(location.search.indexOf('me=1')>=0)localStorage.setItem('jei_me','1');if(localStorage.getItem('jei_me')||navigator.webdriver||!'https://ctgaawyuwqihybxrdcgt.supabase.co'.startsWith('https'))return;
 const d=new Date(Date.now()+9*36e5).toISOString().slice(0,10),nw=localStorage.getItem('jei_v')!==d;if(nw)localStorage.setItem('jei_v',d);
 let r='직접';try{const h=new URL(document.referrer).hostname;if(h&&h!==location.hostname)r=/naver/.test(h)?(/blog\.naver/.test(h)?'블로그':'네이버'):/google/.test(h)?'구글':/daum/.test(h)?'다음':/kakao/.test(h)?'카카오':/instagram/.test(h)?'인스타':/tistory/.test(h)?'블로그':'기타'}catch(e){}
 let pa=location.pathname.replace(/index\.html$/,'');if(!pa||pa==='/')pa='/';
 const H={'Content-Type':'application/json',apikey:'sb_publishable_g-3Lbb_ygZL5gTvDvU06OA_HoWDzGaE',Authorization:'Bearer sb_publishable_g-3Lbb_ygZL5gTvDvU06OA_HoWDzGaE'};
 fetch('https://ctgaawyuwqihybxrdcgt.supabase.co/rest/v1/rpc/site_hit',{method:'POST',headers:H,body:JSON.stringify({p_path:pa,p_src:r,p_new:nw}),keepalive:true}).catch(()=>{});
 // 블로그 글별 유입(12/17): 링크 끝에 ?from=n1223 처럼 글 코드가 붙어 있으면 '/from/코드'로 한 번 더 셈 (코드만 저장, 개인정보 없음)
 const fm=(location.search.match(/[?&]from=([a-z]\d{4})\b/)||[])[1];if(fm&&!sessionStorage.getItem('jei_f'+fm)){sessionStorage.setItem('jei_f'+fm,'1');fetch('https://ctgaawyuwqihybxrdcgt.supabase.co/rest/v1/rpc/site_hit',{method:'POST',headers:H,body:JSON.stringify({p_path:'/from/'+fm,p_src:'블로그',p_new:nw}),keepalive:true}).catch(()=>{})}
 }catch(e){}})();
