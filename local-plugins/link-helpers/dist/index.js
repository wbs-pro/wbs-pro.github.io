// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\link-helpers\src\link-helpers.client.ts
var link_helpers_client_default = `"use strict";(()=>{document.addEventListener("nav",()=>{for(let t of document.querySelectorAll("a[href]"))t.target||!/^https?:$/.test(t.protocol)||t.origin===location.origin||(t.target="_blank",t.relList.add("noopener"));for(let t of document.querySelectorAll('article a[role="anchor"]'))t.title="Link to this section"});})();
`;

// link-helpers/src/index.tsx
var LinkHelpers = (() => {
  const LinkHelpers2 = () => null;
  LinkHelpers2.afterDOMLoaded = link_helpers_client_default;
  return LinkHelpers2;
});
export {
  LinkHelpers
};
