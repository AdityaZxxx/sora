import Logo from "@/components/Logo";

export default function NavbarFallback() {
  return (
    <div className="border-b bg-background pt-[env(safe-area-inset-top,0px)]">
      <nav className="container flex items-center justify-between">
        <div className="flex min-h-15 items-center gap-x-4">
          <Logo className="size-8" />
        </div>
        <div className="flex items-center gap-x-2">
          <span className="size-9" aria-hidden="true" />
        </div>
      </nav>
    </div>
  );
}
