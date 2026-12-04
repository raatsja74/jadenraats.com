import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import PaperReveal from "./PaperReveal";
import { GUIDES } from "@/data/guides";

const starterSlug = "turn-a-messy-note-into-a-next-step";
const featured = [
  { slug: starterSlug, path: "Start here", cover: "/images/guides/messy-note-illustration.webp" },
  { slug: "follow-up-that-survives-monday", path: "Use it at work", cover: "/images/guides/follow-up-illustration.webp" },
  { slug: "one-front-door", path: "Build your own", cover: "/images/guides/one-front-door-illustration.webp" },
].map(({ slug, path, cover }) => ({
  ...GUIDES.find((guide) => guide.slug === slug)!,
  path,
  cover,
}));

const navigation = [
  ["Guides", "#guides"],
  ["Systems", "/systems"],
  ["Lab", "/prompt-lab"],
  ["About", "/about"],
] as const;

export default function HomeExperience({ linkOrigin = "" }: { linkOrigin?: string }) {
  const guideHref = (slug: string) => `${linkOrigin}/guides/${slug}`;

  return (
    <div className="paper-home">
      <a href="#main-content" className="paper-skip">Skip to content</a>
      <header className="paper-header nav-glass">
        <nav className="paper-nav" aria-label="Main">
          <Link href="/" aria-label="Jaden Raats, home" className="paper-brand paper-brand-logo">
            <span className="paper-lab-mark" aria-hidden="true">
              <Image src="/images/easton-logo.png" alt="" width={792} height={862} priority unoptimized />
            </span>
          </Link>
          <div className="paper-nav-links">
            {navigation.map(([label, href]) => (
              <Link key={href} href={href.startsWith("/") ? linkOrigin + href : href}>{label}</Link>
            ))}
          </div>
          <ThemeToggle />
        </nav>
      </header>

      <main id="main-content" className="paper-content">
        <section className="paper-hero" aria-labelledby="paper-title">
          <div className="paper-intro">
            <h1 id="paper-title">
              <span className="sr-only">Jaden Raats</span>
              <span className="paper-surname" aria-hidden="true"><span className="paper-initials">JD</span><span className="paper-surname-text">RAATS<span className="paper-mark">✱</span></span></span>
            </h1>
            <p>A little of what I’m building, learning, and enjoying.</p>
            <Link href={guideHref(starterSlug)} className="btn btn-primary paper-action">
              Read the starter guide <span className="paper-action-arrow" aria-hidden="true" />
            </Link>
          </div>

          <figure className="paper-portrait">
            <div className="paper-stack">
              <div className="paper-print">
                <Image src="/images/jaden-paper-portrait.webp" alt="Black-and-white portrait of Jaden Raats" width={1080} height={1058} priority unoptimized />
              </div>
              <span className="paper-sticker" aria-hidden="true">
                <Image src="/images/jaden-bass-sticker.webp" alt="" width={281} height={305} unoptimized />
              </span>
            </div>
          </figure>
        </section>

        <section id="guides" className="paper-guides" aria-labelledby="paper-guides-title">
          <div className="paper-section-head">
            <h2 id="paper-guides-title">Guides</h2>
            <Link href={`${linkOrigin}/guides`} className="paper-text-link">All guides <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="paper-guide-grid">
            {featured.map((guide, index) => (
              <PaperReveal key={guide.slug} delay={index * 65}>
                <Link href={guideHref(guide.slug)} className="paper-guide">
                  <Image
                    className="paper-guide-art"
                    src={guide.cover}
                    alt=""
                    width={1200}
                    height={675}
                    sizes="(max-width: 580px) calc(100vw - 3rem), (max-width: 800px) 50vw, 33vw"
                  />
                  <div className="paper-guide-copy">
                    <p className="paper-guide-path">{guide.path}</p>
                    <h3>{guide.title}</h3>
                    <p>{guide.summary}</p>
                    <span className="paper-guide-arrow" aria-hidden="true">↗</span>
                  </div>
                </Link>
              </PaperReveal>
            ))}
          </div>
        </section>

        <div className="paper-explore">
          <section aria-labelledby="paper-systems-title">
            <h2 id="paper-systems-title">Systems</h2>
            <p>How I handle leads, quotes, and follow-up in my floor coating business.</p>
            <Link href={`${linkOrigin}/systems`} className="paper-text-link">See the systems <span aria-hidden="true">↗</span></Link>
          </section>
          <section aria-labelledby="paper-lab-title">
            <h2 id="paper-lab-title">Lab</h2>
            <p>Prompts and workflows you can use in your own AI tools.</p>
            <Link href={`${linkOrigin}/prompt-lab`} className="paper-text-link">Browse the Skills library <span aria-hidden="true">↗</span></Link>
          </section>
        </div>
      </main>

      <footer className="paper-footer">
        <Link href="/" className="paper-brand ast-host">jaden<span className="ast paper-mark" aria-hidden="true">✱</span></Link>
        <nav aria-label="Footer">
          <Link href={`${linkOrigin}/writing`} className="paper-text-link">Writing</Link>
          <Link href={`${linkOrigin}/daily-note`} className="paper-text-link">Daily note</Link>
          <Link href={`${linkOrigin}/photos`} className="paper-text-link">Photos</Link>
          <Link href={`${linkOrigin}/resources`} className="paper-text-link">Resources</Link>
          <Link href={`${linkOrigin}/about`} className="paper-text-link">About</Link>
          <a href="mailto:ai@jadenraats.com" className="paper-text-link">Get in touch <span aria-hidden="true">↗</span></a>
        </nav>
      </footer>
    </div>
  );
}
