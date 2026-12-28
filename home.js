/*
  home.js —— 首页专用脚本
  功能：
    1. 用 fetch 读取 users.json，把 summary 的三个数字填到图表上方；
    2. 用 ECharts 画三张图：柱状图（byGroup）、折线图（byDay）、饼图（byStatus）；
    3. 读取 tourism.json，画 2025 年各月游客量的柱线组合图，并渲染官方口径小卡；
    4. 月份条点击后显示当月出行建议（页面上的一处小交互）；
    5. 窗口尺寸变化时重绘图表，避免窄屏下图表被压扁。
  说明：读取数据必须通过 http 地址（VS Code 的 Live Server），双击打开的 file 地址读不到 JSON。
  作者：ooorange-t
*/
(function () {
  "use strict";

  var palette = ["#1d5c50", "#2f7a6b", "#c1592f", "#c9a227", "#7f9a8f", "#8c6d4f"];
  var charts = [];        // 保存三个图表实例，方便统一 resize

  /* ---------- 图表公共样式 ---------- */
  function baseTitle(text) {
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

  function axisCommon() {
    return {
      axisLine: { lineStyle: { color: "#d8d0c1" } },
      axisTick: { show: false },
      axisLabel: { color: "#6f7f79", fontSize: 11 }
    };
  }

  /* ---------- 图表 1：柱状图 · 各类注册用户的数量（byGroup） ---------- */
  function drawBar(data) {
    var names = data.byGroup.map(function (m) { return m.name; });
    var values = data.byGroup.map(function (m) { return m.value; });
    var chart = echarts.init(document.getElementById("chart1"));
    var xAxis = axisCommon();
    xAxis.type = "category";
    xAxis.data = names;
    xAxis.axisLabel = { color: "#6f7f79", fontSize: 11, interval: 0 };
    var yAxis = axisCommon();
    yAxis.type = "value";
    yAxis.splitLine = { lineStyle: { color: "#efe8da" } };

    chart.setOption({
      color: palette,
      title: baseTitle("各类注册用户的数量"),
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, formatter: "{b}：{c} 人" },
      grid: { left: 10, right: 16, top: 52, bottom: 6, containLabel: true },
      xAxis: xAxis,
      yAxis: yAxis,
      series: [{
        type: "bar",
        name: "人数",
        data: values,
        barWidth: "46%",
        itemStyle: { color: "#1d5c50", barBorderRadius: [2, 2, 0, 0] },
        emphasis: { itemStyle: { color: "#c1592f" } },
        label: { show: true, position: "top", color: "#143f37", fontSize: 12 }
      }]
    });
    charts.push(chart);
  }

  /* ---------- 图表 2：折线图 · 近 7 天每日新增（byDay） ---------- */
  function drawLine(data) {
    var names = data.byDay.map(function (m) { return m.name; });
    var values = data.byDay.map(function (m) { return m.value; });
    var chart = echarts.init(document.getElementById("chart2"));
    var xAxis = axisCommon();
    xAxis.type = "category";
    xAxis.data = names;
    xAxis.boundaryGap = false;
    var yAxis = axisCommon();
    yAxis.type = "value";
    yAxis.splitLine = { lineStyle: { color: "#efe8da" } };

    chart.setOption({
      color: palette,
      title: baseTitle("近 7 天每日新增注册用户"),
      tooltip: { trigger: "axis", formatter: "{b}<br/>新增 {c} 人" },
      grid: { left: 10, right: 20, top: 52, bottom: 6, containLabel: true },
      xAxis: xAxis,
      yAxis: yAxis,
      series: [{
        type: "line",
        name: "新增人数",
        data: values,
        smooth: true,
        symbol: "circle",
        symbolSize: 7,
        lineStyle: { width: 2.5, color: "#2f7a6b" },
        itemStyle: { color: "#c1592f", borderColor: "#fff", borderWidth: 1 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(47,122,107,0.32)" },
            { offset: 1, color: "rgba(47,122,107,0.02)" }
          ])
        },
        label: { show: true, position: "top", color: "#143f37", fontSize: 12 }
      }]
    });
    charts.push(chart);
  }

  /* ---------- 图表 3：饼图 · 本周活跃情况（byStatus） ---------- */
  function drawPie(data) {
    var items = data.byStatus.map(function (m) {
      return { name: m.name, value: m.value };
    });
    var chart = echarts.init(document.getElementById("chart3"));
    chart.setOption({
      color: ["#1d5c50", "#c9a227"],
      title: baseTitle("本周活跃用户占比"),
      tooltip: { trigger: "item", formatter: "{b}：{c} 人（{d}%）" },
      legend: { bottom: 4, icon: "circle", textStyle: { color: "#6f7f79", fontSize: 11 } },
      series: [{
        type: "pie",
        radius: "54%",
        center: ["50%", "52%"],
        data: items,
        itemStyle: { borderColor: "#fff", borderWidth: 2 },
        label: { show: true, formatter: "{b}\n{c} 人", color: "#4d5b56", fontSize: 11, lineHeight: 16 },
        labelLine: { length: 8, length2: 8 }
      }]
    });
    charts.push(chart);
  }

  /* ---------- 图表 4：柱线组合图 · 2025 年各月游客量（tourism.json） ---------- */
  function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  function drawMonth(data) {
    var el = document.getElementById("chartMonth");
    if (!el || !data.months || !data.months.length) { return; }

    var year = data.year || 2025;
    var names = [];
    var values = [];
    var daily = [];
    for (var i = 0; i < data.months.length; i++) {
      var m = data.months[i];
      names.push(m.m + " 月");
      values.push(m.v);
      daily.push(Math.round(m.v / daysInMonth(year, m.m) * 10) / 10);
    }

    var chart = echarts.init(el);
    chart.setOption({
      color: ["#1d5c50", "#c1592f"],
      title: baseTitle(year + " 年云南各月接待游客量（万人次）"),
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        formatter: function (params) {
          var idx = params[0].dataIndex;
          var m = data.months[idx];
          return "<b>" + m.m + " 月</b>　" + m.tag
               + "<br/>接待游客约 " + YN.formatNum(m.v) + " 万人次"
               + "<br/>日均约 " + daily[idx] + " 万人次";
        }
      },
      legend: { bottom: 2, icon: "circle", itemWidth: 8, textStyle: { color: "#6f7f79", fontSize: 11 } },
      grid: { left: 12, right: 24, top: 56, bottom: 46, containLabel: true },
      xAxis: {
        type: "category",
        data: names,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#d8d0c1" } },
        axisLabel: { color: "#6f7f79", fontSize: 11, interval: 0 },
        splitLine: { show: false }
      },
      yAxis: [
        {
          type: "value",
          name: "万人次",
          nameTextStyle: { color: "#98a5a0", fontSize: 11 },
          splitLine: { lineStyle: { color: "#efe8da" } },
          axisLabel: { color: "#6f7f79", fontSize: 11 },
          axisLine: { show: false }
        },
        {
          type: "value",
          name: "日均",
          nameTextStyle: { color: "#98a5a0", fontSize: 11 },
          splitLine: { show: false },
          axisLabel: { color: "#c1592f", fontSize: 11 },
          axisLine: { show: false }
        }
      ],
      series: [
        {
          name: "全月接待",
          type: "bar",
          data: values,
          barWidth: "48%",
          itemStyle: { color: "#2f7a6b", barBorderRadius: [2, 2, 0, 0] },
          emphasis: { itemStyle: { color: "#1d5c50" } },
          markPoint: {
            symbolSize: 44,
            label: { fontSize: 11, color: "#fff" },
            data: [
              { type: "max", name: "最高" },
              { type: "min", name: "最低" }
            ]
          }
        },
        {
          name: "日均接待",
          type: "line",
          yAxisIndex: 1,
          data: daily,
          smooth: true,
          symbol: "circle",
          symbolSize: 6,
          lineStyle: { width: 2, color: "#c1592f" },
          itemStyle: { color: "#c1592f", borderColor: "#fff", borderWidth: 1 }
        }
      ]
    });
    charts.push(chart);
  }

  /* ---------- 官方口径小卡与说明 ---------- */
  function renderAnchors(data) {
    var grid = document.getElementById("anchorGrid");
    if (grid) {
      var html = "";
      var list = data.anchors || [];
      for (var i = 0; i < list.length; i++) {
        var a = list[i];
        html += '<div class="anchor-item">'
              + '<span class="k">' + YN.escapeHtml(a.label) + '</span>'
              + '<span class="v">' + YN.escapeHtml(a.value) + '</span>'
              + '<span class="e">' + YN.escapeHtml(a.extra) + '</span>'
              + '</div>';
      }
      grid.innerHTML = html;
    }
    var note = document.getElementById("trafficNote");
    if (note && data.note) {
      note.innerHTML = "<b>说明：</b>" + YN.escapeHtml(data.note);
    }
  }

  function initTraffic() {
    if (typeof echarts === "undefined") { return; }
    YN.loadJSON("tourism.json", function (data) {
      renderAnchors(data);
      drawMonth(data);
    }, function () {
      var warn = document.getElementById("chartWarn");
      if (warn) { warn.style.display = "block"; }
    });
  }

  /* ---------- 汇总数字 ---------- */
  function fillSummary(summary) {
    var total = document.getElementById("statTotal");
    var today = document.getElementById("statToday");
    var active = document.getElementById("statActive");
    if (total) { total.innerHTML = summary.total; }
    if (today) { today.innerHTML = summary.today; }
    if (active) { active.innerHTML = summary.active; }
  }

  /* ---------- 读取数据并画图 ---------- */
  function initCharts() {
    if (typeof echarts === "undefined") { return; }
    YN.loadJSON("users.json", function (data) {
      if (data.summary) { fillSummary(data.summary); }
      if (data.byGroup && data.byGroup.length) { drawBar(data); }
      if (data.byDay && data.byDay.length) { drawLine(data); }
      if (data.byStatus && data.byStatus.length) { drawPie(data); }
    }, function () {
      // 读取失败（多半是因为用了 file:// 打开），给出可操作的提示
      var warn = document.getElementById("chartWarn");
      if (warn) { warn.style.display = "block"; }
    });
  }

  /* ---------- 月份建议 ---------- */
  var monthTips = {
    1: "一月是干季，晴天多。昆明翠湖的红嘴鸥在这时最多，雪山也最清楚；版纳白天二十多度，是避寒的选择。",
    2: "二月依旧干燥少雨，春节前后人流最大。想清静就把大理、丽江的行程错开初一至初五。",
    3: "三月花开：昆明圆通山樱花、罗平油菜花陆续上场，风大但很舒服，是拍照的好月份。",
    4: "四月进入旱季末尾，紫外线最强，也是傣族泼水节所在的月份，版纳人多、住宿要提前订。",
    5: "五月是雨季前的窗口期，草绿、水清、人还不算多，滇西北和滇东南都合适。",
    6: "六月雨季开始，午后常有阵雨。此时菌子刚上市，适合把行程放在昆明、建水这类城市周边。",
    7: "七月是雨季高峰，山区易塌方、云雾大。但香格里拉正是草甸最美的时候，注意路况与保暖。",
    8: "八月依旧多雨，也是学生假期，景区最挤。若走滇西北，把雪山安排在上午，下午容易起云。",
    9: "九月雨势渐弱，稻田转黄。元阳、普者黑都进入好季节，人流比十月少。",
    10: "十月是全年最舒服的月份之一，秋高气爽、能见度高。代价是国庆假期人多价高。",
    11: "十一月干爽，腾冲银杏村开始变黄，元阳梯田开始灌水，是摄影的好时段。",
    12: "十二月看雪山最稳，玉龙雪山晴天率高；昆明依旧有红嘴鸥，早晚温差大，要带厚外套。"
  };

  function initSeason() {
    var bar = document.getElementById("seasonBar");
    var tip = document.getElementById("seasonTip");
    if (!bar || !tip) { return; }

    bar.addEventListener("click", function (e) {
      var cell = e.target;
      while (cell && cell.parentNode !== bar) { cell = cell.parentNode; }
      if (!cell || !cell.getAttribute) { return; }
      var month = cell.getAttribute("data-month");
      if (!month) { return; }

      var cells = bar.querySelectorAll(".season-cell");
      for (var i = 0; i < cells.length; i++) {
        cells[i].className = cells[i].className.replace(/\s*\bactive\b/g, "");
      }
      cell.className += " active";
      tip.innerHTML = "<b>" + month + " 月：</b>" + monthTips[month];
    });
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initCharts();
    initTraffic();
    initSeason();
  });

  window.addEventListener("resize", function () {
    for (var i = 0; i < charts.length; i++) { charts[i].resize(); }
  });
})();
