/*
  guide.js —— 行程规划页专用脚本
  功能：
    1. 读取表单的月份、天数、偏好（多选）与预算档；
    2. 四条线路按偏好打分，选出最合适的一条；
    3. 按天数拼接逐日安排（超出标准天数时补充深度玩法，不足时截断并保留返程日）；
    4. 按档位与天数估算人均花费区间，并给出与季节相关的提醒。
  说明：所有计算在浏览器本地完成，不向服务器提交任何内容。
  作者：ooorange-t
*/
(function () {
  "use strict";

  /* ---------- 四条线路的逐日素材 ---------- */
  var ROUTES = {
    xibei: {
      name: "滇西北经典线",
      way: "昆明 → 大理 → 丽江 → 香格里拉",
      transport: "动车串联，海拔缓升",
      transportCost: 260,
      days: [
        { city: "昆明", text: "抵达昆明，翠湖与云南大学老校区一带散步，晚上到篆新农贸市场吃小锅米线" },
        { city: "昆明", text: "石林一日往返，看喀斯特石柱群，傍晚回市区" },
        { city: "大理", text: "昆明 → 大理（动车约 2 小时），大理古城与崇圣寺三塔" },
        { city: "大理", text: "环洱海：西岸生态廊道骑行、喜洲古镇，傍晚到双廊看日落" },
        { city: "丽江", text: "大理 → 丽江（动车约 1 小时），大研古城与狮子山万古楼" },
        { city: "丽江", text: "玉龙雪山大索道与蓝月谷，傍晚在束河古镇吃饭" },
        { city: "香格里拉", text: "丽江 → 香格里拉（动车约 1.5 小时），独克宗古城与松赞林寺" },
        { city: "香格里拉", text: "普达措国家公园（属都湖栈道慢走）与纳帕海环湖" }
      ],
      extras: [
        "丽江｜泸沽湖方向一日：里格半岛、猪槽船，早出晚归",
        "香格里拉｜独克宗古城慢走，纳帕海草原与马群",
        "丽江｜白沙古镇与玉湖村，避开大研的人流"
      ]
    },
    nannan: {
      name: "滇南热带线",
      way: "昆明 → 西双版纳（景洪 · 勐仑）",
      transport: "中老铁路动车，全程低海拔",
      transportCost: 320,
      days: [
        { city: "昆明", text: "抵达昆明，市区适应一天，晚上吃过桥米线" },
        { city: "景洪", text: "昆明 → 景洪（动车约 3 小时），傍晚逛告庄星光夜市" },
        { city: "勐仑", text: "热带植物园一整天：西区棕榈园、王莲池，东区雨林栈道" },
        { city: "景洪", text: "野象谷高空栈道，下午曼听公园与总佛寺" },
        { city: "景洪", text: "橄榄坝傣族园看干栏式竹楼，或在基诺山走一段村寨" }
      ],
      extras: [
        "普洱｜景迈山古茶园一日往返，看云海与茶山",
        "景洪｜澜沧江边慢走，补一顿傣味与冰咖啡"
      ]
    },
    dongnan: {
      name: "滇东南摄影线",
      way: "普者黑 → 元阳 → 建水",
      transport: "高铁加包车，多次早起",
      transportCost: 520,
      days: [
        { city: "普者黑", text: "昆明 → 普者黑（高铁约 1.5 小时），傍晚青龙山看日落" },
        { city: "普者黑", text: "荷塘泛舟（6–9 月荷花最盛），下午仙人洞村散步" },
        { city: "元阳", text: "转场元阳，山路弯多，傍晚坝达观景台看日落" },
        { city: "元阳", text: "清晨多依树看日出，上午补觉，下午老虎嘴日落与阿者科村" },
        { city: "建水", text: "元阳 → 建水，朱家花园、建水文庙、双龙桥，晚上西门吃烧豆腐" },
        { city: "建水", text: "临安古街与紫陶作坊，中午动车回昆明" }
      ],
      extras: [
        "建水｜团山民居与乡会桥，慢住一天",
        "普者黑｜摆龙湖与仙人洞村，补一场日落"
      ]
    },
    dianxi: {
      name: "滇西边城线",
      way: "腾冲 → 瑞丽 → 芒市",
      transport: "飞机加包车，节奏轻松",
      transportCost: 560,
      days: [
        { city: "腾冲", text: "昆明 → 腾冲（飞机约 1 小时），住和顺古镇，傍晚稻田边散步" },
        { city: "腾冲", text: "火山地质公园爬小空山，下午热海看大滚锅，晚上泡温泉" },
        { city: "腾冲", text: "银杏村（11–12 月）或北海湿地踩草排，顺路国殇墓园" },
        { city: "瑞丽", text: "腾冲 → 瑞丽（车程约 3 小时），一寨两国与莫里热带雨林" },
        { city: "芒市", text: "瑞丽 → 芒市，勐焕大金塔，从芒市机场返程" }
      ],
      extras: [
        "瑞丽｜姐告口岸与珠宝市场，下午回芒市",
        "腾冲｜荷花镇与滇西抗战纪念馆，补半天"
      ]
    }
  };

  /* ---------- 按偏好给线路打分 ---------- */
  function pickRoute(prefs, days, month) {
    var score = { xibei: 1, nannan: 1, dongnan: 1, dianxi: 1 };

    function has(p) { return prefs.indexOf(p) > -1; }

    if (has("自然风光")) { score.xibei += 2; score.nannan += 1; score.dongnan += 1; }
    if (has("古城人文")) { score.xibei += 2; score.dongnan += 1; score.dianxi += 1; }
    if (has("美食")) { score.nannan += 2; score.xibei += 1; }
    if (has("摄影")) { score.dongnan += 3; score.xibei += 1; score.dianxi += 1; }
    if (has("徒步")) { score.xibei += 2; score.dongnan += 1; }
    if (has("亲子")) { score.nannan += 2; score.xibei += 1; score.dianxi += 1; }

    if (days >= 7) { score.xibei += 2; }
    if (days <= 5) { score.nannan += 1; score.dianxi += 1; }

    if (month >= 11 || month <= 3) { score.nannan += 2; score.dianxi += 1; score.dongnan += 1; }
    if (month >= 10 || month <= 1) { score.dianxi += 1; }

    var best = "xibei";
    var keys = ["xibei", "nannan", "dongnan", "dianxi"];
    for (var i = 0; i < keys.length; i++) {
      if (score[keys[i]] > score[best]) { best = keys[i]; }
    }
    return { key: best, score: score };
  }

  /* ---------- 拼出逐日安排 ---------- */
  function buildDays(route, days) {
    var list = [];
    var i;

    // 最后一天留给返程，所以正文只排 days - 1 天
    var bodyNeed = days - 1;

    for (i = 0; i < route.days.length && list.length < bodyNeed; i++) {
      list.push(route.days[i]);
    }
    // 天数比标准线路长，用深度玩法补满
    var e = 0;
    while (list.length < bodyNeed && e < route.extras.length) {
      var lastCity = list.length ? list[list.length - 1].city : route.days[0].city;
      list.push({ city: lastCity, text: route.extras[e] + "（可作为机动日，按当天状态调整）" });
      e++;
    }
    // 还不够就排自由活动日
    while (list.length < bodyNeed) {
      var c = list.length ? list[list.length - 1].city : route.days[0].city;
      list.push({ city: c, text: "在 " + c + " 自由安排：睡到自然醒，补一顿想吃的，或临时加一个近郊小景点" });
    }
    // 最后一天返程
    var exitCity = list.length ? list[list.length - 1].city : route.days[0].city;
    list.push({ city: exitCity, text: "返程：从 " + exitCity + " 离开云南，动车或飞机请留出半天余量" });

    return list;
  }

  /* ---------- 预算 ---------- */
  function buildBudget(route, days, level) {
    var rate = { "经济": 380, "舒适": 680, "深度": 1200 }[level] || 680;
    var low = days * rate + route.transportCost;
    var high = Math.round(days * rate * 1.35 + route.transportCost);
    function round100(n) { return Math.round(n / 100) * 100; }
    return { low: round100(low), high: round100(high) };
  }

  /* ---------- 提醒 ---------- */
  function buildWarnings(routeKey, month, days, prefs) {
    var list = [];

    if (routeKey === "xibei" && days >= 4) {
      list.push("海拔会从 1 900 米升到 3 500 米：到丽江的第一晚别喝酒、别洗澡，第三天起动作放慢。");
    }
    if (routeKey === "xibei" && prefs.indexOf("徒步") > -1) {
      list.push("徒步要带登山杖与防滑鞋，山区下午常起雾，尽量上午走长段。");
    }
    if (month >= 6 && month <= 9) {
      list.push("这段时间是雨季，午后多阵雨，山区要留意塌方与临时封路，行程留一天机动。");
    }
    if (month === 4) {
      list.push("四月西双版纳有泼水节，机票与住宿要提前一个月订。");
    }
    if (month === 2 || month === 8 || month === 10) {
      list.push("春节、暑假与国庆是全年人流高峰，古城住宿价格会翻倍，能错峰就错峰。");
    }
    if (month === 12 || month <= 2) {
      list.push("冬季早晚温差大，雪山路面可能结冰；昆明早晚也要外套，中午可以穿短袖。");
    }
    if (month >= 6 && month <= 9) {
      list.push("菌子季只吃餐厅做熟的、认得的品种，见手青一类要煮足时间，出现不适应立即就医。");
    }
    if (prefs.indexOf("亲子") > -1) {
      list.push("带老人小孩就把每天的车程控制在三小时以内，玉龙雪山与普达措这类高海拔点要视状态决定。");
    }
    if (!list.length) {
      list.push("这条线节奏比较宽松，按上面的安排走即可；每天留出两小时机动，遇到好天气就多待一会儿。");
    }
    return list.slice(0, 4);
  }

  /* ---------- 渲染结果 ---------- */
  function render(resultBox, routeKey, month, days, prefs, level) {
    var route = ROUTES[routeKey];
    var dayList = buildDays(route, days);
    var budget = buildBudget(route, days, level);
    var warns = buildWarnings(routeKey, month, days, prefs);

    var html = '';
    html += '<p class="plan-title">' + YN.escapeHtml(route.name) + '</p>';
    html += '<p class="plan-sub">' + YN.escapeHtml(route.way) + '　·　' + YN.escapeHtml(route.transport) + '</p>';

    html += '<div class="plan-line">';
    html += '<span>' + days + ' 天</span>';
    html += '<span>' + month + ' 月出发</span>';
    html += '<span>' + YN.escapeHtml(level) + '档</span>';
    html += '<span>' + YN.escapeHtml(prefs.join(" / ") || "无特别偏好") + '</span>';
    html += '</div>';

    html += '<h4 style="font-size:15px;letter-spacing:.1em;color:#7c8a84;font-weight:400;margin:0 0 8px;">逐日安排</h4>';
    for (var i = 0; i < dayList.length; i++) {
      html += '<div class="plan-day">' +
                '<div class="d">D' + (i + 1) + '</div>' +
                '<div class="c"><b>' + YN.escapeHtml(dayList[i].city) + '</b>　' + YN.escapeHtml(dayList[i].text) + '</div>' +
              '</div>';
    }

    html += '<div class="plan-budget">人均预算约 <strong>¥' + YN.formatNum(budget.low) + ' – ' + YN.formatNum(budget.high) + '</strong>　' +
            '<span style="font-size:13px;color:#8b9891;">（' + days + ' 天，' + YN.escapeHtml(level) + '档，含省内交通与门票，不含往返云南的机票）</span></div>';

    html += '<h4 style="font-size:15px;letter-spacing:.1em;color:#7c8a84;font-weight:400;margin:22px 0 8px;">出发前要记住的几条</h4>';
    for (var j = 0; j < warns.length; j++) {
      html += '<div class="plan-warn">' + YN.escapeHtml(warns[j]) + '</div>';
    }

    html += '<p style="margin:20px 0 0;font-size:14px;">想看这条线的完整说明和另外三条对比，去 <a href="routes.html">经典线路</a>；' +
            '想按景点挑，去 <a href="spots.html">景点图鉴</a>。</p>';

    resultBox.innerHTML = html;
    resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /* ---------- 表单事件 ---------- */
  function bind() {
    var form = document.getElementById("planForm");
    var resultBox = document.getElementById("planResult");
    var err = document.getElementById("formErr");
    var prefBox = document.getElementById("prefBox");

    if (prefBox) {
      prefBox.addEventListener("change", function (e) {
        var label = e.target.parentNode;
        if (e.target.checked) {
          label.className = "on";
        } else {
          label.className = "";
        }
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        var month = parseInt(document.getElementById("month").value, 10);
        var days = parseInt(document.getElementById("days").value, 10);
        var level = document.getElementById("budget").value;

        // 天数校验：必须是不小于 3 且不大于 15 的整数
        if (isNaN(days) || days < 3 || days > 15) {
          if (err) { err.style.display = "block"; }
          return;
        }
        if (err) { err.style.display = "none"; }

        var prefs = [];
        var boxes = prefBox ? prefBox.querySelectorAll('input[type="checkbox"]') : [];
        for (var i = 0; i < boxes.length; i++) {
          if (boxes[i].checked) { prefs.push(boxes[i].value); }
        }

        var picked = pickRoute(prefs, days, month);
        render(resultBox, picked.key, month, days, prefs, level);
      });
    }

    var reset = document.getElementById("resetBtn");
    if (reset) {
      reset.addEventListener("click", function () {
        document.getElementById("month").value = "7";
        document.getElementById("days").value = "7";
        document.getElementById("budget").value = "舒适";
        var boxes = prefBox.querySelectorAll('input[type="checkbox"]');
        for (var i = 0; i < boxes.length; i++) {
          boxes[i].checked = (i === 0);
          boxes[i].parentNode.className = (i === 0) ? "on" : "";
        }
        if (err) { err.style.display = "none"; }
        resultBox.innerHTML = '<div class="plan-empty"><span class="big">滇</span>已恢复默认。点“生成我的行程”重新计算。</div>';
      });
    }
  }

  document.addEventListener("DOMContentLoaded", bind);
})();
