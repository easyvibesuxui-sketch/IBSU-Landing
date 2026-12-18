/* ============================================================
   Liquid reveal background — IBSU
   The marble-relief artwork (assets/relief-bg.png) is the page's
   fixed background, hidden beneath a frosted "liquid" surface.
   The cursor wipes the liquid away in soft metaball blobs that
   trail and slowly heal, refracting and uncovering the sharp
   shapes (owl, books, instruments) underneath.

   Fixed, full-viewport, behind all content (z-index:-1). The
   page's transparent neutral sections reveal it; opaque
   navy/colour sections cover it. Falls back to the warm stone
   colour on <html> if WebGL is unavailable.
   ============================================================ */
(function () {
  "use strict";

  var IMG_SRC = "assets/relief-bg.png";
  // Resting (overlay) colour — light stone by default; pages can override via
  // <html data-marble-rest="r,g,b"> (e.g. subpages set the dark navy theme).
  function parseRest() {
    var d = document.documentElement.getAttribute("data-marble-rest");
    if (d) {
      var p = d.split(",").map(Number);
      if (p.length === 3 && p.every(function (n) { return !isNaN(n); })) return p;
    }
    return [233, 230, 224];
  }
  var REST = parseRest();
  var STONE = "rgb(" + REST[0] + "," + REST[1] + "," + REST[2] + ")";
  var MAXP = 24;          // follower-chain links (also the shader blob count)
  var LIFE = 1.0;         // (unused by the chain model; kept for reference)
  var PUSH_EVERY = 0.05;  // (unused by the chain model; kept for reference)

  var canvas = document.createElement("canvas");
  canvas.id = "marbleBg";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;display:block;pointer-events:none;";
  document.documentElement.style.background = STONE;

  function start() {
    var root = document.body || document.documentElement;
    root.insertBefore(canvas, root.firstChild);

    var gl =
      canvas.getContext("webgl", { antialias: false, alpha: false }) ||
      canvas.getContext("experimental-webgl");
    if (!gl) return;

    var VERT =
      "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";

    var FRAG = [
      "precision highp float;",
      "varying vec2 vUv;",
      "uniform vec2 uRes;",
      "uniform vec2 uImg;",
      "uniform sampler2D uTex;",
      "uniform vec3 uPts[" + MAXP + "];", // x,y (uv, y-up), life 0..1
      "uniform vec3 uRest;",
      "uniform float uTime;",
      // cover-fit uv -> image uv
      "vec2 cover(vec2 uv){",
      "  float ca=uRes.x/uRes.y, ia=uImg.x/uImg.y;",
      "  vec2 s = ca>ia ? vec2(1.0, ia/ca) : vec2(ca/ia, 1.0);",
      "  return (uv-0.5)*s+0.5;",
      "}",
      // metaball reveal field at aspect-corrected position
      "float field(vec2 a){",
      "  float f=0.0;",
      "  for(int i=0;i<" + MAXP + ";i++){",
      "    vec3 p=uPts[i];",
      "    if(p.z<=0.0) continue;",
      "    vec2 d=a-vec2(p.x*(uRes.x/uRes.y), p.y);",
      "    float r=0.052*p.z;",           // blob radius grows with weight
      "    f += p.z * r*r/(dot(d,d)+0.0006);",
      "  }",
      "  return f;",
      "}",
      // 9-tap frosted blur of the image
      "vec3 frost(vec2 iuv,float rad){",
      "  vec3 c=vec3(0.0);",
      "  c+=texture2D(uTex,iuv).rgb*0.28;",
      "  c+=texture2D(uTex,iuv+vec2(rad,0.0)).rgb*0.12;",
      "  c+=texture2D(uTex,iuv-vec2(rad,0.0)).rgb*0.12;",
      "  c+=texture2D(uTex,iuv+vec2(0.0,rad)).rgb*0.12;",
      "  c+=texture2D(uTex,iuv-vec2(0.0,rad)).rgb*0.12;",
      "  c+=texture2D(uTex,iuv+vec2(rad,rad)*0.7).rgb*0.06;",
      "  c+=texture2D(uTex,iuv+vec2(-rad,rad)*0.7).rgb*0.06;",
      "  c+=texture2D(uTex,iuv+vec2(rad,-rad)*0.7).rgb*0.06;",
      "  c+=texture2D(uTex,iuv+vec2(-rad,-rad)*0.7).rgb*0.06;",
      "  return c;",
      "}",
      "void main(){",
      "  vec2 uv=vUv;",
      "  vec2 asp=vec2(uRes.x/uRes.y,1.0);",
      "  vec2 a=uv*asp;",
      "  float e=1.2/uRes.y;",
      "  float f =field(a);",
      "  float fx=field(a+vec2(e,0.0))-field(a-vec2(e,0.0));",
      "  float fy=field(a+vec2(0.0,e))-field(a-vec2(0.0,e));",
      "  float reveal=smoothstep(0.42,1.95,f);",
      "  vec2 grad=vec2(fx,fy);",
      "  float edge=smoothstep(0.0,0.95,length(grad)*1.4)*reveal;",
      "  vec2 refr=grad*0.020*edge;",          // liquid lens displacement (softened)
      "  vec2 iuv=cover(uv);",
      // resting surface — flat opaque overlay, image fully hidden
      "  vec3 milk=uRest;",
      // sharp (revealed) — relief lightly frosted to kill the aliasing shimmer
      // that made fast hovering twitch, then a gentle contrast lift
      "  vec3 sharp=mix(texture2D(uTex,iuv+refr).rgb, frost(iuv+refr, 1.4/uRes.y), 0.55);",
      "  sharp=(sharp-0.5)*1.10+0.46;",
      "  vec3 col=mix(milk,sharp,reveal);",
      // bright liquid rim where the blob edge sits
      "  float rim=smoothstep(0.55,1.0,f)*(1.0-smoothstep(1.4,2.4,f));",
      "  col+=rim*edge*vec3(0.10,0.105,0.11);",
      "  gl_FragColor=vec4(col,1.0);",
      "}"
    ].join("\n");

    function compile(t, s) {
      var sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("liquid shader:", gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    }
    var vs = compile(gl.VERTEX_SHADER, VERT);
    var fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(prog, "uRes");
    var uImg = gl.getUniformLocation(prog, "uImg");
    var uTex = gl.getUniformLocation(prog, "uTex");
    var uTime = gl.getUniformLocation(prog, "uTime");
    var uPts = gl.getUniformLocation(prog, "uPts");
    gl.uniform3f(gl.getUniformLocation(prog, "uRest"), REST[0] / 255, REST[1] / 255, REST[2] / 255);

    // placeholder texture until the image loads
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
      new Uint8Array([233, 230, 224, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uTex, 0);
    gl.uniform2f(uImg, 768, 1376);

    var img = new Image();
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.uniform2f(uImg, img.width, img.height);
    };
    img.src = IMG_SRC;

    var vw = 1, vh = 1;
    function resize() {
      vw = window.innerWidth; vh = window.innerHeight;
      var scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.9;
      canvas.width = Math.max(2, Math.round(vw * scale));
      canvas.height = Math.max(2, Math.round(vh * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    // ---- pointer + trail --------------------------------------------------
    var reduce = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var tx = 0.5, ty = 0.5, cx = 0.5, cy = 0.5; // uv, y-up
    var lastMove = -9999;
    function point(clientX, clientY) {
      tx = clientX / vw; ty = 1 - clientY / vh; lastMove = performance.now();
    }
    window.addEventListener("pointermove", function (e) { point(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    // ---- viscous follower chain ------------------------------------------
    // Instead of spawning trail points that are born and die (every death
    // stepped the reveal field down -> the "glitch"), we keep a fixed chain
    // of blobs that are ALWAYS alive. The head eases toward the cursor and
    // each link relaxes toward the one before it, so the surface stretches
    // into a soft liquid tail and heals smoothly. Nothing pops, ever.
    var chx = new Float32Array(MAXP);
    var chy = new Float32Array(MAXP);
    for (var ci = 0; ci < MAXP; ci++) { chx[ci] = 0.5; chy[ci] = 0.5; }
    var flat = new Float32Array(MAXP * 3);

    var hint = document.getElementById("liquidHint");
    var hintGone = false;
    function killHint() {
      if (hintGone || !hint) return;
      hintGone = true; hint.style.opacity = "0";
      setTimeout(function () { if (hint && hint.parentNode) hint.parentNode.removeChild(hint); }, 900);
    }

    var t0 = performance.now();
    function frame(now) {
      var t = (now - t0) / 1000;

      if (!reduce && now - lastMove > 2600) {
        // idle: slow liquid drift so the surface keeps breathing
        var ang = t * 0.13;
        tx = 0.5 + Math.cos(ang) * 0.16;
        ty = 0.5 + Math.sin(ang * 1.27) * 0.13;
      } else if (now - lastMove < 600) {
        killHint();
      }
      // responsive head = the rounded drop that leads the cursor.
      // lazier ease -> the drop lags behind the pointer and glides in
      // smoothly instead of snapping to it.
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      chx[0] = cx; chy[0] = cy;
      // each link relaxes gently toward the one before it: a softer, longer
      // trailing trace that heals slowly behind the drop.
      for (var i = 1; i < MAXP; i++) {
        chx[i] += (chx[i - 1] - chx[i]) * 0.32;
        chy[i] += (chy[i - 1] - chy[i]) * 0.32;
      }
      // radius tapers hard head->tail so the trace narrows to a fading point
      for (var j = 0; j < MAXP; j++) {
        var taper = 1.0 - (j / MAXP) * 0.82;
        var breathe = 1.0 + 0.04 * Math.sin(t * 1.5 + j * 0.5);
        flat[j * 3] = chx[j];
        flat[j * 3 + 1] = chy[j];
        flat[j * 3 + 2] = taper * breathe;
      }
      gl.uniform3fv(uPts, flat);
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      requestAnimationFrame(frame);
    }

    // auto-fade the hint after a while even without interaction
    setTimeout(killHint, 6000);
    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
