// ========== 把下面的 firebaseConfig 替换成你自己在 Firebase 控制台复制的配置 ==========
const firebaseConfig = {
  apiKey: "AIzaSyBK78t2CwS5SPVAGiUYP4mOB0wHvtIopaU",
  authDomain: "live-order-board-ed67a.firebaseapp.com",
  projectId: "live-order-board-ed67a",
  storageBucket: "live-order-board-ed67a.firebasestorage.app",
  messagingSenderId: "944442950830",
  appId: "1:944442950830:web:02ee967028dbd55f82993f",
  measurementId: "G-7D5QKSVBNY"
};

// ==========================================================================

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const addBtn = document.getElementById("addBtn");

addBtn.addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  const item = document.getElementById("item").value.trim();
  const notes = document.getElementById("notes").value.trim();
  if(!name || !item){
    alert("请填写顾客姓名和菜品摘要。");
    return;
  }
  db.collection("orders").add({
    name,
    item,
    notes,
    status: "new",
    timestamp: Date.now()
  }).then(() => {
    document.getElementById("name").value = "";
    document.getElementById("item").value = "";
    document.getElementById("notes").value = "";
  }).catch(err => {
    console.error(err);
    alert("添加失败，请查看控制台");
  });
});

// 实时监听 orders 集合并按时间顺序渲染
db.collection("orders").orderBy("timestamp")
.onSnapshot(snapshot => {
  renderColumns(snapshot.docs);
});

function renderColumns(docs){
  ["new","preparing","ready","collected"].forEach(s => {
    document.getElementById(s).innerHTML = `<h2>${capitalize(s)}</h2>`;
  });

  docs.forEach(doc => {
    const d = doc.data();
    const div = document.createElement("div");
    div.className = "order";
    const time = new Date(d.timestamp).toLocaleString();
    div.innerHTML = `
      <p><strong>${escapeHtml(d.name)}</strong></p>
      <p>${escapeHtml(d.item)}</p>
      <p class="meta">${escapeHtml(d.notes || "")}</p>
      <p class="meta">${time}</p>
      <div>
        ${d.status !== "collected" ? `<button onclick="moveOrder('${doc.id}', '${d.status}')">Next →</button>` : ""}
        <button onclick="deleteOrder('${doc.id}')">删除</button>
      </div>
    `;
    document.getElementById(d.status).appendChild(div);
  });
}

function moveOrder(id, current){
  const flow = { new:"preparing", preparing:"ready", ready:"collected", collected:"collected" };
  db.collection("orders").doc(id).update({ status: flow[current] });
}

function deleteOrder(id){
  if(confirm("确认删除此订单？")){
    db.collection("orders").doc(id).delete();
  }
}

function capitalize(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

// 简单防 XSS（前端展示用）
function escapeHtml(unsafe){
  return unsafe ? unsafe.replace(/[&<"'>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c])) : "";
}
