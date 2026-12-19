/* ============================================================
   黑土粮仓科普平台  交互脚本（原生 JS，无外部依赖）
   ============================================================ */
(function () {
  "use strict";

  // 标记 JS 可用：CSS 仅在此类存在时才把淡入元素设为初始透明
  document.documentElement.classList.add("anim");

  /* ---------- 导航高亮 + 移动端菜单 ---------- */
  var pageKey = document.body.getAttribute("data-page");
  if (pageKey) {
    var current = document.querySelector('.main-nav a[data-nav="' + pageKey + '"]');
    if (current) current.classList.add("active");
  }

  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      navToggle.classList.toggle("open");
      mainNav.classList.toggle("open");
    });
    mainNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navToggle.classList.remove("open");
        mainNav.classList.remove("open");
      });
    });
  }

  /* ---------- 首页轮播 ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var slides = hero.querySelectorAll(".hero-slide");
    var dotsBox = hero.querySelector(".hero-dots");
    var idx = 0, timer = null;

    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "第" + (i + 1) + "张");
      if (i === 0) b.classList.add("active");
      b.addEventListener("click", function () { go(i); restart(); });
      dotsBox.appendChild(b);
    });
    var dots = dotsBox.querySelectorAll("button");

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("active", i === idx); });
    }
    function next() { go(idx + 1); }
    function restart() { clearInterval(timer); timer = setInterval(next, 5200); }

    hero.querySelector(".hero-arrow.prev").addEventListener("click", function () { go(idx - 1); restart(); });
    hero.querySelector(".hero-arrow.next").addEventListener("click", function () { next(); restart(); });
    hero.addEventListener("mouseenter", function () { clearInterval(timer); });
    hero.addEventListener("mouseleave", restart);
    restart();
  }

  /* ---------- 数字滚动 ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var dur = 1600, start = null;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = val.toFixed(decimals);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target.toFixed(decimals);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 滚动淡入 + 数字触发 ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          en.target.querySelectorAll("[data-count]").forEach(function (c) {
            if (!c.dataset.done) { c.dataset.done = "1"; countUp(c); }
          });
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { io.observe(el); });

    var statBand = document.querySelector(".stat-band");
    if (statBand) {
      var io2 = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) {
            statBand.querySelectorAll("[data-count]").forEach(function (c) {
              if (!c.dataset.done) { c.dataset.done = "1"; countUp(c); }
            });
            io2.disconnect();
          }
        });
      }, { threshold: 0.3 });
      io2.observe(statBand);
    }
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 折叠面板 ---------- */
  document.querySelectorAll(".accordion").forEach(function (acc) {
    acc.querySelectorAll(".acc-head").forEach(function (head) {
      head.addEventListener("click", function () {
        var item = head.parentElement;
        var body = item.querySelector(".acc-body");
        var isOpen = item.classList.contains("open");
        // 同组手风琴：先收起其它项
        acc.querySelectorAll(".acc-item.open").forEach(function (other) {
          if (other !== item) {
            other.classList.remove("open");
            other.querySelector(".acc-body").style.maxHeight = null;
          }
        });
        if (isOpen) {
          item.classList.remove("open");
          body.style.maxHeight = null;
        } else {
          item.classList.add("open");
          body.style.maxHeight = body.scrollHeight + "px";
        }
      });
    });
  });

  /* ---------- 标签筛选（支持 tab 面板与列表过滤两种） ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (wrap) {
    var btns = wrap.querySelectorAll(".tab-btn");
    var targetSel = wrap.getAttribute("data-target");
    var target = targetSel ? document.querySelector(targetSel) : document;

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-tab");
        btns.forEach(function (b) { b.classList.toggle("active", b === btn); });

        // 模式一：分类过滤列表项
        var filterItems = target.querySelectorAll("[data-cat]");
        if (filterItems.length) {
          filterItems.forEach(function (item) {
            var show = key === "all" || item.getAttribute("data-cat") === key;
            item.style.display = show ? "" : "none";
          });
          return;
        }

        // 模式二：tab 面板
        document.querySelectorAll(".tab-pane").forEach(function (p) {
          p.classList.toggle("active", key === "all" || p.getAttribute("data-pane") === key);
        });
      });
    });
  });

  /* ---------- 返回顶部 ---------- */
  var backTop = document.querySelector(".back-top");
  if (backTop) {
    window.addEventListener("scroll", function () {
      backTop.classList.toggle("show", window.scrollY > 420);
    }, { passive: true });
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ============================================================
     Canvas 图表（原生绘制，适配高分屏与窗口缩放）
     ============================================================ */
  var PALETTE = {
    green: "#2e6b3e", greenLight: "#7fae83", gold: "#c8963e",
    earth: "#a9744f", red: "#b0432c", grid: "#e7e0cf", text: "#647064"
  };

  function setupCanvas(canvas, h) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth || canvas.parentElement.clientWidth;
    var height = h || 300;
    canvas.width = w * dpr;
    canvas.height = height * dpr;
    canvas.style.height = height + "px";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: height };
  }

  // 柱状图：labels / data / 单位
  function drawBar(canvas, labels, data, opt) {
    opt = opt || {};
    var c = setupCanvas(canvas, opt.height || 300);
    var ctx = c.ctx, w = c.w, h = c.h;
    var padL = 52, padR = 18, padT = 26, padB = 42;
    var cw = w - padL - padR, ch = h - padT - padB;
    var max = Math.ceil(Math.max.apply(null, data) * 1.12 / 100) * 100;

    ctx.font = "12px " + getComputedStyle(document.body).fontFamily;
    ctx.textBaseline = "middle";

    // 网格与纵轴刻度
    var ticks = 5;
    for (var i = 0; i <= ticks; i++) {
      var y = padT + ch * i / ticks;
      var val = max * (1 - i / ticks);
      ctx.strokeStyle = PALETTE.grid;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = "right";
      ctx.fillText(val.toFixed(0), padL - 9, y);
    }

    var slot = cw / data.length;
    var barW = Math.min(46, slot * 0.52);
    data.forEach(function (v, i) {
      var x = padL + slot * i + (slot - barW) / 2;
      var bh = ch * (v / max);
      var y = padT + ch - bh;
      var grad = ctx.createLinearGradient(0, y, 0, y + bh);
      var isLast = i === data.length - 1;
      grad.addColorStop(0, isLast ? PALETTE.gold : PALETTE.greenLight);
      grad.addColorStop(1, isLast ? "#b07f2e" : PALETTE.green);
      ctx.fillStyle = grad;
      roundRect(ctx, x, y, barW, bh, [5, 5, 0, 0]);
      ctx.fill();

      ctx.fillStyle = PALETTE.green === grad ? PALETTE.text : "#3a443c";
      ctx.fillStyle = "#334036";
      ctx.textAlign = "center";
      ctx.font = "bold 12.5px " + getComputedStyle(document.body).fontFamily;
      ctx.fillText(v.toFixed(1), x + barW / 2, y - 11);

      ctx.fillStyle = PALETTE.text;
      ctx.font = "12.5px " + getComputedStyle(document.body).fontFamily;
      ctx.fillText(labels[i], x + barW / 2, padT + ch + 20);
    });

    if (opt.unit) {
      ctx.save();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = "left";
      ctx.fillText(opt.unit, 6, 12);
      ctx.restore();
    }
  }

  // 折线图（可多条）
  function drawLine(canvas, labels, series, opt) {
    opt = opt || {};
    var c = setupCanvas(canvas, opt.height || 300);
    var ctx = c.ctx, w = c.w, h = c.h;
    var padL = 48, padR = 20, padT = 24, padB = 40;
    var cw = w - padL - padR, ch = h - padT - padB;

    var all = [];
    series.forEach(function (s) { all = all.concat(s.data); });
    var dMin = opt.min != null ? opt.min : Math.floor(Math.min.apply(null, all) * 0.92);
    var dMax = opt.max != null ? opt.max : Math.ceil(Math.max.apply(null, all) * 1.08);
    var span = dMax - dMin || 1;

    ctx.font = "12px " + getComputedStyle(document.body).fontFamily;
    for (var i = 0; i <= 4; i++) {
      var y = padT + ch * i / 4;
      ctx.strokeStyle = PALETTE.grid;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillStyle = PALETTE.text; ctx.textAlign = "right";
      ctx.fillText((dMax - span * i / 4).toFixed(opt.decimals || 0), padL - 9, y);
    }

    var stepX = cw / (labels.length - 1);
    labels.forEach(function (lb, i) {
      if (labels.length > 12 && i % 2 === 1) return;
      ctx.fillStyle = PALETTE.text; ctx.textAlign = "center";
      ctx.fillText(lb, padL + stepX * i, padT + ch + 20);
    });

    series.forEach(function (s) {
      var pts = s.data.map(function (v, i) {
        return { x: padL + stepX * i, y: padT + ch - ch * ((v - dMin) / span) };
      });
      if (s.area) {
        var g = ctx.createLinearGradient(0, padT, 0, padT + ch);
        g.addColorStop(0, hexA(s.color, .22));
        g.addColorStop(1, hexA(s.color, .01));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, padT + ch);
        pts.forEach(function (p) { ctx.lineTo(p.x, p.y); });
        ctx.lineTo(pts[pts.length - 1].x, padT + ch);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = s.color; ctx.lineWidth = 2.4; ctx.lineJoin = "round";
      ctx.beginPath();
      pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      ctx.stroke();
      pts.forEach(function (p) {
        ctx.fillStyle = "#fff"; ctx.strokeStyle = s.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    });
  }

  // 环形图
  function drawDoughnut(canvas, items) {
    var narrow = (canvas.clientWidth || 400) < 520;
    var c = setupCanvas(canvas, narrow ? 360 : 280);
    var ctx = c.ctx, w = c.w, h = c.h;
    var cx, cy, r;
    if (narrow) {
      cx = w / 2; cy = 108; r = 88;
    } else {
      cx = h / 2 + 10; cy = h / 2; r = Math.min(h / 2 - 18, 104);
    }
    var ir = r * 0.6;
    var total = items.reduce(function (a, b) { return a + b.value; }, 0);
    var angle = -Math.PI / 2;
    items.forEach(function (it) {
      var a2 = angle + Math.PI * 2 * it.value / total;
      ctx.beginPath();
      ctx.arc(cx, cy, r, angle, a2);
      ctx.arc(cx, cy, ir, a2, angle, true);
      ctx.closePath();
      ctx.fillStyle = it.color; ctx.fill();
      angle = a2;
    });
    ctx.fillStyle = "#26302a"; ctx.textAlign = "center";
    ctx.font = "bold 24px " + getComputedStyle(document.body).fontFamily;
    ctx.fillText("100%", cx, cy - 4);
    ctx.font = "12px " + getComputedStyle(document.body).fontFamily;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText("播种结构", cx, cy + 16);

    ctx.font = "14px " + getComputedStyle(document.body).fontFamily;
    if (narrow) {
      // 图例两列排在环形下方
      var colW = w / 2, startY = 236;
      items.forEach(function (it, i) {
        var col = i % 2, row = Math.floor(i / 2);
        var x = col * colW + 12, y = startY + row * 40;
        ctx.fillStyle = it.color;
        roundRect(ctx, x, y - 11, 14, 14, 3); ctx.fill();
        ctx.fillStyle = "#334036"; ctx.textAlign = "left";
        var pct = (it.value / total * 100).toFixed(1);
        ctx.fillText(it.name + " " + pct + "%", x + 22, y);
      });
    } else {
      var lx = h + 26, ly = 46;
      items.forEach(function (it, i) {
        var y = ly + i * 34;
        ctx.fillStyle = it.color;
        roundRect(ctx, lx, y - 9, 14, 14, 3); ctx.fill();
        ctx.fillStyle = "#334036"; ctx.textAlign = "left";
        var pct = (it.value / total * 100).toFixed(1);
        ctx.fillText(it.name + "  " + pct + "%", lx + 22, y - 2);
      });
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (h < r[0]) r = [0, 0, 0, 0];
    ctx.beginPath();
    ctx.moveTo(x + r[0], y);
    ctx.arcTo(x + w, y, x + w, y + h, r[1]);
    ctx.arcTo(x + w, y + h, x, y + h, r[2]);
    ctx.arcTo(x, y + h, x, y, r[3]);
    ctx.arcTo(x, y, x + w, y, r[0]);
    ctx.closePath();
  }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // 按 data-chart 声明初始化
  var charts = [];
  document.querySelectorAll("canvas[data-chart]").forEach(function (cv) {
    var type = cv.getAttribute("data-chart");
    var cfg;
    try { cfg = JSON.parse(cv.getAttribute("data-config") || "{}"); } catch (e) { cfg = {}; }
    function render() {
      if (type === "bar") drawBar(cv, cfg.labels, cfg.data, { unit: cfg.unit, height: cfg.height });
      if (type === "line") drawLine(cv, cfg.labels, cfg.series, { min: cfg.min, max: cfg.max, decimals: cfg.decimals, height: cfg.height });
      if (type === "doughnut") drawDoughnut(cv, cfg.items);
    }
    render();
    charts.push(render);
  });
  var rzTimer;
  window.addEventListener("resize", function () {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(function () { charts.forEach(function (f) { f(); }); }, 200);
  });

  /* ---------- 智慧农业：模拟墒情数据波动 ---------- */
  var gaugeBox = document.querySelector("[data-live-gauge]");
  if (gaugeBox) {
    var state = { temp: 21.6, moisture: 26.8, ph: 6.4, light: 42000 };
    function jitter(v, range, min, max, dec) {
      var nv = v + (Math.random() - 0.5) * range;
      nv = Math.max(min, Math.min(max, nv));
      return dec ? nv.toFixed(dec) : Math.round(nv);
    }
    function paint() {
      gaugeBox.querySelectorAll("[data-g]").forEach(function (el) {
        var key = el.getAttribute("data-g");
        if (key === "temp") state.temp = jitter(state.temp, .5, 18, 26, 1);
        if (key === "moisture") state.moisture = jitter(state.moisture, .8, 20, 34, 1);
        if (key === "ph") state.ph = jitter(state.ph, .08, 6.0, 6.9, 1);
        if (key === "light") state.light = jitter(state.light, 1200, 20000, 65000, 0);
        var valEl = el.querySelector(".g-value");
        if (valEl) valEl.innerHTML = state[key].toLocaleString() + "<small>" + el.getAttribute("data-unit") + "</small>";
        var bar = el.querySelector(".g-bar i");
        if (bar) bar.style.width = el.getAttribute("data-pct") + "%";
      });
    }
    paint();
    setInterval(paint, 2600);

    // 24 小时墒情曲线（演示）
    var cv = document.getElementById("moistureLine");
    if (cv) {
      var hours = [];
      var moist = [];
      for (var h = 0; h < 24; h++) {
        hours.push(h + ":00");
        var base = 27 + Math.sin((h - 6) / 24 * Math.PI * 2) * 2.2 - (h >= 11 && h <= 15 ? 1.1 : 0);
        moist.push(+(base + (Math.random() - .5) * .7).toFixed(1));
      }
      drawLine(cv, hours, [{ name: "土壤体积含水率", data: moist, color: PALETTE.green, area: true }],
        { min: 22, max: 32, decimals: 0, height: 280 });
      window.addEventListener("resize", function () {
        drawLine(cv, hours, [{ data: moist, color: PALETTE.green, area: true }], { min: 22, max: 32, height: 280 });
      });
    }
  }

  /* ---------- 预约/反馈表单 ---------- */
  var form = document.getElementById("serviceForm");
  if (form) {
    var STORAGE_KEY = "blacksoil_orders_v1";
    var alertBox = document.getElementById("formAlert");
    var recordList = document.getElementById("recordList");

    function getRecords() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch (e) { return []; }
    }
    function saveRecords(list) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
    function renderRecords() {
      var list = getRecords();
      if (!recordList) return;
      if (!list.length) {
        recordList.innerHTML = '<div class="record-empty">还没有提交记录，填写左侧表单试试。</div>';
        return;
      }
      recordList.innerHTML = list.map(function (r, i) {
        return '<div class="record-item">' +
          '<button type="button" class="rec-del" data-del="' + i + '">删除</button>' +
          '<strong>' + escapeHtml(r.name) + '</strong>（' + escapeHtml(r.identity) + '）预约了 ' + escapeHtml(r.service) +
          '<div class="rec-meta">' + escapeHtml(r.region) + ' · ' + escapeHtml(r.phone) +
          (r.area ? ' · 种植面积 ' + escapeHtml(r.area) + ' 亩' : '') + '</div>' +
          (r.message ? '<div class="rec-meta">留言：' + escapeHtml(r.message) + '</div>' : '') +
          '<div class="rec-meta">提交时间：' + r.time + '</div>' +
          '</div>';
      }).join("");
      recordList.querySelectorAll("[data-del]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var l = getRecords();
          l.splice(parseInt(btn.getAttribute("data-del"), 10), 1);
          saveRecords(l); renderRecords();
        });
      });
    }
    function escapeHtml(s) {
      return String(s).replace(/[&<>"']/g, function (m) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      function setError(name, bad) {
        var row = form.querySelector('[data-field="' + name + '"]');
        if (row) row.classList.toggle("invalid", !!bad);
        if (bad) ok = false;
      }
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var region = form.region.value;
      var identity = form.querySelector('input[name="identity"]:checked');
      var services = form.querySelectorAll('input[name="service"]:checked');
      var message = form.message.value.trim();

      setError("name", name.length < 2);
      setError("phone", !/^1[3-9]\d{9}$/.test(phone));
      setError("region", !region);
      setError("identity", !identity);
      setError("service", services.length === 0);
      setError("message", message.length > 0 && message.length < 5);

      if (!ok) {
        alertBox.className = "form-alert err";
        alertBox.textContent = "还有内容没填对，请根据红字提示检查后再提交。";
        return;
      }

      var rec = {
        name: name, phone: phone, region: region,
        identity: identity.value,
        service: Array.prototype.map.call(services, function (c) { return c.value; }).join("、"),
        area: form.area.value.trim(),
        message: message,
        time: new Date().toLocaleString("zh-CN", { hour12: false })
      };
      var list = getRecords();
      list.unshift(rec);
      saveRecords(list);
      renderRecords();
      form.reset();
      alertBox.className = "form-alert ok";
      alertBox.textContent = "提交成功！这是静态课程网站，信息只保存在你当前浏览器（localStorage），不会上传服务器。";
      alertBox.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    form.querySelectorAll(".form-control").forEach(function (el) {
      el.addEventListener("input", function () {
        var row = el.closest("[data-field]");
        if (row) row.classList.remove("invalid");
      });
      el.addEventListener("change", function () {
        var row = el.closest("[data-field]");
        if (row) row.classList.remove("invalid");
      });
    });

    renderRecords();
  }
})();
