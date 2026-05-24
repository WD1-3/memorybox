"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "../components/AppShell";
import {
  updateMemoryCard,
  useMemoryBoxState,
} from "../lib/memoryStore";

function formatDate(isoString: string) {
  return new Date(isoString).toLocaleDateString("zh-CN", {
    month: "numeric",
    day: "numeric",
  });
}

function createIsoDaysFromNow(daysFromNow: number) {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

export default function CardsPage() {
  const state = useMemoryBoxState();
  const cards = state.memoryCards;
  const [openCardIds, setOpenCardIds] = useState<string[]>([]);

  function toggleCard(cardId: string) {
    setOpenCardIds((current) =>
      current.includes(cardId)
        ? current.filter((id) => id !== cardId)
        : [cardId, ...current]
    );
  }

  return (
    <AppShell>
      <div className="mx-auto min-w-0 max-w-6xl space-y-6 px-1 pb-8 pt-2">
        <header className="surface-card rounded-[20px] px-6 py-7 md:px-8">
          <p className="eyebrow">Cards</p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="break-words text-4xl font-semibold leading-tight sm:text-5xl">
                把值得记住的资料
                <br />
                变成可复习的卡片。
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)] md:text-base">
                Cards 是轻量复习区。先展开答案，再用 Easy 或 Again 给下一次回看安排节奏。
              </p>
            </div>

            <div className="apple-panel rounded-[18px] p-5">
              <p className="eyebrow">Memory Deck</p>
              <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                当前有 {cards.length} 张由资料生成的记忆卡片，继续保留来源 Memory 的上下文。
              </p>
            </div>
          </div>
        </header>

        {cards.length === 0 ? (
          <section className="surface-card rounded-[20px] p-8 text-center">
            <h2 className="text-2xl font-semibold">还没有记忆卡片。</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[var(--muted)]">
              当一条资料值得长期记住时，可以在 Memory 详情页生成卡片。
            </p>
            <Link
              href="/memory"
              className="primary-button mt-6 inline-flex rounded-full px-5 py-3 text-sm font-semibold"
            >
              去 Memory 生成卡片
            </Link>
          </section>
        ) : (
          <section className="grid gap-4 md:grid-cols-2">
            {cards.map((card) => {
              const isOpen = openCardIds.includes(card.id);
              const sourceMemory = state.memories.find(
                (memory) => memory.id === card.sourceMemoryId
              );

              return (
                <article
                  key={card.id}
                  className="surface-card rounded-[22px] p-5 md:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    <span className="rounded-full bg-[var(--paper-soft)] px-3 py-1">
                      {card.difficulty}
                    </span>
                    <span>下次 {formatDate(card.nextReviewAt)}</span>
                  </div>

                  <h2 className="mt-4 text-2xl font-semibold leading-tight">
                    {card.question}
                  </h2>

                  {isOpen ? (
                    <div className="mt-5 whitespace-pre-wrap rounded-[18px] bg-[var(--paper-soft)] p-5 text-sm leading-7 text-[var(--muted)]">
                      {card.answer}
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => toggleCard(card.id)}
                      className="secondary-button rounded-full px-4 py-2 text-sm"
                    >
                      {isOpen ? "Hide Answer" : "Show Answer"}
                    </button>
                    <button
                      onClick={() =>
                        updateMemoryCard(card.id, {
                          difficulty: "easy",
                          nextReviewAt: createIsoDaysFromNow(7),
                        })
                      }
                      className="primary-button rounded-full px-4 py-2 text-sm font-semibold"
                    >
                      Easy
                    </button>
                    <button
                      onClick={() =>
                        updateMemoryCard(card.id, {
                          difficulty: "again",
                          nextReviewAt: createIsoDaysFromNow(1),
                        })
                      }
                      className="secondary-button rounded-full px-4 py-2 text-sm"
                    >
                      Again
                    </button>
                  </div>

                  {sourceMemory ? (
                    <Link
                      href={`/memory/${sourceMemory.id}`}
                      className="mt-5 inline-flex text-sm font-semibold text-[var(--blue)]"
                    >
                      回到来源 Memory：{sourceMemory.title}
                    </Link>
                  ) : null}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </AppShell>
  );
}
