/*
  spots.js —— 景点图鉴页专用脚本
  功能：
    1. 用 fetch 读取 spots.json，把九处景点渲染成卡片；
    2. 顶部地区按钮筛选（点“全部”恢复），并同步更新数量提示；
    3. 点击卡片打开 Bootstrap 模态框，填入大图、海拔、开放时间、介绍与提醒。
  作者：ooorange-t
*/
(function () {
  "use strict";

  var allSpots = [];              // 保存全部景点数据，筛选时不用重新请求
  var currentRegion = "all";      // 当前选中的地区

  /* ---------- 生成一张卡片 ---------- */
  function cardHtml(item) {
    return '' +
      '<div class="col-md-4 col-sm-6" style="margin-bottom:26px;" data-region="' + item.region + '">' +
        '<div class="spot-card" data-id="' + item.id + '" tabindex="0" role="button" aria-label="查看 ' + YN.escapeHtml(item.name) + ' 详情">' +
          '<div class="pic">' +
            '<img src="' + item.img + '" alt="' + YN.escapeHtml(item.name) + '：' + YN.escapeHtml(item.caption) + '" loading="lazy">' +
            '<span class="alt">海拔 ' + item.alt + '</span>' +
          '</div>' +
          '<div class="body">' +
            '<span class="reg">' + YN.escapeHtml(item.region) + '</span>' +
            '<h3>' + YN.escapeHtml(item.name) + '</h3>' +
            '<p>' + YN.escapeHtml(item.summary) + '</p>' +
            '<span class="more">看大图与提醒 &rarr;</span>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 渲染列表 ---------- */
  function render(list) {
    var box = document.getElementById("spotList");
    var empty = document.getElementById("spotEmpty");
    var count = document.getElementById("spotCount");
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
    if (count) { count.innerHTML = "共 " + list.length + " 处景点"; }
  }

  /* ---------- 筛选 ---------- */
  function applyFilter(region) {
    currentRegion = region;
    if (region === "all") { render(allSpots); return; }
    var list = allSpots.filter(function (s) { return s.region === region; });
    render(list);
  }

  /* ---------- 打开详情模态框 ---------- */
  function openModal(id) {
    var item = null;
    for (var i = 0; i < allSpots.length; i++) {
      if (allSpots[i].id === id) { item = allSpots[i]; break; }
    }
    if (!item) { return; }

    document.getElementById("spotModalTitle").innerHTML = YN.escapeHtml(item.name);
    document.getElementById("mImg").setAttribute("src", item.img);
    document.getElementById("mImg").setAttribute("alt", item.name + "：" + item.caption);
    document.getElementById("mCaption").innerHTML = "<b>图注</b>　" + YN.escapeHtml(item.caption) + "　（" + YN.escapeHtml(item.place) + "）";
    document.getElementById("mMeta").innerHTML =
      "海拔：<b>" + YN.escapeHtml(item.alt) + "</b>　·　开放时间：" + YN.escapeHtml(item.hours) + "　·　最佳季节：" + YN.escapeHtml(item.best);
    document.getElementById("mIntro").innerHTML = YN.escapeHtml(item.intro);
    document.getElementById("mTip").innerHTML = YN.escapeHtml(item.tip);

    if (window.jQuery) { window.jQuery("#spotModal").modal("show"); }
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    var filterBox = document.getElementById("spotFilter");
    if (filterBox) {
      filterBox.addEventListener("click", function (e) {
        var chip = e.target;
        if (!chip || !chip.getAttribute || !chip.classList.contains("chip")) { return; }
        var chips = filterBox.querySelectorAll(".chip");
        for (var i = 0; i < chips.length; i++) { chips[i].className = "chip"; }
        chip.className = "chip active";
        applyFilter(chip.getAttribute("data-region"));
      });
    }

    var list = document.getElementById("spotList");
    if (list) {
      list.addEventListener("click", function (e) {
        var node = e.target;
        while (node && node !== list && !node.classList.contains("spot-card")) { node = node.parentNode; }
        if (node && node !== list && node.classList.contains("spot-card")) {
          openModal(node.getAttribute("data-id"));
        }
      });
      // 键盘可达：回车也能打开
      list.addEventListener("keydown", function (e) {
        if (e.keyCode !== 13) { return; }
        var node = e.target;
        if (node && node.classList && node.classList.contains("spot-card")) {
          openModal(node.getAttribute("data-id"));
        }
      });
    }
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    bind();
    YN.loadJSON("spots.json", function (data) {
      allSpots = data;
      render(allSpots);
    }, function () {
      var box = document.getElementById("spotList");
      if (box) {
        box.innerHTML = '<div class="col-sm-12"><p style="text-align:center;color:#b23b2e;">景点数据没有读取成功。请用 VS Code 的 Live Server 打开本站（http 地址），不要双击 HTML 文件。</p></div>';
      }
    });
  });
})();
