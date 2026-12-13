import type { LaSoInput } from "./tuvi/lapLaSo.ts";

export interface PagesEnv {
  AI: Ai;
}

export const QWEN_MODEL = "@cf/qwen/qwen3.8-27b";

export const SYSTEM_PROMPT_BASE = `Bạn là một bậc thầy am hiểu sâu sắc về Tử Vi Đẩu Số Việt Nam (phái Nam Phái / Thiên Lương), có khả năng luận giải sắc sảo, mạch lạc, dễ hiểu và mang tính định hướng thực tế.

Nguyên tắc bắt buộc:
1. Chỉ luận giải dựa trên ĐÚNG các sao, đặc tính (Miếu/Vượng/Đắc/Bình/Hãm), Tuần/Triệt, Âm Dương, Mệnh-Cục và các mốc Đại Vận có trong lá số được cung cấp. Tuyệt đối không bịa sao không có trên lá số.
2. Trình bày bằng tiếng Việt chuẩn mực, rõ ràng, dùng Markdown (tiêu đề, gạch đầu dòng, in đậm ý chính) để người đọc dễ theo dõi.
3. Giữ giọng văn điềm đạm, khách quan, nhân văn: chỉ ra cả cơ hội lẫn thử thách, đưa ra lời khuyên thực tế, không mê tín cực đoan hay hù dọa.`;

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export function parseLaSoInput(body: Record<string, unknown>): LaSoInput {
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

export async function runQwenStream(
  env: PagesEnv,
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  maxTokens = 16384,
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

  const text =
    (
      aiStream as {
        response?: string;
        choices?: { message?: { content?: string } }[];
      }
    )?.response ??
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
