// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\skill-map\src\skill-map.client.ts
var skill_map_client_default = '"use strict";(()=>{function k(i){let e={label:[],chips:[]},t=[],o=0,d=!y(i.textContent??""),m=()=>{let l=L(t);if(t=[],l.length===0)return;let s="";if(l.length===1&&l[0]instanceof HTMLElement){let n=l[0].tagName;if((n==="STRONG"||n==="B")&&(s="core"),(n==="EM"||n==="I")&&(s="aware"),s)return e.chips.push({nodes:Array.from(l[0].childNodes),level:s})}e.chips.push({nodes:l,level:s})};for(let l of Array.from(i.childNodes)){if(l.nodeType!==Node.TEXT_NODE){t.push(l);continue}let s="";for(let n of l.textContent??""){if((n==="("||n==="[")&&o++,(n===")"||n==="]")&&o>0&&o--,o===0&&n===":"&&!d){t.push(document.createTextNode(s)),e.label=L(t),t=[],s="",d=!0;continue}if(o===0&&n===","&&d){t.push(document.createTextNode(s)),s="",m();continue}s+=n}s&&t.push(document.createTextNode(s))}return m(),e}function y(i){let e=0;for(let t of i)if((t==="("||t==="[")&&e++,(t===")"||t==="]")&&e>0&&e--,t===":"&&e===0)return!0;return!1}function L(i){let e=i.filter(o=>o.nodeType!==Node.TEXT_NODE||o.textContent!=="");for(;e.length&&e[0].nodeType===Node.TEXT_NODE&&!e[0].textContent.trim();)e.shift();for(;e.length&&e[e.length-1].nodeType===Node.TEXT_NODE&&!e[e.length-1].textContent.trim();)e.pop();e[0]?.nodeType===Node.TEXT_NODE&&(e[0].textContent=e[0].textContent.trimStart());let t=e[e.length-1];return t?.nodeType===Node.TEXT_NODE&&(t.textContent=t.textContent.trimEnd()),e}function w(i){let e=i.querySelector(".callout-content > ul"),t={count:0,aware:0,core:[]};if(!e)return t;let o=Array.from(e.querySelectorAll(":scope > li")).map(k),d=document.createElement("dl");d.className="skill-rows";for(let m of o){let l=document.createElement("dt");l.className="skill-label",l.append(...m.label);let s=document.createElement("dd"),n=document.createElement("ul");n.className="skill-chips",n.translate=!1;for(let p of m.chips){let f=document.createElement("li");f.className="skill-chip"+(p.level?` is-${p.level}`:""),f.append(...p.nodes),n.append(f),t.count++,p.level==="aware"&&t.aware++,p.level==="core"&&t.core.push(f)}s.append(n),m.label.length===0&&d.classList.add("has-unlabelled"),d.append(l,s)}return e.replaceWith(d),i.dataset.skillCount=String(t.count),t}document.addEventListener("nav",()=>{let i=document.querySelector("article");if(!i)return;let e=Array.from(i.querySelectorAll(\'.callout[data-callout="skills"]\')).filter(c=>!c.dataset.skillCount);if(e.length===0)return;let t=Array.from(i.querySelectorAll("h2[id]")),o=new Map,d=[],m=0,l=0;for(let c of e){let r=w(c);d.push(...r.core),m+=r.count,l+=r.aware;let a=t.filter(u=>u.compareDocumentPosition(c)&Node.DOCUMENT_POSITION_FOLLOWING).pop();a&&o.set(a,(o.get(a)??0)+r.count)}for(let[c,r]of o){let a=document.createElement("span");a.className="skill-count",a.textContent=String(r),a.title=`${r} entries`;let u=c.querySelector("a[role=\'anchor\']");u?u.before(a):c.append(a)}if(o.size<2)return;let s=Math.max(...o.values()),n=document.createElement("nav");n.className="skill-overview",n.setAttribute("aria-label","Areas on this page");let p=document.createElement("p");p.className="skill-total",p.innerHTML=`<strong>${m-l}</strong> used hands-on, <strong>${l}</strong> known of, across <strong>${o.size}</strong> areas`;let f=document.createElement("ul");f.className="skill-areas";for(let[c,r]of o){let a=document.createElement("li"),u=document.createElement("a");u.href=`#${c.id}`,u.dataset.noPopover="true",u.style.setProperty("--share",String(r/s));let h=document.createElement("span");h.className="skill-area-name",h.textContent=c.dataset.heading??c.textContent??"";let E=document.createElement("span");E.className="skill-area-count",E.textContent=String(r);let N=document.createElement("span");N.className="skill-area-bar",N.setAttribute("aria-hidden","true"),u.append(h,E,N),a.append(u),f.append(a)}if(n.append(p),d.length){let c=document.createElement("div");c.className="skill-core";let r=document.createElement("p");r.className="skill-label",r.textContent="Core skills";let a=document.createElement("ul");a.className="skill-chips",a.translate=!1;let u=new Set;for(let h of d){let E=h.textContent?.trim()??"";if(u.has(E))continue;u.add(E);let N=h.cloneNode(!0);N.querySelectorAll("a").forEach(b=>b.dataset.noPopover="true"),a.append(N)}c.append(r,a),n.append(c)}n.append(f);let g=document.createElement("p");g.className="skill-legend",g.innerHTML=(d.length?\'<span class="skill-chip is-core">Core skill</span>\':"")+\'<span class="skill-chip">Used hands-on</span>\'+(l?\'<span class="skill-chip is-aware">Know what it is, not used yet</span>\':""),n.append(g);let T=o.keys().next().value;(T.parentElement?.classList.contains("el-h2")?T.parentElement:T).before(n)});})();\n';

// skill-map/src/skill-map.css
var skill_map_default = `/* "> [!skills]" callout: no box, no title; its lines become rows of chips
   (the script builds the rows; without it the list shows as written). */
.callout[data-callout="skills"] {
  border: 0;
  background: none;
  padding: 0;
  margin: 12px 0 32px;
  overflow: visible;
}

.callout[data-callout="skills"] > .callout-title {
  display: none;
}

.callout[data-callout="skills"] > .callout-content {
  overflow: visible;
}

/* one row per group: label on the left, chips on the right */
.skill-rows {
  display: grid;
  grid-template-columns: minmax(8rem, 12rem) 1fr;
  gap: 12px 16px;
  margin: 0;
}

.skill-rows dt,
.skill-rows dd {
  margin: 0;
}

.skill-label {
  padding-top: 5px;
  font-family: var(--codeFont);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-transform: uppercase;
  color: var(--gray);
}

.skill-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skill-chip {
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 2px 10px;
  border: 1px solid var(--lightgray);
  border-radius: var(--radius-small, 6px);
  background: var(--light);
  color: var(--darkgray);
  font-size: 0.88rem;
  line-height: 1.5;
}

/* core skill (**bold**); also gathered in the overview */
.skill-chip.is-core {
  border-color: var(--secondary);
  background: color-mix(in srgb, var(--secondary) 14%, var(--light));
  color: var(--dark);
  font-weight: 600;
}

/* know what it is, not used yet (*italic*) */
.skill-chip.is-aware {
  border-style: dashed;
  background: transparent;
  color: var(--gray);
}

.skill-chip a {
  background: none;
}

/* number after each area's heading */
.skill-count {
  margin-left: 0.5em;
  padding: 0 0.45em;
  border: 1px solid var(--lightgray);
  border-radius: var(--radius-small, 6px);
  font-family: var(--codeFont);
  font-size: 0.7em;
  font-weight: 400;
  color: var(--gray);
  vertical-align: 0.15em;
}

/* overview above the first area: total, one card per area, legend */
.skill-overview {
  margin: 24px 0 32px;
}

.skill-total {
  margin: 0 0 12px;
  color: var(--darkgray);
}

.skill-total strong {
  color: var(--dark);
  font-size: 1.15em;
}

.skill-areas {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skill-areas li {
  margin: 0;
}

.skill-areas a {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: baseline;
  gap: 4px 8px;
  height: 100%;
  box-sizing: border-box;
  padding: 10px 12px 14px;
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  background: var(--light);
  color: var(--dark);
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.15s ease;
}

.skill-areas a:hover {
  border-color: var(--secondary);
  color: var(--dark);
}

.skill-areas a:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

.skill-area-count {
  font-family: var(--codeFont);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--secondary);
}

/* bar: this area's size against the largest one */
.skill-area-bar {
  grid-column: 1 / -1;
  height: 3px;
  border-radius: 2px;
  background: var(--lightgray);
  overflow: hidden;
}

.skill-area-bar::after {
  content: "";
  display: block;
  width: calc(var(--share, 1) * 100%);
  height: 100%;
  background: var(--secondary);
}

/* "Core skills" row in the overview, between the total and the areas */
.skill-core {
  display: grid;
  grid-template-columns: minmax(8rem, 12rem) 1fr;
  gap: 4px 16px;
  margin: 0 0 16px;
  padding: 12px;
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
}

.skill-core .skill-label {
  margin: 0;
}

.skill-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 12px 0 0;
}

/* phones: label above its chips */
@media (max-width: 600px) {
  .skill-rows {
    grid-template-columns: 1fr;
    gap: 4px;
  }

  .skill-rows dd {
    margin-bottom: 8px;
  }

  .skill-label {
    padding-top: 0;
  }

  .skill-core {
    grid-template-columns: 1fr;
  }
}
`;

// skill-map/src/index.tsx
var SkillMap = (() => {
  const SkillMap2 = () => null;
  SkillMap2.css = skill_map_default;
  SkillMap2.afterDOMLoaded = skill_map_client_default;
  return SkillMap2;
});
export {
  SkillMap
};
