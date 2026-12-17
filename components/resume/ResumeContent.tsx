import Image from "next/image";
import type { ReactNode } from "react";

import { monoFont } from "@/lib/fonts";
import { RESUME_PDF_URL } from "@/lib/resumeUrl";

/** General Sans (loaded in app/layout.tsx), the body face used in the Wroteback case study */
const resumeSans = "[font-family:'General_Sans',ui-sans-serif,sans-serif]";

const WORK = [
  {
    logo: "/copartlogo.png",
    name: "Copart",
    role: "Product Designer",
    date: "2026",
    href: "https://www.copart.com/",
  },
  {
    logo: "/bornlogo.png",
    name: "BORN, TechMahindra",
    role: "Product Designer",
    date: "2025",
    href: "https://www.borngroup.com/",
  },
  {
    logo: "/hfilogo.jpeg",
    name: "Human Factors International",
    role: "UX Design Intern",
    date: "2023",
    href: "https://www.humanfactors.com/",
  },
  {
    logo: "/safeyellilogo.png",
    name: "SafeYelli",
    role: "Product Design Lead",
    date: "2021 – 2023",
    // Site is down, so this row stays unlinked.
  },
] as const;

const EDUCATION = [
  {
    logo: "/uwlogo.jpeg",
    name: "University of Washington",
    degree: "Master's in HCI",
    date: "2025 – 2026",
    href: "https://mhcid.washington.edu/",
  },
  {
    logo: "/srishtilogo.jpeg",
    name: "Srishti Manipal Institute",
    degree: "Bachelor in Design",
    date: "2020 – 2024",
    href: "https://srishtimanipalinstitute.in/",
  },
] as const;

const PUBLICATIONS = [
  {
    authors: "Baskar, K. B., & Tammireddi, K. C.",
    title:
      "Visualizing the Silence: Design Challenges in Representing Asymmetric, Sparse Outcome Data.",
    venue: "Poster, IEEE VIS 2026, Boston, MA.",
    logo: "/ieee-vis-2026-logo.png",
    logoAlt: "IEEE VIS 2026 logo",
    peerReviewed: true,
  },
  {
    authors: "Tammireddi, K. C., & Baskar, K. B.",
    title:
      "The Met Origins: A Spatial Discovery Interface for Connecting Audiences to Museum Objects Through Space and Time.",
    venue: "Poster, IEEE VIS 2026, Boston, MA.",
    logo: "/ieee-vis-2026-logo.png",
    logoAlt: "IEEE VIS 2026 logo",
    peerReviewed: true,
  },
  {
    authors: "Tammireddi, K. C., Satheesh Kumar, V., Baskar, K. B., & Bala Hari Krishnan, S.",
    title:
      "Unframed: Photo-Derived Embodied Agents for Multi-Character AR Conversation.",
    venue:
      "In Proceedings of the 32nd ACM Symposium on Virtual Reality Software and Technology (VRST '26), Sendai, Japan.",
    logo: "/acm-dl-logo.png",
    logoAlt: "ACM Digital Library logo",
    peerReviewed: false,
  },
] as const;

const bodyClass = `${resumeSans} text-[15px] leading-[1.5] text-gray-700`;

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden
      className="inline-block h-3.5 w-3.5 shrink-0 translate-y-[-1px] text-gray-400"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M6 3h7v7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 3 3 13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2
      className="[font-family:'General_Sans',ui-sans-serif,sans-serif] mb-4 text-[1.25rem] font-normal tracking-tight text-gray-950 sm:text-[1.4rem]"
      style={{ letterSpacing: "-0.02em" }}
    >
      {children}
    </h2>
  );
}

function ResumeRow({
  logo,
  alt,
  name,
  href,
  detail,
  date,
}: {
  logo: string;
  alt: string;
  name: string;
  href?: string;
  detail: string;
  date: string;
}) {
  return (
    <li className="col-span-4 grid grid-cols-subgrid items-center py-3 sm:py-3.5">
      <div className="relative h-8 w-8 overflow-hidden rounded-md bg-gray-100">
        <Image src={logo} alt={alt} fill className="object-cover" sizes="32px" />
      </div>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-w-0 items-center gap-1.5 text-left text-[15px] font-medium text-[#111] transition-colors hover:text-gray-600 [font-family:'General_Sans',ui-sans-serif,sans-serif]"
        >
          <span className="truncate">{name}</span>
          <ExternalLinkIcon />
        </a>
      ) : (
        <span className="min-w-0 truncate text-left text-[15px] font-medium text-[#111] [font-family:'General_Sans',ui-sans-serif,sans-serif]">
          {name}
        </span>
      )}
      <p
        className="min-w-0 text-left text-[15px] text-[#8A8A8A] sm:whitespace-nowrap"
        style={{ fontFamily: monoFont.style.fontFamily }}
      >
        {detail}
      </p>
      <p
        className="text-right text-sm tabular-nums text-[#8A8A8A] sm:text-[15px]"
        style={{ fontFamily: monoFont.style.fontFamily }}
      >
        {date}
      </p>
    </li>
  );
}

/** The resume body (portrait, bio, work, education, publications). Rendered on the About page. */
export function ResumeContent() {
  return (
    <div className={`antialiased ${resumeSans}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:gap-12 lg:gap-16">
          <aside className="w-full max-w-[24rem] shrink-0 md:sticky md:top-28 md:w-96 lg:w-[28rem] lg:max-w-none">
            <Image
              src="/resume-portrait.jpg"
              alt="Kanishka Balaji at the University of Washington"
              width={768}
              height={1024}
              priority
              className="aspect-[3/4] w-full rounded-lg object-cover"
            />
          </aside>

          <div className="min-w-0 max-w-2xl flex-1">
            <header className="mb-10 space-y-4">
              <p className="text-[15px] text-gray-600">Product Designer · New York</p>
                <div className="flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-1">
                  <a className="text-gray-600 underline decoration-gray-300 underline-offset-4 transition-colors hover:text-gray-900" href="mailto:kanishkabalaji2002@gmail.com">
                    kanishkabalaji2002@gmail.com
                  </a>
                  <a className="text-gray-600 transition-colors hover:text-gray-900" href="tel:+12175205940">
                    +1 (217) 520-5940
                  </a>
                  <a
                    className="text-gray-600 underline decoration-gray-300 underline-offset-4 transition-colors hover:text-gray-900"
                    href="https://linkedin.com/in/kanishkabalaji"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    linkedin.com/in/kanishkabalaji
                </a>
              </div>
            </header>

            <div className="space-y-6">
              <p className={bodyClass}>Hi there, I&apos;m Kanishka.</p>
              <p className={bodyClass}>
                Research and design have always felt like the same thing to me, just at different zoom levels. My goal
                is to keep asking the right questions, even the uncomfortable ones and build things that earn
                people&apos;s trust.
              </p>
              <p className={bodyClass}>
                I get energy from the messy middle, where research meets interaction decisions and systems start to
                make sense. Lately I&apos;ve been deep in AI workflows, making complex systems feel legible and human.
              </p>
              <p className={bodyClass}>
                Outside of design, I chase sunsets, walk new neighborhoods and spend race weekends rooting for Red
                Bull. I grew up in Chennai and Bangalore, followed curiosity to Seattle, and now I&apos;m in New York.
              </p>
              <p className={bodyClass}>
                I&apos;m open to full-time roles. If you&apos;re hiring, reach out on{" "}
                <a
                  className="underline decoration-gray-300 underline-offset-4 transition-colors hover:text-gray-900"
                  href="https://linkedin.com/in/kanishkabalaji"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>{" "}
                or{" "}
                <a
                  className="underline decoration-gray-300 underline-offset-4 transition-colors hover:text-gray-900"
                  href="mailto:kanishkabalaji2002@gmail.com"
                >
                  email
                </a>
                . Or just say hi.
              </p>

              <a
                href={RESUME_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
              >
                Download Resume
              </a>

              <section className="pt-2">
                <SectionHeading>Work Experience</SectionHeading>
                <ul className="grid grid-cols-[2rem_minmax(0,9.5rem)_minmax(0,1fr)_5.5rem] gap-x-4 sm:grid-cols-[2rem_minmax(16.5rem,max-content)_minmax(max-content,1fr)_6.5rem] sm:gap-x-8">
                  {WORK.map((job) => (
                    <ResumeRow
                      key={job.name}
                      logo={job.logo}
                      alt={`${job.name} logo`}
                      name={job.name}
                      href={"href" in job ? job.href : undefined}
                      detail={job.role}
                      date={job.date}
                    />
                  ))}
                </ul>
              </section>

              <section className="pt-2">
                <SectionHeading>Education</SectionHeading>
                <ul className="grid grid-cols-[2rem_minmax(0,9.5rem)_minmax(0,1fr)_5.5rem] gap-x-4 sm:grid-cols-[2rem_minmax(16.5rem,max-content)_minmax(max-content,1fr)_6.5rem] sm:gap-x-8">
                  {EDUCATION.map((edu) => (
                    <ResumeRow
                      key={edu.name}
                      logo={edu.logo}
                      alt={`${edu.name} logo`}
                      name={edu.name}
                      href={edu.href}
                      detail={edu.degree}
                      date={edu.date}
                    />
                  ))}
                </ul>
              </section>

              <section className="pt-2">
                <SectionHeading>Publications &amp; Posters</SectionHeading>
                <ul className="m-0 space-y-4">
                  {PUBLICATIONS.map((pub) => (
                    <li key={pub.title} className="flex items-start gap-4 py-1 sm:gap-5">
                      {pub.logo ? (
                        <div className="relative mt-0.5 h-8 w-14 shrink-0 overflow-hidden rounded-md bg-white">
                          <Image
                            src={pub.logo}
                            alt={pub.logoAlt}
                            fill
                            className="object-contain"
                            sizes="56px"
                          />
                        </div>
                      ) : (
                        <div aria-hidden className="mt-0.5 h-8 w-14 shrink-0" />
                      )}
                      <p className={`${bodyClass} min-w-0 flex-1`}>
                        <span className="font-medium text-gray-900">{pub.authors}</span>
                        {" "}(2026). {pub.title} {pub.venue}{" "}
                        {pub.peerReviewed ? (
                          <span className="text-gray-500">(Peer-reviewed)</span>
                        ) : null}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
