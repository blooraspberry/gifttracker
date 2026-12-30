"use client";

import { resetDemo } from "../lib/demoStore";

export default function DemoBanner() {
  return (
    <div className="border-b border-yellow-300 bg-yellow-50 px-6 py-2 text-center text-sm text-yellow-900">
      Demo with made-up people. Your changes stay in this browser.{" "}
      <button
        type="button"
        className="font-medium underline"
        onClick={() => {
          resetDemo();
          window.location.reload();
        }}
      >
        Reset demo
      </button>
    </div>
  );
}
