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

const STORAGE_KEY = "tuvi_saved_charts_v1";

const state = {
  laSo: null,
  laSoText: "",
  lastInput: null,
  chatHistory: [],
  isStreaming: false,
  periodMode: "detailed", // "short" | "detailed"
};

const el = {
  mobileToc: document.getElementById("mobile-toc"),
  form: document.getElementById("laso-form"),
  btnSubmit: document.getElementById("btn-submit"),
  formError: document.getElementById("form-error"),
  savedWrap: document.getElementById("saved-charts-wrap"),
  savedList: document.getElementById("saved-charts-list"),
  btnSaveChart: document.getElementById("btn-save-chart"),
  btnExportPng: document.getElementById("btn-export-png"),
  resultArea: document.getElementById("result-area"),
  grid: document.getElementById("tuvi-grid"),
  daivanList: document.getElementById("daivan-list"),
  tabAnalyze: document.getElementById("tab-analyze"),
  tabChat: document.getElementById("tab-chat"),
  panelAnalyze: document.getElementById("panel-analyze"),
  panelChat: document.getElementById("panel-chat"),
  btnAnalyzeFull: document.getElementById("btn-analyze-full"),
  btnAnalyzeShort: document.getElementById("btn-analyze-short"),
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

/** Chuyển Markdown đầy đủ (heading, bảng, blockquote, list lồng nhau, bold/italic/code) sang HTML an toàn */
function renderMarkdown(rawText) {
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
      .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  const isTableRow = (s) => /^\|.+\|$/.test(s) || (s.includes("|") && s.split("|").length >= 3);
  const isTableSep = (s) => /^\|?[\s:-]+\|[\s|:-]+$/.test(s);
  const parseCells = (s) =>
    s
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      closeLists();
      i++;
      continue;
    }

    // Markdown Table: header + separator + body rows
    if (
      isTableRow(trimmed) &&
      i + 1 < lines.length &&
      isTableSep(lines[i + 1].trim())
    ) {
      closeLists();
      const headers = parseCells(trimmed);
      i += 2; // bỏ qua dòng header và dòng separator
      const rows = [];
      while (i < lines.length && isTableRow(lines[i].trim()) && !isTableSep(lines[i].trim())) {
        rows.push(parseCells(lines[i].trim()));
        i++;
      }
      html.push('<div class="md-table-wrap"><table class="md-table"><thead><tr>');
      for (const h of headers) {
        html.push(`<th>${inlineFormat(h)}</th>`);
      }
      html.push("</tr></thead><tbody>");
      for (const r of rows) {
        html.push("<tr>");
        for (let c = 0; c < headers.length; c++) {
          html.push(`<td>${inlineFormat(r[c] ?? "")}</td>`);
        }
        html.push("</tr>");
      }
      html.push("</tbody></table></div>");
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith("&gt;")) {
      closeLists();
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith("&gt;")) {
        quoteLines.push(lines[i].trim().replace(/^&gt;\s?/, ""));
        i++;
      }
      html.push(
        `<blockquote>${quoteLines.map((l) => `<p>${inlineFormat(l)}</p>`).join("")}</blockquote>`
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      closeLists();
      html.push("<hr />");
      i++;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      closeLists();
      const level = Math.min(hMatch[1].length + 1, 4);
      html.push(`<h${level}>${inlineFormat(hMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    // Unordered list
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
      i++;
      continue;
    }

    // Ordered list (giữ nguyên số thứ tự thật như 1., 2., 3. dù có list con xen giữa)
    const olMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (olMatch) {
      if (inUl) {
        html.push("</ul>");
        inUl = false;
      }
      const startNum = Number(olMatch[1]);
      if (!inOl) {
        html.push(`<ol start="${startNum}">`);
        inOl = true;
      }
      html.push(`<li value="${startNum}">${inlineFormat(olMatch[2])}</li>`);
      i++;
      continue;
    }

    closeLists();
    html.push(`<p>${inlineFormat(trimmed)}</p>`);
    i++;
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
      document
        .querySelectorAll(".daivan-item.is-selected")
        .forEach((n) => n.classList.remove("is-selected"));
      item.classList.add("is-selected");
      runAnalyze({
        mode: state.periodMode,
        period: {
          tuoiBatDau: dv.tuoiBatDau,
          tuoiKetThuc: dv.tuoiKetThuc,
          namBatDau: dv.namBatDau,
          namKetThuc: dv.namKetThuc,
          cungChu: dv.cungChu,
          cungTen: dv.cungTen,
        },
      });
    });
    el.daivanList.appendChild(item);
  }
}

function setMobileSection(sectionName) {
  document.querySelectorAll("[data-mobile-section]").forEach((sec) => {
    sec.classList.toggle(
      "is-mobile-active",
      sec.dataset.mobileSection === sectionName
    );
  });
  document.querySelectorAll(".toc-btn[data-section]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.section === sectionName);
  });
  if (window.matchMedia("(max-width: 768px)").matches) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

document.querySelectorAll(".toc-btn[data-section]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setMobileSection(btn.dataset.section || "chart");
  });
});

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
async function readSSEStream(response, onChunk, onReasoning) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let fullText = "";
  let reasoningStarted = false;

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
        const reasoningPiece = parsed.choices?.[0]?.delta?.reasoning;
        if (reasoningPiece && !fullText && !reasoningStarted) {
          reasoningStarted = true;
          if (onReasoning) onReasoning();
        }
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

async function runAnalyze({ mode = "detailed", period = null } = {}) {
  if (!state.laSoText || state.isStreaming) return;
  setMobileSection("ai");
  switchTab("analyze");
  if (!window.matchMedia("(max-width: 768px)").matches) {
    el.panelAnalyze.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  state.isStreaming = true;
  el.btnAnalyzeFull.disabled = true;
  el.btnAnalyzeShort.disabled = true;

  const modeLabel = mode === "short" ? "ngắn gọn" : "chi tiết";
  const targetLabel = period
    ? `Đại vận ${period.tuoiBatDau}–${period.tuoiKetThuc} tuổi (${period.namBatDau}–${period.namKetThuc})`
    : "toàn bộ cuộc đời";

  el.analyzeStatus.textContent = `Đang luận ${modeLabel}: ${targetLabel}...`;
  el.analyzeOutput.innerHTML = `<p class="placeholder-text">Đang luận giải...</p>`;

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        laSoText: state.laSoText,
        mode,
        period: period || undefined,
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Lỗi máy chủ (${res.status})`);
    }

    const full = await readSSEStream(
      res,
      (text) => {
        el.analyzeOutput.innerHTML =
          renderMarkdown(text) ||
          `<p class="placeholder-text">Đang viết luận giải...</p>`;
      },
      () => {
        el.analyzeStatus.textContent = `Đang tổng hợp các cung & sao (${targetLabel})...`;
      }
    );

    if (!full.trim()) {
      el.analyzeOutput.innerHTML = `<p class="placeholder-text">Không nhận được nội dung phản hồi.</p>`;
    }
    el.analyzeStatus.textContent = `Đã xong (${modeLabel} · ${targetLabel}).`;
  } catch (err) {
    el.analyzeStatus.textContent = "";
    el.analyzeOutput.innerHTML = `<p class="form-error">${escapeHtml(
      err instanceof Error ? err.message : "Không thể kết nối máy chủ."
    )}</p>`;
  } finally {
    state.isStreaming = false;
    el.btnAnalyzeFull.disabled = false;
    el.btnAnalyzeShort.disabled = false;
  }
}

el.btnAnalyzeFull.addEventListener("click", () =>
  runAnalyze({ mode: "detailed" })
);
el.btnAnalyzeShort.addEventListener("click", () =>
  runAnalyze({ mode: "short" })
);

document.querySelectorAll(".mode-btn[data-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.periodMode = btn.dataset.mode === "short" ? "short" : "detailed";
    document
      .querySelectorAll(".mode-btn[data-mode]")
      .forEach((b) => b.classList.toggle("is-active", b === btn));
  });
});

function appendChatBubble(role, htmlContent) {
  const empty = el.chatMessages.querySelector(".chat-empty");
  if (empty) empty.remove();
  el.chatMessages.classList.add("is-expanded");

  const div = document.createElement("div");
  div.className = `msg ${role === "user" ? "msg-user" : "msg-assistant markdown-body"}`;
  div.innerHTML = htmlContent;
  el.chatMessages.appendChild(div);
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
    `<p class="placeholder-text">Đang phân tích...</p>`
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

    const full = await readSSEStream(
      res,
      (text) => {
        assistantBubble.innerHTML =
          renderMarkdown(text) ||
          `<p class="placeholder-text">Đang viết câu trả lời...</p>`;
      },
      () => {
        assistantBubble.innerHTML = `<p class="placeholder-text">Đang tổng hợp các cung & sao...</p>`;
      }
    );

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
  setMobileSection("ai");
  switchTab("chat");
  if (!window.matchMedia("(max-width: 768px)").matches) {
    el.panelChat.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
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
    state.lastInput = payload;
    state.chatHistory = [];
    const saveSpan = el.btnSaveChart.querySelector("span");
    if (saveSpan) saveSpan.textContent = "Lưu lá số";

    renderLaSo(data.laSo);
    el.resultArea.hidden = false;
    el.mobileToc.hidden = false;
    document.body.classList.add("has-laso");
    setMobileSection("chart");
    el.analyzeStatus.textContent = "";
    el.analyzeOutput.innerHTML = `<p class="placeholder-text">Chọn nút luận toàn bộ cuộc đời hoặc bấm vào một mốc Đại vận phía trên.</p>`;
    el.chatMessages.classList.remove("is-expanded");
    el.chatMessages.innerHTML = `<div class="chat-empty">Đặt câu hỏi bất kỳ về lá số của <strong>${escapeHtml(
      data.laSo.thienBan.ten
    )}</strong>.</div>`;
  } catch (err) {
    el.formError.textContent =
      err instanceof Error ? err.message : "Đã xảy ra lỗi.";
    el.formError.hidden = false;
  } finally {
    el.btnSubmit.disabled = false;
  }
});

/* ================= LƯU LÁ SỐ (LOCALSTORAGE) ================= */
function loadSavedCharts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function persistSavedCharts(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 15)));
  } catch {
    // Bỏ qua nếu bộ nhớ đầy
  }
}

function renderSavedCharts() {
  const list = loadSavedCharts();
  if (!list.length) {
    el.savedWrap.hidden = true;
    el.savedList.innerHTML = "";
    return;
  }
  el.savedWrap.hidden = false;
  el.savedList.innerHTML = "";

  for (const item of list) {
    const chip = document.createElement("span");
    chip.className = "saved-chip";

    const loadBtn = document.createElement("button");
    loadBtn.type = "button";
    loadBtn.className = "saved-chip-load";
    loadBtn.textContent = `${item.ten} (${item.ngay}/${item.thang}/${item.nam})`;
    loadBtn.addEventListener("click", () => {
      document.getElementById("ten").value = item.ten;
      document.getElementById("ngay").value = String(item.ngay);
      document.getElementById("thang").value = String(item.thang);
      document.getElementById("nam").value = String(item.nam);
      document.getElementById("gioSinh").value = String(item.gioSinh);
      document.getElementById("gioiTinh").value = String(item.gioiTinh);
      document.getElementById("duongLich").value = String(item.duongLich);
      document.getElementById("namXem").value = String(item.namXem);
      el.form.requestSubmit();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "saved-chip-del";
    delBtn.setAttribute("aria-label", `Xóa lá số ${item.ten}`);
    delBtn.textContent = "×";
    delBtn.addEventListener("click", () => {
      const next = loadSavedCharts().filter((x) => x.id !== item.id);
      persistSavedCharts(next);
      renderSavedCharts();
    });

    chip.appendChild(loadBtn);
    chip.appendChild(delBtn);
    el.savedList.appendChild(chip);
  }
}

el.btnSaveChart.addEventListener("click", () => {
  if (!state.lastInput) return;
  const p = state.lastInput;
  const id = `${p.ten}-${p.ngay}-${p.thang}-${p.nam}-${p.gioSinh}-${p.gioiTinh}-${p.duongLich}`;
  const list = loadSavedCharts().filter((x) => x.id !== id);
  list.unshift({ id, ...p });
  persistSavedCharts(list);
  renderSavedCharts();
  const labelSpan = el.btnSaveChart.querySelector("span");
  if (labelSpan) {
    labelSpan.textContent = "Đã lưu";
    setTimeout(() => {
      labelSpan.textContent = "Lưu lá số";
    }, 1800);
  }
});

renderSavedCharts();

/* ================= XUẤT ẢNH PNG SẮC NÉT (CANVAS 2D) ================= */
const HANH_COLORS = {
  hanhKim: "#57534e",
  hanhMoc: "#166534",
  hanhThuy: "#1d4ed8",
  hanhHoa: "#b91c1c",
  hanhTho: "#92400e",
};

function slugifyFilename(name) {
  return (name || "la-so")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "la-so";
}

function exportLaSoToPng(laSo) {
  const { thienBan, thapNhiCung } = laSo;
  const W = 2000;
  const H = 1620;
  const pad = 44;
  const gridX = pad;
  const gridY = 96;
  const gridW = W - pad * 2;
  const gridH = H - gridY - pad;
  const cellW = gridW / 4;
  const cellH = gridH / 4;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Nền giấy dó
  ctx.fillStyle = "#f6f3eb";
  ctx.fillRect(0, 0, W, H);

  // Tiêu đề trên cùng
  ctx.fillStyle = "#9b2c2c";
  ctx.font = '600 32px Georgia, "Times New Roman", serif';
  ctx.textAlign = "left";
  ctx.fillText("LÁ SỐ TỬ VI ĐẨU SỐ", pad, 62);

  ctx.fillStyle = "#6e675b";
  ctx.font = '500 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = "right";
  ctx.fillText(
    `${thienBan.ten} · ${thienBan.ngayDuong}/${thienBan.thangDuong}/${thienBan.namDuong} (DL) · Năm xem ${thienBan.namXem}`,
    W - pad,
    60
  );

  // Vẽ 12 cung
  for (const cung of thapNhiCung) {
    const [row, col] = CUNG_POSITIONS[cung.cungSo];
    const x = gridX + (col - 1) * cellW;
    const y = gridY + (row - 1) * cellH;

    ctx.fillStyle = cung.cungChu === "Mệnh" ? "#f6e8e6" : "#fcfbf7";
    ctx.fillRect(x, y, cellW, cellH);

    ctx.strokeStyle = "#c2b7a1";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cellW, cellH);

    // Header cung
    ctx.fillStyle = "#6e675b";
    ctx.font = '500 17px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(`${cung.cungTen} · ${cung.hanhCung}`, x + 16, y + 32);

    ctx.fillStyle = "#1d1b18";
    ctx.font = '700 20px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "center";
    const titleText = cung.cungThan ? `${cung.cungChu} [Thân]` : cung.cungChu;
    ctx.fillText(titleText, x + cellW / 2, y + 32);

    ctx.fillStyle = "#9b2c2c";
    ctx.font = '700 18px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(String(cung.cungDaiHan), x + cellW - 16, y + 32);

    // Đường kẻ dưới header cung
    ctx.strokeStyle = "#dcd5c5";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 44);
    ctx.lineTo(x + cellW - 14, y + 44);
    ctx.stroke();

    // Chính tinh
    const chinhTinh = cung.cungSao.filter((s) => s.saoLoai === 1);
    let starTopY = y + 74;
    ctx.textAlign = "center";
    if (chinhTinh.length) {
      for (const s of chinhTinh) {
        ctx.fillStyle = HANH_COLORS[s.cssSao] || "#1d1b18";
        ctx.font = '700 22px Georgia, "Times New Roman", serif';
        const label = s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen;
        ctx.fillText(label, x + cellW / 2, starTopY);
        starTopY += 26;
      }
    } else {
      ctx.fillStyle = "#6e675b";
      ctx.font = '500 17px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText("Vô chính diệu", x + cellW / 2, starTopY);
      starTopY += 24;
    }

    // Phụ tinh tốt (trái) & xấu (phải)
    const catTinh = cung.cungSao.filter(
      (s) => s.saoLoai > 1 && s.saoLoai < 10 && s.vongTrangSinh === 0
    );
    const satTinh = cung.cungSao.filter(
      (s) => s.saoLoai >= 10 && s.vongTrangSinh === 0
    );
    const listStartY = Math.max(starTopY + 12, y + 118);
    const maxRows = 9;
    const lineH = 21;

    ctx.font = '500 15.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "left";
    catTinh.slice(0, maxRows).forEach((s, idx) => {
      ctx.fillStyle = HANH_COLORS[s.cssSao] || "#1d1b18";
      const label = s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen;
      ctx.fillText(label, x + 16, listStartY + idx * lineH);
    });

    ctx.textAlign = "right";
    satTinh.slice(0, maxRows).forEach((s, idx) => {
      ctx.fillStyle = HANH_COLORS[s.cssSao] || "#1d1b18";
      const label = s.saoDacTinh ? `${s.saoTen} (${s.saoDacTinh})` : s.saoTen;
      ctx.fillText(label, x + cellW - 16, listStartY + idx * lineH);
    });

    // Chân cung: Tràng sinh | Tuần/Triệt | Tiểu hạn
    const footY = y + cellH - 18;
    ctx.strokeStyle = "#dcd5c5";
    ctx.beginPath();
    ctx.moveTo(x + 14, footY - 22);
    ctx.lineTo(x + cellW - 14, footY - 22);
    ctx.stroke();

    const trangSinh = cung.cungSao.find((s) => s.vongTrangSinh === 1);
    ctx.fillStyle = "#5d574d";
    ctx.font = '600 15.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "left";
    if (trangSinh) ctx.fillText(trangSinh.saoTen, x + 16, footY);

    const flags = [];
    if (cung.tuanTrung) flags.push("TUẦN");
    if (cung.trietLo) flags.push("TRIỆT");
    if (flags.length) {
      ctx.fillStyle = "#9b2c2c";
      ctx.font = '700 15px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(flags.join(" · "), x + cellW / 2, footY);
    }

    ctx.fillStyle = "#5d574d";
    ctx.font = '600 15.5px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(cung.cungTieuHan, x + cellW - 16, footY);
  }

  // Ô Thiên Bàn ở giữa (2x2)
  const tbX = gridX + cellW;
  const tbY = gridY + cellH;
  const tbW = cellW * 2;
  const tbH = cellH * 2;

  ctx.fillStyle = "#fcfbf7";
  ctx.fillRect(tbX, tbY, tbW, tbH);
  ctx.strokeStyle = "#c2b7a1";
  ctx.lineWidth = 2;
  ctx.strokeRect(tbX, tbY, tbW, tbH);

  ctx.textAlign = "center";
  ctx.fillStyle = "#9b2c2c";
  ctx.font = '700 38px Georgia, "Times New Roman", serif';
  ctx.fillText(thienBan.ten, tbX + tbW / 2, tbY + 86);

  ctx.fillStyle = "#4a453c";
  ctx.font = '500 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(
    `${thienBan.amDuongNamSinh} ${thienBan.namNu} · ${thienBan.amDuongMenh}`,
    tbX + tbW / 2,
    tbY + 124
  );

  ctx.strokeStyle = "#dcd5c5";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tbX + 60, tbY + 154);
  ctx.lineTo(tbX + tbW - 60, tbY + 154);
  ctx.stroke();

  const rows = [
    ["Dương lịch", `${thienBan.ngayDuong}/${thienBan.thangDuong}/${thienBan.namDuong}`],
    [
      "Âm lịch",
      `${thienBan.ngayAm}/${thienBan.thangAm}/${thienBan.namAm}${thienBan.thangNhuan ? " (nhuận)" : ""}`,
    ],
    ["Năm / Giờ sinh", `${thienBan.canNamTen} ${thienBan.chiNamTen} · ${thienBan.gioSinh}`],
    ["Năm xem hạn", `${thienBan.namXem} (${thienBan.canChiNamXem}) · ${thienBan.tuoiAm} tuổi`],
    ["Bản Mệnh", thienBan.banMenh],
    ["Cục", thienBan.tenCuc],
    ["Mệnh chủ", thienBan.menhChu],
    ["Thân chủ", thienBan.thanChu],
  ];

  let rY = tbY + 210;
  for (let i = 0; i < rows.length; i += 2) {
    const left = rows[i];
    const right = rows[i + 1];

    ctx.textAlign = "left";
    ctx.fillStyle = "#6e675b";
    ctx.font = '500 17px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(left[0], tbX + 64, rY);
    ctx.fillStyle = "#1d1b18";
    ctx.font = '600 21px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.fillText(left[1], tbX + 64, rY + 28);

    if (right) {
      ctx.fillStyle = "#6e675b";
      ctx.font = '500 17px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(right[0], tbX + tbW / 2 + 24, rY);
      ctx.fillStyle = "#1d1b18";
      ctx.font = '600 21px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.fillText(right[1], tbX + tbW / 2 + 24, rY + 28);
    }
    rY += 86;
  }

  // Hộp sinh khắc cuối Thiên Bàn
  ctx.fillStyle = "#efeade";
  ctx.fillRect(tbX + 64, tbY + tbH - 96, tbW - 128, 52);
  ctx.fillStyle = "#4a453c";
  ctx.font = '600 20px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(thienBan.sinhKhac, tbX + tbW / 2, tbY + tbH - 63);

  const link = document.createElement("a");
  link.download = `la-so-tu-vi-${slugifyFilename(thienBan.ten)}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

el.btnExportPng.addEventListener("click", () => {
  if (!state.laSo) return;
  exportLaSoToPng(state.laSo);
});
