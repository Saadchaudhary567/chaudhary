// defaults.js — the starting content of the portfolio.
// Everything here can be changed later from admin.html (nothing needs to be edited in code).
// The site always shows these defaults until you press "Save" in the admin panel.

export const THEMES = {
  lime:   { label: "Lime",          accent: "#9be22a" },
  blue:   { label: "Electric Blue", accent: "#3d7bff" },
  violet: { label: "Violet",        accent: "#8b5cf6" },
  orange: { label: "Sunset Orange", accent: "#ff7a1a" },
  teal:   { label: "Teal",          accent: "#14b8a6" }
};

export const DEFAULTS = {
  theme: "lime",
  defaultMode: "light",   // light | dark | system (what visitors see first)
  animations: true,      // scroll & hover animations on/off
  modeToggle: true,      // show the dark/light button for visitors

  brand: { name: "Saad Chaudhary", mark: "SC" },

  seo: {
    title: "Saad Chaudhary | Web Developer, Web Designer, Shopify Expert & Graphic Designer",
    description: "Saad Chaudhary is a web developer, web designer, Shopify store builder and graphic designer with 4+ years of experience, working with clients in the UK, USA, Australia, Canada and Europe."
  },

  roles: [
    { text: "Web Developer" },
    { text: "Web Designer" },
    { text: "Shopify Expert" },
    { text: "Graphic Designer" }
  ],

  hero: {
    titleBefore: "Building",
    titleAccent: "Websites",
    titleAfter: "& Brands That Sell.",
    intro: "I'm Saad Chaudhary, a web developer, web designer, Shopify store builder and graphic designer. I help businesses in the UK, USA, Australia, Canada and Europe launch fast, great-looking websites, online stores and brands.",
    primaryText: "View My Work",
    primaryLink: "#projects",
    secondaryText: "Download CV",
    photo: "assets/saad-placeholder.svg",
    signature: "Saad Chaudhary",
    cardText: "Turning ideas into websites, stores and brands.",
    sideWords: [{ text: "Design" }, { text: "Code" }, { text: "Shop" }, { text: "Brand" }]
  },

  stats: [
    { value: "4+", label: "Years of Experience" },
    { value: "4", label: "Core Skills" },
    { value: "5", label: "Regions Served" }
  ],

  clients: {
    label: "Working with clients in",
    note: "Open to new projects",
    items: [
      { text: "United Kingdom" },
      { text: "USA" },
      { text: "Australia" },
      { text: "Canada" },
      { text: "Germany & Europe" }
    ]
  },

  expertise: {
    eyebrow: "What I do",
    titleBefore: "Expertise that",
    titleAccent: "delivers.",
    intro: "From the first idea to launch day, I design and build websites, online stores and brand visuals that look sharp and work hard for your business.",
    linkText: "More about me",
    items: [
      { icon: "code", title: "Web Development", text: "Fast, clean and responsive websites built with modern HTML, CSS and JavaScript." },
      { icon: "layout", title: "Web Design", text: "Modern, conversion-focused layouts and interfaces that match your brand." },
      { icon: "bag", title: "Shopify Stores", text: "Custom Shopify stores: theme setup, products, payments and speed optimisation." },
      { icon: "palette", title: "Graphic Design", text: "Logos, social media creatives and brand visuals that keep your look consistent." }
    ]
  },

  about: {
    eyebrow: "About me",
    titleBefore: "A developer who also",
    titleAccent: "thinks like a designer.",
    text1: "I'm Saad Chaudhary, a web developer, web designer, Shopify store builder and graphic designer with 4 years of hands-on experience. I work with business owners, start-ups and agencies in the UK, USA, Australia, Canada and Germany/Europe.",
    text2: "Because I handle both the design and the code myself, you work with one person who understands how your site should look and how it should work. That means fewer hand-offs, faster delivery and a result that feels consistent from the logo to the checkout page.",
    text3: "Every project starts with a clear conversation about your goals, your customers and your budget. I then design, build and test everything for mobile first, so your website loads fast and is easy to use on any device.",
    facts: [
      { label: "Experience", value: "4+ years" },
      { label: "Services", value: "Web development, web design, Shopify, graphic design" },
      { label: "Works with", value: "UK, USA, Australia, Canada, Germany & Europe" },
      { label: "Based in", value: "Pakistan, working remotely worldwide" }
    ]
  },

  projects: {
    eyebrow: "Featured projects",
    titleBefore: "Real projects.",
    titleAccent: "Real results.",
    intro: "A selection of work across websites, Shopify stores and branding.",
    linkText: "Start your project",
    linkUrl: "#contact",
    items: [
      { title: "Fashion Store", tags: "Shopify, Liquid, Custom theme", text: "A modern fashion store with a clean product grid, quick checkout and a mobile-first layout.", image: "assets/project-1.svg", link: "" },
      { title: "Business Website", tags: "HTML, CSS, JavaScript", text: "A fast, responsive company website with clear services, a simple contact flow and SEO basics.", image: "assets/project-2.svg", link: "" },
      { title: "Brand Identity Kit", tags: "Logo, Social media, Print", text: "A logo, colour palette and social media templates designed as one consistent brand kit.", image: "assets/project-3.svg", link: "" }
    ]
  },

  caseStudy: {
    eyebrow: "Case study",
    titleBefore: "From idea",
    titleAccent: "to live store.",
    heading: "Shopify Store: Start to Launch",
    text: "A complete store build from concept to launch: brand look, theme customisation, product setup, payments, shipping and speed optimisation, so you can start selling with confidence.",
    image: "assets/case-study.svg",
    linkText: "Start your store",
    linkUrl: "#contact",
    stat1Value: "7-14", stat1Label: "Days, typical build time",
    stat2Value: "100%", stat2Label: "Mobile responsive",
    stat3Value: "SEO", stat3Label: "Ready at launch"
  },

  tech: {
    eyebrow: "Tech stack",
    titleBefore: "Tools for",
    titleAccent: "what's next.",
    capsTitle: "Core capabilities",
    tools: [
      { abbr: "Sh", name: "Shopify" },
      { abbr: "Lq", name: "Liquid" },
      { abbr: "H5", name: "HTML5" },
      { abbr: "C3", name: "CSS3" },
      { abbr: "JS", name: "JavaScript" },
      { abbr: "Wp", name: "WordPress" },
      { abbr: "Fg", name: "Figma" },
      { abbr: "Ps", name: "Photoshop" },
      { abbr: "Ai", name: "Illustrator" },
      { abbr: "Gh", name: "GitHub" },
      { abbr: "Fb", name: "Firebase" },
      { abbr: "Cv", name: "Canva" }
    ],
    skills: [
      { name: "Web Development", percent: 95 },
      { name: "Web Design (UI/UX)", percent: 92 },
      { name: "Shopify Development", percent: 95 },
      { name: "Graphic Design", percent: 90 },
      { name: "Responsive & Mobile Design", percent: 95 },
      { name: "Speed & SEO Basics", percent: 85 }
    ]
  },

  journey: {
    eyebrow: "Journey",
    titleBefore: "Experience",
    titleAccent: "& growth.",
    items: [
      { year: "2022", title: "Started coding", text: "Began learning and building websites, from HTML and CSS to responsive layouts." },
      { year: "2023", title: "Shopify & first clients", text: "Built my first Shopify stores and started freelancing for international clients." },
      { year: "2024", title: "Design + development", text: "Added graphic design and branding, so clients get a complete, consistent look." },
      { year: "2025 - Present", title: "Growing worldwide", text: "Working with clients across the UK, USA, Australia, Canada and Europe." }
    ]
  },

  contact: {
    titleBefore: "Let's build",
    titleAccent: "something great together.",
    text: "Have a project in mind or want to collaborate? I'm always open to discussing new work: websites, Shopify stores or branding.",
    buttonText: "Get in Touch",
    email: "",
    phone: "",
    whatsapp: "",
    location: "Pakistan (working remotely worldwide)",
    availability: "Open to remote work",
    cvUrl: ""
  },

  social: [
    { name: "GitHub", url: "https://github.com/saadchaudhary567" },
    { name: "LinkedIn", url: "" },
    { name: "Instagram", url: "" },
    { name: "Behance", url: "" }
  ],

  footer: {
    role: "Web Developer | Web Designer | Shopify Expert | Graphic Designer",
    tagline: "Ideas today. Live websites tomorrow."
  }
};
