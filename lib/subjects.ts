/**
 * Subjects, topics, free resources and live-question feeds.
 * To add a subject: add an entry here, add data/questions/<slug>.json and add its topics to data/validate.mjs.
 */

export type Topic = { slug: string; name: string; blurb: string };
export type Resource = { title: string; url: string; note: string };
/** A Stack Exchange feed. `site` is the API site parameter; `tagged` is optional (semicolon = AND). */
export type Feed = { label: string; site: string; tagged?: string; siteUrl: string };

export type Subject = {
  slug: string;
  name: string;
  short: string;
  color: string;
  tagline: string;
  description: string;
  topics: Topic[];
  resources: Resource[];
  feeds: Feed[];
};

export const SUBJECTS: Subject[] = [
  {
    slug: "law",
    name: "Law",
    short: "Law",
    color: "#f5c451",
    tagline: "General legal concepts that apply across legal systems",
    description:
      "Practice questions on legal reasoning, contracts, torts, criminal law, constitutional and administrative law, and public international law. Concepts, not country-specific statutes.",
    topics: [
      { slug: "legal-reasoning", name: "Legal reasoning", blurb: "Sources of law, precedent, interpretation, burden of proof, IRAC" },
      { slug: "contracts", name: "Contracts", blurb: "Offer, acceptance, consideration, breach and remedies" },
      { slug: "torts", name: "Torts", blurb: "Negligence, causation, defences, nuisance and defamation" },
      { slug: "criminal", name: "Criminal law", blurb: "Actus reus, mens rea, inchoate offences and defences" },
      { slug: "constitutional-admin", name: "Constitutional & admin", blurb: "Separation of powers, rule of law, judicial review" },
      { slug: "international", name: "International law", blurb: "Treaties, custom, sovereignty, ICJ/ICC, use of force" },
    ],
    resources: [
      { title: "Business Law I Essentials", url: "https://openstax.org/details/books/business-law-i-essentials", note: "OpenStax, free textbook (contracts, torts, courts)" },
      { title: "Wex legal dictionary", url: "https://www.law.cornell.edu/wex", note: "Cornell LII, plain-English definitions" },
      { title: "UN Audiovisual Library of International Law", url: "https://legal.un.org/avl/", note: "Free lectures by leading international lawyers" },
      { title: "International Court of Justice", url: "https://www.icj-cij.org/", note: "Cases, judgments and the ICJ Statute" },
    ],
    feeds: [{ label: "Law Stack Exchange", site: "law", siteUrl: "https://law.stackexchange.com" }],
  },
  {
    slug: "accounting",
    name: "Accounting (IFRS)",
    short: "Accounting",
    color: "#3ddc97",
    tagline: "Financial accounting under International Financial Reporting Standards",
    description:
      "Practice questions on double entry, the Conceptual Framework, IAS 1/IAS 7 statements, IFRS 15 revenue, assets (IAS 2, 16, 36, 38), leases and financial instruments (IFRS 16, IFRS 9) and ratio analysis.",
    topics: [
      { slug: "foundations", name: "Foundations", blurb: "Conceptual Framework, double entry, journals, trial balance" },
      { slug: "statements", name: "Financial statements", blurb: "IAS 1, IAS 7 cash flows, IAS 8, IAS 10" },
      { slug: "revenue", name: "Revenue (IFRS 15)", blurb: "Five-step model, performance obligations, principal vs agent" },
      { slug: "assets", name: "Assets", blurb: "Inventories, PPE, intangibles, impairment, investment property" },
      { slug: "leases-instruments", name: "Leases, instruments & more", blurb: "IFRS 16, IFRS 9, IAS 32, IAS 37, IAS 12" },
      { slug: "analysis", name: "Ratio analysis", blurb: "Liquidity, gearing, profitability and efficiency ratios" },
    ],
    resources: [
      { title: "Principles of Accounting, Vol. 1: Financial", url: "https://openstax.org/details/books/principles-financial-accounting", note: "OpenStax, free textbook" },
      { title: "Principles of Accounting, Vol. 2: Managerial", url: "https://openstax.org/details/books/principles-managerial-accounting", note: "OpenStax, free textbook" },
      { title: "IFRS Accounting Standards (official)", url: "https://www.ifrs.org/issued-standards/list-of-standards/", note: "IFRS Foundation; free account needed for full text" },
      { title: "IAS Plus standard summaries", url: "https://www.iasplus.com/en/standards", note: "Deloitte's summaries of every IFRS/IAS" },
      { title: "MIT 15.501 Financial & Managerial Accounting", url: "https://ocw.mit.edu/courses/15-501-introduction-to-financial-and-managerial-accounting-spring-2004/", note: "MIT OpenCourseWare" },
      { title: "AccountingCoach", url: "https://www.accountingcoach.com/", note: "Free explanations of the basics" },
    ],
    feeds: [{ label: "Money SE: accounting", site: "money", tagged: "accounting", siteUrl: "https://money.stackexchange.com" }],
  },
  {
    slug: "programming",
    name: "Programming",
    short: "Programming",
    color: "#8b7bff",
    tagline: "Fundamentals, data structures, algorithms and real-world tooling",
    description:
      "Practice questions on programming fundamentals, data structures, algorithms and Big-O, object-oriented design, JavaScript/TypeScript and Git, with code you can read and predict.",
    topics: [
      { slug: "fundamentals", name: "Fundamentals", blurb: "Types, control flow, scope, recursion, references" },
      { slug: "data-structures", name: "Data structures", blurb: "Arrays, lists, stacks, queues, hash tables, trees, graphs" },
      { slug: "algorithms", name: "Algorithms", blurb: "Big-O, sorting, searching, BFS/DFS, dynamic programming" },
      { slug: "oop", name: "OOP & design", blurb: "Encapsulation, polymorphism, SOLID, design patterns" },
      { slug: "javascript-typescript", name: "JavaScript & TypeScript", blurb: "Closures, event loop, promises, types, generics" },
      { slug: "git-tooling", name: "Git & tooling", blurb: "Git workflows, HTTP basics, testing, Rust ownership" },
    ],
    resources: [
      { title: "CS50x", url: "https://cs50.harvard.edu/x/", note: "Harvard's intro to computer science, free" },
      { title: "MIT 6.0001 Intro to CS with Python", url: "https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/", note: "MIT OpenCourseWare" },
      { title: "MIT 6.006 Introduction to Algorithms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/", note: "MIT OpenCourseWare" },
      { title: "Introduction to Python Programming", url: "https://openstax.org/details/books/introduction-python-programming", note: "OpenStax, free textbook" },
      { title: "MDN Learn web development", url: "https://developer.mozilla.org/en-US/docs/Learn", note: "HTML, CSS, JavaScript from zero" },
      { title: "TypeScript Handbook", url: "https://www.typescriptlang.org/docs/handbook/intro.html", note: "Official" },
      { title: "The Rust Programming Language", url: "https://doc.rust-lang.org/book/", note: "The official Rust book" },
      { title: "Pro Git", url: "https://git-scm.com/book/en/v2", note: "Free book on Git" },
    ],
    feeds: [
      { label: "Stack Overflow: TypeScript", site: "stackoverflow", tagged: "typescript", siteUrl: "https://stackoverflow.com" },
      { label: "Stack Overflow: Rust", site: "stackoverflow", tagged: "rust", siteUrl: "https://stackoverflow.com" },
      { label: "Stack Overflow: Python", site: "stackoverflow", tagged: "python", siteUrl: "https://stackoverflow.com" },
    ],
  },
  {
    slug: "it",
    name: "IT & Systems",
    short: "IT",
    color: "#5eead4",
    tagline: "Hardware, operating systems, Linux, security, databases and cloud",
    description:
      "Practice questions on hardware and RAID, operating systems, Linux administration, security fundamentals, SQL and databases, and cloud and virtualization.",
    topics: [
      { slug: "hardware", name: "Hardware", blurb: "CPU, RAM, storage, RAID, BIOS/UEFI, troubleshooting" },
      { slug: "operating-systems", name: "Operating systems", blurb: "Processes, scheduling, memory, file systems, boot" },
      { slug: "linux", name: "Linux", blurb: "Shell, permissions, systemd, packages, logs, cron" },
      { slug: "security", name: "Security", blurb: "CIA, crypto basics, common attacks, backups" },
      { slug: "databases", name: "Databases", blurb: "SQL, joins, normalization, indexes, ACID" },
      { slug: "cloud-virtualization", name: "Cloud & virtualization", blurb: "IaaS/PaaS/SaaS, hypervisors, containers" },
    ],
    resources: [
      { title: "The Missing Semester of Your CS Education", url: "https://missing.csail.mit.edu/", note: "MIT: shell, Git, tooling" },
      { title: "The Linux Command Line", url: "https://linuxcommand.org/tlcl.php", note: "Free book by William Shotts" },
      { title: "Operating Systems: Three Easy Pieces", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/", note: "Free OS textbook" },
      { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/", note: "Most critical web app security risks" },
      { title: "SQLBolt", url: "https://sqlbolt.com/", note: "Interactive SQL lessons" },
      { title: "Introduction to Computer Science", url: "https://openstax.org/details/books/introduction-computer-science", note: "OpenStax, free textbook" },
      { title: "Professor Messer", url: "https://www.professormesser.com/", note: "Free CompTIA A+ / Security+ courses" },
    ],
    feeds: [
      { label: "Server Fault", site: "serverfault", siteUrl: "https://serverfault.com" },
      { label: "Super User", site: "superuser", siteUrl: "https://superuser.com" },
      { label: "Security SE", site: "security", siteUrl: "https://security.stackexchange.com" },
    ],
  },
  {
    slug: "networking",
    name: "Networking",
    short: "Networking",
    color: "#60a5fa",
    tagline: "From the OSI model to subnetting, routing and network security",
    description:
      "Practice questions on OSI and TCP/IP, IPv4/IPv6 subnetting, switching and routing, DNS/DHCP and other services, wireless, and network security. CCNA / Network+ to college level.",
    topics: [
      { slug: "models", name: "OSI & TCP/IP", blurb: "Layers, encapsulation, TCP vs UDP, ports" },
      { slug: "ip-subnetting", name: "IP & subnetting", blurb: "CIDR, VLSM, private ranges, IPv6, NAT" },
      { slug: "routing-switching", name: "Routing & switching", blurb: "ARP, VLANs, STP, OSPF, BGP, AD" },
      { slug: "services", name: "Network services", blurb: "DNS, DHCP, HTTP/TLS, mail, NTP, SNMP" },
      { slug: "wireless", name: "Wireless", blurb: "802.11 standards, bands, channels, WPA2/WPA3" },
      { slug: "network-security", name: "Network security", blurb: "Firewalls, ACLs, VPNs, attacks, 802.1X" },
    ],
    resources: [
      { title: "Computer Networks: A Systems Approach", url: "https://book.systemsapproach.org/", note: "Free textbook by Peterson & Davie" },
      { title: "Practical Networking", url: "https://www.practicalnetworking.net/", note: "Free subnetting and packet-flow lessons" },
      { title: "Professor Messer Network+", url: "https://www.professormesser.com/", note: "Free CompTIA Network+ course" },
      { title: "Cisco Networking Academy", url: "https://www.netacad.com/", note: "Free self-paced networking courses" },
      { title: "Beej's Guide to Network Programming", url: "https://beej.us/guide/bgnet/", note: "Sockets, free" },
      { title: "RFC Editor", url: "https://www.rfc-editor.org/", note: "The actual protocol specs" },
    ],
    feeds: [
      { label: "Network Engineering SE", site: "networkengineering", siteUrl: "https://networkengineering.stackexchange.com" },
      { label: "Server Fault: networking", site: "serverfault", tagged: "networking", siteUrl: "https://serverfault.com" },
    ],
  },
];

export const getSubject = (slug: string) => SUBJECTS.find((s) => s.slug === slug);
export const LEVELS: Record<number, string> = { 1: "Beginner", 2: "Intermediate", 3: "College / exam" };
