(function () {
  const wrap = document.createElement("div");
  wrap.innerHTML = '<label>종류</label><select id="kind-input" style="width:100%;padding:12px;border-radius:10px;border:none;background:#2a2a3e;color:#fff"><option value="charger">🔌 충전기</option><option value="bank">🔋 보조배터리</option></select><label>용량 mAh (보조배터리만)</label><input type="text" id="mah-input" inputmode="numeric" placeholder="예: 10000">';
  const buttons = document.querySelector(".modal-buttons");
  buttons.parentNode.insertBefore(wrap, buttons);

  const oldOpen = openModal;
  openModal = function (c = null) {
    oldOpen(c);
    $("kind-input").value = (c && c.kind) || "charger";
    $("mah-input").value = (c && c.mah) || "";
  };

  const oldSave = $("save-btn").onclick;
  $("save-btn").onclick = function () {
    const id = editingId;
    const kind = $("kind-input").value;
    const mah = $("mah-input").value.trim();
    oldSave();
    if (!$("modal").classList.contains("hidden")) return;
    const c = id ? chargers.find(x => x.id === id) : chargers[0];
    c.kind = kind;
    c.mah = mah;
    save();
    render();
  };

  const oldRender = render;
  render = function () {
    oldRender();
    const records = window.AndroidBattery ? JSON.parse(AndroidBattery.records()) : [];
    const ids = JSON.parse(localStorage.getItem("al_log_ids") || "{}");
    document.querySelectorAll(".charger-card").forEach((card, i) => {
      const c = chargers[i];
      if (c.kind !== "bank") return;
      let total = 0;
      records.forEach(r => {
        if (ids[r.start] === c.id) total += Math.max(0, r.to - r.from);
      });
      const p = document.createElement("p");
      p.textContent = "🔋 " + (c.mah ? c.mah + "mAh · " : "") + "폰에 총 " + total + "% 채움";
      card.querySelector(".charger-info").append(p);
    });
  };

  render();
})();
