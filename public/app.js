// Vị trí 12 cung trên lưới 4x4 truyền thống (row, col tính từ 1..4)
const CUNG_POSITIONS = {
  6: [1, 1],  // Tỵ
  7: [1, 2],  // Ngọ
  8: [1, 3],  // Mùi
  9: [1, 4],  // Thân
  5: [2, 1],  // Thìn
  10: [2, 4], // Dậu
  4: [3, 1],  // Mão
  11: [3, 4], // Tuất
  3: [4, 1],  // Dần
  2: [4, 2],  // Sửu
  1: [4, 3],  // Tý
  12: [4, 4], // Hợi
};

const state = {
  laSo: null,
  laSoText: "",
  chatHistory: [],
  isStreaming: false,
};

const el = {
  form: document.getElementById("laso-form"),
  btnSubmit: document.getElementById("btn-submit"),
  formError: document.getElementById("form-error"),
  resultArea: document.getElementById("result-area"),
  grid: document.getElementById("tuvi-grid"),
  daivanList: document.getElementById("daivan-list"),
  tabAnalyze: document.getElementById("tab-analyze"),
  tabChat: document.getElementById("tab-chat"),
  panelAnalyze: document.getElementById("panel-analyze"),
  panelChat: document.getElementById("panel-chat"),
  btnAnalyze: document.getElementById("btn-analyze"),
  analyzeStatus: document.getElementById("analyze-status"),
  analyzeOutput: document.getElementById("analyze-output"),
  chatMessages: document.getElementById("chat-messages"),
  chatForm: document.getElementById("chat-form"),
  chatInput: document.getElementById("chat-input"),
  btnSend: document.getElementById("btn-send"),
};

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Chuyển Markdown cơ bản sang HTML an toàn (sau khi đã escape HTML) */
function renderMarkdown(rawText) {
  // Lọc bỏ block <think>...</think> nếu model reasoning trả về
  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/i, "")
    .trim();

  if (!cleaned) return "";

  const lines = escapeHtml(cleaned).split(/\r?\n/);
  const html = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      html.push("</ul>");
      inUl = false;
    }
    if (inOl) {
      html.push("</ol>");
      inOl = false;
    }
  };

  const inlineFormat = (text) =>
    text
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      closeLists();
      continue;
    }
    if (/^---+$/.test(trimmed)) {
      closeLists();
      html.push("<hr />");
      continue;
    }
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      closeLists();
      const level = Math.min(hMatch[1].length + 1, 4);
      html.push(`<h${level}>${inlineFormat(hMatch[2])}</h${level}>`);
      continue;
    }
    const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (inOl) {
        html.push("</ol>");
        inOl = false;
      }
      if (!inUl) {
        html.push("<ul>");
        inUl = true;
      }
      html.push(`<li>${inlineFormat(ulMatch[1])}</li>`);
      continue;
    }
    const olMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (olMatch) {
      if (inUl) {
        html.push("</ul>");
        inUl = false;
      }
      if (!inOl) {
        html.push("<ol>");
        inOl = true;
      }
      html.push(`<li>${inlineFormat(olMatch[1])}</li>`);
      continue;
    }
    closeLists();
    html.push(`<p>${inlineFormat(trimmed)}</p>`);
  }

  closeLists();
  return html.join("\n");
}

function renderLaSo(laSo) {
  const { thienBan, thapNhiCung, daiVan } = laSo;
  el.grid.innerHTML = "";

  // Tạo 12 cung
  for (const cung of thapNhiCung) {
    const [row, col] = CUNG_POSITIONS[cung.cungSo];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cung-cell" + (cung.cungChu === "Mệnh" ? " is-menh" : "");
    btn.style.gridRow = String(row);
    btn.style.gridColumn = String(col);

    const chinhTinh = cung.cungSao.filter((s) => s.saoLoai === 1);
    const catTinh = cung.cungSao.filter(
      (s) => s.saoLoai > 1 && s.saoLoai < 10 && s.vongTrangSinh === 0
    );
    const satTinh = cung.cungSao.filter(
      (s) => s.saoLoai >= 10 && s.vongTrangSinh === 0
    );
    const trangSinh = cung.cungSao.find((s) => s.vongTrangSinh === 1);

    const chinhTinhHtml = chinhTinh.length
      ? chinhTinh
          .map(
            (s) =>
              `<div class="chinh-tinh-item ${s.cssSao}">${escapeHtml(s.saoTen)}${
                s.saoDacTinh ? ` (${escapeHtml(s.saoDacTinh)})` : ""
              }</div>`
          )
          .join("")
      : `<div class="chinh-tinh-vcd">Vô chính diệu</div>`;

    const renderSaoList = (list) =>
      list
        .map(
          (s) =>
            `<div class="sao-item ${s.cssSao}">${escapeHtml(s.saoTen)}${
              s.saoDacTinh
                ? ` <span class="sao-dt">(${escapeHtml(s.saoDacTinh)})</span>`
                : ""
            }</div>`
        )
        .join("");

    const flagsHtml = [
      cung.tuanTrung ? `<span class="flag-badge flag-tuan">Tuần</span>` : "",
      cung.trietLo ? `<span class="flag-badge flag-triet">Triệt</span>` : "",
    ]
      .filter(Boolean)
      .join("");

    btn.innerHTML = `
      <div class="cung-head">
        <span class="cung-chi">${escapeHtml(cung.cungTen)} · ${escapeHtml(cung.hanhCung)}</span>
        <span class="cung-chu">${escapeHtml(cung.cungChu)}${
          cung.cungThan ? `<span class="cung-than-tag">Thân</span>` : ""
        }</span>
        <span class="cung-daihan">${cung.cungDaiHan}</span>
      </div>
      <div class="cung-chinh-tinh">${chinhTinhHtml}</div>
      <div class="cung-phu-tinh">
        <div class="sao-col">${renderSaoList(catTinh)}</div>
        <div class="sao-col sao-col-bad">${renderSaoList(satTinh)}</div>
      </div>
      <div class="cung-foot">
        <span>${trangSinh ? escapeHtml(trangSinh.saoTen) : ""}</span>
        <span class="cung-badges">${flagsHtml}</span>
        <span>${escapeHtml(cung.cungTieuHan)}</span>
      </div>
    `;

    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".cung-cell.is-selected")
        .forEach((n) => n.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      askAboutPrompt(
        `Hãy luận giải chi tiết cung ${cung.cungChu} (${cung.cungTen}) trên lá số của tôi, gồm các chính tinh, phụ tinh và ảnh hưởng thực tế.`
      );
    });

    el.grid.appendChild(btn);
  }

  // Ô Thiên Bàn ở giữa (2x2)
  const center = document.createElement("div");
  center.className = "thienban-cell";
  center.innerHTML = `
    <div class="tb-title-wrap">
      <h3 class="tb-name">${escapeHtml(thienBan.ten)}</h3>
      <p class="tb-sub">${escapeHtml(thienBan.amDuongNamSinh)} ${escapeHtml(thienBan.namNu)} · ${escapeHtml(thienBan.amDuongMenh)}</p>
    </div>
    <div class="tb-rows">
      <div class="tb-row">
        <span class="tb-label">Dương lịch</span>
        <span class="tb-value">${thienBan.ngayDuong}/${thienBan.thangDuong}/${thienBan.namDuong}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Âm lịch</span>
        <span class="tb-value">${thienBan.ngayAm}/${thienBan.thangAm}/${thienBan.namAm}${thienBan.thangNhuan ? " (nhuận)" : ""}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Tứ trụ Can Chi</span>
        <span class="tb-value">${escapeHtml(thienBan.canNamTen)} ${escapeHtml(thienBan.chiNamTen)} · ${escapeHtml(thienBan.gioSinh)}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Năm xem hạn</span>
        <span class="tb-value">${thienBan.namXem} (${escapeHtml(thienBan.canChiNamXem)}) · ${thienBan.tuoiAm} tuổi</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Bản Mệnh</span>
        <span class="tb-value">${escapeHtml(thienBan.banMenh)}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Cục</span>
        <span class="tb-value">${escapeHtml(thienBan.tenCuc)}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Mệnh chủ</span>
        <span class="tb-value">${escapeHtml(thienBan.menhChu)}</span>
      </div>
      <div class="tb-row">
        <span class="tb-label">Thân chủ</span>
        <span class="tb-value">${escapeHtml(thienBan.thanChu)}</span>
      </div>
    </div>
    <div class="tb-highlight">${escapeHtml(thienBan.sinhKhac)}</div>
  `;
  el.grid.appendChild(center);

  // Render Timeline Đại vận
  el.daivanList.innerHTML = "";
  for (const dv of daiVan) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "daivan-item" + (dv.dangHienTai ? " is-current" : "");
    item.innerHTML = `
      <div class="dv-age">${dv.tuoiBatDau}–${dv.tuoiKetThuc} tuổi${dv.dangHienTai ? " (Hiện tại)" : ""}</div>
      <div class="dv-years">Năm ${dv.namBatDau}–${dv.namKetThuc}</div>
      <div class="dv-cung">Cung ${escapeHtml(dv.cungChu)} (${escapeHtml(dv.cungTen)})</div>
      <div class="dv-stars">${escapeHtml(dv.chinhTinh.join(", "))}</div>
    `;
    item.addEventListener("click", () => {
      askAboutPrompt(
        `Hãy phân tích chi tiết Đại vận ${dv.tuoiBatDau}–${dv.tuoiKetThuc} tuổi (năm ${dv.namBatDau}–${dv.namKetThuc}) đi qua cung ${dv.cungChu} (${dv.cungTen}): cơ hội, thử thách và lời khuyên cụ thể.`
      );
    });
    el.daivanList.appendChild(item);
  }
}

function switchTab(tabName) {
  const isAnalyze = tabName === "analyze";
  el.tabAnalyze.classList.toggle("is-active", isAnalyze);
  el.tabChat.classList.toggle("is-active", !isAnalyze);
  el.tabAnalyze.setAttribute("aria-selected", String(isAnalyze));
  el.tabChat.setAttribute("aria-selected", String(!isAnalyze));
  el.panelAnalyze.hidden = !isAnalyze;
  el.panelChat.hidden = isAnalyze;
}

el.tabAnalyze.addEventListener("click", () => switchTab("analyze"));
el.tabChat.addEventListener("click", () => switchTab("chat"));

/** Đọc SSE stream từ Cloudflare Workers AI (hỗ trợ cả định dạng Workers AI & OpenAI delta) */
async function readSSEStream(response, onChunk) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";

    for (const rawLine of parts) {
      const line = rawLine.trim();
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;

      try {
        const parsed = JSON.parse(payload);
        const piece =
          typeof parsed.response === "string"
            ? parsed.response
            : typeof parsed.choices?.[0]?.delta?.content === "string"
              ? parsed.choices[0].delta.content
              : "";
        if (piece) {
          fullText += piece;
          onChunk(fullText);
        }
      } catch {
        // Bỏ qua các mảnh không phải JSON
      }
    }
  }

  return fullText;
}

async function runAnalyze() {
  if (!state.laSoText || state.isStreaming) return;
  state.isStreaming = true;
  el.btnAnalyze.disabled = true;
  el.analyzeStatus.textContent = "Qwen 3.8 27B đang đọc lá số và luận giải...";
  el.analyzeOutput.innerHTML = `<p class="placeholder-text">Đang khởi tạo luận giải...</p>`;

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ laSoText: state.laSoText }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Lỗi máy chủ (${res.status})`);
    }

    const full = await readSSEStream(res, (text) => {
      el.analyzeOutput.innerHTML =
        renderMarkdown(text) ||
        `<p class="placeholder-text">Đang suy luận lá số...</p>`;
    });

    if (!full.trim()) {
      el.analyzeOutput.innerHTML = `<p class="placeholder-text">Không nhận được nội dung phản hồi từ AI.</p>`;
    }
    el.analyzeStatus.textContent = "Đã hoàn tất luận giải.";
  } catch (err) {
    el.analyzeStatus.textContent = "";
    el.analyzeOutput.innerHTML = `<p class="form-error">${escapeHtml(
      err instanceof Error ? err.message : "Không thể kết nối AI."
    )}</p>`;
  } finally {
    state.isStreaming = false;
    el.btnAnalyze.disabled = false;
  }
}

el.btnAnalyze.addEventListener("click", runAnalyze);

function appendChatBubble(role, htmlContent) {
  const empty = el.chatMessages.querySelector(".chat-empty");
  if (empty) empty.remove();

  const div = document.createElement("div");
  div.className = `msg ${role === "user" ? "msg-user" : "msg-assistant markdown-body"}`;
  div.innerHTML = htmlContent;
  el.chatMessages.appendChild(div);
  el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
  return div;
}

async function sendChatMessage(question) {
  const q = question.trim();
  if (!q || !state.laSoText || state.isStreaming) return;

  switchTab("chat");
  state.isStreaming = true;
  el.btnSend.disabled = true;
  el.chatInput.value = "";

  appendChatBubble("user", escapeHtml(q));
  state.chatHistory.push({ role: "user", content: q });

  const assistantBubble = appendChatBubble(
    "assistant",
    `<p class="placeholder-text">Qwen 3.8 27B đang phân tích...</p>`
  );

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        laSoText: state.laSoText,
        messages: state.chatHistory,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Lỗi máy chủ (${res.status})`);
    }

    const full = await readSSEStream(res, (text) => {
      assistantBubble.innerHTML =
        renderMarkdown(text) ||
        `<p class="placeholder-text">Đang suy luận...</p>`;
      el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
    });

    const cleanedAnswer = full
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim();
    state.chatHistory.push({
      role: "assistant",
      content: cleanedAnswer || full,
    });
  } catch (err) {
    assistantBubble.innerHTML = `<p class="form-error">${escapeHtml(
      err instanceof Error ? err.message : "Lỗi kết nối AI."
    )}</p>`;
  } finally {
    state.isStreaming = false;
    el.btnSend.disabled = false;
    el.chatInput.focus();
  }
}

function askAboutPrompt(promptText) {
  switchTab("chat");
  el.panelChat.scrollIntoView({ behavior: "smooth", block: "nearest" });
  sendChatMessage(promptText);
}

el.chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendChatMessage(el.chatInput.value);
});

el.chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendChatMessage(el.chatInput.value);
  }
});

document.querySelectorAll(".chip[data-prompt]").forEach((btn) => {
  btn.addEventListener("click", () => {
    sendChatMessage(btn.dataset.prompt || "");
  });
});

// Submit lập lá số
el.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  el.formError.hidden = true;
  el.btnSubmit.disabled = true;

  const formData = new FormData(el.form);
  const payload = {
    ten: String(formData.get("ten") || "").trim() || "Đương số",
    ngay: Number(formData.get("ngay")),
    thang: Number(formData.get("thang")),
    nam: Number(formData.get("nam")),
    gioSinh: Number(formData.get("gioSinh")),
    gioiTinh: Number(formData.get("gioiTinh")),
    duongLich: formData.get("duongLich") === "true",
    namXem: Number(formData.get("namXem")),
  };

  try {
    const res = await fetch("/api/laso", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Không thể lập lá số.");
    }

    state.laSo = data.laSo;
    state.laSoText = data.laSoText;
    state.chatHistory = [];

    renderLaSo(data.laSo);
    el.resultArea.hidden = false;
    el.analyzeStatus.textContent = "";
    el.analyzeOutput.innerHTML = `<p class="placeholder-text">Lá số đã sẵn sàng. Nhấn <strong>Luận giải toàn bộ cuộc đời &amp; các mốc thời gian</strong> để bắt đầu.</p>`;
    el.chatMessages.innerHTML = `<div class="chat-empty">Lá số của <strong>${escapeHtml(
      data.laSo.thienBan.ten
    )}</strong> đã được nạp. Bạn có thể bấm một câu hỏi gợi ý, bấm vào cung/mốc đại vận hoặc nhập câu hỏi bên dưới.</div>`;
  } catch (err) {
    el.formError.textContent =
      err instanceof Error ? err.message : "Đã xảy ra lỗi.";
    el.formError.hidden = false;
  } finally {
    el.btnSubmit.disabled = false;
  }
});
