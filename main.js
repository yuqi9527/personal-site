/* ============================================================
   个人主页 · 交互脚本
   只做三件事：顶部进度条、导航高亮、滚动进场。
   没有框架、没有依赖，直接双击 index.html 就能跑。
   ============================================================ */

(function () {
  "use strict";

  // 标记「脚本可用」。样式里 html.js .reveal 才会隐藏元素，
  // 所以万一这个文件没加载成功，页面内容依然完整可见。
  document.documentElement.classList.add("js");

  var nav = document.querySelector(".nav");
  var progress = document.getElementById("progress");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__links a"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 1. 滚动进场 ---------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  function revealAll() {
    revealItems.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach(function (el) {
      io.observe(el);
    });

    // 兜底：万一观察器没触发（比如页面被别的脚本打断），
    // 2.6 秒后无条件显示，绝不让内容永远藏着。
    window.setTimeout(revealAll, 2600);
  }

  /* ---------------- 2. 进度条 + 导航高亮 ---------------- */
  var ticking = false;

  function update() {
    ticking = false;

    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var viewport = window.innerHeight;
    var total = document.documentElement.scrollHeight - viewport;

    if (progress) {
      var ratio = total > 0 ? Math.min(scrollTop / total, 1) : 0;
      progress.style.width = (ratio * 100).toFixed(2) + "%";
    }

    // 离开首屏后，导航底色加深
    if (nav) {
      nav.classList.toggle("is-scrolled", scrollTop > 24);
    }

    var navH = nav ? nav.offsetHeight : 68;
    var line = scrollTop + navH + 90;
    var current = "";

    sections.forEach(function (sec) {
      if (sec.offsetTop <= line) current = sec.id;
    });

    // 滚到底部时，强制点亮最后一项
    if (total > 0 && scrollTop >= total - 2) {
      current = sections.length ? sections[sections.length - 1].id : current;
    }

    links.forEach(function (link) {
      var target = link.getAttribute("href").replace("#", "");
      var on = target === current;
      link.classList.toggle("is-active", on);
      if (on) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", update);
  update();
})();
