const links = [
  { href: "/notes", label: "Database example" },
  { href: "/api/hello", label: "API route" },
  { href: "https://vinext.dev/docs", label: "vinext docs" },
  { href: "https://developers.cloudflare.com/workers/", label: "Workers docs" },
]

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-8 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">It runs.</h1>
      <p className="text-lg leading-8 opacity-80">
        This page is rendered by a Cloudflare Worker. Edit{" "}
        <code className="font-mono text-base">app/page.tsx</code> to replace it, and add databases,
        storage and variables in <code className="font-mono text-base">cloudflare.config.ts</code>.
      </p>
      <nav className="flex flex-wrap gap-x-6 gap-y-3">
        {links.map((link) => (
          <a key={link.href} href={link.href} className="font-medium underline underline-offset-4">
            {link.label}
          </a>
        ))}
      </nav>
    </main>
  )
}
