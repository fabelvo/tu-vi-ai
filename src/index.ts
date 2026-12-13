import { formatLaSoForAI, lapLaSo } from "./tuvi/lapLaSo.ts";
import type { LaSoInput, LaSoResult } from "./tuvi/lapLaSo.ts";

export interface Env {
  AI: Ai;
  ASSETS: Fetcher;
}

const QWEN_MODEL = "@cf/qwen/qwen3.8-27b";

const SYSTEM_PROMPT_BASE = `Bạn là một bậc thầy am hiểu sâu sắc về Tử Vi Đẩu Số Việt Nam (phái Nam Phái / Thiên Lương), có khả năng luận giải sắc sảo, mạch lạc, dễ hiểu và mang tính định hướng thực tế.

Nguyên tắc bắt buộc:
1. Chỉ luận giải dựa trên ĐÚNG các sao, đặc tính (Miếu/Vượng/Đắc/Bình/Hãm), Tuần/Triệt, Âm Dương, Mệnh-Cục và các mốc Đại Vận có trong lá số được cung cấp. Tuyệt đối không bịa sao không có trên lá số.
2. Trình bày bằng tiếng Việt chuẩn mực, rõ ràng, dùng Markdown (tiêu đề, gạch đầu dòng, in đậm ý chính) để người đọc dễ theo dõi.
3. Giữ giọng văn điềm đạm, khách quan, nhân văn: chỉ ra cả cơ hội lẫn thử thách, đưa ra lời khuyên thực tế, không mê tín cực đoan hay hù dọa.`;

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function parseLaSoInput(body: Record<string, unknown>): LaSoInput {
  const ten = typeof body.ten === "string" ? body.ten.slice(0, 80) : "Đương số";
  const ngay = Number(body.ngay);
  const thang = Number(body.thang);
  const nam = Number(body.nam);
  const gioSinh = Number(body.gioSinh);
  const gioiTinh = Number(body.gioiTinh) === 1 ? 1 : -1;
  const duongLich = body.duongLich !== false;
  const namXem = body.namXem ? Number(body.namXem) : new Date().getFullYear();

  if (
    !Number.isInteger(ngay) ||
    ngay < 1 ||
    ngay > 31 ||
    !Number.isInteger(thang) ||
    thang < 1 ||
    thang > 12 ||
    !Number.isInteger(nam) ||
    nam < 1900 ||
    nam > 2100 ||
    !Number.isInteger(gioSinh) ||
    gioSinh < 1 ||
    gioSinh > 12
  ) {
    throw new Error(
      "Thông tin ngày, tháng, năm (1900–2100) hoặc giờ sinh (1–12) không hợp lệ."
    );
  }

  return {
    ten,
    ngay,
    thang,
    nam,
    gioSinh,
    gioiTinh,
    duongLich,
    timeZone: 7,
    namXem:
      Number.isInteger(namXem) && namXem >= 1900 && namXem <= 2150
        ? namXem
        : new Date().getFullYear(),
  };
}

async function runQwenStream(
  env: Env,
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  maxTokens = 4096,
  reasoningEffort: "low" | "medium" = "low"
): Promise<Response> {
  const aiStream = await (env.AI.run as Function)(QWEN_MODEL, {
    messages,
    stream: true,
    max_tokens: maxTokens,
    temperature: 0.65,
    reasoning_effort: reasoningEffort,
  });

  if (aiStream instanceof ReadableStream) {
    return new Response(aiStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  // Fallback nếu Workers AI trả object đồng bộ
  const text =
    (aiStream as { response?: string; choices?: { message?: { content?: string } }[] })
      ?.response ??
    (aiStream as { choices?: { message?: { content?: string } }[] })?.choices?.[0]
      ?.message?.content ??
    "";

  const ssePayload = `data: ${JSON.stringify({ response: text })}\n\ndata: [DONE]\n\n`;
  return new Response(ssePayload, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // API: Lập lá số Tử Vi
    if (url.pathname === "/api/laso" && request.method === "POST") {
      try {
        const body = (await request.json()) as Record<string, unknown>;
        const input = parseLaSoInput(body);
        const laSo = lapLaSo(input);
        const laSoText = formatLaSoForAI(laSo);

        console.log(
          JSON.stringify({
            event: "laso_generated",
            nam: input.nam,
            gioiTinh: input.gioiTinh,
            cuc: laSo.thienBan.tenCuc,
          })
        );

        return jsonResponse({ laSo, laSoText });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Không thể lập lá số.";
        return jsonResponse({ error: message }, 400);
      }
    }

    // API: Luận giải tổng quan cuộc đời & các mốc thời gian bằng Qwen 3.8 27B
    if (url.pathname === "/api/analyze" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          laSo?: LaSoResult;
          laSoText?: string;
          focus?: string;
        };

        const laSoText =
          typeof body.laSoText === "string" && body.laSoText.trim()
            ? body.laSoText.trim()
            : body.laSo
              ? formatLaSoForAI(body.laSo)
              : "";

        if (!laSoText) {
          return jsonResponse({ error: "Thiếu dữ liệu lá số để luận giải." }, 400);
        }

        const focusPrompt =
          typeof body.focus === "string" && body.focus.trim()
            ? `\n\nYêu cầu trọng tâm thêm từ đương số: ${body.focus.trim()}`
            : "";

        const userPrompt = `Dưới đây là toàn bộ lá số Tử Vi của đương số:

${laSoText}

Hãy luận giải chi tiết, có chiều sâu theo đúng cấu trúc sau:
1. **Tổng quan Mệnh – Thân & Cách cục cốt lõi**: phân tích Mệnh, Thân, Âm Dương thuận/nghịch lý, Mệnh-Cục sinh khắc, chính tinh và phụ tinh đắc lực ở cung Mệnh/Thân.
2. **Tính cách, Điểm mạnh & Điểm cần rèn luyện**: nêu rõ nét đặc trưng thực tế.
3. **Bức tranh 4 trụ cột cuộc đời**: Sự nghiệp (Quan lộc), Tiền tài (Tài bạch), Tình duyên & Gia đạo (Phu thê / Phúc đức), Sức khỏe (Tật ách).
4. **Hành trình cuộc đời qua từng mốc Đại Vận (10 năm)**: đi qua từng mốc tuổi & năm dương lịch quan trọng (tuổi trẻ, giai đoạn lập nghiệp, trung vận, hậu vận), nêu rõ mốc nào thuận lợi để bứt phá, mốc nào cần thận trọng giữ mình.
5. **Vận hạn năm xem hiện tại**: nhận định về năm đang xem dựa trên Đại vận hiện tại và cung Tiểu hạn tương ứng.
6. **Lời khuyên thực tế**: 3–4 gạch đầu dòng súc tích giúp đương số phát huy tốt nhất lá số của mình.${focusPrompt}`;

        console.log(
          JSON.stringify({
            event: "ai_analyze_start",
            model: QWEN_MODEL,
          })
        );

        return await runQwenStream(
          env,
          [
            { role: "system", content: SYSTEM_PROMPT_BASE },
            { role: "user", content: userPrompt },
          ],
          4096,
          "medium"
        );
      } catch (err) {
        console.error(
          JSON.stringify({
            event: "ai_analyze_error",
            error: err instanceof Error ? err.message : String(err),
          })
        );
        return jsonResponse(
          {
            error:
              err instanceof Error
                ? err.message
                : "Lỗi khi gọi AI Cloudflare Qwen 27B.",
          },
          500
        );
      }
    }

    // API: Chat hỏi đáp trực tiếp về lá số
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const body = (await request.json()) as {
          laSoText?: string;
          messages?: { role: string; content: string }[];
        };

        const laSoText =
          typeof body.laSoText === "string" ? body.laSoText.trim() : "";
        if (!laSoText) {
          return jsonResponse({ error: "Thiếu dữ liệu lá số." }, 400);
        }

        const rawMessages = Array.isArray(body.messages) ? body.messages : [];
        const history: { role: "user" | "assistant"; content: string }[] =
          rawMessages
            .filter(
              (m) =>
                (m.role === "user" || m.role === "assistant") &&
                typeof m.content === "string" &&
                m.content.trim().length > 0
            )
            .slice(-12)
            .map((m) => ({
              role: m.role as "user" | "assistant",
              content: m.content.trim().slice(0, 4000),
            }));

        if (history.length === 0) {
          return jsonResponse({ error: "Vui lòng nhập câu hỏi." }, 400);
        }

        const systemWithChart = `${SYSTEM_PROMPT_BASE}

Đây là lá số Tử Vi đầy đủ của đương số đang trò chuyện với bạn. Mọi câu trả lời đều phải bám sát chính xác các cung, sao, đại vận và tiểu hạn trong lá số này:

${laSoText}`;

        console.log(
          JSON.stringify({
            event: "ai_chat_start",
            model: QWEN_MODEL,
            turns: history.length,
          })
        );

        return await runQwenStream(
          env,
          [{ role: "system", content: systemWithChart }, ...history],
          2048,
          "low"
        );
      } catch (err) {
        console.error(
          JSON.stringify({
            event: "ai_chat_error",
            error: err instanceof Error ? err.message : String(err),
          })
        );
        return jsonResponse(
          {
            error:
              err instanceof Error
                ? err.message
                : "Lỗi khi trò chuyện với AI Cloudflare Qwen 27B.",
          },
          500
        );
      }
    }

    // Phục vụ giao diện tĩnh (public/)
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
