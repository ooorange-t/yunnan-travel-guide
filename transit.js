/*
  transit.js —— 经典线路页的“公共交通”板块（16 个州市切换）

  功能：
    1. 读取 transit.json，把 16 个州市渲染成可点击的城市标签；
    2. 点击某个城市后，渲染该市的面板：有没有地铁、地铁线路与换乘关系、
       公交运营主体、对游客最有用的线路、官方查询渠道、实用提醒；
    3. 页脚式的“资料来源”由 sources 数组统一渲染，每条都能点开核对。

  技术点：事件委托（一个监听管所有城市标签）、模板字符串拼接、
          文本统一 escapeHtml 防注入，切换城市不刷新页面。
  作者：ooorange-t
*/
(function (window, document) {
  "use strict";

  var YN = window.YN;
  var DATA = null;
  var CURRENT = "";

  function channelHtml(c) {
    var label = YN.escapeHtml(c.label);
    if (c.url) {
      return '<li class="tr-channel"><a href="' + YN.escapeHtml(c.url) + '" target="_blank" rel="noopener">'
           + label + '<span class="tr-out">↗</span></a></li>';
    }
    return '<li class="tr-channel"><span>' + label + '</span></li>';
  }

  function lineCard(item) {
    return '<div class="tr-line">'
         + '<div class="tr-line-no">' + YN.escapeHtml(item.no) + '</div>'
         + '<div class="tr-line-route">' + YN.escapeHtml(item.from)
         + '<span class="tr-arrow">→</span>' + YN.escapeHtml(item.to) + '</div>'
         + '<div class="tr-line-note">' + YN.escapeHtml(item.note || item.extra || "") + '</div>'
         + '</div>';
  }

  function metroCard(m) {
    var inter = "";
    if (m.inter && m.inter.length) {
      inter = '<ul class="tr-inter">';
      for (var i = 0; i < m.inter.length; i++) {
        inter += '<li>' + YN.escapeHtml(m.inter[i]) + '</li>';
      }
      inter += '</ul>';
    }
    return '<div class="metro-card">'
         + '<div class="metro-head"><span class="metro-no">' + YN.escapeHtml(m.no) + '</span></div>'
         + '<div class="metro-route">' + YN.escapeHtml(m.from)
         + '<span class="tr-arrow">↔</span>' + YN.escapeHtml(m.to) + '</div>'
         + (m.extra ? '<p class="metro-extra">' + YN.escapeHtml(m.extra) + '</p>' : '')
         + '<div class="metro-meta"><span>' + YN.escapeHtml(m.hours || "") + '</span>'
         + '<span>' + YN.escapeHtml(m.fare || "") + '</span></div>'
         + inter
         + '</div>';
  }

  function renderPanel(city) {
    var html = "";

    html += '<div class="tr-head">'
         + '<span class="tr-area">' + YN.escapeHtml(city.area) + '</span>'
         + '<h3>' + YN.escapeHtml(city.name) + '</h3>'
         + '<span class="tr-rail ' + (city.hasRail ? "has" : "none") + '">'
         + (city.hasRail ? "有城市轨道" : "无城市轨道") + '</span>'
         + '</div>';
    html += '<p class="tr-rail-text">' + YN.escapeHtml(city.rail) + '</p>';

    if (city.hasRail && city.metro && city.metro.length) {
      html += '<h4 class="tr-sub">地铁线路</h4>';
      html += '<div class="metro-grid">';
      for (var i = 0; i < city.metro.length; i++) {
        html += metroCard(city.metro[i]);
      }
      html += '</div>';

      if (city.transferRows && city.transferRows.length) {
        html += '<h4 class="tr-sub">换乘速查</h4>';
        html += '<div class="tr-transfer"><table><thead><tr><th>换乘站</th><th>可换线路</th></tr></thead><tbody>';
        for (var t = 0; t < city.transferRows.length; t++) {
          html += '<tr><td>' + YN.escapeHtml(city.transferRows[t].at) + '</td>'
               + '<td>' + YN.escapeHtml(city.transferRows[t].lines) + '</td></tr>';
        }
        html += '</tbody></table></div>';
      }
    }

    html += '<h4 class="tr-sub">公交与景区专线</h4>';
    html += '<p class="tr-operator"><b>运营主体：</b>' + YN.escapeHtml(city.operator) + '</p>';

    if (city.lines && city.lines.length) {
      html += '<div class="tr-lines">';
      for (var j = 0; j < city.lines.length; j++) {
        html += lineCard(city.lines[j]);
      }
      html += '</div>';
    } else {
      html += '<p class="tr-empty">这个城市的线路编号调整较频繁，本站不逐一罗列以免过期；请用下面的官方入口查当天的线路与班次。</p>';
    }

    if (city.channels && city.channels.length) {
      html += '<div class="tr-channels"><span class="tr-channels-t">官方查询入口</span><ul>';
      for (var k = 0; k < city.channels.length; k++) {
        html += channelHtml(city.channels[k]);
      }
      html += '</ul></div>';
    }

    if (city.tips && city.tips.length) {
      html += '<ul class="tr-tips">';
      for (var n = 0; n < city.tips.length; n++) {
        html += '<li>' + YN.escapeHtml(city.tips[n]) + '</li>';
      }
      html += '</ul>';
    }

    var panel = document.getElementById("transitPanel");
    if (panel) { panel.innerHTML = html; }
  }

  function renderTabs() {
    var box = document.getElementById("cityTabs");
    if (!box) { return; }
    var html = "";
    for (var i = 0; i < DATA.cities.length; i++) {
      var c = DATA.cities[i];
      html += '<button type="button" class="city-tab" data-city="' + c.id + '">'
           + YN.escapeHtml(c.name)
           + '<span class="city-dot ' + (c.hasRail ? "on" : "off") + '"></span>'
           + '</button>';
    }
    box.innerHTML = html;
  }

  function select(id) {
    var city = null;
    for (var i = 0; i < DATA.cities.length; i++) {
      if (DATA.cities[i].id === id) { city = DATA.cities[i]; break; }
    }
    if (!city) { return; }
    CURRENT = id;
    var tabs = document.querySelectorAll(".city-tab");
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].classList.toggle("active", tabs[j].getAttribute("data-city") === id);
    }
    renderPanel(city);
  }

  function renderSources() {
    var box = document.getElementById("transitSources");
    if (!box || !DATA.sources) { return; }
    var html = '<h4>资料来源 · 可点开核对</h4><ul class="source-list">';
    for (var i = 0; i < DATA.sources.length; i++) {
      var s = DATA.sources[i];
      html += '<li><a href="' + YN.escapeHtml(s.url) + '" target="_blank" rel="noopener">'
           + YN.escapeHtml(s.name) + '</a></li>';
    }
    html += '</ul>';
    box.innerHTML = html;
  }

  function init() {
    var tabs = document.getElementById("cityTabs");
    if (!tabs) { return; }

    YN.loadJSON("transit.json", function (data) {
      DATA = data;
      renderTabs();
      renderSources();
      select(data.cities[0].id);

      tabs.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest(".city-tab") : null;
        if (btn) { select(btn.getAttribute("data-city")); }
      });

      var note = document.getElementById("transitNote");
      if (note && data.note) {
        note.innerHTML = "<b>说明：</b>" + YN.escapeHtml(data.note);
      }
    }, function () {
      var panel = document.getElementById("transitPanel");
      if (panel) {
        panel.innerHTML = '<p class="tr-empty">公共交通数据没有读出来：请用 VS Code 的 Live Server 打开本站（http 地址）。</p>';
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
