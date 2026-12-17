"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import type { ChangeEvent, MouseEvent, SubmitEvent } from "react";
import { useState } from "react";
import { toast } from "sonner";

import { useTRPCClient } from "@/utils/trpc";

const reportError = () => {
	toast.error("操作失败，请刷新后重试");
};

const Dashboard = ({ userId }: { userId: string }) => {
	const { todo } = useTRPCClient();
	const cache = useQueryClient();
	const [title, setTitle] = useState("");
	const queryKey = ["todos", userId];
	const list = useQuery({ queryKey, queryFn: () => todo.list.query() });
	const refresh = () => cache.invalidateQueries({ queryKey });
	const add = useMutation({
		mutationFn: (value: string) => todo.create.mutate({ title: value }),
		onError: reportError,
		onSuccess: async () => {
			setTitle("");
			await refresh();
		},
	});
	const toggle = useMutation({
		mutationFn: (input: { id: string; completed: boolean }) =>
			todo.setDone.mutate(input),
		onSuccess: refresh,
		onError: reportError,
	});
	const remove = useMutation({
		mutationFn: (id: string) => todo.remove.mutate({ id }),
		onSuccess: refresh,
		onError: reportError,
	});
	const submit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (title.trim() && !add.isPending) {
			add.mutate(title.trim());
		}
	};
	const changeTitle = (event: ChangeEvent<HTMLInputElement>) =>
		setTitle(event.currentTarget.value);
	const changeDone = (event: ChangeEvent<HTMLInputElement>) => {
		const { value, checked } = event.currentTarget;
		toggle.mutate({ id: value, completed: checked });
	};
	const deleteItem = (event: MouseEvent<HTMLButtonElement>) =>
		remove.mutate(event.currentTarget.value);
	const busy = toggle.isPending || remove.isPending;
	return (
		<main className="mx-auto w-full max-w-2xl px-5 py-12">
			<h1 className="mb-6 text-3xl font-semibold tracking-tight">我的待办</h1>
			<form className="mb-6 flex gap-2" onSubmit={submit}>
				<input
					aria-label="待办标题"
					className="bg-card min-w-0 flex-1 rounded-xl border px-4 py-3"
					disabled={add.isPending}
					onChange={changeTitle}
					placeholder="接下来想做什么？"
					required
					value={title}
				/>
				<button
					className="bg-primary text-primary-foreground flex items-center gap-1 rounded-xl px-4 disabled:opacity-50"
					disabled={!title.trim() || add.isPending}
					type="submit"
				>
					<Plus aria-hidden size={18} />
					{add.isPending ? "添加中" : "添加"}
				</button>
			</form>
			{list.isPending ? <p>加载中…</p> : null}
			{list.isError ? <p role="alert">加载失败，请刷新重试。</p> : null}
			{list.data?.length === 0 && (
				<p className="text-muted-foreground rounded-xl border border-dashed p-8 text-center">
					暂无待办，添加第一条吧。
				</p>
			)}
			<ul className="divide-y">
				{list.data?.map((item) => (
					<li className="flex items-center gap-3 py-3" key={item.id}>
						<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
							<input
								checked={item.completed}
								className="size-5 shrink-0 accent-teal-600"
								disabled={busy}
								onChange={changeDone}
								type="checkbox"
								value={item.id}
							/>
							<span
								className={
									item.completed
										? "text-muted-foreground wrap-anywhere line-through"
										: "wrap-anywhere"
								}
							>
								{item.title}
							</span>
						</label>
						<button
							aria-label={`删除：${item.title}`}
							className="text-muted-foreground hover:bg-muted hover:text-destructive rounded-lg p-3"
							disabled={busy}
							onClick={deleteItem}
							type="button"
							value={item.id}
						>
							<Trash2 aria-hidden size={18} />
						</button>
					</li>
				))}
			</ul>
		</main>
	);
};

export default Dashboard;
