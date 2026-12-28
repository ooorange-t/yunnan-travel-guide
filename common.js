/*
  common.js —— 云南旅游攻略 · 全站公共脚本
  功能：
    1. 根据当前页面文件名，给导航栏对应项加高亮（active）；
    2. 手机窄屏下点击导航项后自动收起折叠菜单；
    3. 右下角“回到顶部”按钮：滚动超过一屏才出现；
    4. 页脚年份自动填充，避免每年手改；
    5. 提供两个公共小工具（转义、数字千分位），供各页面脚本调用。
  说明：本文件被所有页面引用，公共函数只在这里写一次。
  作者：ooorange-t
*/
(function (window, document) {
  "use strict";

  /* ---------- 1. 导航栏当前页高亮 ---------- */
  function initNavActive() {
    var path = window.location.pathname;
    var file = path.substring(path.lastIndexOf("/") + 1) || "index.html";
    if (file === "") { file = "index.html"; }

    var items = document.querySelectorAll("#mainMenu > li[data-page]");
    for (var i = 0; i < items.length; i++) {
      var page = items[i].getAttribute("data-page");
      var link = items[i].querySelector("a");
      var target = link ? link.getAttribute("href") : "";
      if (target === file) {
        items[i].className = items[i].className.replace(/\bactive\b/g, "") + " active";
        link.setAttribute("aria-current", "page");
      } else {
        items[i].className = items[i].className.replace(/\s*\bactive\b/g, "");
      }
    }
    // 注册页、登录页不属于六个主模块，把“登录 / 注册”入口标为高亮
    if (file === "login.html" || file === "register.html") {
      var authLi = document.querySelector("#mainMenu > li.nav-auth");
      if (authLi) { authLi.className += " active"; }
    }
  }

  /* ---------- 2. 手机端点击导航后收起菜单 ---------- */
  function initMobileNav() {
    var menu = document.getElementById("mainMenu");
    if (!menu) { return; }
    menu.addEventListener("click", function (e) {
      var a = e.target;
      while (a && a.tagName !== "A") { a = a.parentNode; }
      if (!a) { return; }
      var collapse = document.getElementById("mainNav");
      if (collapse && collapse.className.indexOf("in") > -1 && window.jQuery) {
        window.jQuery(collapse).collapse("hide");
      }
    });
  }

  /* ---------- 3. 回到顶部 ---------- */
  function initToTop() {
    var btn = document.createElement("a");
    btn.className = "to-top";
    btn.setAttribute("href", "javascript:;");
    btn.setAttribute("title", "回到顶部");
    btn.innerHTML = "&#8593;";
    document.body.appendChild(btn);

    function toggle() {
      var top = window.pageYOffset || document.documentElement.scrollTop;
      btn.style.display = top > 420 ? "block" : "none";
    }
    window.addEventListener("scroll", toggle);
    toggle();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 4. 页脚年份 ---------- */
  function initYear() {
    var nodes = document.querySelectorAll("[data-year]");
    var y = new Date().getFullYear();
    for (var i = 0; i < nodes.length; i++) { nodes[i].innerHTML = y; }
  }

  /* ---------- 5. 公共小工具 ---------- */
  var YN = {
    // 转义用户输入，防止把标签直接塞进页面
    escapeHtml: function (str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    },
    // 数字加千分位：6740 -> 6,740
    formatNum: function (n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },
    // 统一的 fetch 封装，失败时给页面一个可读的提示
    loadJSON: function (url, onOk, onFail) {
      fetch(url, { cache: "no-cache" })
        .then(function (res) {
          if (!res.ok) { throw new Error("HTTP " + res.status); }
          return res.json();
        })
        .then(onOk)
        .catch(function (err) {
          if (onFail) { onFail(err); }
        });
    }
  };

  window.YN = YN;

  document.addEventListener("DOMContentLoaded", function () {
    initNavActive();
    initMobileNav();
    initToTop();
    initYear();
  });
})(window, document);
