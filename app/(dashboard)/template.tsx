import type { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return (
    <div className="animate-in duration-150 ease-out fade-in motion-reduce:animate-none">
      {children}
    </div>
  );
}
