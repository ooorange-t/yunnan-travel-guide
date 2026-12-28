/*
  validate.js —— 注册页与登录页共用的表单校验脚本
  功能：
    1. 注册页校验：用户名格式、手机号格式、密码强度与格式、两次密码是否一致、是否同意条款；
    2. 登录页校验：账号是否填写、密码长度是否合格；
    3. 输入时自动清除错误提示，提交时逐项校验，第一处错误自动获得焦点；
    4. 校验通过后按任务要求跳转：注册成功 → login.html，登录成功 → index.html。
  说明：本阶段只做前端的“必要性验证”，不记录、不保存、不核对任何账号信息。
  作者：ooorange-t
*/
(function () {
  "use strict";

  /* ---------- 小工具 ---------- */
  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.replace(/^\s+|\s+$/g, "") : "";
  }

  function groupOf(el) {
    var node = el;
    while (node && node !== document.body) {
      if (node.className && String(node.className).indexOf("form-group") > -1) { return node; }
      node = node.parentNode;
    }
    return null;
  }

  function showError(el, msg) {
    var g = groupOf(el);
    if (!g) { return; }
    g.className = String(g.className).replace(/\s*\bhas-error\b/g, "").replace(/\s*\bhas-ok\b/g, "") + " has-error";
    var tip = g.querySelector(".err");
    if (tip) { tip.innerHTML = msg; }
    if (el.className) { el.className = String(el.className).replace(/\s*\bhas-ok\b/g, ""); }
  }

  function showOk(el) {
    var g = groupOf(el);
    if (!g) { return; }
    g.className = String(g.className).replace(/\s*\bhas-error\b/g, "") + " has-ok";
    var tip = g.querySelector(".err");
    if (tip) { tip.innerHTML = ""; }
  }

  function clearState(el) {
    var g = groupOf(el);
    if (!g) { return; }
    g.className = String(g.className).replace(/\s*\bhas-error\b/g, "").replace(/\s*\bhas-ok\b/g, "");
  }

  /* ---------- 校验规则 ---------- */
  var registerRules = [
    {
      id: "username",
      test: function (v) { return /^[\u4e00-\u9fa5A-Za-z0-9_]{2,16}$/.test(v); },
      msg: "用户名需为 2–16 位，可用中文、字母、数字或下划线"
    },
    {
      id: "phone",
      test: function (v) { return /^1[3-9]\d{9}$/.test(v); },
      msg: "请输入 11 位手机号（以 1 开头，第二位 3–9）"
    },
    {
      id: "password",
      test: function (v) { return /^(?=.*[A-Za-z])(?=.*\d)\S{6,20}$/.test(v); },
      msg: "密码 6–20 位，且必须同时包含字母和数字"
    },
    {
      id: "password2",
      test: function (v) { return v !== "" && v === val("password"); },
      msg: "两次输入的密码不一致"
    }
  ];

  var loginRules = [
    {
      id: "loginUser",
      test: function (v) {
        // 用户名（2 位以上）或手机号，二者满足其一即可
        return v.length >= 2 && (/^[\u4e00-\u9fa5A-Za-z0-9_]{2,16}$/.test(v) || /^1[3-9]\d{9}$/.test(v));
      },
      msg: "请输入用户名或 11 位手机号"
    },
    {
      id: "loginPwd",
      test: function (v) { return v.length >= 6; },
      msg: "密码至少 6 位"
    }
  ];

  /* ---------- 密码强度提示 ---------- */
  function bindStrength() {
    var pwd = document.getElementById("password");
    var hint = document.getElementById("pwdHint");
    if (!pwd || !hint) { return; }

    pwd.addEventListener("input", function () {
      var v = pwd.value;
      if (!v) { hint.innerHTML = "强度：—"; return; }
      var score = 0;
      if (v.length >= 6) { score++; }
      if (v.length >= 10) { score++; }
      if (/[A-Za-z]/.test(v) && /\d/.test(v)) { score++; }
      if (/[^A-Za-z0-9]/.test(v)) { score++; }

      var text = "弱";
      var color = "#b23b2e";
      if (score >= 4) { text = "强"; color = "#1d5c50"; }
      else if (score >= 2) { text = "中"; color = "#c9a227"; }
      hint.innerHTML = "强度：<b style=\"color:" + color + ";\">" + text + "</b>";
    });
  }

  /* ---------- 通用提交处理 ---------- */
  function handleForm(formId, rules, extraCheck, redirectTo, btnId, okText) {
    var form = document.getElementById(formId);
    if (!form) { return false; }

    // 输入时清除该字段的错误状态
    var inputs = form.querySelectorAll("input");
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener("input", function () {
        clearState(this);
      });
      inputs[i].addEventListener("change", function () {
        clearState(this);
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var firstBad = null;

      for (var i = 0; i < rules.length; i++) {
        var rule = rules[i];
        var el = document.getElementById(rule.id);
        if (!el) { continue; }
        var v = rule.id === "password2" ? el.value : val(rule.id);
        if (!rule.test(v)) {
          showError(el, rule.msg);
          if (!firstBad) { firstBad = el; }
        } else {
          showOk(el);
        }
      }

      // 附加检查（注册页的“同意条款”）
      if (typeof extraCheck === "function") {
        var bad = extraCheck();
        if (bad && !firstBad) { firstBad = bad; }
      }

      if (firstBad) {
        firstBad.focus();
        return;
      }

      // 校验通过：按任务要求跳转
      var btn = document.getElementById(btnId);
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = okText;
      }
      window.setTimeout(function () {
        window.location.href = redirectTo;
      }, 700);
    });

    return true;
  }

  /* ---------- 初始化 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    bindStrength();

    /* 注册页 */
    handleForm("registerForm", registerRules, function () {
      var agree = document.getElementById("agree");
      if (agree && !agree.checked) {
        showError(agree, "请先勾选同意使用说明");
        return agree;
      }
      if (agree) { showOk(agree); }
      return null;
    }, "login.html", "regBtn", "注册成功，正在前往登录页…");

    /* 登录页 */
    handleForm("loginForm", loginRules, null, "index.html", "loginBtn", "登录成功，正在进入首页…");
  });
})();
