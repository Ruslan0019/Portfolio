import { apiGet } from "@/lib/api";
import Link from "next/link";
import React from "react";
import WeatherWidget from "@/components/WeatherWidget/WeatherWidget";

const LIMIT = 20;

export const dynamic = "force-dynamic";

async function page({ searchParams }) {
  const { page: pageParam } = await searchParams;
  const pageNumber = Math.max(1, Number(pageParam) || 1);

  let allComments = [];
  let backendDown = false;

  try {
    allComments = await apiGet("/comments");
  } catch {
    backendDown = true;
  }

  const total = allComments.length;
  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const safePage = Math.min(pageNumber, totalPages);
  const comments = allComments.slice(
    (safePage - 1) * LIMIT,
    safePage * LIMIT,
  );

  return (
    <div>
      <WeatherWidget />
      {backendDown ? (
        <div className="mx-auto my-10 max-w-xl rounded-2xl border border-border bg-[#272D2B] p-6 text-center">
          <p className="mb-2 text-2xl text-text">⚠️ Backend is unavailable</p>
          <p className="text-textIcon">
            The API is not responding right now. Please try again later.
          </p>
        </div>
      ) : (
        <>
          <ul className="flex flex-wrap justify-center gap-6">
            {comments.map((el) => (
              <li
                key={el.id}
                className="w-80 flex flex-col gap-2 p-4 border-2 border-border rounded-lg"
              >
                <div>name: {el.name}</div>
                <div>email: {el.email}</div>
                <div>body: {el.body}</div>
              </li>
            ))}
          </ul>
          <nav className="mt-10 mb-6 flex items-center justify-center gap-4 text-text">
            {safePage > 1 && (
              <Link
                href={`/comments?page=${safePage - 1}`}
                className="hover:opacity-80"
              >
                ← Previous
              </Link>
            )}
            <span>
              Page {safePage} of {totalPages} · {total} comments
            </span>
            {safePage < totalPages && (
              <Link
                href={`/comments?page=${safePage + 1}`}
                className="hover:opacity-80"
              >
                Next →
              </Link>
            )}
          </nav>
        </>
      )}
    </div>
  );
}

export default page;
