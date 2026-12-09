import { getComments } from "@/lib/comments";
import React from "react";

export const dynamic = "force-dynamic";

async function page() {
  let comments = [];
  let backendDown = false;

  try {
    comments = await getComments();
  } catch {
    backendDown = true;
  }

  return (
    <div>
      {backendDown ? (
        <div className="mx-auto my-10 max-w-xl rounded-2xl border border-border bg-[#272D2B] p-6 text-center">
          <p className="mb-2 text-2xl text-text">⚠️ Backend is unavailable</p>
          <p className="text-textIcon">
            The server at localhost:3002 is not responding right now. Please
            try again later.
          </p>
        </div>
      ) : (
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
      )}
    </div>
  );
}

export default page;
