const API = "http://localhost:3000";

const fileInput = document.getElementById("fileInput");
const preview = document.getElementById("preview");
const uploadBtn = document.getElementById("uploadBtn");

/* ===== Preview ===== */
fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;

  // จำกัดขนาด 5MB
  if (file.size > 5 * 1024 * 1024) {
    alert("ไฟล์ใหญ่เกิน 5MB");
    fileInput.value = "";
    preview.src = "";
    return;
  }

  if (file.type.startsWith("image/")) {
    const reader = new FileReader();
    reader.onload = e => preview.src = e.target.result;
    reader.readAsDataURL(file);
  } else {
    preview.src = "";
  }
});

/* ===== Upload ===== */
async function uploadFile() {
  const file = fileInput.files[0];
  if (!file) return alert("เลือกไฟล์ก่อน");

  const formData = new FormData();
  formData.append("file", file);

  uploadBtn.innerText = "Uploading...";
  uploadBtn.disabled = true;

  try {
    const res = await fetch(`${API}/upload`, {
      method: "POST",
      body: formData
    });

    if (res.ok) {
      alert("Upload สำเร็จ ✅");
      fileInput.value = "";
      preview.src = "";
      loadFiles();
    } else {
      alert("Upload ไม่สำเร็จ ❌");
    }

  } catch (err) {
    alert("เชื่อมต่อ Server ไม่ได้");
  }

  uploadBtn.innerText = "Upload";
  uploadBtn.disabled = false;
}

/* ===== Load Files ===== */
async function loadFiles() {
  try {
    const res = await fetch(`${API}/files`);
    const files = await res.json();

    const list = document.getElementById("fileList");
    list.innerHTML = "";

    files.forEach(file => {
      list.innerHTML += `
        <li>
          <span>${file}</span>

          <div>
            <a href="${API}/download/${file}" target="_blank">
              ⬇ Download
            </a>

            <button onclick="deleteFile('${file}')">
              🗑 Delete
            </button>
          </div>
        </li>
      `;
    });

  } catch {
    alert("โหลดรายการไฟล์ไม่สำเร็จ");
  }
}

/* ===== Delete ===== */
async function deleteFile(name) {
  if (!confirm(`ยืนยันการลบ ${name} ?`)) return;

  await fetch(`${API}/delete/${name}`, {
    method: "DELETE"
  });

  loadFiles();
}

loadFiles();
