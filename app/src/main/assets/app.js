const STORAGE_KEY = "chargelog_chargers";
let chargers = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let editingId = null;
let currentPhoto = null;
const $ = (id) => document.getElementById(id);
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(chargers)); }

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function render() {
  const list = $("charger-list");
  list.innerHTML = "";
  $("empty-msg").style.display = chargers.length ? "none" : "block";
  chargers.forEach((c) => {
    const card = make("div", "charger-card");
    if (c.photo) {
      const img = make("img");
      img.src = c.photo;
      card.append(img);
    }
    const info = make("div", "charger-info");
    info.append(make("h3", "", c.name), make("p", "", "사용 " + (c.uses || 0) + "회"));
    if (c.memo) info.append(make("p", "", c.memo));
    info.append(make("p", "", "등록: " + c.createdAt));
    const actions = make("div", "charger-actions");
    const use = make("button", "use-btn", "충전 +1");
    use.onclick = () => { c.uses = (c.uses || 0) + 1; save(); render(); };
    const del = make("button", "del-btn", "삭제");
    del.onclick = () => {
      chargers = chargers.filter((x) => x.id !== c.id);
      save();
      render();
    };
    actions.append(use, del);
    card.append(info, actions);
    list.append(card);
  });
}

function openModal(c = null) {
  editingId = c ? c.id : null;
  currentPhoto = c ? c.photo : null;
  $("modal-title").textContent = c ? "충전기 수정" : "충전기 등록";
  $("name-input").value = c ? c.name : "";
  $("memo-input").value = c ? c.memo || "" : "";
  $("photo-input").value = "";
  if (currentPhoto) $("photo-preview").src = currentPhoto;
  $("photo-preview-wrap").classList.toggle("hidden", !currentPhoto);
  $("modal").classList.remove("hidden");
}

function closeModal() {
  $("modal").classList.add("hidden");
  editingId = null;
  currentPhoto = null;
}

$("add-btn").onclick = () => openModal();
$("cancel-btn").onclick = closeModal;

$("photo-input").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 400 / Math.max(img.width, img.height));
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      currentPhoto = canvas.toDataURL("image/jpeg", 0.7);
      $("photo-preview").src = currentPhoto;
      $("photo-preview-wrap").classList.remove("hidden");
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

$("save-btn").onclick = () => {
  const name = $("name-input").value.trim();
  if (!name) { alert("이름을 입력해주세요!"); return; }
  let c = chargers.find((x) => x.id === editingId);
  if (!c) {
    c = { id: Date.now().toString(), uses: 0, createdAt: new Date().toISOString().slice(0, 10) };
    chargers.unshift(c);
  }
  c.name = name;
  c.memo = $("memo-input").value.trim();
  c.photo = currentPhoto;
  save();
  closeModal();
  render();
};

render();
