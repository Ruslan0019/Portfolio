"use client";

import { Toaster } from "react-hot-toast";

/** Один Toaster на всю страницу вишлиста. */
export default function WishesToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: "#2F3634",
          color: "#F5F5F0",
          border: "1px solid #363636",
        },
      }}
    />
  );
}
