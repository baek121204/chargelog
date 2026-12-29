var al = { profile: null, level: 0, samples: [], learned: new Set() };
al.mid = function (a) {
  if (!a.length) return 0;
  a.sort((x, y) => x - y);
  var h = Math.floor(a.length / 2);
  return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
};
al.band = function (level) {
  return level < 40 ? 0 : level < 60 ? 1 : 2;
};
(function () {
  var box = document.createElement("div");
  box.style.cssText = "background:#1c1c2e;border-radius:16px;padding:14px;margin-bottom:16px";
  box.innerHTML = '<b id="al-title"></b><p id="al-info" class="sub"></p><canvas id="al-graph" width="600" height="200" style="width:100%"></canvas>';
  document.querySelector("main").prepend(box);

  function guess(p) {
    var found = [];
    chargers.forEach(c => {
      var same = (c.samples || []).filter(s => s.type === p.type && s.level !== undefined && al.band(s.level) === al.band(p.level));
      if (!same.length) return;
      var max = al.mid(same.map(s => s.max).filter(m => m > 0));
      var useMax = p.max > 0 && max > 0;
      var base = useMax ? max : al.mid(same.map(s => s.w));
      var diff = Math.abs(base - (useMax ? p.max : p.w)) / Math.max(base, 1);
      found.push({ c: c, diff: diff });
    });
    return { any: found.length > 0, list: found.filter(x => x.diff < 0.25).sort((a, b) => a.diff - b.diff) };
  }
  function draw() {
    var g = $("al-graph").getContext("2d");
    g.clearRect(0, 0, 600, 200);
    var top = Math.max(10, ...al.samples) * 1.2;
    g.strokeStyle = "#00b894";
    g.lineWidth = 4;
    g.beginPath();
    al.samples.forEach((w, i) => g.lineTo(i * 10, 200 - w / top * 200));
    g.stroke();
  }
  function title(t) { $("al-title").textContent = t; }
  function tick() {
    var d = JSON.parse(AndroidBattery.read());
    al.level = d.level;
    al.profile = null;
    if (!d.type) {
      al.samples = [];
      al.learned.clear();
      title("🔌 충전기를 꽂아 주세요");
      $("al-info").textContent = "배터리 " + d.level + "%";
      return draw();
    }
    al.samples.push(d.watt);
    if (al.samples.length > 60) al.samples.shift();
    $("al-info").textContent = d.type + " · " + d.watt.toFixed(1) + "W · " + d.level + "%";
    draw();
    if (d.level >= 80) return title("🔋 80% 이상이라 판별을 쉬어요");
    if (al.samples.length < 15) return title("⏳ 충전기 확인 중...");
    al.profile = { type: d.type, max: d.max, w: al.mid(al.samples.slice(-15)), level: d.level };
    var r = guess(al.profile);
    var f = r.list;
    if (!r.any) title("📚 이 잔량에서는 학습이 더 필요해요");
    else if (!f.length) title("❓ 처음 보는 충전기예요");
    else if (f[1] && f[1].diff - f[0].diff < 0.1) title("🤔 " + f[0].c.name + " 또는 " + f[1].c.name);
    else title("⚡ " + f[0].c.name + " 같아요");
  }
  tick();
  setInterval(tick, 1000);
})();
