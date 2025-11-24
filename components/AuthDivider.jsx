// components/AuthDivider.jsx
"use client";

export default function AuthDivider({ text = "or continue with" }) {
  return (
    <div className="flex items-center gap-4 my-6">
      <div className="h-px bg-border flex-1" />
      <div className="text-sm text-muted-foreground">{text}</div>
      <div className="h-px bg-border flex-1" />
    </div>
  );
}
