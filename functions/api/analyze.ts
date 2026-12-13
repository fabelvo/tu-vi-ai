import {
  jsonResponse,
  runQwenStream,
  SYSTEM_PROMPT_BASE,
} from "../../src/ai.ts";
import type { PagesEnv } from "../../src/ai.ts";
import { formatLaSoForAI } from "../../src/tuvi/lapLaSo.ts";
import type { LaSoResult } from "../../src/tuvi/lapLaSo.ts";

export const onRequestPost: PagesFunction<PagesEnv> = async ({
  request,
  env,
}) => {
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
};
