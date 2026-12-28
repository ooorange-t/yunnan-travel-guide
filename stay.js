/*
  stay.js —— 住宿民宿页专用脚本
  功能：
    1. 用 fetch 读取 stays.json，把十家等级民宿渲染成卡片；
    2. 每张卡片画四条横向得分条（经济实惠 / 风景迷人 / 饭菜可口 / 装修风格）；
    3. 城市筛选 + 维度排序（综合 / 四个单项）；
    4. 两张 ECharts 图：分组条形图（四维对比）、雷达图（综合前三）；
    5. 渲染昆明、香格里拉、西双版纳的住宿区域建议。
  说明：数据必须通过 http 地址读取（VS Code 的 Live Server），双击打开读不到 JSON。
  作者：ooorange-t
*/
(function () {
  "use strict";

  var charts = [];
  var DIMS = [
    { key: "save", name: "经济实惠" },
    { key: "view", name: "风景迷人" },
    { key: "food", name: "饭菜可口" },
    { key: "design", name: "装修风格" }
  ];
  var state = { city: "all", sort: "total", all: [] };

  /* ---------- 小工具 ---------- */
  function avg(scores) {
    var sum = 0;
    for (var i = 0; i < DIMS.length; i++) { sum += scores[DIMS[i].key]; }
    return Math.round(sum / DIMS.length * 10) / 10;
  }

  function priceBand(save) {
    if (save >= 4.4) { return "亲民档"; }
    if (save >= 3.5) { return "中档"; }
    return "偏高";
  }

  function shortName(name) {
    return name.replace(/民宿|客栈|庄园|小院/g, "");
  }

  /* ---------- 1. 渲染卡片 ---------- */
  function renderCards(list) {
    var box = document.getElementById("stayList");
    var count = document.getElementById("stayCount");
    var empty = document.getElementById("stayEmpty");
    if (!box) { return; }

    if (count) {
      count.innerHTML = "共 " + list.length + " 家" + (state.city === "all" ? "民宿" : " · " + state.city);
    }
    if (empty) { empty.style.display = list.length ? "none" : "block"; }

    var html = "";
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      var total = avg(s.scores);
      var rows = "";
      for (var d = 0; d < DIMS.length; d++) {
        var val = s.scores[DIMS[d].key];
        rows += '<div class="score-row">'
              + '<span class="dim">' + DIMS[d].name + '</span>'
              + '<span class="score-bar"><i style="width:' + (val / 5 * 100) + '%"></i></span>'
              + '<b>' + val.toFixed(1) + '</b>'
              + '</div>';
      }
      html += '<div class="col-md-6 col-sm-12" style="margin-bottom:24px;">'
            + '<div class="stay-card' + (total >= 4.2 ? " stay-top3" : "") + '">'
            + '<div class="stay-head">'
            + '<span class="stay-place">' + YN.escapeHtml(s.city) + ' · ' + YN.escapeHtml(s.place) + '</span>'
            + '<span class="stay-level ' + (s.level === "甲级" ? "lv-a" : "lv-b") + '">' + YN.escapeHtml(s.levelText) + '</span>'
            + '</div>'
            + '<h3>' + YN.escapeHtml(s.name) + '</h3>'
            + '<p class="stay-type">' + YN.escapeHtml(s.type) + ' · 相对价格 ' + priceBand(s.scores.save) + '</p>'
            + '<div class="score-list">' + rows + '</div>'
            + '<p class="stay-total"><b>' + total.toFixed(1) + '</b><span>综合</span></p>'
            + '<p class="stay-desc">' + YN.escapeHtml(s.desc) + '</p>'
            + '<p class="stay-meta"><b>适合：</b>' + YN.escapeHtml(s.fit) + '</p>'
            + '<p class="stay-meta"><b>提醒：</b>' + YN.escapeHtml(s.tip) + '</p>'
            + '</div></div>';
    }
    box.innerHTML = html;
  }

  /* ---------- 2. 筛选与排序 ---------- */
  function apply() {
    var list = state.all.slice();
    if (state.city !== "all") {
      list = list.filter(function (s) { return s.city === state.city; });
    }
    list.sort(function (a, b) {
      if (state.sort === "total") { return avg(b.scores) - avg(a.scores); }
      return b.scores[state.sort] - a.scores[state.sort];
    });
    renderCards(list);
  }

  function initFilter() {
    var f = document.getElementById("stayFilter");
    if (f) {
      f.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-city]");
        if (!chip) { return; }
        var chips = f.querySelectorAll("[data-city]");
        for (var i = 0; i < chips.length; i++) { chips[i].className = chips[i].className.replace(/\s*\bactive\b/g, ""); }
        chip.className += " active";
        state.city = chip.getAttribute("data-city");
        apply();
      });
    }

    var s = document.getElementById("staySort");
    if (s) {
      s.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-sort]");
        if (!chip) { return; }
        var chips = s.querySelectorAll("[data-sort]");
        for (var i = 0; i < chips.length; i++) { chips[i].className = chips[i].className.replace(/\s*\bactive\b/g, ""); }
        chip.className += " active";
        state.sort = chip.getAttribute("data-sort");
        apply();
      });
    }
  }

  /* ---------- 3. 图表 ---------- */
  function chartTitle(text) {
    return {
      text: text,
      left: "center",
      top: 6,
      textStyle: {
        fontFamily: 'Georgia, "Songti SC", "Microsoft YaHei", serif',
        fontSize: 14,
        fontWeight: "normal",
        color: "#143f37"
      }
    };
  }

  function drawDims(list) {
    var el = document.getElementById("chartDims");
    if (!el) { return; }
    var names = list.map(function (s) { return shortName(s.name); });
    var series = DIMS.map(function (d, i) {
      return {
        name: d.name,
        type: "bar",
        data: list.map(function (s) { return s.scores[d.key]; }),
        barWidth: "16%",
        itemStyle: { color: ["#1d5c50", "#2f7a6b", "#c1592f", "#c9a227"][i] },
        label: { show: false }
      };
    });

    var chart = echarts.init(el);
    chart.setOption({
      title: chartTitle("十家民宿的四维得分"),
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
      legend: { bottom: 0, icon: "circle", itemWidth: 8, textStyle: { color: "#6f7f79", fontSize: 11 } },
      grid: { left: 6, right: 18, top: 46, bottom: 44, containLabel: true },
      xAxis: {
        type: "value",
        max: 5,
        splitLine: { lineStyle: { color: "#efe8da" } },
        axisLabel: { color: "#6f7f79", fontSize: 11 }
      },
      yAxis: {
        type: "category",
        data: names,
        inverse: true,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#d8d0c1" } },
        axisLabel: { color: "#4d5b56", fontSize: 11 }
      },
      series: series
    });
    charts.push(chart);
  }

  function drawRadar(list) {
    var el = document.getElementById("chartRadar");
    if (!el) { return; }
    var top = list.slice().sort(function (a, b) { return avg(b.scores) - avg(a.scores); }).slice(0, 3);

    var chart = echarts.init(el);
    chart.setOption({
      title: chartTitle("综合分前三"),
      tooltip: { trigger: "item" },
      legend: { bottom: 0, icon: "circle", itemWidth: 8, textStyle: { color: "#6f7f79", fontSize: 11 } },
      radar: {
        center: ["50%", "50%"],
        radius: "58%",
        splitNumber: 5,
        indicator: DIMS.map(function (d) { return { name: d.name, max: 5 }; }),
        axisName: { color: "#4d5b56", fontSize: 11 },
        splitLine: { lineStyle: { color: "#e4dccd" } },
        splitArea: { areaStyle: { color: ["#fff", "#faf7f1"] } },
        axisLine: { lineStyle: { color: "#e4dccd" } }
      },
      series: [{
        type: "radar",
        symbolSize: 5,
        data: top.map(function (s, i) {
          return {
            name: s.name,
            value: DIMS.map(function (d) { return s.scores[d.key]; }),
            lineStyle: { width: 2, color: ["#1d5c50", "#c1592f", "#c9a227"][i] },
            itemStyle: { color: ["#1d5c50", "#c1592f", "#c9a227"][i] },
            areaStyle: { opacity: 0.12 }
          };
        })
      }]
    });
    charts.push(chart);
  }

  /* ---------- 4. 三个城市的住宿建议 ---------- */
  function renderCityTips(tips) {
    var box = document.getElementById("cityTips");
    if (!box) { return; }
    var html = "";
    for (var i = 0; i < tips.length; i++) {
      var t = tips[i];
      html += '<div class="col-md-4 col-sm-12" style="margin-bottom:24px;">'
            + '<div class="city-tip-card">'
            + '<span class="no">0' + (i + 1) + '</span>'
            + '<h3>' + YN.escapeHtml(t.city) + '</h3>'
            + '<p class="area">' + YN.escapeHtml(t.area) + '</p>'
            + '<p>' + YN.escapeHtml(t.why) + '</p>'
            + '<p class="budget"><b>预算参考：</b>' + YN.escapeHtml(t.budget) + '</p>'
            + '<p class="stay-meta"><b>提醒：</b>' + YN.escapeHtml(t.tip) + '</p>'
            + '</div></div>';
    }
    box.innerHTML = html;
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    YN.loadJSON("stays.json", function (data) {
      state.all = data.stays || [];
      renderCityTips(data.cityTips || []);
      apply();
      if (typeof echarts !== "undefined" && state.all.length) {
        drawDims(state.all);
        drawRadar(state.all);
      }
    }, function () {
      var warn = document.getElementById("stayWarn");
      if (warn) { warn.style.display = "block"; }
    });

    initFilter();
  });

  window.addEventListener("resize", function () {
    for (var i = 0; i < charts.length; i++) { charts[i].resize(); }
  });
})();
