// ============================================================
//  ALL THE WORDS ON THE SITE LIVE IN THIS FILE.
//  Edit text here, save, and refresh the browser. You don't
//  need to touch index.html, styles.css, or main.js.
//  Leave a link as "" (empty) to hide it.
// ============================================================

window.SITE = {
  name: "Andre Beckwith, Jr.",
  shortName: "Andre",
  role: "Cybersecurity Student",
  terminalUser: "andre",
  resumeFile: "Andre-Beckwith-Resume.pdf?v=2",
  headshot: "assets/images/headshot-crop.jpg",

  // Small line with a green dot at the top of the page
  status: "Seeking IT + cybersecurity internships",
  // Line under your photo
  portraitCaption: "Old Dominion University · Class of 2029",
  // Your area, shown in the footer
  location: "Washington DC-Baltimore Area",

  intro:
    "I'm a sophomore at Old Dominion University studying cybersecurity with a minor in Data Science. " +
    "I enjoy building labs that show how attacks really happen and how defenders catch them. " +
    "Outside of class, I run the ODU Boxing Club and coach boxers.",

  // Titles that decode one after another under your name
  whoami: [
    "Cybersecurity Student",
    "Security+ Certified",
    "Cloud + AI Security",
    "ODU Boxing Club President",
    "Boxing Coach",
    "Data Science Minor",
    "Future Founder"
  ],

  // The readout under the intro. Numbers count up when the page loads.
  // "key" is the name on the left, "count" is the number, "decimals" is how many
  // decimal places, "suffix" sits right after the number, and "after" is extra text.
  // "meter" (0 to 1) shows a bar. "boxes" shows filled and empty squares.
  stats: [
    { key: "GPA", count: 3.76, decimals: 2, after: " / 4.00", meter: 3.76 / 4 },
    { key: "SIEM lab: failed logins caught", count: 36000, suffix: "+" },
    { key: "ODU Boxing Club members", count: 100, suffix: "+" },
    { key: "Certifications", count: 2, after: "earned, 2 in progress", boxes: { done: 2, total: 4 } }
  ],

  links: {
    email: "andrebeckwith07@gmail.com",
    linkedin: "https://www.linkedin.com/in/andre-beckwith-jr-b557b4399",
    github: "https://github.com/andrebeckwith07"
  },

  // Big headline under each section label
  headings: {
    about: "Build it, break it, secure it.",
    projects: "Labs I've built and broken.",
    certifications: "Proof of the work.",
    experience: "Where I've worked and what's next.",
    leadership: "Building teams, not just labs.",
    galleries: "Beyond the classroom"
  },

  // ---------- 01 ABOUT ----------
  about: {
    // Small highlighted chips under your paragraphs
    focus: ["Cloud security", "AI security", "GRC (risk + compliance)", "SIEM and detection", "Identity and access"],
    paragraphs: [
      "I'm a cybersecurity student at Old Dominion University (Class of 2029) with a minor in Data Science, and I learn best by building. That has meant running a honeypot in Azure that caught 36,000+ failed logins, writing a Python app where boxers log their training over sockets, and turning a Windows server into a domain controller from scratch.",
      "My interest in cybersecurity started in high school at the National Student Leadership Conference (NSLC) cybersecurity program at Johns Hopkins University. Today, I'm focused on cloud security, AI security, and governance, risk, and compliance (GRC). Boxing has shaped the way I work. Competing as a ranked USA boxer taught me discipline, founding and leading the ODU Boxing Club taught me to lead a community of 100+ members, and coaching through Monarch Boxing taught me to explain complex ideas clearly. My long-term goal is to start my own cybersecurity company."
    ],
    honors: [
      "Perry Honors College",
      "Dominion Scholars program",
      "Dominion Merit Scholarship",
      "Dean's List",
      "Formerly Ranked USA Boxer"
    ],
    skills: [
      { group: "Languages", items: ["Python", "C++", "Java", "TypeScript", "JavaScript", "SQL", "KQL"] },
      { group: "Security", items: ["Microsoft Sentinel (SIEM)", "Log Analytics", "KQL queries", "MITRE ATT&CK", "Windows Event IDs", "Authentication", "Encryption"] },
      { group: "Infrastructure", items: ["Active Directory Domain Services", "Windows Server 2022", "Azure", "VMware", "Git / GitHub"] },
      { group: "Networking", items: ["Socket programming", "Multithreading", "Client-server", "Input validation", "Troubleshooting"] }
    ]
  },

  // ---------- 02 EXPERIENCE ----------
  experience: [
    {
      role: "Student Technician, IT Help Desk (Incoming)",
      org: "Old Dominion University",
      date: "Starting Jan 2027",
      bullets: [
        "I'll be a first responder for IT tickets and calls from students, faculty, and staff.",
        "I'll handle tickets in ServiceNow, reset passwords, look up accounts, troubleshoot problems, and send harder issues to the right team."
      ]
    },
    {
      role: "Undergraduate Researcher (Incoming)",
      org: "VICEROY Program, Old Dominion University",
      date: "Selected Dec 2026",
      bullets: [
        "Picked after an interview for a Department of Defense program research project, \"Securing Agentic AI: Detecting and Preventing Unsafe Actions.\"",
        "The team studies how AI tools can be tricked by hidden instructions (prompt injection), then builds and tests safeguards that check if an AI's actions are allowed."
      ]
    },
    {
      role: "Retail Sales Associate",
      org: "Dick's Sporting Goods",
      date: "Jun 2026 - Aug 2026",
      bullets: [
        "Used point-of-sale and inventory systems for sales, returns, exchanges, and price overrides.",
        "Fixed register, scanner, and pricing problems on the spot and trained new hires on store systems."
      ]
    },
    {
      role: "Cashier",
      org: "Safeway",
      date: "Nov 2023 - Jul 2025",
      bullets: [
        "Used the point-of-sale system every day and handled cash and card payments securely.",
        "Fixed register and card reader issues, followed privacy and secure payment rules, and trained new employees."
      ]
    }
  ],

  // ---------- 03 PROJECTS ----------
  projects: [
    {
      title: "Azure Sentinel SIEM Lab",
      kind: "Personal project",
      date: "Jun 2026",
      image: "assets/images/siem-attack-map.jpg",
      imageFocus: "center 35%", // which part of the picture to keep when it gets cropped
      imageAlt: "My Microsoft Sentinel attack map showing where real attacks came from",
      wide: true,
      summary: "A honeypot in the cloud that caught real attackers and put them on a live world map.",
      bullets: [
        "Set up a Windows 10 honeypot VM in Azure and left it open to the internet on purpose.",
        "Found 36,000+ failed login attempts (Event ID 4625) from real attackers trying names like ADMIN and TEST.",
        "Sent the logs to a Log Analytics Workspace connected to Microsoft Sentinel, which collected 195K security events.",
        "Wrote KQL queries and used a 54,000-row IP watchlist to map where attacks came from. The biggest groups came from Czechia and the Netherlands."
      ],
      tags: ["Azure", "Microsoft Sentinel", "KQL", "Log Analytics", "Windows 10"],
      repo: "https://github.com/andrebeckwith07/azure-sentinel-siem-lab",
      window: "sentinel / attack-map"
    },
    {
      title: "CornerLink",
      kind: "Class project (CYSE 250)",
      date: "Oct 2026",
      image: "assets/images/cornerlink.png",
      imageFocus: "center 40%",
      imageAlt: "CornerLink diagram: three boxer clients connect to a server on port 5555",
      summary: "A Python boxing coaching app. A coach runs the server, and boxers connect from their own client.",
      bullets: [
        "Built with Python sockets and threads. Each boxer gets their own thread, so many can connect at once.",
        "Boxers create accounts, log in, log training (sparring rounds, bag rounds, jump rope, weight), see their history, and get a plan for next time.",
        "Made my own \"Jab-Cross Cipher\" to scramble saved passwords, plus file locks so two boxers can't break a file at the same time.",
        "Rejects bad passwords, duplicate usernames, negative numbers, and broken commands without crashing."
      ],
      limits: "Honest limits: it's a learning project. The cipher is a shift cipher that can be broken, passwords travel as plain text (a real app would use TLS), and data lives in text files instead of a database.",
      tags: ["Python", "Sockets", "Threading", "Authentication", "Encryption"],
      repo: "https://github.com/andrebeckwith07/CornerLink",
      window: "cornerlink / server.py"
    },
    {
      title: "Active Directory Lab",
      kind: "",
      date: "Oct 2026",
      image: "assets/images/ad-lab-solo.png",
      imageFocus: "center top",
      imageAlt: "Active Directory lab steps on sticky notes: build the VM, install AD DS, add users, delegate and test",
      summary: "A Windows Server 2022 domain built from scratch to practice managing users, groups, and passwords.",
      bullets: [
        "Built a Windows Server 2022 VM in VMware and made it a domain controller (CYSE.local).",
        "Created a ManagePasswords group and gave it the power to reset passwords.",
        "Reset a user's password, forced a change at next login, and tested it by signing in as that user.",
        "Researched the MITRE ATT&CK techniques and Windows Event IDs defenders watch for account attacks."
      ],
      tags: ["Active Directory", "Windows Server 2022", "VMware", "Identity and Access", "MITRE ATT&CK"],
      repo: "https://github.com/andrebeckwith07/active-directory-lab",
      window: "CYSE.local / users"
    },
    {
      title: "IoT Security Project",
      kind: "Johns Hopkins NSLC, team lead",
      date: "Aug 2024",
      image: "assets/images/iot-security-square.svg",
      imageFocus: "center",
      imageAlt: "Drawing of a Kali Linux laptop attacking a smart bulb and a router",
      summary: "Led a team testing how a smart bulb and a router could be attacked.",
      bullets: [
        "Led our team, The Question Axers. I split up the work, kept everyone on track, and made sure we finished on time.",
        "Did the research on a Yeelight smart bulb and a MikroTik router: default passwords, brute-force logins, weak authentication, and Wi-Fi passwords leaking through the bulb's app.",
        "The team used Kali Linux and Nmap to scan the lab network, Hydra to test the router's password, and a Python script to control the bulb over the network.",
        "Built the slides and helped present what worked, what didn't, and how we'd improve."
      ],
      why: "Why it matters: this is the program that made me choose cybersecurity. Even a light bulb can be a way into a network.",
      tags: ["Kali Linux", "Nmap", "Hydra", "Python", "IoT", "Leadership"],
      repo: "https://github.com/andrebeckwith07/NSLC-IoT-Security-Project",
      window: "nslc / iot-project"
    },
    {
      title: "Robotics and Design Camp",
      kind: "NC A&T summer camp",
      date: "Jun 2022",
      image: "assets/images/robotics-camp-square.svg",
      imageFocus: "center",
      imageAlt: "Drawing of a robotic arm, a gear, and a small mBot robot",
      summary: "Designed 3D models in Inventor and coded a robot to react to its sensors.",
      bullets: [
        "Advanced Manufacturing and Robotics camp at NC A&T, funded by the U.S. Department of Energy and Department of Education.",
        "Used Autodesk Inventor to model six projects, like a robotic arm, a wind turbine, a turbocharger impeller, and a heat exchanger. Built single parts, then put them together.",
        "Used mBlock to program an mBot for seven tasks: follow a line, stop before driving off a table, steer around objects, move when a light turns on, and call out how far away something is with text-to-speech."
      ],
      why: "Why it matters: my first real look at code controlling a machine. It taught me to sweat the small details and learn new software on my own.",
      tags: ["Autodesk Inventor", "mBlock", "Robotics", "3D Design"],
      repo: "https://github.com/andrebeckwith07/NCAT-Robotics-Camp",
      window: "ncat / mbot"
    }
  ],

  // ---------- 04 CERTIFICATIONS ----------
  certifications: [
    { name: "CompTIA Security+", status: "earned", note: "Passed on my first try." },
    { name: "Google Cybersecurity Professional Certificate", status: "earned", note: "" },
    { name: "AWS Certified Cloud Practitioner", status: "progress", note: "Studying now." },
    { name: "Microsoft Azure Fundamentals (AZ-900)", status: "progress", note: "Up next after AWS." }
  ],
  training: [
    "Johns Hopkins (NSLC) cybersecurity program",
    "NC A&T robotics camp"
  ],

  // ---------- 05 LEADERSHIP ----------
  leadership: [
    {
      role: "President & Founder",
      org: "ODU Boxing Club",
      date: "Aug 2026 - Present",
      bullets: [
        "Lead a club of 100+ members and handled a full leadership change and officer assignments.",
        "Run events like the Student Org Fair and Beginner Training Day, plus club registration and room reservations."
      ],
            link: { label: "@oduboxingclub on Instagram", url: "https://www.instagram.com/oduboxingclub" }
    },
    {
      role: "Founder",
      org: "Monarch Boxing",
      date: "Jan 2026 - Present",
      bullets: [
        "Run my own boxing training business with one-on-one sessions near ODU's campus.",
        "Promote it with Instagram content and custom flyers."
      ]
    },
    {
      role: "Summer Camp Counselor",
      org: "Kids of Grace Summer Camp",
      place: "Clinton, MD",
      date: "Jun 2025 - Aug 2025",
      bullets: [
        "Led daily activities for a large group of elementary school campers and worked with senior staff on transitions and behavior."
      ]
    },
    {
      role: "Team Lead",
      org: "NSLC Cybersecurity Program, Johns Hopkins University",
      date: "Summer 2024",
      bullets: [
        "Led an 8-person team, The Question Axers, through a hands-on IoT security project. I split up the work, kept everyone on track, and made sure we finished on time.",
        "Did the research on how a smart bulb and a router get attacked, which guided what the team tested.",
        "Built our slides and helped present what worked, what didn't, and how we'd improve. This program is why I chose cybersecurity."
      ]
    },
    {
      role: "Camp Counselor",
      org: "Creative Summer at Holton-Arms School",
      place: "Bethesda, MD",
      date: "Jun 2023 - Aug 2024",
      bullets: [
        "Helped instructors run STEM, art, sports, and leadership workshops and mentored campers on hands-on projects."
      ]
    }
  ],

  // ---------- GALLERIES (scroll sideways) ----------
  // Shown under Leadership. Each item is an image or a video.
  // To add a photo or flyer: put the image in assets/images/ and add a line with its "src".
  // Add  wide: true  for a sideways (landscape) photo.
  galleries: [],

  // ---------- ODU BOXING CLUB EVENTS ----------
  // A group photo plus a short list of events with their flyers.
  clubEvents: {
    title: "ODU Boxing Club",
    note: "100+ members. Here are a few of our events.",
    photo: "assets/images/boxing/club-group-photo.jpg",
    photoCaption: "ODU Boxing Club members",
    events: [
      {
        name: "Training Day 6",
        date: "Nov 8, 2026",
        details: "SRC Studio C, 6:30 - 8:30 PM",
        tags: ["Partner drills", "Head movement", "Reactive drills", "Conditioning"],
        flyer: "assets/images/boxing/training-day-6.jpg"
      },
      {
        name: "Training Day 2",
        date: "Sep 6, 2026",
        details: "SRC Studio B",
        tags: ["Light contact", "Fundamentals", "Great workout", "Fun"],
        flyer: "assets/images/boxing/training-day-2.jpg"
      }
    ]
  },

  // Big moments, shown as cards above the galleries
  highlights: [
    {
      title: "Salutatorian and Class President",
      tag: "High school",
      text: "In high school I was Salutatorian and Class President. I gave the salutatorian speech at graduation.",
      image: "assets/images/salutatorian-speech.jpg",
      imageAlt: "Andre giving his salutatorian speech at graduation",
      videos: [
        { label: "Watch my speech", src: "assets/videos/salutatorian-speech.mp4", poster: "assets/videos/salutatorian-speech-poster.jpg" }
      ]
    },
    {
      title: "On Fox 5, twice",
      tag: "Fun fact",
      text: "My boxing coach worked with Michael B. Jordan on Creed II and Creed III. When Fox 5 covered it, he picked me to demo some of the training they did on set. I've been curious about the tech side of TV news ever since.",
      videos: [
        { label: "Creed II segment", src: "assets/videos/fox5-creed2.mp4", poster: "assets/videos/fox5-creed2-poster.jpg" },
        { label: "Creed III segment", src: "assets/videos/fox5-creed3.mp4", poster: "assets/videos/fox5-creed3-poster.jpg" }
      ]
    }
  ],

  // ---------- RESUME CARD (shown before About) ----------
  resumeCard: {
    title: "My resume",
    text: "Everything in one page: school, certifications, projects, leadership, and work. Open it in your browser or download the PDF.",
    preview: "assets/images/resume-page-1.png?v=2"
  },

  // ---------- 06 CONTACT ----------
  contact: {
    headline: "Got an internship, a question, or a project?",
    accent: "Let's talk.",
    text: "I'm always up for talking security, cloud, or boxing. Email is the best way to reach me.",
    linkedinLabel: "Andre Beckwith, Jr.",
    githubLabel: "@andrebeckwith07",
    instagram: { label: "@oduboxingclub", url: "https://www.instagram.com/oduboxingclub" },
    signoff: "Thanks for stopping by."
  },

  // ---------- MINI MONARCH (the little boxer) ----------
  // What he says when you reach each section, and when you click him. Keep them short.
  monarch: {
    top: "Hey! I'm Monarch. Scroll and I'll follow.",
    resume: "Here's the whole fight card.",
    about: "Round 1: meet Andre.",
    projects: "Jab, cross! Check out these builds.",
    certifications: "Belts earned. More coming.",
    experience: "Real jobs, real systems.",
    leadership: "This is the boxing part. My favorite.",
    galleries: "Swipe through these!",
    contact: "Go ahead, hit that email button!",
    clicks: [
      "Keep your guard up.",
      "Strong passwords, strong guard.",
      "Hands up, firewall up.",
      "One more round!",
      "Patch early, patch often."
    ]
  },

  // What the AI robot says on computers (it takes the boxer's place there).
  // Same idea as the boxer: one line per section, plus lines for clicks.
  robot: {
    top: "Hi, I'm Andre's boxer bot. Move your mouse, I'll keep my eyes on you.",
    resume: "Here's the whole fight card. Scan complete.",
    about: "Round 1: meet Andre. Cybersecurity at ODU.",
    projects: "Jab, cross! Real labs, real logs.",
    certifications: "Security+ on the first try. Belt earned.",
    experience: "Real jobs, real systems.",
    leadership: "He runs the ODU Boxing Club. My kind of guy.",
    galleries: "Swipe through these!",
    contact: "Go ahead, hit that email button!",
    clicks: [
      "Hands up, firewall up.",
      "Threat blocked. Keep your guard up.",
      "Strong passwords, strong guard.",
      "Patch early, patch often.",
      "One more round!"
    ]
  }
};
