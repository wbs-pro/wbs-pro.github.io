// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\link-helpers\src\link-helpers.client.ts
var link_helpers_client_default = '"use strict";(()=>{var u=["projects","cards"].map(e=>`.callout[data-callout="${e}"] > .callout-content > ul > li`).join(", "),t=null;function l(e,o){for(let n of document.querySelectorAll(`.${e}`))n!==o&&n.classList.remove(e);o?.classList.add(e)}function s(){l("hover-now",null),l("hover-stale",null)}function a(){let e=r=>{t=r.pointerType==="touch"?null:{x:r.clientX,y:r.clientY},s()};document.addEventListener("pointermove",e,{passive:!0}),document.addEventListener("pointerdown",e,{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{t=null,s()});let o=!1,n=()=>{if(o=!1,!t)return;let c=document.elementFromPoint(t.x,t.y)?.closest(u)??null,i=document.querySelector(`:is(${u}):hover`);l("hover-now",c),l("hover-stale",i===c?null:i)},d=()=>{o||!t||(o=!0,requestAnimationFrame(n))};document.addEventListener("scroll",d,{capture:!0,passive:!0})}document.addEventListener("nav",()=>{for(let e of document.querySelectorAll("a[href]"))e.target||!/^https?:$/.test(e.protocol)||e.origin===location.origin||(e.target="_blank",e.relList.add("noopener"));for(let e of document.querySelectorAll(\'article a[role="anchor"]\'))e.title="Link to this section"});a();})();\n';

// link-helpers/src/index.tsx
var LinkHelpers = (() => {
  const LinkHelpers2 = () => null;
  LinkHelpers2.afterDOMLoaded = link_helpers_client_default;
  return LinkHelpers2;
});
export {
  LinkHelpers
};
