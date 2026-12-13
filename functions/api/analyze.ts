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
      mode?: "short" | "detailed";
      period?: {
        tuoiBatDau: number;
        tuoiKetThuc: number;
        namBatDau: number;
        namKetThuc: number;
        cungChu: string;
        cungTen: string;
      };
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

    const mode = body.mode === "short" ? "short" : "detailed";
    const isShort = mode === "short";

    let userPrompt = "";

    if (body.period) {
      const p = body.period;
      if (isShort) {
        userPrompt = `Dưới đây là lá số Tử Vi của đương số:

${laSoText}

Hãy luận giải **NGẮN GỌN, SÚC TÍCH** (khoảng 250–400 từ) về mốc Đại vận **${p.tuoiBatDau}–${p.tuoiKetThuc} tuổi (năm ${p.namBatDau}–${p.namKetThuc})** đi qua cung **${p.cungChu} (${p.cungTen})**:
- **Bức tranh chung**: xu hướng nổi bật nhất của 10 năm này dựa trên chính tinh, phụ tinh và Tuần/Triệt tại cung đại vận.
- **Cơ hội chính**: 2–3 điểm sáng về công việc, tài lộc hoặc cuộc sống.
- **Lưu ý & Lời khuyên**: 2–3 điều cần tránh hoặc tập trung trong giai đoạn này.`;
      } else {
        userPrompt = `Dưới đây là lá số Tử Vi của đương số:

${laSoText}

Hãy luận giải **CHI TIẾT, CHUYÊN SÂU** (khoảng 900–1300 từ, hoàn thiện trọn vẹn tất cả các mục) về mốc Đại vận **${p.tuoiBatDau}–${p.tuoiKetThuc} tuổi (năm ${p.namBatDau}–${p.namKetThuc})** đi qua cung **${p.cungChu} (${p.cungTen})**:
1. **Tổng quan khí vận 10 năm**: phân tích tương quan Bản Mệnh – Cục với cung Đại vận, chính tinh (Miếu/Vượng/Đắc/Bình/Hãm), các phụ tinh cát/sát hội chiếu và tác động của Tuần/Triệt (nếu có).
2. **Sự nghiệp & Công danh**: cơ hội thăng tiến, thay đổi môi trường, hướng phát triển phù hợp.
3. **Tài lộc & Vật chất**: khả năng tích lũy, đầu tư hay cần phòng ngừa hao tán.
4. **Tình cảm, Gia đạo & Mối quan hệ**: diễn biến tình duyên, gia đình, quý nhân hoặc thị phi.
5. **Sức khỏe & Tâm lý**: điểm cần chăm sóc trong 10 năm này.
6. **Chiến lược hành động thực tế**: những việc nên làm và nên tránh để tận dụng tốt nhất đại vận này.`;
      }
    } else if (isShort) {
      userPrompt = `Dưới đây là toàn bộ lá số Tử Vi của đương số:

${laSoText}

Hãy luận giải **TOÀN BỘ CUỘC ĐỜI** theo phong cách **NGẮN GỌN, ĐẦY ĐỦ Ý CHÍNH** (khoảng 550–800 từ, PHẢI hoàn thành đủ tất cả 5 mục sau):
1. **Mệnh – Thân & Bản sắc cốt lõi**: tóm tắt cách cục chính của cuộc đời, tính cách, điểm mạnh và điểm cần khắc phục.
2. **Sự nghiệp & Tài lộc**: thế mạnh nghề nghiệp, xu hướng tiền bạc.
3. **Tình duyên, Gia đạo & Sức khỏe**: nét nổi bật cần lưu tâm.
4. **Bức tranh cuộc đời theo các giai đoạn thời gian**: tóm lược nhanh các mốc Đại vận chính từ tuổi trẻ, giai đoạn lập nghiệp, trung vận đến hậu vận (chỉ rõ mốc nào thuận lợi nhất và mốc nào cần thận trọng).
5. **Vận hạn năm xem hiện tại & Lời khuyên**: 3 gợi ý thực tế nhất cho đương số.`;
    } else {
      userPrompt = `Dưới đây là toàn bộ lá số Tử Vi của đương số:

${laSoText}

Hãy luận giải **TOÀN BỘ CUỘC ĐỜI** thật **CHI TIẾT, SÂU SẮC VÀ TRỌN VẸN** (viết đầy đủ, dứt điểm tất cả 6 phần, không bỏ dở giữa chừng):
1. **Tổng quan Mệnh – Thân & Cách cục cuộc đời**: phân tích Mệnh, Thân, Âm Dương thuận/nghịch lý, Mệnh–Cục sinh khắc, chính tinh và phụ tinh đắc lực (hoặc cách Vô chính diệu mượn sao đối cung nếu có), Tuần/Triệt.
2. **Tính cách, Tư duy & Năng lực nổi trội**: điểm mạnh cốt lõi và thói quen/điểm yếu cần rèn luyện.
3. **Bốn trụ cột cuộc đời**:
   - **Sự nghiệp & Công danh (Quan lộc)**
   - **Tài chính & Tích lũy (Tài bạch & Điền trạch)**
   - **Tình duyên, Hôn nhân & Gia đạo (Phu thê & Phúc đức)**
   - **Sức khỏe & Bình an (Tật ách)**
4. **Hành trình cuộc đời qua từng mốc Đại vận (10 năm)**: đi lần lượt qua **tất cả các mốc Đại vận quan trọng từ tuổi thiếu niên đến hậu vận** (ghi rõ mốc tuổi và khoảng năm dương lịch), phân tích rõ mỗi giai đoạn lên/xuống ra sao, mốc nào bứt phá và mốc nào cần giữ mình.
5. **Luận giải riêng cho năm xem hiện tại**: đánh giá tổng quan năm đang xem dựa trên Đại vận hiện tại và cung Tiểu hạn.
6. **Định hướng & Lời khuyên thực tế**: 4 gạch đầu dòng cụ thể, dễ áp dụng để phát huy tối đa lá số.`;
    }

    return await runQwenStream(
      env,
      [
        { role: "system", content: SYSTEM_PROMPT_BASE },
        { role: "user", content: userPrompt },
      ],
      16384,
      "low"
    );
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? err.message
            : "Lỗi khi gọi AI luận giải.",
      },
      500
    );
  }
};
