// client-script:c:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\page-stats\src\page-stats.client.ts
var page_stats_client_default = '"use strict";(()=>{var t=0;function i(e){return e>=1e3?`${(e/1e3).toFixed(1)}s`:`${Math.max(1,Math.round(e))}ms`}function d(e){return e<1024?`${e}B`:e<1024*1024?`${(e/1024).toFixed(1)}KB`:`${(e/1024/1024).toFixed(1)}MB`}function m(){if(t>0)return performance.now()-t;let[e]=performance.getEntriesByType("navigation");return e&&e.domContentLoadedEventEnd>0?e.domContentLoadedEventEnd-e.startTime:performance.now()}document.addEventListener("prenav",()=>{t=performance.now()});document.addEventListener("nav",()=>{let e=document.querySelector("footer > p");if(!e)return;let n=e.querySelector(".page-stats");if(!n){let r=document.createElement("span");r.append(...e.childNodes),n=document.createElement("span"),n.className="page-stats",e.append(r,n)}let o=m(),a=new Blob([document.documentElement.outerHTML]).size;n.textContent=`${d(a)} \\xB7 ${i(o)}`});})();\n';

// page-stats/src/index.tsx
var PageStats = (() => {
  const PageStats2 = () => null;
  PageStats2.css = `
footer > p:has(> .page-stats) {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
footer .page-stats {
  color: var(--gray);
  font-size: 0.9em;
}`;
  PageStats2.afterDOMLoaded = page_stats_client_default;
  return PageStats2;
});
export {
  PageStats
};
