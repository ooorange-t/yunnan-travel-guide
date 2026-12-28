/*
  tips.js —— 出行贴士页专用脚本
  功能：
    1. 行前清单勾选后实时计算已准备项数，并更新进度条宽度；
    2. 勾满 12 项时给出提示；
    3. “全部清空”按钮重置清单。
  说明：只操作页面内的 DOM，不保存数据（本阶段还没有学数据存储）。
  作者：ooorange-t
*/
(function () {
  "use strict";

  var TOTAL = 12;

  function refresh() {
    var list = document.getElementById("checkList");
    var bar = document.getElementById("checkBar");
    var num = document.getElementById("checkNum");
    var done = document.getElementById("checkDone");
    if (!list) { return; }

    var boxes = list.querySelectorAll('input[type="checkbox"]');
    var checked = 0;

    for (var i = 0; i < boxes.length; i++) {
      var label = boxes[i].parentNode;
      if (boxes[i].checked) {
        checked++;
        label.className = "check-item done";
      } else {
        label.className = "check-item";
      }
    }

    var percent = Math.round(checked / TOTAL * 100);
    if (bar) {
      bar.style.width = percent + "%";
      bar.setAttribute("aria-valuenow", percent);
    }
    if (num) { num.innerHTML = checked; }
    if (done) { done.style.display = (checked === TOTAL) ? "inline" : "none"; }
  }

  function bind() {
    var list = document.getElementById("checkList");
    if (list) {
      list.addEventListener("change", function (e) {
        if (e.target && e.target.type === "checkbox") { refresh(); }
      });
    }

    var reset = document.getElementById("checkReset");
    if (reset && list) {
      reset.addEventListener("click", function () {
        var boxes = list.querySelectorAll('input[type="checkbox"]');
        for (var i = 0; i < boxes.length; i++) { boxes[i].checked = false; }
        refresh();
      });
    }

    refresh();
  }

  document.addEventListener("DOMContentLoaded", bind);
})();
