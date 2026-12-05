"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { makePage } from "@keystatic/next/ui/app";
import keystaticConfig from "../../keystatic.config";

const Editor = makePage(keystaticConfig);

// The editor shares the site's root layout. The page template animates with a
// transform, which traps fixed elements, so the editor is portalled to <body>
// and covers the header, footer and floating buttons.
export default function KeystaticApp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[1000] overflow-auto bg-white text-black">
      <Editor />
    </div>,
    document.body,
  );
}
