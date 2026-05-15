import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { z } from "zod";
import { createLovableAiGatewayProvider } from "./ai-gateway";

const InputSchema = z.object({
  prompt: z.string().min(1).max(5000),
  text: z.string().min(1).max(20000),
});

export const humanizeServer = createServerFn({ method: "POST" })
  .inputValidator((input) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return { ok: false as const, error: "LOVABLE_API_KEY is not configured." };
    }
    try {
      const gateway = createLovableAiGatewayProvider(apiKey);
      const model = gateway("google/gemini-3-flash-preview");
      const { text } = await generateText({
        model,
        system: data.prompt,
        prompt: data.text,
        temperature: 0.9,
      });
      return { ok: true as const, text: text.trim() };
    } catch (e: any) {
      const status = e?.statusCode ?? e?.status;
      if (status === 429) {
        return { ok: false as const, error: "Rate limit reached. Please try again shortly." };
      }
      if (status === 402) {
        return {
          ok: false as const,
          error: "AI credits exhausted. Add credits in Settings → Workspace → Usage.",
        };
      }
      return { ok: false as const, error: e?.message ?? "Request failed" };
    }
  });
