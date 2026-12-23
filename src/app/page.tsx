import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  MessageCircle,
  PenLine,
  Check,
} from "lucide-react";
import { DesignCard } from "@/components/design-card";
import { FAQList } from "@/components/faq-list";
import { categories, resources } from "@/lib/types";
import { loomeDb } from "@/lib/mongo";
import type { Design } from "@/lib/types";

export const dynamic = "force-dynamic";

function LandingHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="landing-heading">
      <p className="loome-hero-pill">
        <span aria-hidden="true" /> {eyebrow}
      </p>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

const communityPrinciples = [
  { title: "Be specific", copy: "Point to the choice that works and explain why it works." },
  { title: "Stay constructive", copy: "Offer a useful next step without rewriting someone else’s voice." },
  { title: "Credit the work", copy: "Celebrate the creator and keep references connected to their source." },
];

const sharingSteps = [
  {
    title: "Share the work",
    copy: "Give the final piece, the WIP, or a small experiment a place to live.",
    icon: <PenLine size={18} />,
  },
  {
    title: "Find your people",
    copy: "Follow visual directions and people whose thinking makes your own sharper.",
    icon: <Eye size={18} />,
  },
  {
    title: "Keep growing",
    copy: "Save references, trade feedback, and return with more to show.",
    icon: <MessageCircle size={18} />,
  },
];

export default async function HomePage() {
  let designs: Design[] = [];
  let categoryCounts: Record<string, number> = {};
  let totalDesigners = 0;
  let totalProjects = 0;
  let totalReactions = 0;
  try {
    const [featured, grouped, designerCount, projectMetrics] = await Promise.all([
      loomeDb
        .collection<Design>("designs")
        .find()
        .sort({ likes: -1 })
        .limit(3)
        .toArray(),
      loomeDb
        .collection<Design>("designs")
        .aggregate<{ _id: string; count: number }>([
          { $group: { _id: "$category", count: { $sum: 1 } } },
        ])
        .toArray(),
      loomeDb.collection("user").countDocuments({ suspended: { $ne: true } }),
      loomeDb.collection<Design>("designs").aggregate<{ projects: number; reactions: number }>([{ $group: { _id: null, projects: { $sum: 1 }, reactions: { $sum: "$likes" } } }]).next(),
    ]);
    designs = featured;
    categoryCounts = Object.fromEntries(
      grouped.map((item) => [item._id, item.count]),
    );
    totalDesigners = designerCount;
    totalProjects = projectMetrics?.projects || 0;
    totalReactions = projectMetrics?.reactions || 0;
  } catch {
    // Keep the marketing page available while the database is temporarily unreachable.
  }
  const platformStats = [
    { value: totalDesigners.toLocaleString(), label: "registered designers" },
    { value: totalProjects.toLocaleString(), label: "published projects" },
    { value: totalReactions.toLocaleString(), label: "project appreciations" },
  ];
  const featuredDesigners = [...new Map(designs.map((design) => [design.handle, design])).values()].slice(0, 3);
  return (
    <main className="landing">
      {/* ── Hero Section ── */}
      <section className="loome-hero relative isolate overflow-hidden">
        <div className="loome-hero-artwork" aria-hidden="true">
          <div className="loome-hero-gradient">
            <Image
              src="/images/loome-hero-gradient.png"
              alt=""
              fill
              priority
              sizes="170vw"
              className="object-cover"
            />
          </div>
        </div>
        <div
          className="loome-hero-veil loome-hero-veil--top"
          aria-hidden="true"
        />
        <div
          className="loome-hero-veil loome-hero-veil--bottom"
          aria-hidden="true"
        />

        <div className="loome-hero-content">
          <div className="loome-hero-copy">
            <div className="loome-hero-pill">
              <span aria-hidden="true" />
              Made for the curious designer
            </div>

            <h1>
              Show the work
              <br />
              behind the work.
            </h1>

            <p>
              Loome is a considered place to share design, discover fresh visual
              thinking, and keep moving with people who get it.
            </p>

            <div className="loome-hero-actions">
              <Link href="/explore" className="loome-hero-secondary-action">
                Explore Design
              </Link>
              <Link href="/upload" className="loome-hero-primary-action">
                Start Sharing
              </Link>
            </div>
          </div>
        </div>

        <div className="loome-hero-showcase">
          <Image
            src="/images/loome-hero.webp"
            alt="Three designers sharing ideas and creating together"
            width={2169}
            height={1236}
            priority
            sizes="(max-width: 767px) 110vw, 72.74vw"
          />
        </div>
      </section>

      {/* ── Stats Section ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="Loome in numbers"
            title="One good project can change where you go next."
            description="A growing room for thoughtful work, useful context, and the people paying attention."
          />
          <dl className="landing-stats">
            {platformStats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Featured Designs ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="Featured designs"
            title="Fresh work, held in a good light."
            description="A considered edit of recent projects from creators building things worth coming back to."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {designs.slice(0, 3).map((design) => (
              <DesignCard key={design.slug} design={design} />
            ))}
          </div>
          {!designs.length && (
            <p className="rounded-[24px] border border-white/80 bg-white/70 px-6 py-12 text-center text-sm font-semibold text-slate-500">
              No community projects have been published yet. Be the first to
              share one.
            </p>
          )}
          <div className="mt-9 text-center">
            <Link href="/explore" className="loome-hero-primary-action gap-2">
              See all designs <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="Design categories"
            title="Start with a direction that pulls you in."
            description="Browse the categories designers keep returning to, from interfaces and identities to type and motion."
          />
          <div className="landing-topics">
            {categories.map((category) => (
              <Link
                href={`/explore?category=${encodeURIComponent(category.name)}`}
                key={category.name}
                className="landing-topic"
              >
                <span className={`topic-icon ${category.tone}`}>
                  {category.icon}
                </span>
                <span>{category.name}</span>
                <span className="ml-auto text-sm text-neutral-600">
                  {categoryCounts[category.name] || 0}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sharing Steps ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="Getting started"
            title="The good part of putting work out there."
            description="Loome is built around the small moments that make a creative practice feel less solitary."
          />
          <ol className="landing-steps">
            {sharingSteps.map((step) => (
              <li key={step.title}>
                <span className="step-icon">{step.icon}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Featured Designers ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="Featured designers"
            title="Meet the people adding shape to the room."
            description="Follow the designers sharing the process as generously as the polished final piece."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {featuredDesigners.map((designer) => (
              <article key={designer.handle} className="loome-card profile p-6">
                <div className="flex items-start justify-between gap-4">
                  <Image
                    src={designer.avatar}
                    alt={designer.creator}
                    width={68}
                    height={68}
                    className="h-[68px] w-[68px] rounded-full object-cover"
                  />
                  <Link
                    href={`/explore?search=${encodeURIComponent(designer.creator)}`}
                    className="profile-link"
                  >
                    View work
                  </Link>
                </div>
                <h3 className="mt-6 text-lg font-bold tracking-tight text-[#12111a]">
                  {designer.creator}
                </h3>
                <p className="mt-1 text-xs font-bold text-neutral-700">
                  {designer.category} creator
                </p>
                <p className="mt-4 text-sm leading-6 text-slate-500">
                  Shared “{designer.title}” using {designer.tool}.
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100/60 pt-4 text-[11px] font-bold text-neutral-600">
                  <span>@{designer.handle}</span>
                  <span>{designer.likes} appreciations</span>
                </div>
              </article>
            ))}
          </div>
          {!featuredDesigners.length && <p className="text-center text-sm font-semibold text-slate-500">Creator profiles will appear here after the first projects are published.</p>}
        </div>
      </section>

      {/* ── Process / How sharing works ── */}
      <section className="landing-band">
        <div className="loome-section">
          <div className="landing-preview">
            <div className="landing-split">
              <div>
                <LandingHeading
                  eyebrow="How sharing works"
                  title="Make room for the next good thing."
                  description="The project does not have to be finished to be useful. Start where it is, and let the room do the rest."
                />
                <Link href="/upload" className="loome-hero-primary-action gap-2 mt-7">
                  Share a design <ArrowRight size={15} />
                </Link>
              </div>
              <div className="loome-editor-card relative mx-auto w-full max-w-[600px] p-3 sm:p-4">
                <div className="rounded-[18px] border border-white/60 bg-white/80 p-5 backdrop-blur-sm sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ff8d9b]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#ffd47d]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#86d7a1]" />
                    </div>
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-neutral-700">
                      Draft
                    </span>
                  </div>
                  <div className="mt-7 grid gap-3 sm:grid-cols-[1.1fr_.9fr]">
                    <div className="overflow-hidden rounded-2xl bg-slate-100">
                      <Image
                        src={
                          designs[2]?.coverImage ||
                          "/images/loome-hero-showcase.png"
                        }
                        alt="Design preview"
                        width={760}
                        height={530}
                        className="aspect-[1.2] w-full object-cover"
                      />
                    </div>
                    <div className="rounded-2xl bg-gradient-to-br from-[#f9f8fc] to-[#f4f0ff] p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-neutral-700">
                        Project note
                      </p>
                      <p className="mt-3 text-sm font-bold leading-5 tracking-tight text-slate-900">
                        A tiny detail can carry the whole idea.
                      </p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <span className="rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold text-slate-500 backdrop-blur-sm">
                          UI / UX
                        </span>
                        <span className="rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold text-slate-500 backdrop-blur-sm">
                          Figma
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Feedback principles ── */}
      <section className="landing-band">
        <div className="loome-section landing-split">
          <LandingHeading
            eyebrow="Community standard"
            title="Useful feedback has a long half-life."
            description="Every comment should help a creator understand what landed and what they might explore next."
          />
          <ul className="landing-principles">
            {communityPrinciples.map((principle) => (
              <li key={principle.title}>
                <Check size={20} aria-hidden="true" />
                <div>
                  <h3>{principle.title}</h3>
                  <p>{principle.copy}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Resources ── */}
      <section className="landing-band">
        <div className="loome-section">
          <LandingHeading
            eyebrow="From the resource shelf"
            title="A few things worth keeping close."
            description="Read notes, save prompts, and return when the work needs another point of view."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {resources.map((resource) => (
              <Link
                href={resource.href}
                key={resource.title}
                className="loome-card group overflow-hidden"
              >
                <Image
                  src={resource.image}
                  alt={resource.title}
                  width={900}
                  height={500}
                  className="aspect-[1.65] w-full object-cover transition duration-500 group-hover:scale-[1.035]"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between text-[10px] font-medium text-neutral-700">
                    <span>{resource.type}</span>
                    <span className="text-neutral-600">{resource.readTime}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold leading-6 tracking-tight text-slate-900">
                    {resource.title}
                  </h3>
                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-slate-500 transition group-hover:text-neutral-700">
                    Open page <ArrowUpRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="landing-band">
        <div className="loome-section landing-split items-start">
          <LandingHeading
            eyebrow="Frequently asked"
            title="The things people ask before they join in."
            description="Still wondering? We're happy to point you toward a useful starting place."
          />
          <FAQList />
        </div>
      </section>

      <section className="landing-band landing-end">
        <LandingHeading
          eyebrow="For people making things"
          title="Give your next idea somewhere to go."
          description="Bring a project, a sketch, a detail, or the messy middle. The room is ready when you are."
        />
        <Link href="/upload" className="loome-hero-primary-action gap-2">
          Share your work <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
