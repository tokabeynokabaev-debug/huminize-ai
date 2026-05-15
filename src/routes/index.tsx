import { createFileRoute } from "@tanstack/react-router";
import Humanizer from "@/components/Humanizer";

export const Route = createFileRoute("/")({
  component: Humanizer,
  head: () => ({
    meta: [
      { title: "Universal AI Humanizer — Uzbek, Russian, English" },
      {
        name: "description",
        content:
          "Convert AI-generated text into natural, human-sounding writing in Uzbek, Russian, or English. Powered by Gemini 1.5 Flash.",
      },
    ],
  }),
});
