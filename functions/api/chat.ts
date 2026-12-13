import {
  jsonResponse,
  runQwenStream,
  SYSTEM_PROMPT_BASE,
} from "../../src/ai.ts";
import type { PagesEnv } from "../../src/ai.ts";

export const onRequestPost: PagesFunction<PagesEnv> = async ({
  request,
  env,
}) => {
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

    return await runQwenStream(
      env,
      [{ role: "system", content: systemWithChart }, ...history],
      8192,
      "low"
    );
  } catch (err) {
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
};
