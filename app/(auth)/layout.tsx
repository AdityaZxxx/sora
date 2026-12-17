import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const Layout = ({ children }: { children: ReactNode }) => {
  return (
    <main className="flex min-h-dvh flex-col items-center pt-[max(3rem,env(safe-area-inset-top,0px))] px-safe pb-[max(3rem,env(safe-area-inset-bottom,0px))]">
      <div className="my-auto w-full max-w-[400px]">{children}</div>
    </main>
  );
};

export default Layout;
