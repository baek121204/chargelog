(function () {
  const box = document.createElement("div");
  box.style.cssText = "background:#1c1c2e;border-radius:16px;padding:14px;margin-bottom:16px";
  box.innerHTML = '<b id="al-title">확인 중...</b><p id="al-info" class="sub"></p><canvas id="al-graph" width="600" height="200" style="width:100%"></canvas>';
  document.querySelector("main").prepend(box);

  let samples = [], profile = null;
  const learned = new Set();

  function mid(a) {
    if (!a.length) return 0;
    a.sort((x, y) => x - y);
    const h = Math.floor(a.length / 2);
    return a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2;
  }

  function learn(c) {
    const list = c.samples || (c.profile ? [c.profile] : []);
    list.push(profile);
    if (list.length > 20) list.shift();
    c.samples = list;
    const same = list.filter(s => s.type === profile.type);
    c.profile = {
      type: profile.type,
      w: mid(same.map(s => s.w)),
      max: mid(same.map(s => s.max).filter(m => m > 0))
    };
  }

  const oldRender = render;
  render = function () {
    oldRender();
    document.querySelectorAll(".charger-card").forEach((card, i) => {
      const c = chargers[i];
      const actions = card.querySelector(".charger-actions");
      const n = c.samples ? c.samples.length : (c.profile ? 1 : 0);
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = n ? "더 학습 (" + n + "회)" : "이 충전기로 저장";
      b.onclick = () => {
        if (!profile) { alert("충전기를 꽂고 15초 정도 기다려 주세요."); return; }
        if (learned.has(c.id)) { alert("뽑았다가 다시 꽂은 뒤 학습해 주세요."); return; }
        learn(c);
        learned.add(c.id);
        save();
        render();
      };
      const e = document.createElement("button");
      e.className = "secondary";
      e.textContent = "이름 수정";
      e.onclick = () => openModal(c);
      actions.prepend(b);
      actions.append(e);
    });
  };

  function guess(p) {
    return chargers
      .filter(c => c.profile && c.profile.type === p.type)
      .map(c => {
        const key = p.max && c.profile.max ? "max" : "w";
        return { c, diff: Math.abs(c.profile[key] - p[key]) / Math.max(c.profile[key], 1) };
      })
      .filter(x => x.diff < 0.25)
      .sort((a, b) => a.diff - b.diff);
  }

  function draw() {
    const g = document.getElementById("al-graph").getContext("2d");
    g.clearRect(0, 0, 600, 200);
    const top = Math.max(10, ...samples) * 1.2;
    g.strokeStyle = "#00b894";
    g.lineWidth = 4;
    g.beginPath();
    samples.forEach((w, i) => g.lineTo(i * 10, 200 - w / top * 200));
    g.stroke();
  }

  function tick() {
    const d = JSON.parse(AndroidBattery.read());
    const title = document.getElementById("al-title");
    const info = document.getElementById("al-info");
    if (!d.type) {
      samples = [];
      profile = null;
      learned.clear();
      title.textContent = "🔌 충전기를 꽂아 주세요";
      info.textContent = "배터리 " + d.level + "%";
      draw();
      return;
    }
    samples.push(d.watt);
    if (samples.length > 60) samples.shift();
    info.textContent = d.type + " · " + d.watt.toFixed(1) + "W · " + d.volt.toFixed(2) + "V · " + d.temp + "°C · " + d.level + "%";
    draw();
    if (samples.length < 15) {
      title.textContent = "⏳ 충전기 확인 중...";
      return;
    }
    profile = { type: d.type, max: d.max, w: mid(samples.slice(-15)) };
    const found = guess(profile);
    if (!found.length) {
      title.textContent = "❓ 처음 보는 충전기예요";
    } else if (found.length > 1 && found[1].diff - found[0].diff
