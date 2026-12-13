// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\image-compare\src\image-compare.client.ts
var image_compare_client_default = '"use strict";(()=>{function v(a,o){let n=a.getAttribute("alt")?.trim()??"";return!n||/\\.(webp|png|jpe?g|gif|avif|svg)$/i.test(n)?o:n}function h(a){let o=a.querySelectorAll(".callout-content img");if(o.length<2)return;let[n,s]=[o[0],o[1]],m=v(n,"Before"),d=v(s,"After"),r=a.querySelector(".callout-title-inner")?.textContent?.trim()??"",c=document.createElement("figure");c.className="image-compare",c.style.setProperty("--position","50%");let u=document.createElement("div");u.className="image-compare-frame";let t=document.createElement("img");t.className="image-compare-after",t.src=s.currentSrc||s.src,t.alt=`${d}${r?`: ${r}`:""}`,t.decoding="async";let i=document.createElement("img");i.className="image-compare-before",i.src=n.currentSrc||n.src,i.alt=`${m}${r?`: ${r}`:""}`,i.decoding="async";let p=document.createElement("div");p.className="image-compare-divider",p.setAttribute("aria-hidden","true");let l=document.createElement("div");l.className="image-compare-labels",l.setAttribute("aria-hidden","true");let g=document.createElement("span");g.textContent=m;let f=document.createElement("span");f.textContent=d,l.append(g,f);let e=document.createElement("input");e.type="range",e.min="0",e.max="100",e.step="0.5",e.value="50",e.className="image-compare-range",e.setAttribute("aria-label",`${r||"Comparison"}: drag to show more of "${m}" (left) or "${d}" (right)`);let $=()=>c.style.setProperty("--position",`${e.value}%`);if(e.addEventListener("input",$),u.append(t,i,p,l,e),c.append(u),r){let b=document.createElement("figcaption");b.textContent=r,c.append(b)}let E=()=>{t.naturalHeight>t.naturalWidth&&c.classList.add("is-tall")};t.complete?E():t.addEventListener("load",E,{once:!0}),a.replaceWith(c)}function y(){document.querySelectorAll(\'article .callout[data-callout="compare"]\').forEach(a=>h(a))}document.addEventListener("nav",y);})();\n';

// image-compare/src/image-compare.css
var image_compare_default = `/* Before/after slider (see image-compare.client.ts). Corners, borders and
   the focus ring follow the design rules in quartz/styles/custom.scss. */
.image-compare {
  margin: var(--space-6, 24px) 0;
}

.image-compare.is-tall {
  max-width: 340px;
  margin-inline: auto;
}

.image-compare-frame {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  line-height: 0;
  user-select: none;
  touch-action: pan-y;
}

.image-compare-frame img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
  border-radius: 0;
  /* Quartz gives every img content-visibility: auto, which shrinks an
     off-screen picture to 0px tall; in this clipped frame it then never comes
     back, leaving a 2px slider (seen on the phone pair below the fold) */
  content-visibility: visible;
}

/* the "before" picture lies on top, cut off right of the handle */
.image-compare-before {
  position: absolute;
  inset: 0;
  clip-path: inset(0 calc(100% - var(--position)) 0 0);
}

.image-compare-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  left: var(--position);
  width: 2px;
  transform: translateX(-1px);
  background-color: var(--secondary);
  pointer-events: none;
}

/* the round handle in the middle of the line, with two arrows */
.image-compare-divider::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 36px;
  height: 36px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background-color: var(--secondary);
  box-shadow: 0 2px 8px rgb(0 0 0 / 0.3);
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>');
  background-size: 20px 20px;
  background-repeat: no-repeat;
  background-position: center;
}

.image-compare-labels {
  position: absolute;
  inset: var(--space-3, 12px) var(--space-3, 12px) auto;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
  line-height: 1.2;
}

.image-compare-labels > span {
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-small, 6px);
  background-color: rgb(0 0 0 / 0.65);
  color: #fff;
  font-family: var(--codeFont);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
}

/* the slider itself: invisible, covering the picture */
.image-compare-range {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: ew-resize;
  -webkit-appearance: none;
  appearance: none;
}

.image-compare-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 44px;
  height: 100vh;
}

.image-compare-range::-moz-range-thumb {
  width: 44px;
  height: 100vh;
  border: 0;
}

.image-compare-frame:has(.image-compare-range:focus-visible) {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

.image-compare figcaption {
  margin-top: var(--space-2, 8px);
  color: var(--gray);
  font-size: 0.9rem;
  text-align: center;
}
`;

// image-compare/src/index.tsx
var ImageCompare = (() => {
  const ImageCompare2 = () => null;
  ImageCompare2.css = image_compare_default;
  ImageCompare2.afterDOMLoaded = image_compare_client_default;
  return ImageCompare2;
});
export {
  ImageCompare
};
