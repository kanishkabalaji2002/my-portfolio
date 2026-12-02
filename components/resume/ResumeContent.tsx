import Image from "next/image";
import { DM_Serif_Display } from "next/font/google";
import type { ReactNode } from "react";

import { RESUME_PDF_URL } from "@/lib/resumeUrl";

const resumeSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
});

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
    href: "https://safeyelli.in/",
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
      className={`${resumeSerif.className} mb-4 text-[28px] font-normal leading-[1.2] tracking-[-0.02em] text-gray-900`}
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
  href: string;
  detail: string;
  date: string;
}) {
  return (
    <li className="flex items-center gap-4 py-3 sm:gap-8 sm:py-3.5">
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-md bg-gray-100">
        <Image src={logo} alt={alt} fill className="object-cover" sizes="32px" />
      </div>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex w-[9.5rem] shrink-0 items-center gap-1.5 text-left text-[15px] font-medium text-gray-900 transition-colors hover:text-gray-600 sm:w-[11rem]"
      >
        <span className="truncate">{name}</span>
        <ExternalLinkIcon />
      </a>
      <p className="min-w-0 flex-1 text-left text-[15px] text-gray-700">{detail}</p>
      <p className="ml-auto w-[5.5rem] shrink-0 text-right text-sm text-gray-400 tabular-nums sm:w-[6.5rem] sm:text-[15px]">{date}</p>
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
                As a designer, I get energy from the messy middle, where user research meets interaction decisions and
                systems start to make sense. I care about products that feel considered, not just functional. Lately
                I&apos;ve been deep in AI-driven workflows, thinking about how to make complex systems feel legible and
                human.
              </p>
              <p className={bodyClass}>
                Outside of design, I&apos;m a committed homebody who steps outside the moment Seattle decides to be
                sunny. I chase sunsets, walk new neighborhoods, rewatch This Is Us for the fifth time, and spend race
                weekends rooting for Red Bull. I grew up in Bangalore, studied design there, and followed curiosity all
                the way to the Pacific Northwest.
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
                <ul>
                  {WORK.map((job) => (
                    <ResumeRow
                      key={job.name}
                      logo={job.logo}
                      alt={`${job.name} logo`}
                      name={job.name}
                      href={job.href}
                      detail={job.role}
                      date={job.date}
                    />
                  ))}
                </ul>
              </section>

              <section className="pt-2">
                <SectionHeading>Education</SectionHeading>
                <ul>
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
