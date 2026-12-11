/**
 * Single place to edit who you are. Every page, the SEO tags and the JSON-LD read from here.
 */
export const SITE = {
  url: 'https://devsanghani.me',
  name: 'Dev Sanghani',
  fullName: 'Devanshu Sanghani',
  title: 'Dev Sanghani | Vehicle Cybersecurity Researcher',
  description:
    'Dev Sanghani is a cybersecurity researcher and Systems Engineering PhD student at Colorado State University working on heavy vehicle, embedded and AI security.',
  jobTitle: 'Vehicle Cybersecurity Researcher',
  tagline: 'Securing the machines that move the world.',
  location: { city: 'Fort Collins', region: 'Colorado', country: 'US' },
  image: '/og-default.png',
  locale: 'en_US',
  twitterHandle: '@Dev_Sanghani',
} as const;

export const NAV = [
  { href: '/about/', label: 'About' },
  { href: '/projects/', label: 'Work' },
  { href: '/blog/', label: 'Writing' },
  { href: '/life/', label: 'Off the clock' },
] as const;

export const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/devanshusanghani/' },
  { label: 'GitHub', href: 'https://github.com/devanshusanghani' },
  { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=FOYM6kGUONsC' },
  { label: 'YouTube', href: 'https://www.youtube.com/@sanghanidevanshu' },
  { label: 'Bluesky', href: 'https://bsky.app/profile/devsanghani.me' },
  { label: 'Mastodon', href: 'https://hometech.social/@typing', rel: 'me' },
  { label: 'X', href: 'https://x.com/Dev_Sanghani' },
] as const;

export const AFFILIATIONS = [
  { name: 'Colorado State University', url: 'https://www.colostate.edu' },
  { name: 'Michigan Technological University', url: 'https://www.mtu.edu' },
] as const;

export const FOCUS = [
  {
    title: 'Heavy vehicle & embedded security',
    body: 'Attacking and defending the CAN/J1939 networks, ECUs and telematics inside trucks and industrial machines at the SystemsCyber Lab.',
  },
  {
    title: 'AI for security, security for AI',
    body: 'Driver identification models, LLM-powered teaching assistants, and the ways machine learning systems fail under pressure.',
  },
  {
    title: 'Security engineering & compliance',
    body: 'Data loss prevention, encryption and cloud hardening mapped to NIST SP 800-171 for ITAR and EAR regulated data.',
  },
] as const;

export interface Role {
  org: string;
  title: string;
  start: string; // YYYY-MM
  end?: string; // YYYY-MM, omit for current
  location: string;
  points?: string[];
}

export const EXPERIENCE: Role[] = [
  {
    org: 'Colorado State University · SystemsCyber Lab',
    title: 'Cybersecurity Researcher',
    start: '2025-08',
    location: 'Fort Collins, CO',
    points: ['Embedded and heavy vehicle cybersecurity research.'],
  },
  {
    org: 'ETECHSTARS',
    title: 'Founding Engineer',
    start: '2024-09',
    end: '2025-06',
    location: 'Chicago, IL',
  },
  {
    org: 'AirBoss of America',
    title: 'Information Security Analyst',
    start: '2023-06',
    end: '2023-12',
    location: 'Auburn Hills, MI',
    points: [
      'Led enterprise data classification with Microsoft Purview and the Azure compliance hub.',
      'Wrote DLP policies aligned to NIST SP 800-171 for ITAR and EAR data, improving compliance by 40%.',
      'Built a Double Key Encryption solution in .NET; configured Azure WAF and geo-blocking.',
      'Responded to phishing and malware incidents and ran cloud vulnerability assessments.',
    ],
  },
  {
    org: 'Michigan Tech College of Computing',
    title: 'Cybersecurity Research Associate',
    start: '2022-09',
    end: '2025-06',
    location: 'Houghton, MI',
    points: [
      'Ran graduate-level cybersecurity workshops for classes of 40+ students on defense mechanisms and secure architectures.',
      'Secured Dell R640 servers with T4 GPUs and 780 GB RAM used for AI workloads.',
      'Led an LLM-powered cybersecurity virtual teaching assistant used by 30+ students.',
      'Red team CTF committee: 17th at NCL, 12th at Cyberseed; hosted villages at CypherCon, SecretCon and MITRE eCTF.',
      'Graduate TA for Machine Learning in Cybersecurity, HuskyCyber GenCyber camp, Intro to C/C++ and Model-Driven Software Development.',
    ],
  },
  {
    org: 'Infosys',
    title: 'Systems Engineer, then Senior Systems Engineer',
    start: '2020-10',
    end: '2022-07',
    location: 'Bengaluru, India',
    points: [
      'Cut production downtime and tuned SQL, improving performance by 20%.',
      'Mentored a five-person team on architecture and CI/CD; led the move to agile with Azure Boards.',
      'Received the INSTA Award for review effectiveness.',
    ],
  },
];

export const EDUCATION = [
  { school: 'Colorado State University', degree: 'PhD, Systems Engineering', years: '2025 to present' },
  { school: 'Michigan Technological University', degree: 'MS, Cybersecurity', years: '2022 to 2024' },
  { school: 'SRM University', degree: 'BTech, Software Engineering', years: '2016 to 2020' },
] as const;

export const PUBLICATIONS = [
  {
    title: 'Sensor and Model Development for Real-Time Driver Identification',
    venue: 'Oak Ridge National Laboratory technical report, 2026',
    url: 'https://doi.org/10.2172/3520416',
  },
] as const;

export const HIGHLIGHTS = [
  '2024 MITRE eCTF: reached the attack phase',
  'National Cyber League: 17th place',
  'Cyberseed: 12th place',
  'Mastercard Cybersecurity Virtual Experience',
] as const;

// Week-long, hands-on security challenges Dev attended. Links go to each event's official site (CyberBoat has none, so it links to the host's write-up).
export const CHALLENGES: { name: string; domain: string; href?: string }[] = [
  { name: 'CyberTruck Challenge', domain: 'Heavy vehicles', href: 'https://www.cybertruckchallenge.org/' },
  { name: 'CyberAuto Challenge', domain: 'Passenger vehicles', href: 'https://www.cyberauto-challenge.org/' },
  { name: 'CyberTractor Challenge', domain: 'Agriculture', href: 'https://cybertractorchallenge.org/' },
  { name: 'CyberBoat Challenge', domain: 'Maritime', href: 'https://www.uscb.edu/uscbe-informed/2025-01-07-cyberboat.html' },
  { name: 'CyberMedical Challenge', domain: 'Medical devices', href: 'https://www.cybermedicalchallenge.org/' },
];

export const SKILLS = [
  'Vehicle & embedded security',
  'Product security',
  'Machine learning for security',
  'Threat modeling',
  'Incident response',
  'NIST SP 800-171 / CMMC',
  'Azure security & Purview',
  'Python, C/C++, .NET, TypeScript',
  'University lecturing',
] as const;

export const LANGUAGES = ['English', 'Hindi', 'Gujarati'] as const;

export interface Hobby {
  title: string;
  kicker: string;
  body: string;
  link?: { href: string; label: string };
}

export const HOBBIES: Hobby[] = [
  {
    title: 'Music on YouTube',
    kicker: 'Listen',
    body: 'A few dozen hand-built playlists: classical, EDM, Latin, French, Brazilian, country, oldies and whatever has been on repeat lately. The best debugging soundtrack is one you curated yourself.',
    link: { href: 'https://www.youtube.com/@sanghanidevanshu/playlists', label: 'Browse my playlists' },
  },
  {
    title: 'Camping & the outdoors',
    kicker: 'Unplug',
    body: 'Colorado has no shortage of trailheads. Weekends are for tents, campfires and zero bars of signal.',
  },
  {
    title: 'Capture the flag',
    kicker: 'Play',
    body: 'Red team CTFs with friends, from NCL and Cyberseed to MITRE eCTF. Breaking things legally is the best kind of fun.',
  },
  {
    title: 'Homelab',
    kicker: 'Tinker',
    body: 'A rack of self-hosted services that is always one weekend away from being finished.',
  },
];
