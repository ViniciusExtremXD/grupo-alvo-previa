(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const u of s)if(u.type==="childList")for(const c of u.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&i(c)}).observe(document,{childList:!0,subtree:!0});function e(s){const u={};return s.integrity&&(u.integrity=s.integrity),s.referrerPolicy&&(u.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?u.credentials="include":s.crossOrigin==="anonymous"?u.credentials="omit":u.credentials="same-origin",u}function i(s){if(s.ep)return;s.ep=!0;const u=e(s);fetch(s.href,u)}})();const be=5,rt=`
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
}`;function st(o,r){const e=o.getExtension("WEBGL_debug_renderer_info");return r||!/swiftshader|llvmpipe|software|basic render/i.test(String(o.getParameter(e?e.UNMASKED_RENDERER_WEBGL:o.RENDERER)))}const vt=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,yt=`#version 300 es
precision highp float;
#define MAXR ${be}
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

${rt}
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
}`;function xt(o,r){const e=o.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!r});if(!e||!st(e,r))return null;const i=(m,P)=>{const g=e.createShader(m);return e.shaderSource(g,P),e.compileShader(g),g},s=e.createProgram(),u=i(e.FRAGMENT_SHADER,yt);if(e.attachShader(s,i(e.VERTEX_SHADER,vt)),e.attachShader(s,u),e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))return console.error("Cena 3D:",e.getShaderInfoLog(u)||e.getProgramInfoLog(s)),null;e.useProgram(s),e.bindVertexArray(e.createVertexArray());const c=new Proxy({},{get:(m,P)=>P in m?m[P]:m[P]=e.getUniformLocation(s,P)}),h=new Float32Array(be*4),w=new Float32Array(be*9),z=new Float32Array(be*2);let E=1;return{canvas:o,resize(m,P,g){E=g,o.width=Math.max(1,Math.round(m*g)),o.height=Math.max(1,Math.round(P*g)),e.viewport(0,0,o.width,o.height)},draw(m){const P=Math.min(be,m.rings.length),g=[];if(m.rings.slice(0,P).forEach((a,R)=>{h.set([...a.c,a.R],R*4),w.set(a.m,R*9),z.set([a.tube,a.band||0],R*2),g.push([a.c,a.R+a.tube+(a.band||0)])}),m.sphere&&g.push([m.sphere,m.sphere[3]]),m.arrow){const a=m.arrow,R=a.m.slice(6);g.push([[0,1,2].map(L=>a.tip[L]+R[L]*1.4*a.s),1.5*a.s])}const t=[0,0,0];if(g.length)for(let a=0;a<3;a++)t[a]=(Math.min(...g.map(([R,L])=>R[a]-L))+Math.max(...g.map(([R,L])=>R[a]+L)))/2;const l=g.length?Math.max(...g.map(([a,R])=>Math.hypot(a[0]-t[0],a[1]-t[1],a[2]-t[2])+R))+.05:0;e.uniform2f(c.uCenter,m.cx*E,(m.h-m.cy)*E),e.uniform1f(c.uFocal,m.focal*E),e.uniform1f(c.uCz,m.cz),e.uniform1i(c.uN,P),e.uniform4fv(c.uRc,h),e.uniformMatrix3fv(c.uRm,!1,w),e.uniform2fv(c.uRt,z),e.uniform1f(c.uArc,m.arc??4),e.uniform4fv(c.uS,m.sphere||[0,0,0,0]),e.uniform1f(c.uAs,m.arrow?m.arrow.s:0),m.arrow&&(e.uniform3fv(c.uAp,m.arrow.tip),e.uniformMatrix3fv(c.uAm,!1,m.arrow.m));const p=m.portal;e.uniform1f(c.uDay,m.day),e.uniform1f(c.uDayIn,p?p.day:0),e.uniform1f(c.uIris,p?p.r:0),p&&(e.uniform3fv(c.uPc,p.c),e.uniform3fv(c.uPn,p.n)),e.uniform4f(c.uBound,...t,l),e.uniform1f(c.uT,m.t%600),e.uniform2f(c.uEnv,m.envX,m.envY),e.uniform1f(c.uBounce,m.bounce?1:0),e.drawArrays(e.TRIANGLES,0,3)},onLost(m){o.addEventListener("webglcontextlost",P=>{P.preventDefault(),m()})}}}const gt=`
uniform vec2 uView, uCenter;  // tela e centro da cena, em px
uniform float uFocal, uCz;
vec4 project(vec3 p) {
  float w = uCz - p.z;
  return vec4((uFocal * p.x + (uCenter.x - uView.x * 0.5) * w) / (uView.x * 0.5),
              (uFocal * p.y + (uView.y * 0.5 - uCenter.y) * w) / (uView.y * 0.5),
              w * 1.0004 - 0.04, w);
}`,wt=`#version 300 es
precision highp float;
layout(location = 0) in vec3 a;
layout(location = 1) in vec3 b;
uniform int uKind;         // 0 anel, 1 malha comum
uniform vec3 uC;
uniform mat3 uM;
uniform vec4 uShape;       // anel: raio, tubo, faixa, meia abertura · malha: escala
${gt}
out vec3 vN, vP;
void main() {
  vec3 l, n;
  if (uKind == 0) {
    float u = a.x * uShape.w;
    vec3 d = vec3(sin(u), cos(u), 0.0);
    float cv = cos(a.y), sv = sin(a.y);
    l = d * (uShape.x + a.z * uShape.z + cv * uShape.y) + vec3(0.0, 0.0, sv * uShape.y);
    n = d * cv + vec3(0.0, 0.0, sv);
  } else { l = a * uShape.x; n = b; }
  vP = uC + uM * l;
  vN = uM * n;
  gl_Position = project(vP);
}`,bt=`#version 300 es
precision highp float;
in vec3 vN, vP;
uniform float uCz;
uniform vec2 uEnv;
out vec4 o;
${rt}
void main() {
  vec3 rd = normalize(vP - vec3(0.0, 0.0, uCz)), n = normalize(vN);
  if (dot(n, rd) > 0.0) n = -n;
  vec3 c = studio(reflect(rd, n)) * mix(0.9, 1.0, pow(1.0 - max(dot(n, -rd), 0.0), 5.0));
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  o = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,Et=`#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 1.0, 1.0); }`,Rt=`#version 300 es
precision highp float;
uniform vec2 uView, uCenter;
uniform float uFocal, uCz, uDpr, uDay, uDayIn, uIris;
uniform vec3 uPc, uPn;
out vec4 o;
void main() {
  vec2 px = gl_FragCoord.xy / uDpr, uv = vec2(px.x - uCenter.x, px.y - (uView.y - uCenter.y)) / uFocal;
  float day = uDay;
  if (uIris > 0.0) {
    vec3 ro = vec3(0.0, 0.0, uCz), rd = vec3(uv, -1.0);
    float t = dot(uPc - ro, uPn) / dot(rd, uPn);
    if (t > 0.0) day = mix(uDay, uDayIn, 1.0 - smoothstep(uIris - t / uFocal, uIris + t / uFocal, length(ro + rd * t - uPc)));
  }
  vec3 c = mix(vec3(0.043, 0.043, 0.047) + exp(-dot(uv, uv) * 7.0) * vec3(0.032, 0.034, 0.046), vec3(0.945, 0.937, 0.918), day);
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.014;
  o = vec4(c, 1.0);
}`,ce=Math.PI;function At(o=112,r=9){const e=[],i=[],s=r*2;for(let u=0;u<=o;u++)for(const c of[1,-1])for(let h=0;h<r;h++)e.push(u/o*2-1,(c===1?-ce/2:ce/2)+h/(r-1)*ce,c,0,0,0);for(let u=0;u<o;u++)for(let c=0;c<s;c++){const h=u*s+c,w=u*s+(c+1)%s;i.push(h,h+s,w,w,h+s,w+s)}return{v:e,idx:i}}function ct(o=40,r=24,e=1,i=[0,0,0]){const s=[],u=[];for(let c=0;c<=r;c++)for(let h=0;h<=o;h++){const w=c/r*ce,z=h/o*2*ce,E=[Math.sin(w)*Math.cos(z),Math.cos(w),Math.sin(w)*Math.sin(z)];s.push(E[0]*e+i[0],E[1]*e+i[1],E[2]*e+i[2],...E)}for(let c=0;c<r;c++)for(let h=0;h<o;h++){const w=c*(o+1)+h,z=w+o+1;u.push(w,z,w+1,w+1,z,z+1)}return{v:s,idx:u}}function Pt(){const o=[],r=[],e=()=>o.length/6,i=(c,h,w,z,E=16)=>{const m=e(),P=(h-z)/(w-c),g=1/Math.hypot(1,P);for(let t=0;t<=E;t++){const l=t/E*2*ce,p=Math.cos(l),a=Math.sin(l);o.push(p*h,a*h,c,p*g,a*g,P*g,p*z,a*z,w,p*g,a*g,P*g)}for(let t=0;t<E;t++){const l=m+t*2;r.push(l,l+1,l+2,l+2,l+1,l+3)}};i(0,1e-4,.4,.12),i(.4,.12,.42,.03),i(.3,.03,2.62,.03);for(let c=0;c<3;c++){const h=c/3*2*ce,w=Math.cos(h),z=Math.sin(h),E=e(),m=[-z,w,.12];for(const[P,g]of[[.02,2.08],[.185,2.26],[.185,2.6],[.02,2.42]])o.push(w*P,z*P,g,...m);r.push(E,E+1,E+2,E,E+2,E+3)}const s=ct(14,10,.042,[0,0,2.64]),u=e();return o.push(...s.v),r.push(...s.idx.map(c=>c+u)),{v:o,idx:r}}function Qe(o,r){const e=o.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!r});if(!e||!st(e,r))return null;const i=(l,p)=>{const a=e.createProgram();for(const[L,ie]of[[e.VERTEX_SHADER,l],[e.FRAGMENT_SHADER,p]]){const X=e.createShader(L);e.shaderSource(X,ie),e.compileShader(X),e.attachShader(a,X),e.getShaderParameter(X,e.COMPILE_STATUS)||console.error("Cena leve:",e.getShaderInfoLog(X))}e.linkProgram(a);const R={};return{p:a,ok:e.getProgramParameter(a,e.LINK_STATUS),u:L=>L in R?R[L]:R[L]=e.getUniformLocation(a,L)}},s=i(wt,bt),u=i(Et,Rt);if(!s.ok||!u.ok)return null;const c=({v:l,idx:p})=>{const a=e.createVertexArray();e.bindVertexArray(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(l),e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(p),e.STATIC_DRAW);for(const R of[0,1])e.enableVertexAttribArray(R),e.vertexAttribPointer(R,3,e.FLOAT,!1,24,R*12);return{vao:a,n:p.length}},h=c(At()),w=c(ct()),z=c(Pt()),E=e.createVertexArray(),m=[1,0,0,0,1,0,0,0,1];let P=1;const g=(l,p)=>{e.useProgram(l.p),e.uniform2f(l.u("uView"),p.w,p.h),e.uniform2f(l.u("uCenter"),p.cx,p.cy),e.uniform1f(l.u("uFocal"),p.focal),e.uniform1f(l.u("uCz"),p.cz)},t=(l,p,a,R,L)=>{e.bindVertexArray(l.vao),e.uniform1i(s.u("uKind"),p),e.uniform3fv(s.u("uC"),a),e.uniformMatrix3fv(s.u("uM"),!1,R),e.uniform4fv(s.u("uShape"),L),e.drawElements(e.TRIANGLES,l.n,e.UNSIGNED_SHORT,0)};return{canvas:o,lite:!0,resize(l,p,a){P=a,o.width=Math.max(1,Math.round(l*a)),o.height=Math.max(1,Math.round(p*a)),e.viewport(0,0,o.width,o.height)},draw(l){e.clear(e.DEPTH_BUFFER_BIT),e.disable(e.DEPTH_TEST),g(u,l);const p=l.portal;e.uniform1f(u.u("uDpr"),P),e.uniform1f(u.u("uDay"),l.day),e.uniform1f(u.u("uDayIn"),p?p.day:0),e.uniform1f(u.u("uIris"),p?p.r:0),p&&(e.uniform3fv(u.u("uPc"),p.c),e.uniform3fv(u.u("uPn"),p.n)),e.bindVertexArray(E),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),g(s,l),e.uniform2f(s.u("uEnv"),l.envX,l.envY),l.rings.slice(0,be).forEach((a,R)=>{const L=R===0&&(l.arc??4)<ce,ie=L?l.arc:ce;if(t(h,0,a.c,a.m,[a.R,a.tube,a.band||0,ie]),L)for(const X of[1,-1]){const ae=Math.sin(ie*X)*a.R,qe=Math.cos(ie*X)*a.R,ye=a.m;t(w,1,[0,1,2].map(xe=>a.c[xe]+ye[xe]*ae+ye[xe+3]*qe),m,[a.tube,0,0,0])}}),l.sphere&&t(w,1,l.sphere.slice(0,3),m,[l.sphere[3],0,0,0]),l.arrow&&t(z,1,l.arrow.tip,l.arrow.m,[l.arrow.s,0,0,0])},onLost(l){o.addEventListener("webglcontextlost",p=>{p.preventDefault(),l()})}}}const St="5511979705089",it="4951156585210627",Ct="";function Mt(o){if(window.fbq)return;const r=window.fbq=function(){r.callMethod?r.callMethod.apply(r,arguments):r.queue.push(arguments)};window._fbq||(window._fbq=r),r.push=r,r.loaded=!0,r.version="2.0",r.queue=[];const e=document.createElement("script");e.async=!0,e.src="https://connect.facebook.net/en_US/fbevents.js",document.head.appendChild(e),window.fbq("init",o),window.fbq("track","PageView")}const Je={Contact:"Contact",Lead:"Lead",ViewContent:"ViewContent"};function ze(o,r={}){try{it&&window.fbq&&(Je[o]?window.fbq("track",Je[o],r):window.fbq("trackCustom",o,r)),Ct&&window.gtag}catch{}}function Lt(){/(^|\.)alvomkt\.com$/.test(location.hostname)&&(Mt(it),document.addEventListener("click",o=>{var i,s,u;const r=(s=(i=o.target).closest)==null?void 0:s.call(i,"a[href]");if(!r)return;const e=r.getAttribute("href");e.includes("wa.me/")?ze("Contact",{origem:((u=r.closest("section"))==null?void 0:u.id)||"pagina"}):e.includes("instagram.com/")&&ze("Instagram")}))}function zt(){const o=document.getElementById("resultados");if(!o||!("IntersectionObserver"in window))return;const r=new IntersectionObserver(e=>{e.some(i=>i.isIntersecting)&&(ze("ViewContent",{content_name:"resultados"}),r.disconnect())},{threshold:.15});r.observe(o)}const de=document.documentElement,K=(o,r=document)=>r.querySelector(o),me=(o,r=document)=>[...r.querySelectorAll(o)],{PI:he,sin:k,cos:Ee,min:Q,max:oe,abs:$e,floor:ke}=Math,ve=(o,r=0,e=1)=>Q(e,oe(r,o)),M=(o,r,e)=>o+(r-o)*e,ee=(o,r,e)=>[M(o[0],r[0],e),M(o[1],r[1],e),M(o[2],r[2],e)],x=(o,r,e)=>{const i=ve((o-r)/(e-r));return i*i*(3-2*i)},Ce=(o,r,e)=>ve((o-r)/(e-r)),Ve=(o,r)=>{const e=[];for(let i=0;i<3;i++)for(let s=0;s<3;s++)e.push(o[s]*r[i*3]+o[s+3]*r[i*3+1]+o[s+6]*r[i*3+2]);return e},te=(o,r=0,e=0)=>{const i=Ee(o),s=k(o),u=Ee(r),c=k(r),h=Ee(e),w=k(e);return Ve(Ve([i,0,-s,0,1,0,s,0,i],[1,0,0,0,u,c,0,-c,u]),[h,w,0,-w,h,0,0,0,1])},Ze=(o,r)=>[0,1,2].map(e=>o[e]*r[0]+o[e+3]*r[1]+o[e+6]*r[2]),Me=.215,De=.325,Oe=.347,Ft=.042,pe=[.622,.646,.67],Ge=.765,Le=[.798,.818,.838,.858],et=[.55,1,1.45],He=[[.075,32],[.178,62],[.215,20],[.262,48],[.347,48],[.389,52],[.431,52],[.473,46],[.54,6],[.6,30],[.7,70],[.766,38],[.782,22],[.862,150],[.945,48],[1,30]],at=He.reduce((o,r)=>o+r[1],0),tt=o=>{let r=o*at,e=0;for(const[i,s]of He){if(r<=s)return e+(i-e)*(r/s);r-=s,e=i}return 1},It=o=>{let r=0,e=0;for(const[i,s]of He){if(o<=i)return(r+s*((o-e)/(i-e)))/at;r+=s,e=i}return 1};function ot(o){var Ye;let e=(innerWidth<=860||matchMedia("(pointer: coarse)").matches?Qe:xt)(K(".scene"),o);if(!e)return!1;de.classList.add("is-live");const i=K(".film"),s=K(".sheet"),u=K(".last"),c=me(".chapter",i).map(n=>({el:n,still:n.hasAttribute("data-still"),wide:[n.dataset.in,n.dataset.out].map(f=>f.split(" ").map(Number)),phone:[n.dataset.inM||n.dataset.in,n.dataset.outM||n.dataset.out].map(f=>f.split(" ").map(Number))})),h=K(".finale"),w=me(".case",i),z=K("#topo .actions"),E=me(".services li"),m=me(".steps li"),P=K(".bar i"),g={services:E.map(n=>K(".slot",n)),people:me(".photo"),o:K(".o-slot")},t={w:1,h:1,p:0,q:0,t:0,scale:1,mx:0,my:0,tmx:0,tmy:0,hitAt:-9,wasHit:!1,seen:!1,A:{},cases:[]},l=n=>{const f=n.getBoundingClientRect();return{x:f.left+f.width/2,y:f.top+f.height/2,r:f.width/2}};function p(){t.w=innerWidth,t.h=e.canvas.clientHeight||innerHeight,t.wide=t.w>860,t.A={services:g.services.map(l),people:g.people.map(l),o:l(g.o)},t.yFilm=i.offsetHeight,t.yLast=u.offsetTop,t.hLast=u.offsetHeight,t.heroEnd=t.p<.02||!t.heroEnd?z.getBoundingClientRect().bottom:t.heroEnd,t.listEnd=E[E.length-1].getBoundingClientRect().bottom,t.cases=w.filter(f=>t.wide||!f.classList.contains("desk")).map(f=>({el:f,shot:K(".shot",f),copy:K(".case-copy",f)})),w.forEach(f=>{f.style.visibility="hidden"});const n=ae();de.style.setProperty("--ring",`${n.r}px`),de.style.setProperty("--ring-y",`${n.y}px`),t.cases.forEach(f=>{f.shot.style.height=`${n.r*1.62}px`})}let a="";function R(){p();const n=`${t.w}x${t.h}`;n!==a&&(a=n,e.resize(t.w,t.h,t.scale))}const L=()=>ve(scrollY/oe(1,t.yFilm-t.h)),ie=()=>ve((scrollY-(t.yLast-t.h))/oe(1,t.hLast));me("[data-go]").forEach(n=>n.addEventListener("click",f=>{f.preventDefault();const v=Number(n.dataset.go);scrollTo({top:(t.wide?v:It(v))*(t.yFilm-t.h),behavior:"smooth"})})),addEventListener("pointermove",n=>{n.pointerType==="mouse"&&(t.tmx=n.clientX/t.w-.5,t.tmy=n.clientY/t.h-.5)},{passive:!0});const X=n=>{const f=(n-Oe)/Ft;if(f<0)return M(-1,0,1-(1-Ce(n,De,Oe))**2);const v=t.cases.length-1,F=Q(ke(f),v);return F+x(f-F,.3,1)*(F===v?1.6:1)},ae=()=>{const{w:n,h:f,wide:v}=t;return v?{x:.31*n,y:.5*f,r:Q(.4*f,.235*n)}:qe(n,f)},qe=(n,f)=>{const v=Q(.27*f,.425*n);return{x:.5*n,y:oe(.47*f,178+v*1.07),r:v}},ye=5,xe=n=>{const f=ae(),v=x(n,De,Oe),F=x(n,.535,.552);return[M(M(t.w/2,f.x,v),t.w/2,F),M(M(t.h/2,f.y,v),t.h/2,F)]};t.scale=Q(devicePixelRatio||1,e.lite?2:1.5),R(),addEventListener("resize",R),new ResizeObserver(p).observe(s),(Ye=document.fonts)==null||Ye.ready.then(p),t.raw=L(),t.p=t.wide?t.raw:tt(t.raw),t.q=ie(),t.wide&&addEventListener("load",()=>me("img",i).forEach(n=>{n.loading="eager"}),{once:!0});function lt(n,f,v){const{wide:F}=t;for(const A of c){const[S,V]=F?A.wide:A.phone,T=S[0]<0?1:x(n,S[0],S[1]),O=V[0]>1?0:x(n,V[0],V[1]),G=v?0:T*(1-O);A.el.style.visibility=G>.01?"visible":"hidden",A.el.style.opacity=G.toFixed(3),A.el.inert=G<.5,A.still||(A.el.style.transform=`translate3d(0, ${((1-T-O)*(F?46:22)).toFixed(1)}px, 0)`)}const C=X(n),I=ae(),D=t.h*1.539,J=D/I.r,[ne,d]=xe(n);t.cases.forEach(({el:A,shot:S,copy:V},T)=>{const O=$e(C-T),G=1-(F?x(O,.2,.46):x(O,.12,.34));if(A.inert=G<.5,A.style.visibility=O<(F?1.3:.4)?"visible":"hidden",V.style.opacity=G.toFixed(3),!F){V.style.transform=`scale(${ve(1+(C-T)*.5,.6,1.4).toFixed(4)})`;return}V.style.transform=`translate3d(0, ${((T-C)*60).toFixed(1)}px, 0)`;const ue=J/oe(.05,J+(T-C)*ye),Be=ue>0&&ue<3?x(ue,.56,.82)*(1-x(ue,1.25,1.75)):0;S.style.opacity=Be.toFixed(3),S.style.transform=`translate3d(${ne}px, ${d}px, 0) translate(-50%, -50%) scale(${Q(ue,3).toFixed(4)})`}),E.forEach((A,S)=>A.style.setProperty("--on",x(n,pe[S]-.012,pe[S]+.006).toFixed(3))),m.forEach((A,S)=>{const V=Le[S]-.017,T=S<3?Le[S+1]-.017:9;A.style.setProperty("--on",(F?x(n,Le[S]-.012,Le[S]):x(n,V,V+.005)*(1-x(n,T-.005,T))).toFixed(3))});const re=v?x(f,.46,.62):0;h.style.visibility=v?"visible":"hidden",h.inert=re<.5,h.style.setProperty("--letters",(v?x(f,.34,.52):0).toFixed(3)),h.style.setProperty("--rest",(v?x(f,.6,.74):0).toFixed(3)),P.style.setProperty("--p",(v?1:n).toFixed(4));const Z=s.getBoundingClientRect(),we=Z.top<40;de.classList.toggle("is-day",we||n>.303&&n<(F?.755:.744)),de.classList.toggle("is-sheet",we&&Z.bottom>80),de.classList.toggle("is-moving",n>.008),!t.seen&&n>.34&&(t.seen=!0,ze("ViewContent",{content_name:"resultados"}))}function dt(n,f,v,F){const{w:C,h:I,wide:D,A:J}=t,ne=I*1.539,d={w:C,h:I,t:v,focal:ne,cx:C/2,cy:I/2,cz:7,rings:[],day:0,envX:t.mx*.9,envY:t.my*.5,bounce:D},re=(y,q,b=0)=>[(y-d.cx)/ne*(d.cz-b),(d.cy-q)/ne*(d.cz-b),b],Z=y=>y/ne*d.cz;if(F){const y=x(f,.12,.6),q=J.o,b=Z(q.r),j=M(C+q.r*2.4,q.x,y),N=q.y-k(y*he)*.05*I,Y=-(1-y)*7,H=(1-y)*1.1+t.mx*.35+.1*k(v*.7)*y,le=.11;return d.day=1,d.envX+=.5+(1-y)*2,d.rings.push({c:re(j,N),R:b*(1-le*1.5),tube:b*le,band:b*le*.5,m:te(H+.18,t.my*.3-.06,Y)}),d}if(n<De){const y=x(n,.07,.165),q=x(n,.15,.19),b=Ce(n,.268,De),j=b*b*(3-2*b),N=D?Q(.27*C,.415*I):Q(.4*C,.225*I),Y=x(n,.255,.295),H=q*(1-Y),le=1.56*ne/N;d.cz=M(le,0,b**1.7*(2-b**1.7));const Pe=D?[.7*C,.5*I]:[.5*C,M(oe(t.heroEnd+N*1.12,.7*I),oe(.6*I,264+N),x(n,.055,.12))];d.cx=M(Pe[0],C/2,Y),d.cy=M(Pe[1],I/2,Y);const B=te(-.7*H+t.mx*.25*(1-j),.2*H+t.my*.2*(1-j)),_=v-t.hitAt,W=n>Me?Math.exp(-4.2*_):0,se=x(n,.262,.29),Se=1-y;for(let $=0;$<3;$++){const Te=$%2?-1:1,_e=te(([1.25,.95,.5][$]+.28*k(v*.5+$*2)+n*9)*Te*Se,([.3,.95,-.5][$]+.25*k(v*.42+$))*Se),Ne=Ze(B,[0,0,-.16*W*Ee(22*_-$*1.3)]);d.rings.push({c:Ne,R:et[$]+se*[0,.15,.4][$],tube:[.062,.066,.072][$],band:.05*y,m:Ve(B,_e)})}const U=.23*(1-se)*(1+.05*k(v*1.6)*Se);U>.002&&(d.sphere=[...Ze(B,[0,0,-.1*W*Ee(22*_)]),U]);const fe=Ce(n,.178,Me),Ie=x(n,.266,.318);if(fe>0){const $=(1-fe)**1.25*11-Ie*15,Te=n>Me?.05*Math.exp(-5*_)*k(46*_):0,_e=Ve(B,te(Te,-.04+Te*.6,n*30*(1-fe)-Ie*6)),Ne=_e.slice(6);d.arrow={tip:[0,1,2].map(pt=>Ne[pt]*($+.12)),m:_e,s:.95}}d.portal={c:[0,0,0],n:B.slice(6),r:se*(et[0]+.01),day:1};const mt=ae(),ht=ne/mt.r;return se>.5&&D&&d.rings.push({c:[0,0,-(ht+ye)],R:1,tube:.05,band:.03,m:te(.5,.2)}),d.envX+=n*5,d}if(n<.552){const y=X(n),q=ae();d.day=1,d.cz=ne/q.r,[d.cx,d.cy]=xe(n);for(let b=oe(0,ke(y)-1);b<t.cases.length&&d.rings.length<4;b++){const j=(y-b)*ye,N=ve(b-y,-1,1),Y=b%2?-1:1,H=D?1:(1-x(b-y,.25,.8))*(1+3.2*x(y-b,.22,.75));j>d.cz-.05||H<.01||d.rings.push({c:[0,0,j],R:H,tube:.05*H,band:.03*H,m:te(Y*.5*N+t.mx*.3+.05*k(v*.8+b),.2*N+t.my*.25,0)})}return d.envX+=n*5,d}if(n<Ge){const y=x(n,.7,.728),q=Ce(n,.712,Ge)**2.2;if(d.day=1,!D){const B=x(n,.552,.602),_=Z(.36*C),W=ee(ee([0,0,-46],re(.5*C,oe(.985*I,t.listEnd+.36*C)),B),[0,0,0],y);W[2]=M(W[2],d.cz,q);const se=te((.45+.25*k(v*.5)+(n-.65)*6)*(1-y),.35*(1-y));return d.rings.push({c:W,R:_,tube:_*.075,band:_*.035,m:se}),d.portal={c:W,n:se.slice(6),r:_*x(n,.716,.738),day:0},d.envX+=n*5,d}const b=J.services.map(B=>({...B,c:re(B.x,B.y),R:Z(B.r)}));b.forEach((B,_)=>{const W=x(n,.552+_*.008,.6+_*.008),se=he*x(n,pe[_]-.008,pe[_]+.024),Se=1*W*(_===1?1-y:1)+(1-W)*2.4;let U=ee([0,0,-46],B.c,W),fe=B.R;_===1?(U=ee(U,[0,0,0],y),U[2]=M(U[2],d.cz,q)):U=ee(U,[U[0]+(_-1)*9,U[1],2],y);const Ie=te(Se+se,.08,0);d.rings.push({c:U,R:fe,tube:fe*.075,band:fe*.035,m:Ie})});const j=d.rings[1];d.portal={c:j.c,n:j.m.slice(6),r:j.R*x(n,.716,.738)*1,day:0};const N=(n-pe[0])/(pe[1]-pe[0]),Y=ve(ke(N),0,1),H=N-Y,le=b[Y].c,Pe=b[Y+1].c;return N>-2.5&&N<5&&(d.sphere=[M(le[0],Pe[0],H),M(le[1],Pe[1],H)+.1*k(N*he)*b[0].R,0,b[0].R*.27]),d.envX+=n*5,d}const we=D?{x:.275*C,y:.5*I,r:Q(.31*I,.185*C)}:ae(),A=x(n,.886,.935),S=Z(we.r),V=re(we.x,we.y),T=Le.reduce((y,q)=>y+x(n,q-.016,q+.001),0)/4,[O,G]=J.people,ue=A*he*2;if(T>.004){const y=M(S,Z(O.r)*1.075,A);d.arc=T>=.999?4:T*he,d.rings.push({c:ee(V,re(O.x,O.y),A),R:y,tube:M(S*.07,y*.036,A),band:T>=.999?M(S*.03,y*.015,A):0,m:te(ue+t.mx*.3,t.my*.25,T>=.999?0:-T*he)})}if(A>0){const y=M(S,Z(G.r)*1.075,A);d.rings.push({c:ee(V,re(G.x,G.y),A),R:y,tube:M(S*.07,y*.036,A),band:y*.015,m:te(-ue+t.mx*.3,t.my*.25)})}const Be=1-(1-Ce(n,Ge,.785))**3,We=D?x(n,.862,.88):0,Ke=T*2*he;let Ae=ee([0,0,-60],[V[0]+k(Ke)*S,V[1]+Ee(Ke)*S,0],Be);return Ae=ee(Ae,V,We),Ae=ee(Ae,re((O.x+G.x)/2,(O.y+G.y)/2),A),d.sphere=[...Ae,M(M(S*(D?.15:.1),S*.24,We),Z(D?.018*C:.026*C),A)],d.envX+=n*5,d}let Fe=0,Re=0,ge=0;function Ue(n){if(ge=0,document.hidden)return;const f=Fe?n-Fe:16,v=Q(.05,f/1e3);Fe=n,t.t+=v,f>27?Re+=f>120?6:1:Re=oe(0,Re-.5),Re>18&&t.scale>.5&&(Re=0,t.scale*=.82,!e.lite&&t.scale<.85&&ft(),e.resize(t.w,t.h,t.scale));const F=L(),C=ie(),I=1-Math.exp(-v*(t.wide?5.5:9));t.raw=$e(F-t.raw)<4e-5?F:t.raw+(F-t.raw)*I,t.p=t.wide?t.raw:tt(t.raw),t.q=$e(C-t.q)<2e-4?C:t.q+(C-t.q)*I,t.mx+=(t.tmx-t.mx)*(1-Math.exp(-v*3)),t.my+=(t.tmy-t.my)*(1-Math.exp(-v*3)),t.p>Me!==t.wasHit&&(t.wasHit=t.p>Me,t.wasHit&&(t.hitAt=t.t));const D=s.getBoundingClientRect(),J=D.top<=0&&D.bottom<=t.h*1.05;lt(t.p,t.q,J),(D.top>0||J)&&e.draw(dt(t.p,t.q,t.t,J)),de.classList.add("is-ready"),ge=requestAnimationFrame(Ue)}const Xe=()=>{!ge&&!document.hidden&&(Fe=0,ge=requestAnimationFrame(Ue))};document.addEventListener("visibilitychange",Xe);const je=()=>{cancelAnimationFrame(ge),ge=-1,de.classList.remove("is-live","is-ready","is-day","is-sheet")};e.onLost(je);function ft(){const n=e.canvas,f=n.cloneNode(),v=Qe(f,!0);v&&(n.replaceWith(f),e=v,t.scale=Q(devicePixelRatio||1,1.5),v.onLost(je))}return Xe(),!0}function Tt(){const o=document.getElementById("viewer"),r=o.querySelector(".viewer-body"),e=i=>{r.replaceChildren(i),o.showModal(),document.documentElement.classList.add("no-scroll")};document.addEventListener("click",i=>{const s=i.target.closest("[data-proof]"),u=i.target.closest("[data-ig]");if(s){const c=new Image;c.src=s.dataset.proof,c.alt=s.dataset.alt,e(c)}else if(u){const c=document.createElement("iframe");c.src=`https://www.instagram.com/reel/${u.dataset.ig}/embed/`,c.title=u.querySelector("b").textContent,c.allow="autoplay; encrypted-media; picture-in-picture",e(c)}else(i.target===o||i.target===r||i.target.closest(".viewer-close"))&&o.close()}),o.addEventListener("close",()=>{r.replaceChildren(),document.documentElement.classList.remove("no-scroll")})}function _t(){const o=document.getElementById("leadForm"),r=o.querySelector(".form-error");o.addEventListener("input",e=>{var i;(i=e.target.closest(".field"))==null||i.classList.remove("is-invalid"),r.hidden=!0}),o.addEventListener("submit",e=>{e.preventDefault();const i=[...o.elements].filter(h=>h.name),s=i.filter(h=>!h.value.trim());if(i.forEach(h=>h.closest(".field").classList.toggle("is-invalid",s.includes(h))),r.hidden=!s.length,s.length)return s[0].focus();const u=Object.fromEntries(new FormData(o));ze("Lead",{objetivo:u.objetivo});const c=["Olá, Grupo Alvo!","Quero crescer meu negócio.","","*Meus dados:*",`• Nome: ${u.nome}`,`• WhatsApp: ${u.whatsapp}`,`• Objetivo: ${u.objetivo}`,"","Aguardo o contato!"].join(`
`);window.open(`https://wa.me/${St}?text=${encodeURIComponent(c)}`,"_blank","noopener")})}Lt();Tt();_t();const ut="alvo-movimento",Dt=()=>{try{return localStorage.getItem(ut)}catch{return null}},nt=Dt()==="1"||/[?&]movimento=1/.test(location.search),Vt=matchMedia("(prefers-reduced-motion: reduce)").matches;if(!((nt||!Vt)&&ot(nt))){zt();const o=document.querySelector(".motion");window.WebGL2RenderingContext&&(o.hidden=!1,o.addEventListener("click",()=>{try{localStorage.setItem(ut,"1")}catch{}o.hidden=!0,scrollTo(0,0),ot(!0)}))}
