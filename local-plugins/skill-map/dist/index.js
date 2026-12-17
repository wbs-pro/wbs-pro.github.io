// client-script:c:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\skill-map\src\skill-map.client.ts
var skill_map_client_default = '"use strict";(()=>{function y(s){let e={label:[],chips:[]},t=[],o=0,c=!L(s.textContent??""),m=()=>{let l=b(t);if(t=[],l.length===0)return;let a="";if(l.length===1&&l[0]instanceof HTMLElement){let n=l[0].tagName;if((n==="STRONG"||n==="B")&&(a="core"),(n==="EM"||n==="I")&&(a="aware"),a)return e.chips.push({nodes:Array.from(l[0].childNodes),level:a})}e.chips.push({nodes:l,level:a})};for(let l of Array.from(s.childNodes)){if(l.nodeType!==Node.TEXT_NODE){t.push(l);continue}let a="";for(let n of l.textContent??""){if((n==="("||n==="[")&&o++,(n===")"||n==="]")&&o>0&&o--,o===0&&n===":"&&!c){t.push(document.createTextNode(a)),e.label=b(t),t=[],a="",c=!0;continue}if(o===0&&n===","&&c){t.push(document.createTextNode(a)),a="",m();continue}a+=n}a&&t.push(document.createTextNode(a))}return m(),e}function L(s){let e=0;for(let t of s)if((t==="("||t==="[")&&e++,(t===")"||t==="]")&&e>0&&e--,t===":"&&e===0)return!0;return!1}function b(s){let e=s.filter(o=>o.nodeType!==Node.TEXT_NODE||o.textContent!=="");for(;e.length&&e[0].nodeType===Node.TEXT_NODE&&!e[0].textContent.trim();)e.shift();for(;e.length&&e[e.length-1].nodeType===Node.TEXT_NODE&&!e[e.length-1].textContent.trim();)e.pop();e[0]?.nodeType===Node.TEXT_NODE&&(e[0].textContent=e[0].textContent.trimStart());let t=e[e.length-1];return t?.nodeType===Node.TEXT_NODE&&(t.textContent=t.textContent.trimEnd()),e}function k(s){let e=s.querySelector(".callout-content > ul"),t={count:0,aware:0,core:0};if(!e)return t;let o=Array.from(e.querySelectorAll(":scope > li")).map(y),c=document.createElement("dl");c.className="skill-rows";for(let m of o){let l=document.createElement("dt");l.className="skill-label",l.append(...m.label);let a=document.createElement("dd"),n=document.createElement("ul");n.className="skill-chips",n.translate=!1;for(let p of m.chips){let f=document.createElement("li");f.className="skill-chip"+(p.level?` is-${p.level}`:""),f.append(...p.nodes),n.append(f),t.count++,p.level==="aware"&&t.aware++,p.level==="core"&&t.core++}a.append(n),m.label.length===0&&c.classList.add("has-unlabelled"),c.append(l,a)}return e.replaceWith(c),s.dataset.skillCount=String(t.count),t}document.addEventListener("nav",()=>{let s=document.querySelector("article");if(!s)return;let e=Array.from(s.querySelectorAll(\'.callout[data-callout="skills"]\')).filter(i=>!i.dataset.skillCount);if(e.length===0)return;let t=Array.from(s.querySelectorAll("h2[id]")),o=new Map,c=0,m=0,l=0;for(let i of e){let d=k(i);c+=d.core,m+=d.count,l+=d.aware;let r=t.filter(u=>u.compareDocumentPosition(i)&Node.DOCUMENT_POSITION_FOLLOWING).pop();r&&o.set(r,(o.get(r)??0)+d.count)}if(o.size<2)return;for(let[i,d]of o){let r=document.createElement("span");r.className="skill-count",r.textContent=String(d),r.title=`${d} entries`;let u=i.querySelector("a[role=\'anchor\']");u?u.before(r):i.append(r)}let a=Math.max(...o.values()),n=document.createElement("nav");n.className="skill-overview",n.setAttribute("aria-label","Areas on this page");let p=document.createElement("p");p.className="skill-total",p.innerHTML=`<strong>${m-l}</strong> hands-on, <strong>${l}</strong> aware of, across <strong>${o.size}</strong> areas`;let f=document.createElement("ul");f.className="skill-areas";for(let[i,d]of o){let r=document.createElement("li"),u=document.createElement("a");u.href=`#${i.id}`,u.dataset.noPopover="true",u.style.setProperty("--share",String(d/a));let N=document.createElement("span");N.className="skill-area-name",N.textContent=i.dataset.heading??i.textContent??"";let g=document.createElement("span");g.className="skill-area-count",g.textContent=String(d);let T=document.createElement("span");T.className="skill-area-bar",T.setAttribute("aria-hidden","true"),u.append(N,g,T),r.append(u),f.append(r)}n.append(p),n.append(f);let h=document.createElement("p");h.className="skill-legend",h.innerHTML=\'<span class="skill-legend-label">Legend</span>\'+(c?\'<span class="skill-chip is-core">Core skill</span>\':"")+\'<span class="skill-chip">Hands-on</span>\'+(l?\'<span class="skill-chip is-aware">Aware of</span>\':""),n.append(h);let E=o.keys().next().value;(E.parentElement?.classList.contains("el-h2")?E.parentElement:E).before(n)});})();\n';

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

/* core skill (**bold**) */
.skill-chip.is-core {
  border-color: var(--secondary);
  background: color-mix(in srgb, var(--secondary) 14%, var(--light));
  color: var(--dark);
  font-weight: 600;
}

/* aware of, not used yet (*italic*) */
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

/* legend: small chips after a label, set apart from the area cards by a line */
.skill-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 16px 0 0;
  padding-top: 12px;
  border-top: 1px solid var(--lightgray);
}

.skill-legend-label {
  margin-right: 4px;
  font-family: var(--codeFont);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gray);
}

.skill-legend .skill-chip {
  padding: 0 7px;
  font-size: 0.75rem;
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
