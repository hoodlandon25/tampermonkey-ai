import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  script: router({
    generate: protectedProcedure
      .input(z.object({
        prompt: z.string().min(1, "Prompt is required"),
      }))
      .mutation(async ({ input }) => {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
          throw new Error("GROQ_API_KEY not configured");
        }

        try {
          const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${apiKey}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [
                {
                  role: "system",
                  content: "You are an expert in writing Tampermonkey userscripts. All answers must be only a valid Tampermonkey script, no explanations."
                },
                {
                  role: "user",
                  content: `${input.prompt}\n\nGenerate only a working Tampermonkey userscript. Omitting any introduction or explanation.`
                }
              ],
              temperature: 0.3,
              max_tokens: 1700
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Groq API error: ${response.status}`, errorText);
            throw new Error(`Groq API error: ${response.status}`);
          }

          const data = await response.json();
          if (!data.choices || !data.choices[0]?.message?.content) {
            throw new Error('Invalid AI response');
          }

          return { 
            script: data.choices[0].message.content 
          };
        } catch (error) {
          console.error("Script generation error:", error);
          throw new Error("Failed to generate script. Please try again.");
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
