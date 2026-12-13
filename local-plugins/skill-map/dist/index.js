// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\skill-map\src\skill-map.client.ts
var skill_map_client_default = '"use strict";(()=>{function L(i){let e={label:[],chips:[]},t=[],l=0,c=!v(i.textContent??""),m=()=>{let s=g(t);if(t=[],s.length===0)return;let n="";if(s.length===1&&s[0]instanceof HTMLElement){let o=s[0].tagName;if((o==="STRONG"||o==="B")&&(n="core"),(o==="EM"||o==="I")&&(n="familiar"),n)return e.chips.push({nodes:Array.from(s[0].childNodes),level:n})}e.chips.push({nodes:s,level:n})};for(let s of Array.from(i.childNodes)){if(s.nodeType!==Node.TEXT_NODE){t.push(s);continue}let n="";for(let o of s.textContent??""){if((o==="("||o==="[")&&l++,(o===")"||o==="]")&&l>0&&l--,l===0&&o===":"&&!c){t.push(document.createTextNode(n)),e.label=g(t),t=[],n="",c=!0;continue}if(l===0&&o===","&&c){t.push(document.createTextNode(n)),n="",m();continue}n+=o}n&&t.push(document.createTextNode(n))}return m(),e}function v(i){let e=0;for(let t of i)if((t==="("||t==="[")&&e++,(t===")"||t==="]")&&e>0&&e--,t===":"&&e===0)return!0;return!1}function g(i){let e=i.filter(l=>l.nodeType!==Node.TEXT_NODE||l.textContent!=="");for(;e.length&&e[0].nodeType===Node.TEXT_NODE&&!e[0].textContent.trim();)e.shift();for(;e.length&&e[e.length-1].nodeType===Node.TEXT_NODE&&!e[e.length-1].textContent.trim();)e.pop();e[0]?.nodeType===Node.TEXT_NODE&&(e[0].textContent=e[0].textContent.trimStart());let t=e[e.length-1];return t?.nodeType===Node.TEXT_NODE&&(t.textContent=t.textContent.trimEnd()),e}function y(i){let e=i.querySelector(".callout-content > ul"),t=new Set;if(!e)return{count:0,levels:t};let l=Array.from(e.querySelectorAll(":scope > li")).map(L),c=document.createElement("dl");c.className="skill-rows";let m=0;for(let s of l){let n=document.createElement("dt");n.className="skill-label",n.append(...s.label);let o=document.createElement("dd"),p=document.createElement("ul");p.className="skill-chips",p.translate=!1;for(let f of s.chips){let h=document.createElement("li");h.className="skill-chip"+(f.level?` is-${f.level}`:""),h.append(...f.nodes),p.append(h),t.add(f.level),m++}o.append(p),s.label.length===0&&c.classList.add("has-unlabelled"),c.append(n,o)}return e.replaceWith(c),i.dataset.skillCount=String(m),{count:m,levels:t}}document.addEventListener("nav",()=>{let i=document.querySelector("article");if(!i)return;let e=Array.from(i.querySelectorAll(\'.callout[data-callout="skills"]\')).filter(a=>!a.dataset.skillCount);if(e.length===0)return;let t=Array.from(i.querySelectorAll("h2[id]")),l=new Map,c=new Set,m=0;for(let a of e){let r=y(a);r.levels.forEach(u=>c.add(u)),m+=r.count;let d=t.filter(u=>u.compareDocumentPosition(a)&Node.DOCUMENT_POSITION_FOLLOWING).pop();d&&l.set(d,(l.get(d)??0)+r.count)}for(let[a,r]of l){let d=document.createElement("span");d.className="skill-count",d.textContent=String(r),d.title=`${r} entries`;let u=a.querySelector("a[role=\'anchor\']");u?u.before(d):a.append(d)}if(l.size<2)return;let s=Math.max(...l.values()),n=document.createElement("nav");n.className="skill-overview",n.setAttribute("aria-label","Areas on this page");let o=document.createElement("p");o.className="skill-total",o.innerHTML=`<strong>${m}</strong> tools and topics across <strong>${l.size}</strong> areas`;let p=document.createElement("ul");p.className="skill-areas";for(let[a,r]of l){let d=document.createElement("li"),u=document.createElement("a");u.href=`#${a.id}`,u.dataset.noPopover="true",u.style.setProperty("--share",String(r/s));let E=document.createElement("span");E.className="skill-area-name",E.textContent=a.dataset.heading??a.textContent??"";let N=document.createElement("span");N.className="skill-area-count",N.textContent=String(r);let T=document.createElement("span");T.className="skill-area-bar",T.setAttribute("aria-hidden","true"),u.append(E,N,T),d.append(u),p.append(d)}if(n.append(o,p),c.has("core")||c.has("familiar")){let a=document.createElement("p");a.className="skill-legend";let r=[];c.has("core")&&r.push(\'<span class="skill-chip is-core">Use regularly</span>\'),r.push(\'<span class="skill-chip">Have used</span>\'),c.has("familiar")&&r.push(\'<span class="skill-chip is-familiar">Familiar with</span>\'),a.innerHTML=r.join(""),n.append(a)}let f=l.keys().next().value;(f.parentElement?.classList.contains("el-h2")?f.parentElement:f).before(n)});})();\n';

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

/* used regularly */
.skill-chip.is-core {
  border-color: var(--secondary);
  background: color-mix(in srgb, var(--secondary) 14%, var(--light));
  color: var(--dark);
  font-weight: 600;
}

/* familiar with */
.skill-chip.is-familiar {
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
