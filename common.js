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
      // 分享版改动：数据已内嵌到本文件末尾，双击 index.html 也能正常显示；
      // 找不到对应内嵌数据时才回退到 fetch 读取 *.json。
      var key = String(url).replace(/^.*\//, "").replace(/\.json$/i, "");
      if (window.YN_DATA && window.YN_DATA[key]) { onOk(window.YN_DATA[key]); return; }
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

/* 内嵌数据：由 users.json、spots.json、food.json 原样复制，仅用于免服务器双击预览 */
window.YN_DATA = {
  users: {
  "summary": { "total": 36, "today": 3, "active": 21 },
  "byGroup": [
    { "name": "一年级", "value": 14 },
    { "name": "二年级", "value": 12 },
    { "name": "三年级", "value": 7 },
    { "name": "其他", "value": 3 }
  ],
  "byDay": [
    { "name": "12-22", "value": 9 },
    { "name": "12-23", "value": 4 },
    { "name": "12-24", "value": 7 },
    { "name": "12-25", "value": 3 },
    { "name": "12-26", "value": 6 },
    { "name": "12-27", "value": 4 },
    { "name": "12-28", "value": 3 }
  ],
  "byStatus": [
    { "name": "本周活跃", "value": 21 },
    { "name": "本周未活跃", "value": 15 }
  ]
},
  spots: [
  {
    "id": "shilin",
    "name": "石林",
    "place": "昆明 · 石林彝族自治县",
    "region": "昆明",
    "alt": "1 750 米",
    "hours": "8:00–18:00（以景区公告为准）",
    "best": "全年，3–5 月与 9–11 月最舒适",
    "img": "spot-shilin.jpg",
    "caption": "大石林片区，午后侧光下的石柱群",
    "summary": "喀斯特石柱拔地而起，像一片凝固的石头森林。",
    "intro": "石林是世界自然遗产“中国南方喀斯特”的组成部分，核心游览区由大石林、小石林、乃古石林等片区组成。大石林的“石林胜境”题刻与望峰亭、小石林的“阿诗玛”石峰是最常被拍到的两处。景区步道成环，走完核心区大约三小时。",
    "tip": "上午十点前后光线侧照，石柱的明暗层次最明显；景区内补给点少，进园前带足水。"
  },
  {
    "id": "erhai",
    "name": "洱海",
    "place": "大理 · 大理市",
    "region": "大理",
    "alt": "1 972 米",
    "hours": "全天开放（环湖公路与生态廊道）",
    "best": "3–5 月、9–11 月，冬季可看红嘴鸥",
    "img": "hero-erhai.jpg",
    "caption": "洱海西岸，清晨薄雾中的湖面与苍山雪线",
    "summary": "湖面开阔，西岸是苍山十九峰，东岸是双廊与挖色。",
    "intro": "洱海是云南第二大淡水湖，环湖一圈约一百二十公里。西岸的大理古城、才村、喜洲一线，田园与白族村落密集；东岸的双廊、挖色看日落最好。近年修好的环湖生态廊道适合骑行，机动车不能全程进入，反而让这一段安静下来。",
    "tip": "骑行选西岸生态廊道（才村—喜洲段约二十公里，坡度平缓）；看日出在才村码头，看日落在双廊。"
  },
  {
    "id": "lijiang",
    "name": "丽江古城",
    "place": "丽江 · 古城区",
    "region": "丽江",
    "alt": "2 416 米",
    "hours": "全天开放（部分院落另收门票）",
    "best": "全年，4–10 月雨水较多",
    "img": "spot-lijiang.jpg",
    "caption": "大研古城的石板巷，清晨几乎无人",
    "summary": "纳西族聚居的高原古城，水渠穿街过巷，抬头就是雪山。",
    "intro": "丽江古城（大研古城）是世界文化遗产，木府、四方街、狮子山万古楼是主要看点。城内石板路多、台阶多，一双软底鞋比什么攻略都管用。清晨六点到八点、夜里十点以后人最少，光线也最好。",
    "tip": "住宿选古城边缘比古城中心安静，也方便拖行李；古城内客栈木质结构居多，怕吵的要提前问清隔音。"
  },
  {
    "id": "yulong",
    "name": "玉龙雪山",
    "place": "丽江 · 玉龙纳西族自治县",
    "region": "丽江",
    "alt": "大索道上站 4 506 米，主峰 5 596 米",
    "hours": "约 7:00–16:00，索道需预约",
    "best": "10 月至次年 5 月，晴天多、能见度高",
    "img": "spot-yulong.jpg",
    "caption": "蓝月谷，钙化滩与雪山同框",
    "summary": "北半球最南的现代海洋性冰川，山脚还有一池蓝绿色的水。",
    "intro": "玉龙雪山有冰川公园（大索道，上站海拔 4 506 米）、牦牛坪（中索道）、云杉坪（小索道）三条线，其中大索道最热门，需提前在官方渠道预约时段。山脚的蓝月谷因石灰岩钙化呈蓝绿色，是雪山之外最容易被记住的一幕。",
    "tip": "上到大索道不要快走，走三步停一停；山上风大，冲锋衣比厚羽绒更实用，氧气罐按需买、不必人手一瓶。"
  },
  {
    "id": "pudacuo",
    "name": "普达措国家公园",
    "place": "迪庆 · 香格里拉市",
    "region": "香格里拉",
    "alt": "3 500–4 100 米",
    "hours": "约 8:00–16:00（以景区公告为准）",
    "best": "5–10 月，10 月中下旬有彩林",
    "img": "spot-pudacuo.jpg",
    "caption": "属都湖畔，云杉林与经幡",
    "summary": "高原湖泊、原始针叶林与草甸，是香格里拉最稳的一站。",
    "intro": "普达措国家公园由属都湖、碧塔海等片区组成，园内以观光车加栈道步行为主。海拔高、气温低，即使七月也要带外套。属都湖栈道约三公里，走慢一点，正好用来适应高原。",
    "tip": "到香格里拉的第一天别洗澡、别剧烈运动；园内餐饮选择很少，自带干粮和水。"
  },
  {
    "id": "lugu",
    "name": "泸沽湖",
    "place": "丽江 · 宁蒗（与四川盐源交界）",
    "region": "丽江",
    "alt": "2 690 米",
    "hours": "全天开放",
    "best": "4–6 月、9–11 月",
    "img": "spot-lugu.jpg",
    "caption": "泸沽湖岸边的猪槽船，远处是格姆女神山",
    "summary": "高原断层湖泊，摩梭人的村落沿湖一圈散开。",
    "intro": "泸沽湖一半在云南、一半在四川。里格半岛、大落水、小落水在云南一侧，走婚桥与草海在四川一侧。猪槽船游湖是常规项目，环湖公路自驾或包车一天能绕完，路窄弯多，慢一点开。",
    "tip": "环湖约七十公里，建议顺时针走；日出在里格半岛，日落在女神湾。"
  },
  {
    "id": "yuanyang",
    "name": "元阳梯田",
    "place": "红河 · 元阳县",
    "region": "其他",
    "alt": "1 400–2 000 米",
    "hours": "各观景台全天开放",
    "best": "11 月至次年 4 月灌水期，5–9 月是绿稻浪",
    "img": "spot-yuanyang.jpg",
    "caption": "多依树观景台，日出时水田像千万面镜子",
    "summary": "哈尼族开垦了千年的梯田，灌水期整片山谷都在反光。",
    "intro": "元阳梯田的核心观景点是多依树（日出）、坝达（日落）、老虎嘴（日落）和阿者科村（蘑菇房村落）。十一月至次年四月是灌水期，水面反光最好；五到九月稻子转绿，是另一种好看。山路弯多雾大，包车比自驾省心。",
    "tip": "看日出提前半小时到观景台占位；云海可遇不可求，雾大时多等二十分钟，山谷里的云开得很快。"
  },
  {
    "id": "banna",
    "name": "中科院热带植物园",
    "place": "西双版纳 · 勐仑镇",
    "region": "西双版纳",
    "alt": "550 米",
    "hours": "约 8:00–18:00",
    "best": "11 月至次年 4 月（避开湿热雨季）",
    "img": "spot-banna.jpg",
    "caption": "雨林中的傣式佛寺，晨雾与光柱",
    "summary": "中国面积最大的热带植物园，棕榈园和王莲池最出片。",
    "intro": "植物园分西区与东区。西区是园区景观，棕榈园、百花园、王莲池集中，适合半天慢逛；东区是热带雨林徒步，绞杀榕、大板根、老茎生花都在里面，需要体力。两个区之间可以坐电瓶车。",
    "tip": "版纳全年湿热，防晒霜和驱蚊液比相机更重要；园子大，进门先拿一张导览图。"
  },
  {
    "id": "heshun",
    "name": "和顺古镇",
    "place": "保山 · 腾冲市",
    "region": "其他",
    "alt": "1 600 米",
    "hours": "全天开放（部分院落另收门票）",
    "best": "11 月下旬至 12 月（银杏季）",
    "img": "spot-heshun.jpg",
    "caption": "和顺古镇的石板坡道，尽头是稻田与火山",
    "summary": "滇西侨乡，白墙黛瓦，出门就是稻田和火山。",
    "intro": "和顺是著名侨乡，图书馆、弯楼子民居博物馆、艾思奇故居是主要看点。古镇外的稻田、水碓和双虹桥是拍日落的位置。十一月下旬到十二月，附近的银杏村一片金黄，两地可以连着走。",
    "tip": "古镇清晨最安静，八点前几乎没有游客；腾冲温泉多，晚上安排一次泡汤很值。"
  }
],
  food: [
  {
    "id": "guoqiao",
    "name": "过桥米线",
    "cat": "米线主食",
    "han": "米",
    "desc": "一大碗滚汤上覆一层鸡油保温，生肉片、鹌鹑蛋、蔬菜依次下碗，最后放米线。汤要烫、料要薄，顺序错了味道就散。",
    "how": "先下生肉再下素菜，米线最后放，等一分钟再吃。蒙自、建水是原产地，昆明老字号也稳定。"
  },
  {
    "id": "xiaoguo",
    "name": "小锅米线",
    "cat": "米线主食",
    "han": "锅",
    "desc": "铜锅单份现煮，加鲜肉、韭菜、酸腌菜和油辣子，酸辣冲头，是昆明人从小吃到大的早点。",
    "how": "早点时段最地道，配一根油条；能吃辣就让老板多放油辣子。"
  },
  {
    "id": "qiguo",
    "name": "汽锅鸡",
    "cat": "汤锅",
    "han": "鸡",
    "desc": "建水紫陶汽锅不加一滴水，靠蒸汽凝成汤，鸡肉清甜，汤面浮一层薄油。加三七或天麻是常见吃法。",
    "how": "先喝原汤再吃肉；建水、昆明都能吃到，整只现蒸的需要等四十分钟以上。"
  },
  {
    "id": "larib",
    "name": "腊排骨火锅",
    "cat": "汤锅",
    "han": "腊",
    "desc": "丽江纳西做法，腌过的排骨炖时蔬，汤咸香，配一碟蘸水。冬天在古城里吃一锅，最抗冷。",
    "how": "先喝一碗汤，再涮菜；蘸水加小米辣和蒜末更对味。古城外围的店比主街便宜。"
  },
  {
    "id": "junzi",
    "name": "野生菌火锅",
    "cat": "菌子",
    "han": "菌",
    "desc": "六到九月的雨季限定，见手青、鸡枞、牛肝菌、干巴菌下锅，鲜得直接。菌子必须煮透，不认识的品种不要碰。",
    "how": "点套餐最省心，服务员会报每种菌的煮制时间；见手青要煮足十五分钟以上。"
  },
  {
    "id": "erbai",
    "name": "烧饵块",
    "cat": "小吃点心",
    "han": "饵",
    "desc": "米饼在炭火上烤到起泡，抹酱、夹油条或火腿，是昆明街头的三分钟早餐。",
    "how": "要“甜咸双拼”，芝麻酱加腐乳；刚烤好的最软，凉了就硬。"
  },
  {
    "id": "rushan",
    "name": "乳扇",
    "cat": "小吃点心",
    "han": "乳",
    "desc": "大理白族的奶制品，薄如纸、晾成扇状，火上一烤就卷，抹玫瑰酱或撒白糖。",
    "how": "在喜洲、大理古城的摊子上现烤现吃；凉的乳扇偏硬，适合带走。"
  },
  {
    "id": "posu",
    "name": "破酥包",
    "cat": "小吃点心",
    "han": "包",
    "desc": "面皮一层层起酥，掰开掉渣，馅有火腿、糖腿、鲜肉几种，是昆明老茶铺的标配。",
    "how": "趁热吃，配一杯普洱或豆浆；火腿馅偏咸香，糖腿馅更甜。"
  },
  {
    "id": "xianhua",
    "name": "鲜花饼",
    "cat": "小吃点心",
    "han": "花",
    "desc": "食用玫瑰入馅，酥皮包住花瓣，烤出来有很清的花香。云南人把它当日常点心，不只是伴手礼。",
    "how": "买现烤的，保质期只有几天；机场的盒装饼和现烤的味道差别不小。"
  },
  {
    "id": "shaodoufu",
    "name": "建水烧豆腐",
    "cat": "小吃点心",
    "han": "豆",
    "desc": "小方块豆腐在炭火上烤到鼓胀，蘸干辣椒面或腐乳汁。建水人围着一张小桌吃，吃一颗放一颗玉米粒计数。",
    "how": "坐西门豆腐摊，配一碗米线或汽锅鸡；刚烤的烫，别急着咬。"
  },
  {
    "id": "kaoyu",
    "name": "香茅草烤鱼",
    "cat": "傣味",
    "han": "鱼",
    "desc": "罗非鱼肚子里塞香茅草、姜蒜和辣椒，外面裹一层香茅，炭火烤到皮脆，酸辣带柠檬草香。",
    "how": "告庄夜市、傣族园都能吃到；配菠萝饭和一杯冰镇柠檬水。"
  },
  {
    "id": "boluo",
    "name": "菠萝饭",
    "cat": "傣味",
    "han": "菠",
    "desc": "糯米拌菠萝丁和糖，装进掏空的菠萝里蒸，甜糯带果酸，是傣味的甜口代表。",
    "how": "热吃最香；和烤鱼、酸笋一起点，一桌就齐了。"
  },
  {
    "id": "xuanwei",
    "name": "宣威火腿",
    "cat": "腌腊",
    "han": "腿",
    "desc": "云南最有名的火腿，肉色红亮、咸香回甜。切片蒸、炒青椒，或者做月饼馅都好吃。",
    "how": "在曲靖、宣威的农家菜馆点“火腿蒸乳饼”；整腿带回家需要看检疫和携带规定。"
  }
]
};
