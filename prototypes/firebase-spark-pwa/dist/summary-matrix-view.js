import{t as r,getLocale as M}from"./i18n/i18n.mjs?v=20261031b";import{serverNow as it}from"./date-utils.mjs?v=20261014b";import{escapeHtml as s}from"./html-utils.js?v=20261014b";import{renderBlessing as H,renderBlessingBadge as ot}from"./blessing-view.mjs?v=20261031b";import{formatDietLabel as mt,getDietBadgeTone as W,normalizeDietCode as R}from"./diet-utils.mjs?v=20261014b";import{normalizeKitchenDietLegend as lt}from"./diet-legend.mjs?v=20261014b";import{buildKitchenMatrixScreens as ut,buildSummaryMatrixScreens as dt}from"./summary-matrix-model.js?v=20261014b";let U=0;const A=new WeakMap;function Yt(t,{days:e=[],operationDays:a=[],screenReady:n=()=>!0,kitchen:o=!1,layout:i="classic",residentLabel:m="name",dietLegend:d=[],showContactHint:l=!0,activeIndex:u=0,monthSummary:y=null,onActiveIndexChange:h=()=>{}}={}){const b=o?ut(e,a):dt(e,[],a);if(i==="future"&&!o){ct(t,b,m,u,h,l,n);return}if(b.every(p=>p.columns.length===0)&&!(o&&y?.onLoad)){t.innerHTML=`<p class="empty-state">${s(r("summary.noMeal"))}</p>`;return}const f=o?"kitchen":"summary",g=i==="international"?Bt:xt,N=o?A.get(t):null;if(N?.details?.isConnected&&(N.open=N.details.open),t.innerHTML=`
    <div class="summary-matrix-track summary-layout-${i}${o?" summary-layout-kitchen":" summary-layout-diners"}" data-${f}-matrix-track aria-label="${s(r("summary.screensLabel"))}">
      ${b.map(p=>n(p.index)?g(p,{kitchen:o,activeIndex:u,residentLabel:m,showContactHint:l,dietLegend:d}):pt(p,{kitchen:o,activeIndex:u,layout:i})).join("")}
    </div>
    <p class="summary-matrix-swipe-hint" aria-hidden="true">${s(r("summary.swipeHint"))}</p>
    ${o?vt(y):""}
  `,o&&y?.onLoad){const p=t.querySelector("[data-kitchen-monthly-summary]"),T=p?.querySelector("[data-kitchen-monthly-summary-content]");if(p&&T){const F=y.centerId||"";let c=A.get(t);(!c||c.centerId!==F)&&(c={centerId:F,open:!1,latestMonthId:null,earliestMonthId:null,selectedMonthId:null,latestSummary:null,summaries:new Map,loading:!1,details:null},A.set(t,c)),c.details=p,p.open=c.open,T.addEventListener("click",rt=>{const S=rt.target?.closest?.("[data-kitchen-month-step]");if(!S||S.disabled||!p.open||c.loading)return;const v=It(c.selectedMonthId,Number(S.dataset.kitchenMonthStep));!v||v<c.earliestMonthId||v>c.latestMonthId||(c.selectedMonthId=v,_(p,y,c,v))}),p.addEventListener("toggle",()=>{c.details!==p||c.open===p.open||(c.open=p.open,p.open&&!c.loading&&(c.latestMonthId=null,_(p,y,c)))}),c.open&&j(T,c,{summary:c.summaries.get(c.selectedMonthId),message:c.message||"",loading:c.loading})}}const q=t.querySelector(`[data-${f}-matrix-track]`);let z=0;q.addEventListener("scroll",()=>{window.clearTimeout(z),z=window.setTimeout(()=>{const p=zt(q,f);nt(t,f,p),h(p)},100)},{passive:!0}),window.requestAnimationFrame(()=>{bt(t,u,{kitchen:o,smooth:!1})})}function ct(t,e,a="name",n=0,o=()=>{},i=!0,m=()=>!0){t.innerHTML=`
    <div class="summary-future-grid" data-summary-future-track>
      ${e.map(u=>m(u.index)?`
        <article class="summary-future-card" data-summary-future-screen="${u.index}" aria-hidden="${u.index!==n}">
          <header class="summary-future-card-head">
            <div><strong>${s(r(u.labelKey))}</strong><time datetime="${s(u.dateId)}">${s(D(u.dateId))}</time></div>
            ${$t(u)}
          </header>
          <div class="summary-future-meals">
            ${u.columns.map(y=>yt(y,a,i)).join("")}
          </div>
          ${P(u)}
        </article>
      `:`
        <article class="summary-future-card" data-summary-future-screen="${u.index}" aria-hidden="${u.index!==n}" aria-busy="true">
          <header class="summary-future-card-head"><div><strong>${s(r(u.labelKey))}</strong><time datetime="${s(u.dateId)}">${s(D(u.dateId))}</time></div></header>
          <p class="empty-state" role="status">${s(r("common.status.loading"))}</p>
        </article>
      `).join("")}
    </div>
  `;const d=t.querySelector("[data-summary-future-track]");let l=0;d?.addEventListener("scroll",()=>{window.clearTimeout(l),l=window.setTimeout(()=>{const u=Math.max(0,Math.min(1,Math.round(d.scrollLeft/Math.max(1,d.clientWidth+14))));d.querySelectorAll("[data-summary-future-screen]").forEach(y=>{y.setAttribute("aria-hidden",String(Number(y.dataset.summaryFutureScreen)!==u))}),o(u)},100)},{passive:!0}),window.requestAnimationFrame(()=>{d&&d.scrollTo({left:Math.max(0,n)*(d.clientWidth+14),behavior:"auto"})})}function pt(t,{kitchen:e,activeIndex:a,layout:n}){return`
    <section class="summary-matrix-screen${n==="international"?" summary-international-screen summary-screen-ordinary":""}" data-${e?"kitchen":"summary"}-screen="${t.index}" role="tabpanel" aria-hidden="${t.index!==a}" aria-busy="true">
      <p class="empty-state" role="status">${s(r("common.status.loading"))}</p>
    </section>
  `}function yt(t,e,a=!0){const n=Array.isArray(t.names)?t.names:[],o=[...Array.isArray(t.specialDiets?.items)?t.specialDiets.items:[]].map(l=>$(l.tag)).filter(Boolean).sort((l,u)=>l.localeCompare(u,M(),{numeric:!0})),i=Number(t.guestCount||0),m=Number(t.sickCount||0),d=Array.isArray(t.sickDiets)?t.sickDiets:[];return`
    <section class="summary-future-meal">
      <div class="summary-future-meal-main">
        <span class="summary-future-meal-icon" aria-hidden="true">${L(t.mealTypeId)}</span>
        <span class="summary-future-meal-name">${s(B(t,{breakfastTomorrow:!0}))}</span>
        <strong class="summary-future-meal-total">${s(String(t.total||0))}</strong>
      </div>
      ${J(t,a)}
      ${i>0?O("summary.guests",i,"guests"):""}
      ${o.length?`<p class="summary-future-diets"><span>${s(r("summary.diets"))}:</span> <strong>${s(o.join(", "))}</strong></p>`:""}
      ${m>0?O("summary.sickMeals",m,"sick"):""}
      ${d.length>0?`<div class="summary-future-special-row"><span>${s(r("summary.sickDiets"))}</span><div>${C(d," summary-future-diet-list")}</div></div>`:""}
      ${n.length?`<div class="summary-future-people">${n.map(l=>ht(l,e)).join("")}</div>`:""}
    </section>
  `}function O(t,e,a){return a==="guests"?`<p class="summary-future-metric summary-future-metric-guests"><strong>${s(String(e))}</strong><span>${s(r(t))}</span></p>`:`<p class="summary-future-metric summary-future-metric-${s(a)}"><span>${s(r(t))}</span><strong>${s(String(e))}</strong></p>`}function ht(t,e){const a=String(t.displayName||"").trim().split(/\s+/).filter(Boolean).slice(0,3).map(u=>u[0]).join("").toUpperCase(),n=e==="signature"?t.signature||t.displayName:e==="initials"?t.initials||a||t.signature:t.displayName,o=Array.isArray(t.dietTags)?t.dietTags.map(u=>$(u)).filter(Boolean):[],i=`${s(n||"–")}${o.length?`&nbsp;<small>(${s(o.join(", "))})</small>`:""}`,m=K(t.phone),d=t.phoneConsent&&m?`<a class="summary-matrix-call" href="tel:${s(m)}" aria-label="${s(r("summary.callPerson",{name:t.displayName}))}"><span class="summary-matrix-phone-icon" aria-hidden="true">☎</span></a>`:"",l=t.whatsappEnabled&&t.phoneConsent&&m?`<a class="summary-matrix-whatsapp" href="https://wa.me/${s(m.replace(/\D/g,""))}" target="_blank" rel="noopener noreferrer" aria-label="${s(r("summary.messagePerson",{name:t.displayName}))}" title="WhatsApp"><img src="/icons/whatsapp.svg?v=20260808a" alt="" aria-hidden="true"></a>`:"";if(d||l){const u=`summary-contact-popup-${++U}`;return`<span class="summary-future-person summary-matrix-name-with-popup"><button type="button" class="summary-matrix-person-trigger" popovertarget="${u}" aria-haspopup="dialog" aria-label="${s(r("summary.contactPerson",{name:t.displayName}))}">${i}</button><span class="summary-matrix-contact-popover" id="${u}" popover role="dialog"><span class="summary-matrix-contact-actions">${d}${l}</span></span></span>`}return`<span class="summary-future-person" title="${s(t.displayName||n)}">${i}</span>`}function $t(t){const e=t.columns.find(n=>n.dayIndex===t.index),a=e?.dayMassStatus;return!a||a==="UNKNOWN"?"":ft(a,e.blessingTime)}function ft(t,e=""){const a=t==="YES";return`<span class="summary-mass-metadata summary-mass-metadata-${a?"yes":"no"}"><span>${s(r("summary.mass"))}:</span><span class="mass-status-stack"><strong><span class="summary-mass-metadata-dot" aria-hidden="true"></span>${s(r(a?"summary.yes":"summary.no"))}</strong>${H(e)}</span></span>`}function gt(t,e=""){const a=t==="YES";return`${`<span class="summary-mass-metadata summary-mass-metadata-${a?"yes":"no"} summary-international-mass-badge"><span>${s(r("summary.mass"))}</span><strong><span class="summary-mass-metadata-dot" aria-hidden="true"></span>${s(r(a?"summary.yes":"summary.no"))}</strong></span>`}${ot(e)}`}function bt(t,e,{kitchen:a=!1,smooth:n=!0}={}){const o=a?"kitchen":"summary",i=Number(e)===1?1:0;if(!a){const l=t?.querySelector("[data-summary-future-track]");if(l)return l.scrollTo({left:i*(l.clientWidth+14),behavior:n?"smooth":"auto"}),l.querySelectorAll("[data-summary-future-screen]").forEach(u=>{u.setAttribute("aria-hidden",String(Number(u.dataset.summaryFutureScreen)!==i))}),!0}const m=t?.querySelector(`[data-${o}-matrix-track]`),d=m?.querySelector(`[data-${o}-screen="${i}"]`);return!m||!d?!1:(m.scrollTo({left:m.scrollLeft+d.getBoundingClientRect().left-m.getBoundingClientRect().left,behavior:n?"smooth":"auto"}),nt(t,o,i),!0)}function xt(t,{kitchen:e,activeIndex:a,residentLabel:n="name",showContactHint:o=!0,dietLegend:i=[]}){const m=e?"kitchen":"summary",d=t.index===a;return t.columns.length===0?`
      <section class="summary-matrix-screen" data-${m}-screen="${t.index}" role="tabpanel" aria-hidden="${!d}">
        <p class="empty-state">${s(r("summary.noMeal"))}</p>
      </section>
    `:`
    <section class="summary-matrix-screen" data-${m}-screen="${t.index}" role="tabpanel" aria-hidden="${!d}">
      <table class="summary-matrix">
        ${Mt(t,e)}
        <colgroup>
          <col class="summary-matrix-label-column">
          ${t.columns.map(l=>l.dayIndex>t.index?'<col class="summary-matrix-next-date-column">':"<col>").join("")}
        </colgroup>
        <thead>
          <tr class="summary-matrix-date-row">
            <th class="summary-matrix-corner" rowspan="2"><span class="sr-only">${s(r("summary.item"))}</span></th>
            ${t.dateGroups.map(l=>`
              <th class="summary-matrix-date-heading${w(l,t)}" scope="colgroup" colspan="${l.span}">
                <span>${s(st(l.dayIndex))}</span>
                <time datetime="${s(l.dateId)}">${s(x(l.dateId))}</time>
              </th>
            `).join("")}
          </tr>
          <tr>
            ${t.columns.map(l=>`
              <th class="summary-matrix-meal-heading${w(l,t)}" scope="col"><span class="summary-matrix-meal-icon" aria-hidden="true">${L(l.mealTypeId)}</span><span class="summary-matrix-meal-label">${s(B(l))}</span>${Lt(l,e)}</th>
            `).join("")}
          </tr>
        </thead>
        <tbody>
          ${t.hasGuestGroup?I(r("summary.guests"),"summary-matrix-row-guests",t,l=>String(l.guestCount)):""}
          ${I(r("summary.diningMeals"),"summary-matrix-row-meals",t,G)}
          ${t.hasSpecialDiets?I(r("summary.includedDiets"),"summary-matrix-row-diets",t,e?Z:X):""}
          ${t.hasSickMeals?I(r("summary.sickMeals"),"summary-matrix-row-sick",t,Q):""}
          ${t.hasSickDiets?I(r("summary.sickDiets"),"summary-matrix-row-sick-diets",t,V):""}
          ${t.hasMassInformation?At(t):""}
          ${e?"":Tt(t,n,o)}
        </tbody>
      </table>
      ${e?at(t,i):""}
      ${P(t)}
    </section>
  `}function Mt(t,e){return e?`<caption class="sr-only">${s(`${r("kitchen.view.title")}: ${r(t.labelKey)}`)}</caption>`:`
    <caption class="summary-matrix-caption">
      <time datetime="${s(t.dateId)}">${s(D(t.dateId))}</time>
    </caption>
  `}function L(t){const e={breakfast:"☕",lunch:"🍝",dinner:"🍲"};return kt({breakfast:"coffee",lunch:"sun",dinner:"moon"}[t],e[t]||"•")}function kt(t,e="•"){const a=document.documentElement.dataset.interfaceStyle;if(!(a==="cool"||a==="urban"||a==="future")||!t)return e;const i={coffee:'<path d="M4 10h11v5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"></path><path d="M15 11h2a3 3 0 0 1 0 6h-2"></path><path d="M6 5c0 1 .8 1.4.8 2.4S6 8.8 6 9.5M10 5c0 1 .8 1.4.8 2.4S10 8.8 10 9.5"></path>',sun:'<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"></path>',moon:'<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2z"></path>'}[t];return i?`<svg class="meal-line-icon meal-line-icon-${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">${i}</svg>`:e}function B(t,{breakfastTomorrow:e=!1}={}){const a=String(t?.mealTypeId||"").trim().toLowerCase();if(e&&a==="breakfast")return r("summary.breakfastTomorrow");const n=a?r(`meal.type.${a}`):"",o=String(t?.label||"").trim();return n&&n!==`meal.type.${a}`?n:o}function I(t,e,a,n){return`
    <tr class="${e}">
      <th class="summary-matrix-label" scope="row">${s(t)}</th>
      ${a.columns.map(o=>`<td class="${w(o,a).trim()}">${n(o)}</td>`).join("")}
    </tr>
  `}function G(t,{contactHint:e=!1}={}){const a=t.total===1?"summary.cover.one":"summary.cover.other";return`<span class="summary-matrix-total">${t.total}</span><span class="summary-matrix-unit">${s(r(a))}</span>${e?J(t):""}`}function Y(t){return Array.isArray(t?.names)&&t.names.some(e=>e?.phoneConsent&&K(e.phone))}function vt(t){return typeof t?.onLoad!="function"?"":`
    <section class="kitchen-monthly-summary">
      <details data-kitchen-monthly-summary>
        <summary>${s(r("kitchen.monthly.title"))}</summary>
        <div class="kitchen-monthly-summary-content" data-kitchen-monthly-summary-content role="status" aria-live="polite"></div>
      </details>
    </section>
  `}async function _(t,e,a,n=null){const o=t.querySelector("[data-kitchen-monthly-summary-content]");if(!(!o||a.loading)){a.loading=!0,a.message=r("kitchen.monthly.loading"),t.dataset.loading="true",a.latestMonthId===null?o.textContent=r("kitchen.monthly.loading"):j(o,a,{message:r("kitchen.monthly.loading"),loading:!0});try{let i=null;if(a.latestMonthId===null){if(i=await e.onLoad(),i?.monthId){a.latestMonthId=i.monthId,a.earliestMonthId=i.earliestMonthId||i.monthId,a.latestSummary=i,a.summaries=new Map([...a.summaries].filter(([,d])=>d.finalized===!0)),a.summaries.set(i.monthId,i);const m=n||a.selectedMonthId;a.selectedMonthId=m&&m>=a.earliestMonthId&&m<=a.latestMonthId?m:i.monthId,a.selectedMonthId!==i.monthId&&(i=await e.onLoad(a.selectedMonthId),i&&a.summaries.set(a.selectedMonthId,i))}}else{const m=n||a.selectedMonthId||a.latestMonthId;a.selectedMonthId=m,m===a.latestMonthId?i=a.latestSummary:a.summaries.has(m)?i=a.summaries.get(m):(i=await e.onLoad(m),i&&a.summaries.set(m,i))}if(!i){a.message=r(a.latestMonthId===null?"kitchen.monthly.firstAvailable":"kitchen.monthly.notReady");return}a.message=""}catch{a.message=r("kitchen.monthly.unavailable")}finally{a.loading=!1,delete t.dataset.loading;const i=a.details,m=i?.querySelector("[data-kitchen-monthly-summary-content]");i?.isConnected&&i.open&&m&&j(m,a,{summary:a.summaries.get(a.selectedMonthId),message:a.message})}}}function j(t,e,{summary:a=null,message:n="",loading:o=!1}={}){const i=e.selectedMonthId;if(!i){t.textContent=n;return}const m=a?.periodStart||`${i}-01`,d=a?.periodEnd||Ct(i),l=o||!e.earliestMonthId||i<=e.earliestMonthId,u=o||!e.latestMonthId||i>=e.latestMonthId,y=n?s(n):`${Dt(a)}<dl>
        ${E("breakfast",a.counts.breakfast,a.invitedCounts?.breakfast)}
        ${E("lunch",a.counts.lunch,a.invitedCounts?.lunch)}
        ${E("dinner",a.counts.dinner,a.invitedCounts?.dinner)}
      </dl>
      <div class="kitchen-monthly-guest-total">
        <span>${s(r("kitchen.monthly.guestsTotal"))}</span>
        <strong>${s(a.invitedTotal)}</strong>
      </div>${a.missingDates?.length?`
      <p class="kitchen-monthly-missing-days"><strong>${s(r("kitchen.monthly.missingDays"))}</strong> ${a.missingDates.map(h=>s(x(h))).join(", ")}</p>
      <p class="kitchen-monthly-partial-note">${s(r("kitchen.monthly.partial"))}</p>`:""}`;t.innerHTML=`
    <div class="kitchen-monthly-period">
      <button class="kitchen-monthly-nav-button" type="button"
        data-kitchen-month-step="-1"
        aria-label="${s(r("kitchen.monthly.previous"))}"
        ${l?"disabled":""}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 6 12l9 8z"></path></svg>
      </button>
      <p><strong>${s(r("kitchen.monthly.period"))}</strong> ${s(wt(a,m,d))}</p>
      <button class="kitchen-monthly-nav-button" type="button"
        data-kitchen-month-step="1"
        aria-label="${s(r("kitchen.monthly.next"))}"
        ${u?"disabled":""}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 4 9 8-9 8z"></path></svg>
      </button>
    </div>
    <div class="kitchen-monthly-summary-status" role="status" aria-live="polite">${y}</div>
  `}function It(t,e){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(t||"")||!Number.isInteger(e))return null;const[a,n]=t.split("-").map(Number),o=a*12+n-1+e;if(o<0)return null;const i=Math.floor(o/12),m=o%12+1;return`${String(i).padStart(4,"0")}-${String(m).padStart(2,"0")}`}function wt(t,e,a){const[n,o,i]=a.split("-").map(Number);if(!t?.finalized||it()<new Date(n,o,1).getTime())return`${x(e)} – ${x(a)}`;const m=M(),d=new Intl.DateTimeFormat(m,{month:"long",year:"numeric"}).format(new Date(n,o-1,1)),l=m.startsWith("it")?`${i} gg`:new Intl.NumberFormat(m,{style:"unit",unit:"day",unitDisplay:"short"}).format(i);return`${d} (${l})`}function Ct(t){const[e,a]=t.split("-").map(Number),n=new Date(Date.UTC(e,a,0)).getUTCDate();return`${t}-${String(n).padStart(2,"0")}`}function E(t,e,a){const n=r(`meal.type.${t}`),o=Number.isInteger(a)?`<small class="kitchen-monthly-meal-guests">${s(r("kitchen.monthly.guests"))}: <strong>${s(a)}</strong></small>`:"";return`<div><dt>${s(n)}</dt><dd><span class="kitchen-monthly-meal-count">${s(e)}</span>${o}</dd></div>`}function Dt(t){let e;return t.finalized?e=r("kitchen.monthly.finalized"):t.closedThrough?t.closedThrough===t.periodEnd?e=r("kitchen.monthly.incomplete"):e=r("kitchen.monthly.progress",{date:x(t.closedThrough)}):e=r("kitchen.monthly.noClosedDays"),`<p class="kitchen-monthly-progress">${s(e)}</p>`}function J(t,e=!0){return!e||!Y(t)?"":`<small class="summary-contact-hint">${s(r("summary.contactHint"))}</small>`}function Q(t){if(t.sickCount===0)return k(r("summary.sickMeals"));const e=t.sickCount===1?"summary.tray.one":"summary.tray.other";return`<span class="summary-matrix-diet-total">${t.sickCount}</span><span class="summary-matrix-unit">${s(r(e))}</span>`}function V(t){return t.sickDiets.length===0?k(r("summary.noDiet")):C(t.sickDiets)}function Nt(t){if(t.massStatus==="UNKNOWN")return k(r("summary.notSet"));const e=t.massStatus==="YES";return`<span class="summary-matrix-mass-${e?"yes":"no"}">${s(r(e?"summary.yes":"summary.no"))}</span>`}function Tt(t,e="name",a=!0){return`
    <tr class="summary-matrix-row-names">
      <th class="summary-matrix-label summary-matrix-people-label" scope="row">
        <span class="summary-matrix-people-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle cx="9" cy="8" r="3"></circle>
            <circle cx="17" cy="9" r="2.5"></circle>
            <path d="M3.5 19c.4-4 2.3-6 5.5-6s5.1 2 5.5 6"></path>
            <path d="M14.5 14.5c3.4-.7 5.4.8 6 4.5"></path>
          </svg>
        </span>
        ${a&&t.columns.some(Y)?`<small class="summary-contact-hint">${s(r("summary.contactHint"))}</small>`:""}
        <span class="sr-only">${s(r("summary.names"))}</span>
      </th>
      ${t.columns.map(o=>`<td class="${w(o,t).trim()}">${tt(o,{compactActions:!0,residentLabel:e})}</td>`).join("")}
    </tr>
  `}function St(t){return t==="YES"?" summary-mass-state-yes":t==="NO"?" summary-mass-state-no":" summary-mass-state-unknown"}function At(t){const e=Kt(t).map(a=>`<td class="summary-matrix-mass-band${w(a,t)}${St(a.massStatus)}" colspan="${a.span}">${qt(a)}</td>`).join("");return`
    <tr class="summary-matrix-row-mass summary-matrix-row-mass-band">
      <th class="summary-matrix-label" scope="row">${s(r("summary.mass"))}</th>
      ${e}
    </tr>
  `}function Lt(t,e){if(e||t.mealTypeId!=="breakfast")return"";const a=t.breakfastPlanned===!0,n=r(a?"summary.breakfastPlanned":"summary.breakfastNotPlanned");return`<span class="summary-matrix-breakfast-status summary-matrix-breakfast-${a?"yes":"no"}"><span aria-hidden="true">${a?"✓":"×"}</span>${s(n)}</span>`}function X(t){if(t.specialDiets.participantCount===0)return k(r("summary.noDiet"));const e=[...t.specialDiets.items].sort((a,n)=>$(a.tag).localeCompare($(n.tag),M(),{numeric:!0}));return C(e)}function Z(t){return t.specialDiets.participantCount===0?k(r("summary.noDiet")):C(t.specialDiets.items," summary-matrix-kitchen-diets")}function C(t,e=""){const a=[...t].sort((n,o)=>$(n.tag).localeCompare($(o.tag),M(),{numeric:!0}));return`<ul class="summary-matrix-diets${e}">${a.map(n=>{const o=$(n.tag),i=Math.max(0,Math.floor(Number(n.count)||0)),m=i>1?`<span class="diet-code-count">× ${i}</span>`:"";return`<li><span class="diet-code-badge diet-code-tone-${W(n.tag)}">${s(o)}</span>${m}</li>`}).join("")}</ul>`}function $(t){return mt(R(t),r)}function tt(t,{compactActions:e=!1,residentLabel:a="name"}={}){return t.names.length===0?k(r("summary.noName")):`<ul class="summary-matrix-names">${t.names.map(n=>{const o=n.dietTags.map(g=>$(g)),i=K(n.phone),m=String(n.displayName||"").trim(),d=m.split(/\s+/).filter(Boolean).slice(0,3).map(g=>g[0]).join("").toUpperCase(),l=a==="signature"?n.signature||m:a==="initials"&&(n.initials||d||n.signature)||m,u=s(l),y=o.length?` <small>(${s(o.join(", "))})</small>`:"",h=`<span class="summary-matrix-person-name">${u}${y}</span>`,b=n.phoneConsent&&i?`<a class="summary-matrix-call" href="tel:${s(i)}" aria-label="${s(r("summary.callPerson",{name:n.displayName}))}"><span class="summary-matrix-phone-icon" aria-hidden="true">☎</span></a>`:"",f=n.whatsappEnabled&&n.phoneConsent&&i?`<a class="summary-matrix-whatsapp" href="https://wa.me/${s(i.replace(/\D/g,""))}" target="_blank" rel="noopener noreferrer" aria-label="${s(r("summary.messagePerson",{name:n.displayName}))}" title="WhatsApp"><img src="/icons/whatsapp.svg?v=20260808a" alt="" aria-hidden="true"></a>`:"";if(e&&(b||f)){const g=`summary-contact-popup-${++U}`;return`
          <li class="summary-matrix-name-with-popup">
            <button type="button" class="summary-matrix-person-trigger" popovertarget="${g}" aria-haspopup="dialog" aria-label="${s(r("summary.contactPerson",{name:n.displayName}))}" title="${s(r("summary.contactPerson",{name:n.displayName}))}">${h}</button>
            <span class="summary-matrix-contact-popover" id="${g}" popover role="dialog" aria-label="${s(r("summary.contactPerson",{name:n.displayName}))}">
              <span class="summary-matrix-contact-actions">${b}${f}</span>
            </span>
          </li>`}return`<li>${h}<span class="summary-matrix-contact-actions">${b}${f}</span></li>`}).join("")}</ul>`}function K(t){const e=String(t||"").trim();return/^[+\d][\d\s()./-]{5,}$/.test(e)?e:""}function Bt(t,{kitchen:e,activeIndex:a,residentLabel:n="name",showContactHint:o=!0,dietLegend:i=[]}){const m=e?"kitchen":"summary",d=t.index===a;return`
    <section class="summary-matrix-screen summary-international-screen${jt(t)?" summary-screen-has-special":" summary-screen-ordinary"}" data-${m}-screen="${t.index}" role="tabpanel" aria-hidden="${!d}">
      ${e?`<h2 class="sr-only">${s(`${r("kitchen.view.title")}: ${r(t.labelKey)}`)}</h2>`:`<header class="summary-international-title"><time datetime="${s(t.dateId)}">${s(D(t.dateId))}</time></header>`}
      <div class="summary-international-grid">
        ${t.columns.map((u,y,h)=>Et(u,{kitchen:e,residentLabel:n,showContactHint:o,showMassMetadata:y===0||h[y-1]?.dateId!==u.dateId})).join("")}
      </div>
      ${e?at(t,i):""}
      ${P(t)}
    </section>
  `}function jt(t){return t.columns.some(e=>e.guestCount>0||e.specialDiets.participantCount>0||e.sickCount>0||e.sickDiets.length>0)||t.notesByDate.length>0}function Et(t,{kitchen:e,residentLabel:a="name",showContactHint:n=!0,showMassMetadata:o=!1}){const i=e?Z(t):X(t),m=o&&t.dayMassStatus!=="UNKNOWN"?gt(t.dayMassStatus,t.blessingTime):"",d=t.guestCount>0?`<span class="summary-international-mobile-guests">${s(r("summary.guests"))}: <strong>${t.guestCount}</strong></span>`:"",l=m||d?`<div class="summary-international-card-actions">${m}${d}</div>`:"";return`
    <article class="summary-international-card summary-day-tone-${et(t.dayIndex)}${t.mealTypeId==="breakfast"?" summary-international-card-next":""}">
      <header>
        <span class="summary-international-card-icon" aria-hidden="true">${L(t.mealTypeId)}</span>
        <div class="summary-international-card-copy"><strong>${s(B(t,{breakfastTomorrow:!0}))}</strong><time datetime="${s(t.dateId)}">${s(x(t.dateId))}</time></div>
        ${l}
      </header>
      <dl>
        ${t.guestCount>0?`<div class="summary-international-guest-row"><dt>${s(r("summary.guests"))}</dt><dd>${t.guestCount}</dd></div>`:""}
        <div><dt>${s(r("summary.diningMeals"))}</dt><dd>${G(t,{contactHint:!e&&n})}</dd></div>
        ${t.specialDiets.participantCount>0?`<div class="summary-international-diet-row"><dt>${s(r("summary.includedDiets"))}</dt><dd>${i}</dd></div>`:""}
        ${t.sickCount>0?`<div><dt>${s(r("summary.sickMeals"))}</dt><dd>${Q(t)}</dd></div>`:""}
        ${t.sickDiets.length>0?`<div><dt>${s(r("summary.sickDiets"))}</dt><dd>${V(t)}</dd></div>`:""}
      </dl>
      ${e?"":`<section class="summary-international-names"><h3>${s(r("summary.names"))}</h3>${tt(t,{compactActions:!0,residentLabel:a})}</section>`}
    </article>
  `}function Kt(t){return t.dateGroups.map(e=>{const a=t.columns.find(n=>n.dateId===e.dateId);return{...e,massStatus:a?.dayMassStatus||"UNKNOWN",blessingTime:a?.blessingTime||""}})}function P(t){return t.notesByDate.length===0?"":`
    <section class="kitchen-notes" aria-label="${s(r("kitchen.notes.title"))}">
      <h3>${s(r("kitchen.notes.title"))}</h3>
      ${t.notesByDate.map(e=>`
        <div class="kitchen-notes-group">
          <time datetime="${s(e.dateId)}">${s(x(e.dateId))}</time>
          <ul>${e.notes.map(a=>`<li><p>${s(a.text)}</p></li>`).join("")}</ul>
        </div>
      `).join("")}
    </section>
  `}function at(t,e){const a=new Set;t.columns.forEach(o=>{[...o.specialDiets?.items||[],...o.sickDiets||[]].forEach(i=>{const m=R(i?.tag);/^\d{1,3}$/.test(m)&&a.add(m)})});const n=lt(e).filter(o=>a.has(o.code));return n.length===0?"":`
    <section class="kitchen-diet-legend" aria-label="${s(r("kitchen.dietLegend.title"))}">
      <h3>${s(r("kitchen.dietLegend.title"))}</h3>
      <ul>${n.map(o=>`<li><strong class="diet-code-badge diet-code-tone-${W(o.code)}">${s($(o.code))}</strong><span aria-hidden="true">=</span><span>${s(o.label)}</span></li>`).join("")}</ul>
    </section>
  `}function k(t){return`<span class="summary-matrix-empty" aria-hidden="true">—</span><span class="sr-only">${s(t)}</span>`}function Pt(t,e){return t.dayIndex>e.index?" summary-matrix-next-date":""}function qt(t){const e=/^([01]\d|2[0-3]):[0-5]\d$/.test(t.blessingTime||""),a=e&&Number(t.span)<2,n=e?a?" summary-mass-control-blessing-narrow":" summary-mass-control-blessing-wide":"",o=e?` mass-status-with-blessing${a?" mass-status-narrow":" mass-status-wide-blessing"}`:"",i=e?H(t.blessingTime,a?{narrow:!0}:{compact:!0}):"";return`
    <span class="summary-mass-control${n}">
      <span class="summary-mass-control-day">${s(st(t.dayIndex))}</span>
      <span class="summary-mass-control-state mass-status-stack${o}">${Nt(t)}${i}</span>
    </span>`}function w(t,e){return`${Pt(t,e)} summary-day-tone-${et(t.dayIndex)}`}function et(t){return Math.max(0,Math.min(2,Number(t)||0))}function st(t){return[r("summary.today"),r("summary.tomorrow"),r("summary.dayAfterTomorrow")][t]||r("summary.followingDay")}function x(t){const[e,a,n]=String(t).split("-").map(Number);return new Intl.DateTimeFormat(M(),{day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(e,a-1,n))}function D(t){const[e,a,n]=String(t).split("-").map(Number);return!e||!a||!n?"":new Intl.DateTimeFormat(M(),{weekday:"long",day:"numeric",month:"long"}).format(new Date(e,a-1,n))}function zt(t,e){const a=[...t.querySelectorAll(`[data-${e}-screen]`)];if(a.length===0)return 0;const n=a.reduce((o,i)=>Math.abs(i.getBoundingClientRect().left-t.getBoundingClientRect().left)<Math.abs(o.getBoundingClientRect().left-t.getBoundingClientRect().left)?i:o);return Number(n.dataset[`${e}Screen`])===1?1:0}function nt(t,e,a){t.querySelectorAll(`[data-${e}-screen]`).forEach(n=>{n.setAttribute("aria-hidden",String(Number(n.dataset[`${e}Screen`])!==a))})}export{Yt as mountSummaryMatrix,bt as scrollSummaryMatrix};
