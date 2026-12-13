// client-script:c:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\toc-follow\src\toc-follow.client.ts
var toc_follow_client_default = '"use strict";(()=>{function s(t){for(let e=t;e&&e!==document.body;e=e.parentElement){let o=getComputedStyle(e).overflowY;if((o==="auto"||o==="scroll")&&e.scrollHeight>e.clientHeight+1)return e}return null}function a(t){if((t.closest(".toc")??t).matches(":hover")||t.classList.contains("collapsed"))return;let o=t.querySelectorAll("a.in-view"),n=o[o.length-1]??t.querySelector("a");if(!n)return;let r=s(t);if(!r)return;let l=r.getBoundingClientRect(),c=n.getBoundingClientRect(),i=c.height*2;if(c.top>=l.top+i&&c.bottom<=l.bottom-i)return;let u=matchMedia("(prefers-reduced-motion: reduce)").matches;r.scrollTo({top:r.scrollTop+c.top-l.top-r.clientHeight/2+c.height/2,behavior:u?"auto":"smooth"})}document.addEventListener("nav",()=>{for(let t of document.querySelectorAll(".toc .toc-content")){let e,o=()=>{e===void 0&&(e=requestAnimationFrame(()=>{e=void 0,a(t)}))},n=new MutationObserver(o);n.observe(t,{subtree:!0,attributes:!0,attributeFilter:["class"]}),o(),window.addCleanup(()=>{n.disconnect(),e!==void 0&&cancelAnimationFrame(e)})}});})();\n';

// toc-follow/src/index.tsx
var TocFollow = (() => {
  const TocFollow2 = () => null;
  TocFollow2.afterDOMLoaded = toc_follow_client_default;
  return TocFollow2;
});
export {
  TocFollow
};
