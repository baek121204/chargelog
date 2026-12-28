(function () {
  const wrap = document.createElement("div");
  wrap.innerHTML = '<label>종류</label><select id="kind-input" style="width:100%;padding:12px;border-radius:10px;border:none;background:#2a2a3e;color:#fff"><option value="charger">🔌 충전기</option><option value="bank">🔋 보조배터리</option></select><label>용량 mAh (보조배터리만)</label><input type="text" id="mah-input" inputmode="numeric" placeholder="예: 10000">';
  const buttons = document.querySelector(".modal-buttons");
  buttons.parentNode.insertBefore(wrap, buttons);

  function redraw() {
    try {
      render();
    } catch (e) {
      alert("화면 오류: " + e.message);
    }
  }

  const oldOpen = openModal;
  openModal = function (c = null) {
    oldOpen(c);
    $("kind-input").value = (c && c.kind) || "charger";
    $("mah-input").value = (c && c.mah) || "";
  };

  $("save-btn").onclick = function () {
    const name = $("name-input").value.trim();
    if (!name) { alert("이름을 입력해주세요!"); return; }
    let c = chargers.find(x => x.id === editingId);
    if (!c) {
      c = { id: Date.now().toString(), uses: 0, createdAt: new Date().toISOString().slice(0, 10) };
      chargers.unshift(c);
    }
    c.name = name;
    c.memo = $("memo-input").value.trim();
    c.photo = currentPhoto;
    c.kind = $("kind-input").value;
    c.mah = $("mah-input").value.trim();
    try {
      save();
    } catch (e) {
      alert("저장 오류: " + e.message);
      return;
    }
    closeModal();
    redraw();
  };

  const oldRender = render;
  render = function () {
    oldRender();
        const records = AndroidBattery.records ? JSON.parse(AndroidBattery.records()) : [];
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

  redraw();
})();
