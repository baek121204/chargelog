(function () {
  function learn(c) {
    var list = c.samples || (c.profile ? [c.profile] : []);
    list.push(al.profile);
    if (list.length > 20) list.shift();
    c.samples = list;
    var same = list.filter(s => s.type === al.profile.type);
    c.profile = {
      type: al.profile.type,
      w: al.mid(same.map(s => s.w)),
      max: al.mid(same.map(s => s.max).filter(m => m > 0))
    };
  }

  function button(text, action) {
    var b = document.createElement("button");
    b.className = "secondary";
    b.textContent = text;
    b.onclick = action;
    return b;
  }

  var oldRender = render;
  render = function () {
    oldRender();
    document.querySelectorAll(".charger-card").forEach((card, i) => {
      var c = chargers[i];
      var actions = card.querySelector(".charger-actions");
      var n = c.samples ? c.samples.length : (c.profile ? 1 : 0);
      actions.prepend(button(n ? "더 학습 (" + n + "회)" : "이 충전기로 저장", function () {
        if (al.level >= 80) return alert("80% 미만일 때 학습해 주세요.");
        if (!al.profile) return alert("충전기를 꽂고 15초 기다려 주세요.");
        if (al.learned.has(c.id)) return alert("뽑았다가 다시 꽂은 뒤 학습해 주세요.");
        learn(c);
        al.learned.add(c.id);
        save();
        render();
      }));
      actions.append(button("이름 수정", () => openModal(c)));
    });
  };

  render();
})();
