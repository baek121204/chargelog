(function () {
  const box = document.createElement("div");
  box.style.cssText = "background:#1c1c2e;border-radius:16px;padding:14px;margin-bottom:16px";
  box.innerHTML = '<b id="al-title">확인 중...</b><p id="al-info" class="sub"></p><canvas id="al-graph" width="600" height="200" style="width:100%"></canvas>';
  document.querySelector("main").prepend(box);

  let samples = [], profile = null;

  const oldRender = render;
  render = function () {
    oldRender();
    document.querySelectorAll(".charger-card").forEach((card, i) => {
      const c = chargers[i];
      const actions = card.querySelector(".charger-actions");
      const b = document.createElement("button");
      b.className = "secondary";
      b.textContent = c.profile ? "다시 측정 저장" : "이 충전기로 저장";
      b.onclick = () => {
        if (!profile) { alert("충전기를 꽂고 15초 정도 기다려 주세요."); return; }
        c.profile = profile; save(); render();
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
      localStorage.removeItem("al_counted");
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
    const sorted = samples.slice(-15).sort((a, b) => a - b);
    profile = { type: d.type, max: d.max, w: sorted[7] };
    const found = guess(profile);
    if (!found.length) {
      title.textContent = "❓ 처음 보는 충전기예요";
    } else if (found.length > 1 && found[1].diff - found[0].diff < 0.1) {
      title.textContent = "🤔 " + found.slice(0, 3).map(x => x.c.name).join(" 또는 ");
    } else {
      const c = found[0].c;
      title.textContent = "⚡ " + c.name + " 같아요";
      if (!localStorage.getItem("al_counted")) {
        localStorage.setItem("al_counted", "1");
        c.uses = (c.uses || 0) + 1;
        save();
        render();
      }
    }
  }

  render();
  tick();
  setInterval(tick, 1000);
})();
