(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))c(i);new MutationObserver(i=>{for(const l of i)if(l.type==="childList")for(const d of l.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&c(d)}).observe(document,{childList:!0,subtree:!0});function t(i){const l={};return i.integrity&&(l.integrity=i.integrity),i.referrerPolicy&&(l.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?l.credentials="include":i.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function c(i){if(i.ep)return;i.ep=!0;const l=t(i);fetch(i.href,l)}})();const Ee=5,st=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,ct=`#version 300 es
precision highp float;
#define MAXR ${Ee}
uniform vec2 uCenter;      // onde a origem da cena cai na tela (px, origem embaixo)
uniform float uFocal, uCz;
uniform int uN;
uniform vec4 uRc[MAXR];    // anel: centro e raio
uniform mat3 uRm[MAXR];    // anel: orientação
uniform vec2 uRt[MAXR];    // anel: raio do tubo e largura da faixa
uniform float uArc;        // meia abertura do anel 0 (pi = inteiro)
uniform vec4 uS;           // esfera: centro e raio
uniform vec3 uAp;          // flecha: ponta
uniform mat3 uAm;
uniform float uAs;         // flecha: escala (0 = sem flecha)
uniform float uDay, uDayIn, uIris;
uniform vec3 uPc, uPn;     // portal: centro e normal
uniform vec4 uBound;
uniform float uT;
uniform vec2 uEnv;
uniform float uBounce;
out vec4 o;

float ring(vec3 p, int i) {
  vec3 l = (p - uRc[i].xyz) * uRm[i];
  float R = uRc[i].w;
  if (i == 0 && uArc < 3.14) {
    l.x = abs(l.x);
    vec2 sc = vec2(sin(uArc), cos(uArc));
    if (sc.y * l.x > sc.x * l.y) return length(vec3(l.xy - sc * R, l.z)) - uRt[i].x;
  }
  vec2 q = vec2(max(abs(length(l.xy) - R) - uRt[i].y, 0.0), l.z);
  return length(q) - uRt[i].x;
}
float arrow(vec3 p) {
  vec3 l = ((p - uAp) * uAm) / uAs;
  float r = length(l.xy);
  float d = length(vec3(l.xy, l.z - clamp(l.z, 0.25, 2.6))) - 0.030;
  d = min(d, max(dot(vec2(r, l.z), vec2(0.958, -0.287)), l.z - 0.40));
  d = min(d, length(vec3(l.xy, l.z - 2.64)) - 0.042);
  float a = atan(l.y, l.x);
  a = mod(a + 1.0472, 2.0944) - 1.0472;
  vec3 v = vec3(r * cos(a), r * sin(a), l.z - 2.24 - r * 1.1);
  vec3 b = abs(v - vec3(0.10, 0.0, 0.0)) - vec3(0.085, 0.004, 0.17);
  d = min(d, (length(max(b, 0.0)) + min(max(b.x, max(b.y, b.z)), 0.0) - 0.005) * 0.62);
  return d * uAs;
}
float map(vec3 p) {
  float d = uS.w > 0.0 ? length(p - uS.xyz) - uS.w : 1e3;
  for (int i = 0; i < uN; i++) d = min(d, ring(p, i));
  if (uAs > 0.0) d = min(d, arrow(p));
  return d;
}
vec3 nrm(vec3 p, float h) {
  vec2 e = vec2(1.0, -1.0) * h;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

float box(vec3 d, vec3 t, vec2 s, float soft) {
  float f = dot(d, t);
  if (f <= 0.0) return 0.0;
  vec3 u = normalize(cross(vec3(0.0, 1.0, 0.01), t)), v = cross(t, u);
  vec2 q = abs(vec2(dot(d, u), dot(d, v)) / f) - s;
  return (1.0 - smoothstep(-soft, soft, q.x)) * (1.0 - smoothstep(-soft, soft, q.y));
}
vec3 studio(vec3 d) {
  float cy = cos(uEnv.x), sy = sin(uEnv.x), cx = cos(uEnv.y), sx = sin(uEnv.y);
  d.xz = mat2(cy, -sy, sy, cy) * d.xz;
  d.yz = mat2(cx, -sx, sx, cx) * d.yz;
  float up = smoothstep(-1.0, 1.0, d.y);
  vec3 c = vec3(0.008) + vec3(0.135, 0.145, 0.19) * pow(up, 2.4);
  c += vec3(0.27, 0.30, 0.46) * exp(-pow((d.y + 0.10) * 6.0, 2.0)) * smoothstep(0.9, -0.7, d.z);
  c += vec3(0.085, 0.06, 0.10) * smoothstep(-0.25, -0.95, d.y);
  c += box(d, normalize(vec3(-0.30, 0.90, 0.32)), vec2(0.95, 0.42), 0.10) * vec3(1.45, 1.46, 1.55);
  c += box(d, normalize(vec3(0.95, 0.06, 0.30)), vec2(0.24, 1.15), 0.07) * vec3(1.25, 0.74, 1.16);
  c += box(d, normalize(vec3(-0.88, -0.10, 0.10)), vec2(0.20, 1.05), 0.07) * vec3(0.46, 0.60, 1.42);
  c += box(d, normalize(vec3(0.25, -0.75, 0.60)), vec2(0.60, 0.10), 0.08) * vec3(0.16, 0.14, 0.20);
  return c;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uT) * 43758.5453); }

vec3 shade(vec3 p, vec3 rd, float t) {
  vec3 n = nrm(p, max(0.0007, 0.5 * t / uFocal)), r = reflect(rd, n), c;
  c = studio(r);
  if (uBounce > 0.5) {
    // uma peça refletida na outra. m = quão perto o raio passou, medido contra a própria
    // superfície de onde ele saiu: assim a borda é suave e o raio rasante não acusa a si mesmo
    float s = 0.05, m = 1.0, sm = s, own = max(dot(r, n), 0.0) + 0.03;
    for (int i = 0; i < 26; i++) {
      float d = map(p + n * 0.01 + r * s), k = d / (s * own);
      if (k < m) { m = k; sm = s; }
      if (d < 0.003 || s > 4.0) break;
      s += max(d, 0.012);
    }
    float w = (1.0 - smoothstep(0.02, 0.45, m)) * smoothstep(0.08, 0.35, dot(n, -rd));
    if (w > 0.0) c = mix(c, studio(reflect(r, nrm(p + r * sm, 0.003))) * 0.8, w);
  }
  c *= mix(0.9, 1.0, pow(1.0 - max(dot(n, -rd), 0.0), 5.0));
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uCenter) / uFocal;
  vec3 ro = vec3(0.0, 0.0, uCz), rd = normalize(vec3(uv, -1.0));

  float day = uDay;
  if (uIris > 0.0) {
    float t = dot(uPc - ro, uPn) / dot(rd, uPn);
    if (t > 0.0) day = mix(uDay, uDayIn, 1.0 - smoothstep(uIris - t / uFocal, uIris + t / uFocal, length(ro + rd * t - uPc)));
  }
  vec2 g = uv - uBound.xy / max(uCz, 0.5);
  float glow = exp(-dot(g, g) * 5.0);
  vec3 col = mix(vec3(0.043, 0.043, 0.047) + glow * vec3(0.040, 0.042, 0.056), vec3(0.945, 0.937, 0.918), day);

  vec3 oc = ro - uBound.xyz;
  float b = dot(oc, rd), h = b * b - dot(oc, oc) + uBound.w * uBound.w;
  if (h > 0.0) {
    float sq = sqrt(h), t = max(-b - sq, 0.02), tEnd = -b + sq;
    float px = 1.2 / uFocal, best = 1e9, tBest = t;
    bool hit = false;
    for (int i = 0; i < 88; i++) {
      float d = map(ro + rd * t), k = d / max(t, 1e-3);
      if (k < best) { best = k; tBest = t; }
      if (d < 0.0005 * t) { hit = true; break; }
      t += d * 0.95;
      if (t > tEnd) break;
    }
    float a = hit ? 1.0 : 1.0 - smoothstep(0.0, px, best);
    if (a > 0.0) { float th = hit ? t : tBest; col = mix(col, shade(ro + rd * th, rd, th), a); }
  }
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.018;
  o = vec4(col, 1.0);
}`;function it(r,n){const t=r.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!n});if(!t)return null;const c=t.getExtension("WEBGL_debug_renderer_info"),i=String(t.getParameter(c?c.UNMASKED_RENDERER_WEBGL:t.RENDERER));if(!n&&/swiftshader|llvmpipe|software|basic render/i.test(i))return null;const l=(a,A)=>{const e=t.createShader(a);return t.shaderSource(e,A),t.compileShader(e),e},d=t.createProgram(),R=l(t.FRAGMENT_SHADER,ct);if(t.attachShader(d,l(t.VERTEX_SHADER,st)),t.attachShader(d,R),t.linkProgram(d),!t.getProgramParameter(d,t.LINK_STATUS))return console.error("Cena 3D:",t.getShaderInfoLog(R)||t.getProgramInfoLog(d)),null;t.useProgram(d),t.bindVertexArray(t.createVertexArray());const h=new Proxy({},{get:(a,A)=>A in a?a[A]:a[A]=t.getUniformLocation(d,A)}),fe=new Float32Array(Ee*4),he=new Float32Array(Ee*9),Ae=new Float32Array(Ee*2);let ie=1;return{canvas:r,resize(a,A,e){ie=e,r.width=Math.max(1,Math.round(a*e)),r.height=Math.max(1,Math.round(A*e)),t.viewport(0,0,r.width,r.height)},draw(a){const A=Math.min(Ee,a.rings.length),e=[];if(a.rings.slice(0,A).forEach((v,P)=>{fe.set([...v.c,v.R],P*4),he.set(v.m,P*9),Ae.set([v.tube,v.band||0],P*2),e.push([v.c,v.R+v.tube+(v.band||0)])}),a.sphere&&e.push([a.sphere,a.sphere[3]]),a.arrow){const v=a.arrow,P=v.m.slice(6);e.push([[0,1,2].map(X=>v.tip[X]+P[X]*1.4*v.s),1.5*v.s])}const G=[0,0,0];if(e.length)for(let v=0;v<3;v++)G[v]=(Math.min(...e.map(([P,X])=>P[v]-X))+Math.max(...e.map(([P,X])=>P[v]+X)))/2;const pe=e.length?Math.max(...e.map(([v,P])=>Math.hypot(v[0]-G[0],v[1]-G[1],v[2]-G[2])+P))+.05:0;t.uniform2f(h.uCenter,a.cx*ie,(a.h-a.cy)*ie),t.uniform1f(h.uFocal,a.focal*ie),t.uniform1f(h.uCz,a.cz),t.uniform1i(h.uN,A),t.uniform4fv(h.uRc,fe),t.uniformMatrix3fv(h.uRm,!1,he),t.uniform2fv(h.uRt,Ae),t.uniform1f(h.uArc,a.arc??4),t.uniform4fv(h.uS,a.sphere||[0,0,0,0]),t.uniform1f(h.uAs,a.arrow?a.arrow.s:0),a.arrow&&(t.uniform3fv(h.uAp,a.arrow.tip),t.uniformMatrix3fv(h.uAm,!1,a.arrow.m));const V=a.portal;t.uniform1f(h.uDay,a.day),t.uniform1f(h.uDayIn,V?V.day:0),t.uniform1f(h.uIris,V?V.r:0),V&&(t.uniform3fv(h.uPc,V.c),t.uniform3fv(h.uPn,V.n)),t.uniform4f(h.uBound,...G,pe),t.uniform1f(h.uT,a.t%600),t.uniform2f(h.uEnv,a.envX,a.envY),t.uniform1f(h.uBounce,a.bounce?1:0),t.drawArrays(t.TRIANGLES,0,3)},onLost(a){r.addEventListener("webglcontextlost",A=>{A.preventDefault(),a()})}}}const at="5511979705089",Qe="4951156585210627",lt="";function ut(r){if(window.fbq)return;const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};window._fbq||(window._fbq=n),n.push=n,n.loaded=!0,n.version="2.0",n.queue=[];const t=document.createElement("script");t.async=!0,t.src="https://connect.facebook.net/en_US/fbevents.js",document.head.appendChild(t),window.fbq("init",r),window.fbq("track","PageView")}const je={Contact:"Contact",Lead:"Lead",ViewContent:"ViewContent"};function Re(r,n={}){try{Qe&&window.fbq&&(je[r]?window.fbq("track",je[r],n):window.fbq("trackCustom",r,n)),lt&&window.gtag}catch{}}function dt(){/(^|\.)alvomkt\.com$/.test(location.hostname)&&(ut(Qe),document.addEventListener("click",r=>{var c,i,l;const n=(i=(c=r.target).closest)==null?void 0:i.call(c,"a[href]");if(!n)return;const t=n.getAttribute("href");t.includes("wa.me/")?Re("Contact",{origem:((l=n.closest("section"))==null?void 0:l.id)||"pagina"}):t.includes("instagram.com/")&&Re("Instagram")}))}function mt(){const r=document.getElementById("resultados");if(!r||!("IntersectionObserver"in window))return;const n=new IntersectionObserver(t=>{t.some(c=>c.isIntersecting)&&(Re("ViewContent",{content_name:"resultados"}),n.disconnect())},{threshold:.15});n.observe(r)}const ue=document.documentElement,$=(r,n=document)=>n.querySelector(r),ne=(r,n=document)=>[...n.querySelectorAll(r)],{PI:re,sin:D,cos:me,min:O,max:ce,abs:_e,floor:Te}=Math,de=(r,n=0,t=1)=>O(t,ce(n,r)),w=(r,n,t)=>r+(n-r)*t,Q=(r,n,t)=>[w(r[0],n[0],t),w(r[1],n[1],t),w(r[2],n[2],t)],x=(r,n,t)=>{const c=de((r-n)/(t-n));return c*c*(3-2*c)},we=(r,n,t)=>de((r-n)/(t-n)),Fe=(r,n)=>{const t=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)t.push(r[i]*n[c*3]+r[i+3]*n[c*3+1]+r[i+6]*n[c*3+2]);return t},H=(r,n=0,t=0)=>{const c=me(r),i=D(r),l=me(n),d=D(n),R=me(t),h=D(t);return Fe(Fe([c,0,-i,0,1,0,i,0,c],[1,0,0,0,l,d,0,-d,l]),[R,h,0,-h,R,0,0,0,1])},Ue=(r,n)=>[0,1,2].map(t=>r[t]*n[0]+r[t+3]*n[1]+r[t+6]*n[2]),be=.215,qe=.325,ke=.347,ft=.042,se=[.622,.646,.67],De=.765,Be=[.798,.818,.838,.858],We=[.55,1,1.45];function Ye(r){var $e;const n=it($(".scene"),r);if(!n)return!1;ue.classList.add("is-live");const t=$(".film"),c=$(".sheet"),i=$(".last"),l=ne(".chapter",t).map(o=>({el:o,in:o.dataset.in.split(" ").map(Number),out:o.dataset.out.split(" ").map(Number),shift:!o.hasAttribute("data-still")})),d=$(".finale"),R=ne(".case",t),h=R.map(o=>$(".shot",o)),fe=R.map(o=>$(".case-copy",o)),he=ne(".services li"),Ae=ne(".steps li"),ie=$(".bar i"),a={services:he.map(o=>$(".slot",o)),people:ne(".photo"),o:$(".o-slot")},A=R.length,e={w:1,h:1,p:0,q:0,t:0,scale:1,mx:0,my:0,tmx:0,tmy:0,hitAt:-9,wasHit:!1,seen:!1,A:{}},G=o=>{const m=o.getBoundingClientRect();return{x:m.left+m.width/2,y:m.top+m.height/2,r:m.width/2}};function pe(){e.w=innerWidth,e.h=n.canvas.clientHeight||innerHeight,e.wide=e.w>860,e.A={services:a.services.map(G),people:a.people.map(G),o:G(a.o)},e.yFilm=t.offsetHeight,e.yLast=i.offsetTop,e.hLast=i.offsetHeight}function V(){pe(),n.resize(e.w,e.h,e.scale)}e.scale=O(devicePixelRatio||1,innerWidth>860?1.5:1.75),V(),addEventListener("resize",V),new ResizeObserver(pe).observe(c),($e=document.fonts)==null||$e.ready.then(pe);const v=()=>de(scrollY/ce(1,e.yFilm-innerHeight)),P=()=>de((scrollY-(e.yLast-innerHeight))/ce(1,e.hLast));e.p=v(),e.q=P(),addEventListener("load",()=>ne("img",t).forEach(o=>{o.loading="eager"}),{once:!0}),ne("[data-go]").forEach(o=>o.addEventListener("click",m=>{m.preventDefault(),scrollTo({top:Number(o.dataset.go)*(e.yFilm-innerHeight),behavior:"smooth"})})),addEventListener("pointermove",o=>{o.pointerType==="mouse"&&(e.tmx=o.clientX/e.w-.5,e.tmy=o.clientY/e.h-.5)},{passive:!0});const X=o=>{const m=(o-ke)/ft;if(m<0)return w(-1,0,1-(1-we(o,qe,ke))**2);const p=O(Te(m),A-1);return p+x(m-p,.3,1)*(p===A-1?1.6:1)},Le=()=>{const{w:o,h:m,wide:p}=e;return p?{x:.31*o,y:.5*m,r:O(.4*m,.235*o)}:{x:.5*o,y:.335*m,r:O(.245*m,.43*o)}},Ie=5,Ne=o=>{const m=Le(),p=x(o,qe,ke),M=x(o,.535,.552);return[w(w(e.w/2,m.x,p),e.w/2,M),w(w(e.h/2,m.y,p),e.h/2,M)]};function Je(o,m,p){for(const g of l){const f=g.in[0]<0?1:x(o,g.in[0],g.in[1]),z=g.out[0]>1?0:x(o,g.out[0],g.out[1]),_=p?0:f*(1-z);g.el.style.visibility=_>.01?"visible":"hidden",g.el.style.opacity=_.toFixed(3),g.el.inert=_<.5,g.shift&&(g.el.style.transform=`translate3d(0, ${((1-f)*46-z*46).toFixed(1)}px, 0)`)}const M=X(o),b=Le(),E=e.h*1.539,L=E/b.r,[j,U]=Ne(o);R.forEach((g,f)=>{const z=_e(M-f),_=1-x(z,.2,.46);fe[f].style.opacity=_.toFixed(3),fe[f].style.transform=`translate3d(0, ${((f-M)*60).toFixed(1)}px, 0)`,g.inert=_<.5,g.style.visibility=z<1.3?"visible":"hidden";const C=L/ce(.05,L+(f-M)*Ie),Z=C>0&&C<3?x(C,.56,.82)*(1-x(C,1.25,1.75)):0,J=b.r*1.62;h[f].style.height=`${J}px`,h[f].style.opacity=Z.toFixed(3),h[f].style.transform=`translate3d(${j}px, ${U}px, 0) translate(-50%, -50%) scale(${O(C,3).toFixed(4)})`}),he.forEach((g,f)=>g.style.setProperty("--on",x(o,se[f]-.012,se[f]+.006).toFixed(3))),Ae.forEach((g,f)=>g.style.setProperty("--on",x(o,Be[f]-.012,Be[f]).toFixed(3)));const s=p?x(m,.46,.62):0;d.style.visibility=p?"visible":"hidden",d.inert=s<.5,d.style.setProperty("--letters",(p?x(m,.34,.52):0).toFixed(3)),d.style.setProperty("--rest",(p?x(m,.6,.74):0).toFixed(3)),ie.style.setProperty("--p",(p?1:o).toFixed(4));const W=c.getBoundingClientRect(),Y=W.top<40;ue.classList.toggle("is-day",Y||o>.303&&o<.755),ue.classList.toggle("is-sheet",Y&&W.bottom>80),ue.classList.toggle("is-moving",o>.008),!e.seen&&o>.34&&(e.seen=!0,Re("ViewContent",{content_name:"resultados"}))}function et(o,m,p,M){const{w:b,h:E,wide:L,A:j}=e,U=E*1.539,s={w:b,h:E,t:p,focal:U,cx:b/2,cy:E/2,cz:7,rings:[],day:0,envX:e.mx*.9,envY:e.my*.5,bounce:L},W=(u,S,y=0)=>[(u-s.cx)/U*(s.cz-y),(s.cy-S)/U*(s.cz-y),y],Y=u=>u/U*s.cz;if(M){const u=x(m,.12,.6),S=j.o,y=Y(S.r),B=w(b+S.r*2.4,S.x,u),T=S.y-D(u*re)*.05*E,N=-(1-u)*7,ee=(1-u)*1.1+e.mx*.35+.1*D(p*.7)*u,K=.11;return s.day=1,s.envX+=.5+(1-u)*2,s.rings.push({c:W(B,T),R:y*(1-K*1.5),tube:y*K,band:y*K*.5,m:H(ee+.18,e.my*.3-.06,N)}),s}if(o<qe){const u=x(o,.07,.165),S=x(o,.15,.19),y=we(o,.268,qe),B=y*y*(3-2*y),T=L?O(.27*b,.415*E):O(.42*b,(E<700?.17:.235)*E),N=x(o,.255,.295),ee=S*(1-N),K=1.56*U/T;s.cz=w(K,0,y**1.7*(2-y**1.7));const ge=L?[.7*b,.5*E]:[.5*b,(E<700?.275:.33)*E];s.cx=w(ge[0],b/2,N),s.cy=w(ge[1],E/2,N);const q=H(-.7*ee+e.mx*.25*(1-B),.2*ee+e.my*.2*(1-B)),F=p-e.hitAt,ae=o>be?Math.exp(-4.2*F):0,te=x(o,.262,.29),le=1-u;for(let I=0;I<3;I++){const Pe=I%2?-1:1,Ce=H(([1.25,.95,.5][I]+.28*D(p*.5+I*2)+o*9)*Pe*le,([.3,.95,-.5][I]+.25*D(p*.42+I))*le),Me=Ue(q,[0,0,-.16*ae*me(22*F-I*1.3)]);s.rings.push({c:Me,R:We[I]+te*[0,.15,.4][I],tube:[.062,.066,.072][I],band:.05*u,m:Fe(q,Ce)})}const k=.23*(1-te)*(1+.05*D(p*1.6)*le);k>.002&&(s.sphere=[...Ue(q,[0,0,-.1*ae*me(22*F)]),k]);const oe=we(o,.178,be),Se=x(o,.266,.318);if(oe>0){const I=(1-oe)**1.25*11-Se*15,Pe=o>be?.05*Math.exp(-5*F)*D(46*F):0,Ce=Fe(q,H(Pe,-.04+Pe*.6,o*30*(1-oe)-Se*6)),Me=Ce.slice(6);s.arrow={tip:[0,1,2].map(rt=>Me[rt]*(I+.12)),m:Ce,s:.95}}s.portal={c:[0,0,0],n:q.slice(6),r:te*(We[0]+.01),day:1};const ot=Le(),nt=U/ot.r;return te>.5&&s.rings.push({c:[0,0,-(nt+Ie)],R:1,tube:.05,band:.03,m:H(.5,.2)}),s.envX+=o*5,s}if(o<.552){const u=X(o),S=Le();s.day=1,s.cz=U/S.r,[s.cx,s.cy]=Ne(o);for(let y=ce(0,Te(u)-1);y<A&&s.rings.length<4;y++){const B=(u-y)*Ie,T=de(y-u,-1,1),N=y%2?-1:1;B>s.cz-.05||s.rings.push({c:[0,0,B],R:1,tube:.05,band:.03,m:H(N*.5*T+e.mx*.3+.05*D(p*.8+y),.2*T+e.my*.25,0)})}return s.envX+=o*5,s}if(o<De){const u=x(o,.7,.728),S=we(o,.712,De)**2.2;s.day=1;const y=j.services.map(q=>({...q,c:W(q.x,q.y),R:Y(q.r)}));y.forEach((q,F)=>{const ae=x(o,.552+F*.008,.6+F*.008),te=re*x(o,se[F]-.008,se[F]+.024),le=1*ae*(F===1?1-u:1)+(1-ae)*2.4;let k=Q([0,0,-46],q.c,ae),oe=q.R;F===1?(k=Q(k,[0,0,0],u),k[2]=w(k[2],s.cz,S)):k=Q(k,[k[0]+(L?(F-1)*9:-9),k[1],2],u);const Se=L?H(le+te,.08,0):H(.12,le+te,0);s.rings.push({c:k,R:oe,tube:oe*.075,band:oe*.035,m:Se})});const B=s.rings[1];s.portal={c:B.c,n:B.m.slice(6),r:B.R*x(o,.716,.738)*1,day:0};const T=(o-se[0])/(se[1]-se[0]),N=de(Te(T),0,1),ee=T-N,K=y[N].c,ge=y[N+1].c;return T>-2.5&&T<5&&(s.sphere=[w(K[0],ge[0],ee),w(K[1],ge[1],ee)+(L?.1*D(T*re)*y[0].R:0),0,y[0].R*.27]),s.envX+=o*5,s}const g=L?{x:.275*b,y:.5*E,r:O(.31*E,.185*b)}:{x:.5*b,y:.255*E,r:O(.145*E,.29*b)},f=x(o,.886,.935),z=Y(g.r),_=W(g.x,g.y),C=Be.reduce((u,S)=>u+x(o,S-.016,S+.001),0)/4,[Z,J]=j.people,He=f*re*2;if(C>.004){const u=w(z,Y(Z.r)*1.075,f);s.arc=C>=.999?4:C*re,s.rings.push({c:Q(_,W(Z.x,Z.y),f),R:u,tube:w(z*.07,u*.036,f),band:C>=.999?w(z*.03,u*.015,f):0,m:H(He+e.mx*.3,e.my*.25,C>=.999?0:-C*re)})}if(f>0){const u=w(z,Y(J.r)*1.075,f);s.rings.push({c:Q(_,W(J.x,J.y),f),R:u,tube:w(z*.07,u*.036,f),band:u*.015,m:H(-He+e.mx*.3,e.my*.25)})}const tt=1-(1-we(o,De,.785))**3,Ge=x(o,.862,.88),Xe=C*2*re;let xe=Q([0,0,-60],[_[0]+D(Xe)*z,_[1]+me(Xe)*z,0],tt);return xe=Q(xe,_,Ge),xe=Q(xe,W((Z.x+J.x)/2,(Z.y+J.y)/2),f),s.sphere=[...xe,w(w(z*.15,z*.24,Ge),Y(L?.018*b:.026*b),f)],s.envX+=o*5,s}let ze=0,ve=0,ye=0;function Oe(o){if(ye=0,document.hidden)return;const m=ze?o-ze:16,p=O(.05,m/1e3);ze=o,e.t+=p,m>27?ve+=m>120?6:1:ve=ce(0,ve-.5),ve>18&&e.scale>.4&&(e.scale=ce(.4,e.scale*.82),ve=0,n.resize(e.w,e.h,e.scale));const M=v(),b=P(),E=1-Math.exp(-p*5.5);e.p=_e(M-e.p)<4e-5?M:e.p+(M-e.p)*E,e.q=_e(b-e.q)<2e-4?b:e.q+(b-e.q)*E,e.mx+=(e.tmx-e.mx)*(1-Math.exp(-p*3)),e.my+=(e.tmy-e.my)*(1-Math.exp(-p*3)),e.p>be!==e.wasHit&&(e.wasHit=e.p>be,e.wasHit&&(e.hitAt=e.t));const L=c.getBoundingClientRect(),j=L.top<=0&&L.bottom<=e.h*1.05;Je(e.p,e.q,j),(L.top>0||j)&&n.draw(et(e.p,e.q,e.t,j)),ue.classList.add("is-ready"),ye=requestAnimationFrame(Oe)}const Ve=()=>{!ye&&!document.hidden&&(ze=0,ye=requestAnimationFrame(Oe))};return document.addEventListener("visibilitychange",Ve),n.onLost(()=>{cancelAnimationFrame(ye),ue.classList.remove("is-live","is-ready","is-day")}),Ve(),!0}function ht(){const r=document.getElementById("viewer"),n=r.querySelector(".viewer-body"),t=c=>{n.replaceChildren(c),r.showModal(),document.documentElement.classList.add("no-scroll")};document.addEventListener("click",c=>{const i=c.target.closest("[data-proof]"),l=c.target.closest("[data-ig]");if(i){const d=new Image;d.src=i.dataset.proof,d.alt=i.dataset.alt,t(d)}else if(l){const d=document.createElement("iframe");d.src=`https://www.instagram.com/reel/${l.dataset.ig}/embed/`,d.title=l.querySelector("b").textContent,d.allow="autoplay; encrypted-media; picture-in-picture",t(d)}else(c.target===r||c.target===n||c.target.closest(".viewer-close"))&&r.close()}),r.addEventListener("close",()=>{n.replaceChildren(),document.documentElement.classList.remove("no-scroll")})}function pt(){const r=document.getElementById("leadForm"),n=r.querySelector(".form-error");r.addEventListener("input",t=>{var c;(c=t.target.closest(".field"))==null||c.classList.remove("is-invalid"),n.hidden=!0}),r.addEventListener("submit",t=>{t.preventDefault();const c=[...r.elements].filter(R=>R.name),i=c.filter(R=>!R.value.trim());if(c.forEach(R=>R.closest(".field").classList.toggle("is-invalid",i.includes(R))),n.hidden=!i.length,i.length)return i[0].focus();const l=Object.fromEntries(new FormData(r));Re("Lead",{objetivo:l.objetivo});const d=["Olá, Grupo Alvo!","Quero crescer meu negócio.","","*Meus dados:*",`• Nome: ${l.nome}`,`• WhatsApp: ${l.whatsapp}`,`• Objetivo: ${l.objetivo}`,"","Aguardo o contato!"].join(`
`);window.open(`https://wa.me/${at}?text=${encodeURIComponent(d)}`,"_blank","noopener")})}dt();ht();pt();const Ze="alvo-movimento",vt=()=>{try{return localStorage.getItem(Ze)}catch{return null}},Ke=vt()==="1"||/[?&]movimento=1/.test(location.search),yt=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!((Ke||!yt)&&Ye(Ke))){mt();const r=document.querySelector(".motion");window.WebGL2RenderingContext&&(r.hidden=!1,r.addEventListener("click",()=>{try{localStorage.setItem(Ze,"1")}catch{}r.hidden=!0,scrollTo(0,0),Ye(!0)}))}
