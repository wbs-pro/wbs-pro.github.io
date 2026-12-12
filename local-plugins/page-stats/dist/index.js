// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\page-stats\src\page-stats.client.ts
var page_stats_client_default = '"use strict";(()=>{var e=0;function o(n){return n>=1e3?`${(n/1e3).toFixed(1)}s`:`${Math.max(1,Math.round(n))}ms`}function i(n){return n<1024?`${n}B`:n<1024*1024?`${(n/1024).toFixed(1)}KB`:`${(n/1024/1024).toFixed(1)}MB`}function a(){if(e>0)return performance.now()-e;let[n]=performance.getEntriesByType("navigation");return n&&n.domContentLoadedEventEnd>0?n.domContentLoadedEventEnd-n.startTime:performance.now()}document.addEventListener("prenav",()=>{e=performance.now()});document.addEventListener("nav",()=>{let n=document.querySelector(".page-stats");if(!n)return;let t=a(),r=new Blob([document.documentElement.outerHTML]).size;n.textContent=`${i(r)} \\xB7 ${o(t)}`});})();\n';

// page-stats/src/index.tsx
import { jsx } from "preact/jsx-runtime";
var PageStats = (() => {
  const PageStats2 = () => /* @__PURE__ */ jsx("p", { class: "page-stats" });
  PageStats2.css = `
.page-stats {
  margin: 0;
  color: var(--gray);
  font-size: 0.9em;
}
.page-stats:empty {
  display: none;
}`;
  PageStats2.afterDOMLoaded = page_stats_client_default;
  return PageStats2;
});
export {
  PageStats
};
