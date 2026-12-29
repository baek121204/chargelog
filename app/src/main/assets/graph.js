(function () {
  var main = document.querySelector("main");
  var page = document.createElement("div");
  page.style.cssText = "max-width:500px;margin:0 auto;display:none";
  var menu = document.createElement("div");
  menu.style.cssText = "display:flex;gap:10px;max-width:500px;margin:0 auto 16px";
  main.parentNode.insertBefore(menu, main);
  main.parentNode.insertBefore(page, main);

  var tabs = ["🔌 충전기", "📈 그래프"].map(function (name, i) {
    var b = document.createElement("button");
    b.textContent = name;
    b.className = "secondary";
    b.onclick = function () { show(i); };
    menu.append(b);
    return b;
  });
  function show(n) {
    main.style.display = n === 0 ? "" : "none";
    page.style.display = n === 1 ? "" : "none";
    tabs.forEach(function (b, i) { b.style.background = i === n ? "#6c5ce7" : "#2a2a3e"; });
  }

  var state = document.createElement("p");
  state.className = "sub";
  state.style.marginBottom = "12px";
  page.append(state);

  var charts = [
    { name: "전압", unit: "V", color: "#fdcb6e", get: function (d) { return d.volt; } },
    { name: "전류", unit: "A", color: "#74b9ff", get: function (d) { return d.volt ? d.watt / d.volt : 0; } },
    { name: "전력", unit: "W", color: "#00b894", get: function (d) { return d.watt; } },
    { name: "온도", unit: "°C", color: "#ff7675", get: function (d) { return d.temp; } }
  ];
  charts.forEach(function (c) {
    var box = document.createElement("div");
    box.style.cssText = "background:#1c1c2e;border-radius:16px;padding:14px;margin-bottom:12px";
    c.title = document.createElement("b");
    c.range = document.createElement("p");
    c.range.className = "sub";
    c.canvas = document.createElement("canvas");
    c.canvas.width = 600;
    c.canvas.height = 160;
    c.canvas.style.width = "100%";
    box.append(c.title, c.range, c.canvas);
    page.append(box);
    c.data = [];
  });

  function draw(c) {
    var min = Math.min.apply(null, c.data);
    var max = Math.max.apply(null, c.data);
    var pad = (max - min) * 0.1 || 0.5;
    var low = min - pad, span = max + pad - low;
    var g = c.canvas.getContext("2d");
    g.clearRect(0, 0, 600, 160);
    g.strokeStyle = c.color;
    g.lineWidth = 4;
    g.beginPath();
    c.data.forEach(function (v, i) { g.lineTo(i * 2, 160 - (v - low) / span * 160); });
    g.stroke();
    c.title.textContent = c.name + " " + c.data[c.data.length - 1].toFixed(2) + c.unit;
    c.range.textContent = "최저 " + min.toFixed(2) + " · 최고 " + max.toFixed(2);
  }

  var was = null;
  function tick() {
    var d = JSON.parse(AndroidBattery.read());
    var plugged = !!d.type;
    if (plugged !== was) {
      charts.forEach(function (c) { c.data = []; });
      was = plugged;
    }
    state.textContent = (plugged ? "⚡ 충전 중 (" + d.type + ")" : "🔋 사용 중 (전류·전력은 나가는 양)") + " · " + d.level + "% · 최근 5분";
    charts.forEach(function (c) {
      c.data.push(c.get(d));
      if (c.data.length > 300) c.data.shift();
      draw(c);
    });
  }
  show(0);
  tick();
  setInterval(tick, 1000);
})();
