import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";
import { TRPCError } from "@trpc/server";

// Brief input schema
const briefInputSchema = z.object({
  title: z.string().min(1),
  tier: z.enum(["tier1", "tier2", "tier3"]).optional(),
  projectName: z.string().optional(),
  projectBackground: z.string().optional(),
  objectives: z.string().optional(),
  targetAudience: z.string().optional(),
  demographics: z.string().optional(),
  psychographics: z.string().optional(),
  painPoints: z.string().optional(),
  keyInsight: z.string().optional(),
  strategicAngle: z.string().optional(),
  singleMindedProposition: z.string().optional(),
  keyMessages: z.string().optional(),
  toneOfVoice: z.string().optional(),
  deliverables: z.string().optional(),
  specifications: z.string().optional(),
  timeline: z.string().optional(),
  budget: z.string().optional(),
  stakeholders: z.string().optional(),
  status: z.enum(["draft", "in_review", "approved", "archived"]).optional(),
});

export const appRouter = router({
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

  briefs: router({
    // List user's briefs
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBriefs(ctx.user.id);
    }),

    // Get single brief
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input, ctx }) => {
      const brief = await db.getBriefById(input.id);
      if (!brief) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Brief not found" });
      }
      if (brief.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
      }
      return brief;
    }),

    // Create brief
    create: protectedProcedure.input(briefInputSchema).mutation(async ({ input, ctx }) => {
      const result = await db.createBrief({
        ...input,
        userId: ctx.user.id,
        tier: input.tier || "tier1",
        status: input.status || "draft",
        version: 1,
        generatedFromUpload: false,
      });
      return { id: Number((result as any).insertId) };
    }),

    // Update brief
    update: protectedProcedure
      .input(z.object({ id: z.number(), data: briefInputSchema.partial() }))
      .mutation(async ({ input, ctx }) => {
        const brief = await db.getBriefById(input.id);
        if (!brief) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Brief not found" });
        }
        if (brief.userId !== ctx.user.id) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
        }

        await db.updateBrief(input.id, input.data);
        return { success: true };
      }),

    // Delete brief
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input, ctx }) => {
      const brief = await db.getBriefById(input.id);
      if (!brief) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Brief not found" });
      }
      if (brief.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized" });
      }

      await db.deleteBrief(input.id);
      return { success: true };
    }),

    // Generate brief from scratch with AI
    generateFromScratch: protectedProcedure
      .input(
        z.object({
          projectName: z.string(),
          productDescription: z.string(),
          targetAudienceDescription: z.string(),
          objectives: z.string(),
          tier: z.enum(["tier1", "tier2", "tier3"]).optional(),
        })
      )
      .mutation(async ({ input }) => {
        const systemPrompt = `You are a world-class strategic planner and creative director with expertise in writing advertising briefs. Your task is to create a comprehensive, insightful advertising brief based on the information provided.

Follow these principles:
1. Start with a powerful human insight - a truth about the target audience
2. Develop a clear strategic angle that connects the insight to the brand
3. Write a single-minded proposition that is simple, provocative, and memorable
4. Keep the brief concise (1-2 pages) but comprehensive
5. Use professional advertising industry language

Return a JSON object with these fields:
{
  "projectBackground": "Brief context about the project and brand",
  "objectives": "Clear, measurable objectives",
  "targetAudience": "Detailed audience description",
  "demographics": "Age, location, income, education, etc.",
  "psychographics": "Values, attitudes, behaviors, lifestyle",
  "painPoints": "Key challenges or frustrations the audience faces",
  "keyInsight": "A powerful human truth about the audience (one sentence)",
  "strategicAngle": "The strategic direction that connects insight to brand",
  "singleMindedProposition": "One clear, memorable statement (like 'Toro makes the tools. You make the yard.')",
  "keyMessages": "3-5 key messages to communicate",
  "toneOfVoice": "How the brand should sound",
  "deliverables": "Specific outputs needed",
  "stakeholders": "Key people involved"
}`;

        const userPrompt = `Create an advertising brief for:

Project: ${input.projectName}
Product/Service: ${input.productDescription}
Target Audience: ${input.targetAudienceDescription}
Objectives: ${input.objectives}
Brief Type: ${input.tier === "tier1" ? "Tier 1 (Full campaign, highly conceptual)" : input.tier === "tier2" ? "Tier 2 (Execution of previous work)" : "Tier 3 (Edits, revisions, templated work)"}`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "advertising_brief",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  projectBackground: { type: "string" },
                  objectives: { type: "string" },
                  targetAudience: { type: "string" },
                  demographics: { type: "string" },
                  psychographics: { type: "string" },
                  painPoints: { type: "string" },
                  keyInsight: { type: "string" },
                  strategicAngle: { type: "string" },
                  singleMindedProposition: { type: "string" },
                  keyMessages: { type: "string" },
                  toneOfVoice: { type: "string" },
                  deliverables: { type: "string" },
                  stakeholders: { type: "string" },
                },
                required: [
                  "projectBackground",
                  "objectives",
                  "targetAudience",
                  "demographics",
                  "psychographics",
                  "painPoints",
                  "keyInsight",
                  "strategicAngle",
                  "singleMindedProposition",
                  "keyMessages",
                  "toneOfVoice",
                  "deliverables",
                  "stakeholders",
                ],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate brief" });
        }

        const generatedBrief = JSON.parse(content);
        return {
          ...generatedBrief,
          projectName: input.projectName,
          tier: input.tier || "tier1",
        };
      }),

    // Enhance existing brief with AI
    enhanceBrief: protectedProcedure
      .input(
        z.object({
          briefContent: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const systemPrompt = `You are a world-class strategic planner reviewing and enhancing an advertising brief. Your task is to:

1. Extract and structure the information from the rough brief
2. Identify or create a powerful human insight if missing
3. Develop a clear strategic angle
4. Write a compelling single-minded proposition
5. Fill in any gaps with professional recommendations
6. Elevate the language to industry standards

Return a JSON object with the enhanced brief structure.`;

        const userPrompt = `Enhance this advertising brief:

${input.briefContent}

Extract the information and create a professional, comprehensive brief with all required fields.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "enhanced_brief",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  projectName: { type: "string" },
                  projectBackground: { type: "string" },
                  objectives: { type: "string" },
                  targetAudience: { type: "string" },
                  demographics: { type: "string" },
                  psychographics: { type: "string" },
                  painPoints: { type: "string" },
                  keyInsight: { type: "string" },
                  strategicAngle: { type: "string" },
                  singleMindedProposition: { type: "string" },
                  keyMessages: { type: "string" },
                  toneOfVoice: { type: "string" },
                  deliverables: { type: "string" },
                  stakeholders: { type: "string" },
                },
                required: [
                  "projectName",
                  "projectBackground",
                  "objectives",
                  "targetAudience",
                  "demographics",
                  "psychographics",
                  "painPoints",
                  "keyInsight",
                  "strategicAngle",
                  "singleMindedProposition",
                  "keyMessages",
                  "toneOfVoice",
                  "deliverables",
                  "stakeholders",
                ],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to enhance brief" });
        }

        return JSON.parse(content);
      }),

    // Generate insight suggestions
    generateInsights: protectedProcedure
      .input(
        z.object({
          targetAudience: z.string(),
          productCategory: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are a strategic planner generating powerful human insights. Each insight should be a simple, true statement about human behavior or emotion that the target audience will immediately recognize.",
            },
            {
              role: "user",
              content: `Generate 5 powerful insights for:\nTarget Audience: ${input.targetAudience}\nProduct Category: ${input.productCategory}\n\nReturn as JSON array of strings.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "insights",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  insights: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["insights"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate insights" });
        }

        return JSON.parse(content);
      }),

    // Generate proposition suggestions
    generatePropositions: protectedProcedure
      .input(
        z.object({
          insight: z.string(),
          productBenefits: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are a creative strategist writing single-minded propositions. Each should be simple, memorable, and provocative - like 'Toro makes the tools. You make the yard.' Keep them short and impactful.",
            },
            {
              role: "user",
              content: `Generate 3 single-minded propositions based on:\nInsight: ${input.insight}\nProduct Benefits: ${input.productBenefits}\n\nReturn as JSON array of strings.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "propositions",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  propositions: {
                    type: "array",
                    items: { type: "string" },
                  },
                },
                required: ["propositions"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        if (!content || typeof content !== 'string') {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to generate propositions" });
        }

        return JSON.parse(content);
      }),
  }),

  insights: router({
    // List user's saved insights
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserInsights(ctx.user.id);
    }),

    // Save insight to library
    save: protectedProcedure
      .input(
        z.object({
          insightText: z.string(),
          category: z.string().optional(),
          industry: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.createInsight({
          ...input,
          userId: ctx.user.id,
          timesUsed: 0,
        });
        return { success: true };
      }),
  }),

  tags: router({
    // List all tags
    list: publicProcedure.query(async () => {
      return db.getAllTags();
    }),

    // Create tag
    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          color: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.createTag(input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
