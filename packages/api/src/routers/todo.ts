import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../index";

const byId = z.object({ id: z.string().min(1) });
const checkResult = ({ count }: { count: number }) => {
	if (!count) {
		throw new TRPCError({ code: "NOT_FOUND", message: "待办不存在" });
	}
	return { count };
};

export const todoRouter = router({
	list: protectedProcedure.query(({ ctx }) =>
		ctx.db.todo.findMany({
			where: { userId: ctx.session.user.id },
			select: { id: true, title: true, completed: true },
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		})
	),
	create: protectedProcedure
		.input(z.object({ title: z.string().trim().min(1, "请输入标题") }))
		.mutation(({ ctx, input }) =>
			ctx.db.todo.create({
				data: { title: input.title, userId: ctx.session.user.id },
				select: { id: true },
			})
		),
	setDone: protectedProcedure
		.input(byId.extend({ completed: z.boolean() }))
		.mutation(async ({ ctx, input }) =>
			checkResult(
				await ctx.db.todo.updateMany({
					where: { id: input.id, userId: ctx.session.user.id },
					data: { completed: input.completed },
				})
			)
		),
	remove: protectedProcedure.input(byId).mutation(async ({ ctx, input }) =>
		checkResult(
			await ctx.db.todo.deleteMany({
				where: { id: input.id, userId: ctx.session.user.id },
			})
		)
	),
});
