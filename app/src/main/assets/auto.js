var al = { profile: null, level: 0, samples: [], learned: new Set() };
al.mid = function (a) {
  if (!a.length) return 0;
  a.sort((x, y) => x - y);
  var h = Math.floor(a.length / 2);
  return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
};
(function () {
  var box = document.createElement("div");
  box.style.cssText = "background:#1c1c2e;border-radius:16px;padding:14px;margin-bottom:16px";
  box.innerHTML = '<b id="al-title"></b><p id="al-info" class="sub"></p><canvas id="al-graph" width="600" height="200" style="width:100%"></canvas>';
  document.querySelector("main").prepend(box);

  function guess(p) {
    return chargers.filter(c => c.profile && c.profile.type === p.type)
      .map(c => {
        var k = p.max && c.profile.max ? "max" : "w";
        return { c: c, diff: Math.abs(c.profile[k] - p[k]) / Math.max(c.profile[k], 1) };
      })
      .filter(x => x.diff < 0.25).sort((a, b) => a.diff - b.diff);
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

  functi
