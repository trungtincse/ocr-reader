const $ = (id) => document.getElementById(id);
const drop = $("drop");
const preview = $("preview");
const placeholder = $("placeholder");
const output = $("output");
const statusEl = $("status");
const progress = $("progress");
const langSel = $("lang");
const copyBtn = $("copy");
const rerunBtn = $("rerun");

let currentImage = null; // Blob of the current image
let worker = null;
let workerLang = null;
let runId = 0; // ignore results of stale runs

function setStatus(text) {
  statusEl.textContent = text;
}

async function getWorker(lang) {
  if (worker && workerLang === lang) return worker;
  if (worker) await worker.terminate();
  worker = await Tesseract.createWorker(lang, 1, {
    logger: (m) => {
      if (m.status === "recognizing text") {
        progress.value = m.progress;
        setStatus(`Đang nhận dạng… ${Math.round(m.progress * 100)}%`);
      } else {
        setStatus(`${m.status}…`);
      }
    },
  });
  workerLang = lang;
  return worker;
}

function loadImage(blob) {
  if (!blob || !blob.type.startsWith("image/")) {
    setStatus("File không phải ảnh");
    return;
  }
  currentImage = blob;
  if (preview.src) URL.revokeObjectURL(preview.src);
  preview.src = URL.createObjectURL(blob);
  preview.hidden = false;
  placeholder.hidden = true;
  rerunBtn.disabled = false;
  runOcr();
}

async function runOcr() {
  if (!currentImage) return;
  const id = ++runId;
  output.value = "";
  copyBtn.disabled = true;
  rerunBtn.disabled = true;
  progress.hidden = false;
  progress.value = 0;
  setStatus("Đang tải mô hình…");
  const started = performance.now();
  try {
    const w = await getWorker(langSel.value);
    const { data } = await w.recognize(currentImage);
    if (id !== runId) return;
    output.value = data.text.trim();
    const secs = ((performance.now() - started) / 1000).toFixed(1);
    setStatus(
      output.value
        ? `Xong (${secs}s, độ tin cậy ${Math.round(data.confidence)}%)`
        : `Không tìm thấy text (${secs}s)`
    );
    copyBtn.disabled = !output.value;
  } catch (err) {
    if (id !== runId) return;
    console.error(err);
    setStatus(`Lỗi: ${err.message || err}`);
  } finally {
    if (id === runId) {
      progress.hidden = true;
      rerunBtn.disabled = false;
    }
  }
}

// Ctrl+V anywhere on the page
document.addEventListener("paste", (e) => {
  const items = e.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      e.preventDefault();
      loadImage(item.getAsFile());
      return;
    }
  }
});

// Drag & drop
["dragenter", "dragover"].forEach((ev) =>
  drop.addEventListener(ev, (e) => {
    e.preventDefault();
    drop.classList.add("over");
  })
);
["dragleave", "drop"].forEach((ev) =>
  drop.addEventListener(ev, () => drop.classList.remove("over"))
);
drop.addEventListener("drop", (e) => {
  e.preventDefault();
  loadImage(e.dataTransfer.files[0]);
});

// File picker
$("file").addEventListener("change", (e) => {
  loadImage(e.target.files[0]);
  e.target.value = "";
});

langSel.addEventListener("change", runOcr);
rerunBtn.addEventListener("click", runOcr);

copyBtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(output.value);
  const old = copyBtn.textContent;
  copyBtn.textContent = "Đã copy ✓";
  setTimeout(() => (copyBtn.textContent = old), 1200);
});
