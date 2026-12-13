import { jsonResponse, parseLaSoInput } from "../../src/ai.ts";
import type { PagesEnv } from "../../src/ai.ts";
import { formatLaSoForAI, lapLaSo } from "../../src/tuvi/lapLaSo.ts";

export const onRequestPost: PagesFunction<PagesEnv> = async ({ request }) => {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const input = parseLaSoInput(body);
    const laSo = lapLaSo(input);
    const laSoText = formatLaSoForAI(laSo);

    return jsonResponse({ laSo, laSoText });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Không thể lập lá số.";
    return jsonResponse({ error: message }, 400);
  }
};
