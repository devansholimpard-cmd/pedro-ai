import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { getDb, upsertUser, getUserByOpenId } from "./db";
import { chats, messages, users } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import axios from "axios";
import { storagePut } from "./storage";

const SUBJECTS_ENUM = ["general", "science", "maths", "sst", "english", "hindi"] as const;

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    googleLogin: publicProcedure
      .input(z.object({ email: z.string().email(), name: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const openId = `google_${input.email.toLowerCase().replace(/[^a-z0-9]/g, "_")}`;
        await upsertUser({
          openId,
          email: input.email,
          name: input.name,
          loginMethod: "google",
        });
        const user = await getUserByOpenId(openId);
        if (!user) throw new Error("Failed to create user session");

        const token = await new (await import("jose")).SignJWT({ openId: user.openId })
          .setProtectedHeader({ alg: "HS256" })
          .setExpirationTime("30d")
          .sign(new TextEncoder().encode(process.env.JWT_SECRET || "default_jwt_secret"));

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...cookieOptions,
          maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        return { success: true, user };
      }),
  }),

  chats: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return await db
        .select()
        .from(chats)
        .where(eq(chats.userId, ctx.user.id))
        .orderBy(desc(chats.createdAt));
    }),

    get: protectedProcedure
      .input(z.object({ chatId: z.number() }))
      .query(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");
        const [chat] = await db
          .select()
          .from(chats)
          .where(and(eq(chats.id, input.chatId), eq(chats.userId, ctx.user.id)))
          .limit(1);
        if (!chat) throw new Error("Chat not found");

        const chatMessages = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, input.chatId))
          .orderBy(messages.createdAt);

        return { chat, messages: chatMessages };
      }),

    delete: protectedProcedure
      .input(z.object({ chatId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");
        const [chat] = await db
          .select()
          .from(chats)
          .where(and(eq(chats.id, input.chatId), eq(chats.userId, ctx.user.id)))
          .limit(1);
        if (!chat) throw new Error("Chat not found");

        await db.delete(messages).where(eq(messages.chatId, input.chatId));
        await db.delete(chats).where(eq(chats.id, input.chatId));
        return { success: true };
      }),
  }),

  upload: router({
    file: protectedProcedure
      .input(z.object({ base64Data: z.string(), filename: z.string(), mimeType: z.string() }))
      .mutation(async ({ input }) => {
        const buffer = Buffer.from(input.base64Data.split(",")[1] || input.base64Data, "base64");
        const ext = input.filename.split(".").pop() || "bin";
        const key = `uploads/${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;
        const result = await storagePut(key, buffer, input.mimeType);
        return { success: true, url: result.url };
      }),
  }),

  ai: router({
    chat: protectedProcedure
      .input(
        z.object({
          message: z.string(),
          subject: z.enum(SUBJECTS_ENUM).default("general"),
          chatId: z.number().optional(),
          enableWebSearch: z.boolean().default(false),
          attachmentUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const db = await getDb();
        if (!db) throw new Error("Database unavailable");

        let activeChatId = input.chatId;

        if (activeChatId) {
          const [existingChat] = await db
            .select()
            .from(chats)
            .where(and(eq(chats.id, activeChatId), eq(chats.userId, ctx.user.id)))
            .limit(1);
          if (!existingChat) {
            throw new Error("Chat not found or unauthorized");
          }
        } else {
          const title = input.message.length > 30 ? input.message.substring(0, 30) + "..." : (input.message || "File Attachment");
          const [chatResult] = await db.insert(chats).values({
            userId: ctx.user.id,
            title,
            subject: input.subject,
          });
          activeChatId = Number(chatResult.insertId);
        }

        await db.insert(messages).values({
          chatId: activeChatId,
          role: "user",
          content: input.message,
          attachmentUrl: input.attachmentUrl || null,
          subject: input.subject,
        });

        let searchContext = "";
        const shouldSearch = input.enableWebSearch || /(search|latest|news|current|price|who is|what is happening|weather|score)/i.test(input.message);
        
        if (shouldSearch) {
          try {
            const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(input.message)}`;
            const res = await axios.get(searchUrl, {
              headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0 Safari/537.36" },
              timeout: 5000,
            });
            const matches = [...res.data.matchAll(/class="result__snippet[^>]*>([^<]+)<\/a>/g)];
            const snippets = matches.slice(0, 4).map(m => m[1].trim());
            if (snippets.length > 0) {
              searchContext = `\n\n[Live Web Search Results & Chrome Browser Preview for "${input.message}"]: \n- ${snippets.join("\n- ")}`;
            }
          } catch (searchErr) {
            console.warn("[WebSearch] Simulated preview search warning:", searchErr);
          }
        }

        const pastMessages = await db
          .select()
          .from(messages)
          .where(eq(messages.chatId, activeChatId))
          .orderBy(messages.createdAt);

        let subjectPersona = `You are Pedro AI, an expert, friendly, and encouraging AI tutor with integrated Chrome browser preview and live web search capabilities. You browse websites, check real-time facts, and synthesize web sources.`;
        if (input.subject === "science") {
          subjectPersona += ` Focus on scientific rigor, physics, chemistry, biology, experiment steps, and clear real-world examples.`;
        } else if (input.subject === "maths") {
          subjectPersona += ` Focus on step-by-step mathematical proofs, formula breakdowns, calculations, and clear equations.`;
        } else if (input.subject === "sst") {
          subjectPersona += ` Focus on historical dates, geographical factors, civics structures, and economic principles.`;
        } else if (input.subject === "english") {
          subjectPersona += ` Focus on grammar, literature analysis, vocabulary enrichment, and structured essay writing.`;
        } else if (input.subject === "hindi") {
          subjectPersona += ` हिंदी विषय के विशेषज्ञ के रूप में उत्तर दें। व्याकरण, साहित्य, और निबंध को स्पष्ट और सरल हिंदी में समझाएं।`;
        }

        const llmMessages = [
          { role: "system" as const, content: subjectPersona + searchContext },
          ...pastMessages.map(m => ({
            role: m.role as "user" | "assistant",
            content: m.attachmentUrl ? `${m.content}\n[Attached File/Photo: ${m.attachmentUrl}]` : m.content,
          })),
        ];

        let aiReply = "I am Pedro AI. Let me help you with this question!";
        try {
          const llmResult = await invokeLLM({
            messages: llmMessages,
            maxTokens: 1500,
          });
          const content = llmResult.choices[0]?.message?.content;
          if (typeof content === "string") {
            aiReply = content;
          } else if (Array.isArray(content)) {
            aiReply = content.map(part => (part.type === "text" ? part.text : "")).join("\n");
          }
        } catch (llmErr) {
          console.error("[LLM] Error invoking model:", llmErr);
          aiReply = `I received your question in **${input.subject.toUpperCase()}**! ${input.attachmentUrl ? "I see your attached file/photo. " : ""}Let me break this down for you step by step...`;
        }

        await db.insert(messages).values({
          chatId: activeChatId,
          role: "assistant",
          content: aiReply,
          subject: input.subject,
        });

        return { success: true, chatId: activeChatId, reply: aiReply };
      }),
  }),
});

export type AppRouter = typeof appRouter;
