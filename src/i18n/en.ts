import type { Copy } from "./es";

export const en: Copy = {
  site: {
    skip: "Skip to content",
    home: "Rolcka, home",
    nav: {
      label: "Main",
      services: "Services",
      equipment: "Equipment",
      company: "Company",
      contact: "Let's talk",
      menu: "Menu",
      close: "Close",
      switchLang: "Español",
    },
    footer: {
      tagline: "Metalwork for the oil industry.",
      place: "Neuquén Industrial Park, Argentina",
      write: "Get in touch",
      explore: "Explore the site",
      order: "Request equipment",
      links: "More channels",
      rights: "© 2026 Rolcka SRL.",
    },
    call: {
      title: "Got a drawing or an idea?",
      text: "Tell us what you need and we'll come back with a concrete solution.",
      button: "Let's talk about your project",
    },
    clients: "Companies that work with us",
  },
  home: {
    storyLabel: "How a Rolcka tank is built",
    steps: {
      plano: {
        title: "If you have a drawing, we build it.",
        text: "Metalwork, equipment and services for the oil industry in the Neuquén Basin. Since 2013.",
      },
      fabricacion: {
        title: "Built in our own plant",
        text: "At the Neuquén Industrial Park, with certified welders and procedures. Standard or custom designs, up to 80 m³.",
        link: { label: "See fabrication", to: "/servicios/fabricacion" },
      },
      pintura: {
        title: "Blasting and painting",
        text: "We strip rust and old coatings, prepare the surface and apply anti-corrosion paint. At our plant or on site.",
        link: { label: "See blasting and painting", to: "/servicios/arenado" },
      },
      equipos: {
        title: "Rental and sales",
        text: "Ready to go: a 70 m³ agitation tank with three 10 HP gearmotors and SIPCO Houston technology.",
        link: { label: "See available equipment", to: "/servicios/alquiler" },
      },
      flota: {
        title: "17 tanks in 3 months",
        text: "Designed, built and delivered between November 2025 and February 2026.",
      },
    },
    workshop: {
      title: ["That was a drawing.", "This is the workshop."],
      steps: [
        {
          title: "We assemble.",
          text: "Skid at the bottom, curved plate on top.",
          alt: "Steel plate curved into a U shape, resting on the skid of a tank under construction.",
        },
        {
          title: "We weld.",
          text: "Seam by seam, in our own plant.",
          alt: "A welder in a mask and leather jacket joins two plates of a tank.",
        },
        {
          title: "We paint.",
          text: "Blasting first, then paint. All in the same place.",
          alt: "A blowdown tank, freshly painted white, inside the workshop.",
        },
        {
          title: "We finish.",
          text: "Ladder, handrails and skid. Ready to work.",
          alt: "The finished blowdown tank, with yellow handrails and a black skid.",
        },
        {
          title: "We deliver.",
          text: "Diesel cistern and pumps, loaded on the truck.",
          alt: "Red truck loaded with two blue centrifugal pumps and a white diesel cistern.",
        },
      ],
    },
    growth: {
      title: "We keep growing.",
      places: "Today we are in Neuquén city, Centenario and Añelo.",
      start: { title: "Rolcka starts out", text: "In Neuquén, serving the oil industry." },
      workshop: {
        title: "Our own metal shop",
        text: "We bought a metal shop in Neuquén and started building our own equipment. That same year we closed the agreement with SIPCO, from Houston, for the gearmotors.",
        alt: "Two finished blowdown tanks inside the Rolcka workshop.",
      },
      sheds: {
        title: "RC estructuras",
        text: "Our new business unit delivers turnkey industrial buildings: engineering, fabrication and assembly. Also modular, folding and demountable sheds.",
        cta: "Ask about a building",
      },
    },
    closing: {
      title: "From Neuquén to Houston.",
      text: "We attended OTC in Houston and AOG Patagonia. We are members of the Vaca Muerta Cluster.",
      cta: "Let's talk about your project",
    },
  },
  services: {
    title: "From drawing to operation.",
    lead: "We design, build, blast, paint and rent out equipment for the oil industry. A single supplier, end to end.",
    items: [
      {
        title: "Fabrication",
        text: "Custom tanks, cisterns, trailers and modules, built in our own workshop with in-house quality control.",
        link: "See fabrication",
        alt: "A freshly welded tank inside the workshop, its bare steel plate still showing.",
      },
      {
        title: "Piping and structures",
        text: "Metal structures, skids and piping engineered in-house to each job's specifications.",
        link: "See piping and structures",
        alt: "A white manifold with two blue butterfly valves, just finished.",
      },
      {
        title: "Blasting and painting",
        text: "Surface preparation and anti-corrosion painting for parts and equipment. At our plant or on site.",
        link: "See blasting and painting",
        alt: "An operator in an air-fed blasting helmet blasts the inside of a tank.",
      },
      {
        title: "Rental and sales",
        text: "Tanks, centrifugal pumps and cisterns for drilling, completion and flowback.",
        link: "See available equipment",
        alt: "Walkway on top of two agitation tanks, with their motors and yellow handrails.",
      },
    ],
  },
  fabrication: {
    title: "Built in-house.",
    lead: "We work to our own standards or to your drawing. Certified welders and approved procedures for every process, at our plant in the Neuquén Industrial Park.",
    groups: [
      {
        title: "Process tanks",
        text: "Accumulation, mud agitation, flare and shaker tanks.",
        specs: ["With or without built-in shaker", "Up to 80 m³", "Standard or custom design"],
      },
      {
        title: "Cisterns and storage tanks",
        text: "For fuel and water, with leak-tightness certification.",
        specs: ["Up to 36,000 litres", "Containment bund included", "Optional pump and meter"],
      },
      {
        title: "Structures and platforms",
        text: "Industrial supports and safe access for work at height.",
        specs: ["Certified structural steel", "Industrial supports and frames", "Built to drawing"],
      },
      {
        title: "Industrial piping",
        text: "Pipework for fluids and drilling mud.",
        specs: ["Prefabricated spools and manifolds", "Field and plant installation", "Certified procedures"],
      },
    ],
    caseTitle: "17 tanks in 3 months",
    caseText:
      "Designed and built at our own plant. Delivered on schedule, between November 2025 and February 2026, for drilling and completion operations in the Neuquén Basin.",
  },
  piping: {
    title: "Piping and structures.",
    lead: "Metal structures, skids and piping engineered in-house, for installations that go up fast and stand up to field work.",
    items: [
      {
        title: "Structures and platforms",
        text: "Equipment support, safe access and work at height. Custom built to field requirements.",
      },
      {
        title: "Equipment skids",
        text: "Platforms for mechanical, electrical and instrumentation equipment. Quick to install and remove.",
      },
      {
        title: "Industrial piping",
        text: "Pipework for fluids and drilling mud. Prefabricated spools, manifolds and connections to job specifications.",
      },
    ],
  },
  blasting: {
    title: "Blasting and painting.",
    lead: "Surface treatment for oil industry parts and equipment, at our plant or in the field.",
    imageAlt: "A tank halfway through the process: painted white on the left, blasted bare metal on the right.",
    items: [
      {
        title: "Industrial blasting",
        text: "Abrasive cleaning that removes rust, scale and old coatings, leaving the surface ready to paint.",
      },
      {
        title: "Anti-corrosion painting",
        text: "Coatings for aggressive environments, meant to protect for the long term.",
      },
      {
        title: "Field equipment",
        text: "Tanks, cisterns, structures and metal components for the sector.",
      },
    ],
  },
  equipment: {
    title: "Equipment for rent and sale.",
    lead: "Our own fleet in the Neuquén Basin. Pick a unit and ask us about availability.",
    filterLabel: "Filter equipment",
    all: "All",
    categories: {
      piletas: "Process tanks",
      bombas: "Centrifugal pumps",
      cisternas: "Cisterns",
      tanques: "Water tanks",
      tableros: "Electrical panels",
    },
    count: (n: number) => (n === 1 ? "1 unit" : `${n} units`),
    order: "Request this unit",
    ask: "Ask about this unit",
    photoAlt: "Agitation tank with the Rolcka plate, stairs and yellow handrails against the sky.",
    truckAlt: "A truck loaded with a blue pump and its panel, a second pump and a white fuel cistern.",
    truckCaption: "Pump, panel and fuel cistern.",
  },
  company: {
    storyLabel: "How Rolcka grew",
    opening: {
      title: ["This is how", "we grow."],
      text: "Rolcka, metalworkers from Neuquén for the oil industry.",
    },
    steps: {
      arranque: { mark: "2013", title: "We started", text: "With equipment for the oil industry." },
      taller: {
        mark: "2023",
        title: "Our own workshop",
        text: "We bought a metal shop and began building our own equipment.",
      },
      entrega: { mark: "17", title: "tanks in 3 months", text: "Between November 2025 and February 2026." },
      naves: { mark: "2026", title: "RC estructuras", text: "A new unit, to build industrial sheds." },
    },
    missionTitle: "Mission",
    mission:
      "To leave every client satisfied, efficiently and effectively, with a positive economic, social and environmental impact.",
    visionTitle: "Vision",
    vision: "To lead the sector with a complete solution, at home and abroad.",
    valuesTitle: "Our values",
    values: [
      "Commitment",
      "Flexibility",
      "Continuous improvement",
      "Responsibility",
      "Initiative",
      "Productivity",
      "Empathy",
      "Respect",
      "Humility",
    ],
    certsTitle: "Standards and certifications",
    certs: [
      { title: "ISO 9001", text: "Quality management", status: "In progress", active: false },
      { title: "ISO 14001", text: "Environmental management", status: "In progress", active: false },
      { title: "ISO 45001", text: "Occupational health and safety", status: "In progress", active: false },
      { title: "Leak tightness", text: "Accumulation tanks", status: "Active", active: true },
    ],
    circlesTitle: "Where we take part",
    circles: [
      { title: "Vaca Muerta Cluster", text: "Members" },
      { title: "OTC", text: "Offshore Technology Conference, in Houston" },
      { title: "AOG Patagonia", text: "With a stand at the 2024 edition, in Neuquén" },
    ],
  },
  contact: {
    title: "Let's talk.",
    lead: "Tell us what equipment, capacity or project you have in mind. You can also visit the plant: we'll arrange it.",
    formTitle: "Write to us",
    name: "Name",
    email: "Email address",
    company: "Company",
    service: "Service",
    message: "What you need",
    optional: "optional",
    serviceOptions: ["Equipment rental", "Fabrication", "Piping and structures", "Blasting and painting", "Something else"],
    submit: "Prepare WhatsApp message",
    errors: {
      name: "Your name is missing.",
      message: "Tell us what you need.",
      email: "Check the email: it looks incomplete.",
    },
    readyTitle: "Your message is ready.",
    readyText: "You still need to send it from WhatsApp.",
    open: "Open WhatsApp",
    edit: "Edit the message",
    phone: "Phone and WhatsApp",
    mail: "Email",
    place: "Plant",
    placeText: "Neuquén Industrial Park (PIN), Neuquén, Argentina",
    orderTitle: "Already know which unit you want?",
    orderText: "Build your request with capacity, connections and accessories.",
    orderButton: "Request equipment",
  },
  order: {
    title: "Request your equipment.",
    lead: "Pick the specifications and we'll write the WhatsApp message for you. The form is in Spanish.",
  },
  links: {
    title: "Rolcka",
    lead: "Metalwork for the oil industry, in Neuquén.",
    site: "Website",
    whatsapp: "WhatsApp",
    email: "Email",
    jobs: "Job applications",
    buying: "Purchasing",
  },
  notFound: {
    title: "This page doesn't exist.",
    lead: "The link may be mistyped, or we may have moved it.",
    home: "Go to the home page",
    equipment: "See equipment",
    metaTitle: "Page not found | Rolcka",
  },
};
