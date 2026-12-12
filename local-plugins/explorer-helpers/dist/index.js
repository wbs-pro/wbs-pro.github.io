// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\explorer-helpers\src\explorer-helpers.client.ts
var explorer_helpers_client_default = '"use strict";(()=>{var r="fileTree";function a(e){let t=[];try{let l=JSON.parse(localStorage.getItem(r)??"[]");Array.isArray(l)&&(t=l)}catch{}let n=t.find(l=>l.path===e);n?n.collapsed=!1:t.push({path:e,collapsed:!1}),localStorage.setItem(r,JSON.stringify(t))}document.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button!==0)return;let t=e.target?.closest?.(".explorer a.folder-button"),n=t?.closest(".folder-container"),l=t?.closest(".explorer"),o=n?.dataset.folderpath;!o||l?.dataset.savestate==="false"||a(o)},!0);function s(){let e=document.querySelector(".explorer:not(.collapsed) .mobile-explorer");return e&&e.getClientRects().length>0?e:null}document.addEventListener("click",e=>{let t=s();t&&!e.target?.closest?.(".explorer")&&t.click()});document.addEventListener("keydown",e=>{e.key==="Escape"&&s()?.click()});})();\n';

// explorer-helpers/src/index.tsx
var ExplorerHelpers = (() => {
  const ExplorerHelpers2 = () => null;
  ExplorerHelpers2.afterDOMLoaded = explorer_helpers_client_default;
  return ExplorerHelpers2;
});
export {
  ExplorerHelpers
};
