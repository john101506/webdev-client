"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

export default function QuizEditorLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const pathname = usePathname() ?? "";
  const base = `/courses/${cid}/quizzes/${qid}/edit`;
  const tabs = [
    { href: base, label: "Details", active: pathname === base },
    {
      href: `${base}/questions`,
      label: "Questions",
      active: pathname.startsWith(`${base}/questions`),
    },
  ];
  return (
    <div id="wd-quiz-editor">
      <div className="mb-4 flex gap-1 border-b border-neutral-300">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={
              tab.active
                ? "-mb-px rounded-t border border-neutral-300 border-b-white bg-white px-4 py-2 font-semibold text-neutral-900 no-underline"
                : "px-4 py-2 text-red-600 no-underline"
            }
          >
            {tab.label}
          </Link>
        ))}
      </div>
      {children}
    </div>
  );
}
