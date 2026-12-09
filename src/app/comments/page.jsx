import { getComments } from "@/lib/comments";
import React from "react";

async function page() {
  const comments = await getComments();

  return (
    <div>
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
    </div>
  );
}

export default page;
