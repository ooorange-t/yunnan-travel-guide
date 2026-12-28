/*
  food.js —— 云南美食页专用脚本
  功能：
    1. 用 fetch 读取 food.json，渲染十三张美食卡片；
    2. 搜索框输入时实时过滤（匹配名称、类别、描述）；
    3. 类别按钮与搜索词可以叠加使用；
    4. 点击卡片上的“看怎么吃”，展开或收起吃法说明。
  作者：ooorange-t
*/
(function () {
  "use strict";

  var allFoods = [];
  var keyword = "";
  var category = "all";

  function cardHtml(item) {
    return '' +
      '<div class="col-md-4 col-sm-6" style="margin-bottom:24px;">' +
        '<div class="food-card" data-id="' + item.id + '">' +
          '<div class="han">' + YN.escapeHtml(item.han) + '</div>' +
          '<span class="cat">' + YN.escapeHtml(item.cat) + '</span>' +
          '<h3>' + YN.escapeHtml(item.name) + '</h3>' +
          '<p>' + YN.escapeHtml(item.desc) + '</p>' +
          '<div class="how"><b>怎么吃 · 在哪吃：</b>' + YN.escapeHtml(item.how) + '</div>' +
          '<span class="toggle">看怎么吃 &darr;</span>' +
        '</div>' +
      '</div>';
  }

  function render(list) {
    var box = document.getElementById("foodList");
    var empty = document.getElementById("foodEmpty");
    var count = document.getElementById("foodCount");
    if (!box) { return; }

    if (!list.length) {
      box.innerHTML = "";
      if (empty) { empty.style.display = "block"; }
    } else {
      if (empty) { empty.style.display = "none"; }
      var html = "";
      for (var i = 0; i < list.length; i++) { html += cardHtml(list[i]); }
      box.innerHTML = html;
    }
    if (count) { count.innerHTML = "共 " + list.length + " 种" + (keyword || category !== "all" ? "（已筛选）" : ""); }
  }

  /* ---------- 按类别 + 关键词组合过滤 ---------- */
  function applyFilter() {
    var kw = keyword.trim().toLowerCase();
    var list = allFoods.filter(function (f) {
      var okCat = (category === "all") || (f.cat === category);
      if (!okCat) { return false; }
      if (!kw) { return true; }
      var text = (f.name + f.cat + f.desc + f.how).toLowerCase();
      return text.indexOf(kw) > -1;
    });
    render(list);
  }

  function bind() {
    var input = document.getElementById("foodSearch");
    if (input) {
      input.addEventListener("input", function () {
        keyword = input.value;
        applyFilter();
      });
    }

    var filterBox = document.getElementById("foodFilter");
    if (filterBox) {
      filterBox.addEventListener("click", function (e) {
        var chip = e.target;
        if (!chip || !chip.getAttribute || !chip.classList.contains("chip")) { return; }
        var chips = filterBox.querySelectorAll(".chip");
        for (var i = 0; i < chips.length; i++) { chips[i].className = "chip"; }
        chip.className = "chip active";
        category = chip.getAttribute("data-cat");
        applyFilter();
      });
    }

    var list = document.getElementById("foodList");
    if (list) {
      list.addEventListener("click", function (e) {
        var toggle = e.target;
        if (!toggle || !toggle.classList || !toggle.classList.contains("toggle")) { return; }
        var card = toggle.parentNode;
        var isOpen = card.classList.contains("open");
        if (isOpen) {
          card.className = card.className.replace(/\s*\bopen\b/g, "");
          toggle.innerHTML = "看怎么吃 &darr;";
        } else {
          card.className += " open";
          toggle.innerHTML = "收起吃法 &uarr;";
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bind();
    YN.loadJSON("food.json", function (data) {
      allFoods = data;
      render(allFoods);
    }, function () {
      var box = document.getElementById("foodList");
      if (box) {
        box.innerHTML = '<div class="col-sm-12"><p style="text-align:center;color:#b23b2e;">美食数据没有读取成功。请用 VS Code 的 Live Server 打开本站（http 地址）。</p></div>';
      }
    });
  });
})();
