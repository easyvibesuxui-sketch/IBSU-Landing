/* ============================================================
   IBSU Journals — MESH GRADIENT background (vanilla WebGL)
   A flowing, domain-warped colour field in the spirit of the
   paper-design MeshGradient shader. Dark base + the active
   journal's identity hue bloom through in soft, slow currents.

   Framework-free. Mount into any element via:
       JournalShader.mount(hostEl, { accent:"#1f5fa8", dark:"#12223a" });
   The host gets a fixed-size <canvas> that fills it. Re-mounting
   the same host swaps colours and reuses the loop. Falls back to
   a static CSS gradient (already on the host) if WebGL is absent.
   ============================================================ */
(function (w, d) {
  "use strict";

  function hexToRgb(hex) {
    hex = String(hex || "#000").replace("#", "");
    if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(hex, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  var BLACK = [0.03, 0.03, 0.038], WHITE = [1, 1, 1];

  var VERT = "attribute vec2 p;varying vec2 vUv;void main(){vUv=p*0.5+0.5;gl_Position=vec4(p,0.0,1.0);}";

  var FRAG = [
    "precision highp float;",
    "varying vec2 vUv;",
    "uniform vec2 uRes;",
    "uniform float uTime;",
    "uniform vec3 uC0;", // deep ink
    "uniform vec3 uC1;", // dark accent
    "uniform vec3 uC2;", // accent
    "uniform vec3 uC3;", // bright accent
    "float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}",
    "float noise(vec2 p){vec2 i=floor(p),f=fract(p);float a=hash(i),b=hash(i+vec2(1.,0.)),c=hash(i+vec2(0.,1.)),d=hash(i+vec2(1.,1.));vec2 u=f*f*(3.-2.*f);return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}",
    "float fbm(vec2 p){float v=0.,a=0.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=0.5;}return v;}",
    "void main(){",
    "  vec2 uv=vUv;",
    "  float asp=uRes.x/max(uRes.y,1.0);",
    "  vec2 p=vec2(uv.x*asp,uv.y)*1.5;",
    "  float t=uTime*0.045;",
    "  vec2 q=vec2(fbm(p+vec2(0.0,t)),fbm(p+vec2(5.2,-t)));",
    "  vec2 r=vec2(fbm(p+q*1.5+vec2(1.7,9.2)+t*0.6),fbm(p+q*1.5+vec2(8.3,2.8)-t*0.5));",
    "  float f=fbm(p+r*1.3);",
    "  vec3 col=mix(uC0,uC1,smoothstep(0.05,0.62,f));",
    "  col=mix(col,uC2,smoothstep(0.42,1.0,length(r)*0.72));",
    "  col=mix(col,uC3,smoothstep(0.74,1.08,f+r.x*0.42));",
    "  float vig=smoothstep(1.25,0.28,distance(uv,vec2(0.5,0.42)));",
    "  col*=mix(0.62,1.0,vig);",
    "  col+=(hash(uv*uRes+t)-0.5)*0.022;",           // film grain
    "  gl_FragColor=vec4(col,1.0);",
    "}"
  ].join("\n");

  function Instance(host, canvas, gl, prog, locs) {
    this.host = host; this.canvas = canvas; this.gl = gl; this.prog = prog; this.locs = locs;
    this.raf = 0; this.t0 = performance.now(); this.running = false;
    this.reduce = !!(w.matchMedia && w.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  Instance.prototype.setColors = function (accent, dark) {
    var A = hexToRgb(accent), D = hexToRgb(dark);
    var gl = this.gl, L = this.locs;
    gl.useProgram(this.prog);
    gl.uniform3fv(L.c0, mix(D, BLACK, 0.62));       // deep ink ground
    gl.uniform3fv(L.c1, mix(D, BLACK, 0.15));       // dark accent
    gl.uniform3fv(L.c2, mix(A, D, 0.12));           // accent
    gl.uniform3fv(L.c3, mix(A, WHITE, 0.32));       // bright accent bloom
  };
  Instance.prototype.resize = function () {
    var r = this.host.getBoundingClientRect();
    var vw = Math.max(2, r.width), vh = Math.max(2, r.height);
    var scale = Math.min(w.devicePixelRatio || 1, 1.5) * 0.85;
    this.canvas.width = Math.round(vw * scale);
    this.canvas.height = Math.round(vh * scale);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.gl.useProgram(this.prog);
    this.gl.uniform2f(this.locs.res, this.canvas.width, this.canvas.height);
  };
  Instance.prototype.frame = function (now) {
    var t = (now - this.t0) / 1000;
    var gl = this.gl;
    gl.useProgram(this.prog);
    gl.uniform1f(this.locs.time, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.reduce) { this.running = false; return; }
    this.raf = requestAnimationFrame(this.frame.bind(this));
  };
  Instance.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this.raf = requestAnimationFrame(this.frame.bind(this));
  };
  Instance.prototype.stop = function () {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  };

  var _instances = new WeakMap();

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("mesh shader:", gl.getShaderInfoLog(s)); return null;
    }
    return s;
  }

  function build(host) {
    var canvas = d.createElement("canvas");
    canvas.className = "jshader-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
    host.insertBefore(canvas, host.firstChild);

    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false }) ||
             canvas.getContext("experimental-webgl");
    if (!gl) { canvas.remove(); return null; }

    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) { canvas.remove(); return null; }
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return null; }
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    var locs = {
      res: gl.getUniformLocation(prog, "uRes"),
      time: gl.getUniformLocation(prog, "uTime"),
      c0: gl.getUniformLocation(prog, "uC0"),
      c1: gl.getUniformLocation(prog, "uC1"),
      c2: gl.getUniformLocation(prog, "uC2"),
      c3: gl.getUniformLocation(prog, "uC3")
    };
    return new Instance(host, canvas, gl, prog, locs);
  }

  var _onResize = null;
  function ensureResizeHook() {
    if (_onResize) return;
    _onResize = function () {
      d.querySelectorAll("[data-shader]").forEach(function (h) {
        var inst = _instances.get(h);
        if (inst) { inst.resize(); if (!inst.running) inst.start(); }
      });
    };
    w.addEventListener("resize", _onResize, { passive: true });
  }

  var Shader = {
    mount: function (host, opts) {
      if (!host) return null;
      opts = opts || {};
      var inst = _instances.get(host);
      if (!inst) {
        inst = build(host);
        if (!inst) { host.classList.add("jshader-fallback"); return null; }
        _instances.set(host, inst);
        ensureResizeHook();
      }
      inst.resize();
      inst.setColors(opts.accent || "#1f5fa8", opts.dark || "#12223a");
      inst.start();
      return inst;
    },
    stopAll: function () {
      d.querySelectorAll("[data-shader]").forEach(function (h) {
        var inst = _instances.get(h); if (inst) inst.stop();
      });
    }
  };

  w.JournalShader = Shader;
})(window, document);
