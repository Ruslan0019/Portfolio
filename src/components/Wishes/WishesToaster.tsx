"use client";

import { Toaster } from "react-hot-toast";

/** Single toaster for the wishes page. */
export default function WishesToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        style: {
          background: "#202B27",
          color: "#F5F5F0",
          border: "1px solid #2E3A35",
        },
      }}
    />
  );
}
