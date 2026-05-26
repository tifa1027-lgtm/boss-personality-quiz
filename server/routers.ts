import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  saveQuizResponse,
  getQuizResponseById,
  getAllQuizResponses,
  markQuizResponseEmailSent,
  markQuizResponseOwnerNotified,
} from "./db";
import { notifyOwner } from "./_core/notification";
import { sendEmail, generateBossTypeEmailHTML } from "./_core/resendService";
import { BOSS_TYPES } from "../shared/quizData";

// Email sending helper (using Resend)
async function sendQuizResultEmail(
  email: string,
  name: string,
  bossTypeCode: string,
  scores: any
) {
  try {
    const bossType = BOSS_TYPES[bossTypeCode as keyof typeof BOSS_TYPES];
    if (!bossType) {
      console.error(`[Email] Invalid boss type code: ${bossTypeCode}`);
      return false;
    }

    const html = generateBossTypeEmailHTML(
      bossType.name,
      bossType.animal,
      scores,
      bossType.coreDNA,
      bossType.financeStrategy,
      bossType.managementStyle,
      bossType.superpowers,
      bossType.blindSpots,
      `${bossType.bestPartner.name}：${bossType.bestPartner.reason}`,
      `${bossType.worstEnemy.name}：${bossType.worstEnemy.reason}`,
      bossType.growthAdvice
    );

    const result = await sendEmail({
      to: email,
      subject: `你是哪種老闆？${bossType.name}（${bossType.animal}）的深度分析報告`,
      html,
    });

    if (result.success) {
      console.log(`[Email] Successfully sent report to ${email} (${result.messageId})`);
      return true;
    } else {
      console.error(`[Email] Failed to send report: ${result.error}`);
      return false;
    }
  } catch (error) {
    console.error("[Email] Failed to send quiz result email:", error);
    return false;
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Quiz routes
  quiz: router({
    /**
     * Submit quiz response
     */
    submit: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          name: z.string().min(1),
          bossTypeCode: z.string().length(4),
          bossTypeName: z.string(),
          bossAnimal: z.string(),
          scores: z.object({
            VISION: z.number(),
            EXECUTION: z.number(),
            AGILITY: z.number(),
            STABILITY: z.number(),
            DIRECTIVE: z.number(),
            EMPOWERMENT: z.number(),
            FINANCE: z.number(),
            CULTURE: z.number(),
          }),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          // Save quiz response to database
          const result = await saveQuizResponse({
            email: input.email,
            name: input.name,
            bossTypeCode: input.bossTypeCode,
            bossTypeName: input.bossTypeName,
            bossAnimal: input.bossAnimal,
            scores: input.scores as any,
            userAgent: ctx.req.headers["user-agent"],
            ipAddress: ctx.req.headers["x-forwarded-for"] as string,
          });

          if (!result) {
            throw new Error("Failed to save quiz response");
          }

          // Get the saved response ID
          const quizResponseId = (result as any).insertId;

          // Send email asynchronously (don't wait for it)
          const bossType = {
            name: input.bossTypeName,
            animal: input.bossAnimal,
            motto: "你的領導風格獨特而有力",
            description: "根據你的測驗結果，你是一位具有獨特領導風格的老闆",
          };

          sendQuizResultEmail(input.email, input.name, input.bossTypeCode, input.scores).then(
            (success) => {
              if (success) {
                markQuizResponseEmailSent(quizResponseId);
              }
            }
          );

          // Notify owner asynchronously
          notifyOwner({
            title: "新的問卷填寫",
            content: `${input.name} (${input.email}) 完成了「你是哪種老闆」測驗，結果為：${input.bossTypeName}`,
          }).then((success) => {
            if (success) {
              markQuizResponseOwnerNotified(quizResponseId);
            }
          });

          return {
            success: true,
            quizResponseId,
            message: "問卷已提交，分析報告將寄送至您的 Email",
          };
        } catch (error) {
          console.error("[Quiz] Failed to submit quiz:", error);
          return {
            success: false,
            message: "提交失敗，請稍後重試",
          };
        }
      }),

    /**
     * Get quiz response by ID (for viewing results)
     */
    getResult: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        try {
          const result = await getQuizResponseById(input.id);
          if (!result) {
            return {
              success: false,
              message: "找不到該問卷結果",
            };
          }

          return {
            success: true,
            data: result,
          };
        } catch (error) {
          console.error("[Quiz] Failed to get result:", error);
          return {
            success: false,
            message: "獲取結果失敗",
          };
        }
      }),

    /**
     * Get all quiz responses (admin only)
     */
    getAllResponses: publicProcedure.query(async () => {
      try {
        const results = await getAllQuizResponses();
        return {
          success: true,
          data: results,
        };
      } catch (error) {
        console.error("[Quiz] Failed to get all responses:", error);
        return {
          success: false,
          message: "獲取問卷列表失敗",
        };
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;
