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
      tagline: "Complete service for the oil and gas sector.",
      place: "Neuquén Industrial Park, Argentina",
      write: "Get in touch",
      explore: "Explore the site",
      order: "Request equipment",
      links: "More channels",
      rights: "© 2026 Rolcka SRL.",
    },
    call: {
      title: "Got a drawing or an idea?",
      text: "We give every client personal attention: tell us what you need and we will develop the solution for your project.",
      button: "Let's talk about your project",
    },
    clients: "Companies that work with us",
  },
  home: {
    storyLabel: "How a Rolcka tank is built",
    steps: {
      plano: {
        title: "If you have a drawing, we build it.",
        text: "We are a complete service company for the oil and gas sector, in Neuquén. Since 2013 we have put our knowledge into every client's growth.",
      },
      fabricacion: {
        title: "Built in our own plant",
        text: "Tanks, cisterns, structures and piping, in standard or custom sizes. Every unit is built to what the client asks for and to current safety regulations.",
        link: { label: "See fabrication", to: "/servicios/fabricacion" },
      },
      pintura: {
        title: "Blasting and painting",
        text: "We prepare the surface and apply anti-corrosion paint to protect every unit, at our plant or at your work site.",
        link: { label: "See blasting and painting", to: "/servicios/arenado" },
      },
      equipos: {
        title: "Rental and sales",
        text: "Tanks, pumps and cisterns for drilling and completing wells. Like this 70 m³ agitation tank, which keeps the mud homogeneous.",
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
          text: "We mount the curved plate on a steel skid, which later lets the unit be moved.",
          alt: "Steel plate curved into a U shape, resting on the skid of a tank under construction.",
        },
        {
          title: "We weld.",
          text: "We join the plates at our plant. We also weld at your work site.",
          alt: "A welder in a mask and leather jacket joins two plates of a tank.",
        },
        {
          title: "We paint.",
          text: "We blast the surface and apply the paint that protects the unit from corrosion.",
          alt: "A blowdown tank, freshly painted white, inside the workshop.",
        },
        {
          title: "We finish.",
          text: "We add the stairs and handrails, for safe access. It is ready to operate.",
          alt: "The finished blowdown tank, with yellow handrails and a black skid.",
        },
        {
          title: "We deliver.",
          text: "The equipment leaves ready to operate: on this trip, two pumps and a cistern.",
          alt: "Red truck loaded with two blue centrifugal pumps and a white diesel cistern.",
        },
      ],
    },
    growth: {
      title: "We keep growing.",
      places: "Today we are in Neuquén city, Centenario and Añelo.",
      start: { title: "Rolcka starts out", text: "In Neuquén, with services for the oil and gas sector." },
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
    lead: "Our services share one purpose: meeting what each client needs, with personal attention and equipment built to current safety regulations.",
    items: [
      {
        title: "Fabrication",
        text: "We develop tanks, cisterns, trailers and living modules, in standard sizes or custom built for each project.",
        link: "See fabrication",
        alt: "A freshly welded tank inside the workshop, its bare steel plate still showing.",
      },
      {
        title: "Piping and structures",
        text: "Pipework to carry mud, oil, gas and other fluids. Structures that provide support and access to equipment.",
        link: "See piping and structures",
        alt: "A white manifold with two blue butterfly valves, just finished.",
      },
      {
        title: "Blasting and painting",
        text: "We prepare surfaces and apply anti-corrosion paint to protect parts and equipment, at our plant or at your work site.",
        link: "See blasting and painting",
        alt: "An operator in an air-fed blasting helmet blasts the inside of a tank.",
      },
      {
        title: "Rental and sales",
        text: "Tanks, centrifugal pumps and cisterns to store and transfer fluids while wells are drilled and completed.",
        link: "See available equipment",
        alt: "Walkway on top of two agitation tanks, with their motors and yellow handrails.",
      },
    ],
  },
  fabrication: {
    title: "Built in-house.",
    lead: "We develop high-quality equipment for each client's specific needs, built to rigorous standards and current safety regulations.",
    tanks: {
      title: "Process tanks",
      text: "Equipment to store and treat fluids while oil wells are drilled and completed.",
      alt: "Finished blowdown tank in the workshop, white, with yellow handrails and a black skid.",
      kinds: [
        {
          title: "Water and mud accumulation",
          text: "They hold the water and mud produced during the operation. They are an essential part of the fluid separation and treatment system.",
        },
        {
          title: "Mud agitation",
          text: "They stir and mix the mud to keep solid particles in suspension, so it stays homogeneous and is easier to process.",
        },
        {
          title: "Blowdown",
          text: "They receive the effluents generated by the operation. They can include control and treatment systems to meet environmental regulations.",
        },
        {
          title: "With shaker",
          text: "A built-in shaker separates solid particles from the fluid, so that what is discharged is free of impurities.",
        },
        {
          title: "Test tanks",
          text: "They are a controlled space to run tests with different fluids and processes, measure how a unit performs or evaluate new technologies.",
        },
      ],
      sizes: "Standard or custom sizes, from 40 to 80 m³.",
    },
    groups: [
      {
        title: "Cisterns and storage tanks",
        text: "They store and transport diesel, oil and water safely. They are built with resistant materials and the features each product calls for.",
        specs: ["From 900 litres to 40 m³", "With containment bund, dispensing pump and flow meter"],
      },
      {
        title: "Structures and platforms",
        text: "They provide support and access to equipment in processing facilities, drilling and other oil and gas operations.",
        specs: ["Platforms with stairs and handrails", "Skids to mount equipment"],
      },
      {
        title: "Pipework",
        text: "Piping systems to carry mud, oil, natural gas and other industrial liquids or gases.",
        specs: ["Design, fabrication, installation and repair", "Prefabricated spools and manifolds"],
      },
      {
        title: "Trailers and living modules",
        text: "They are mobile structures that serve as offices, sleeping quarters or temporary facilities at remote sites.",
        specs: ["Standard or custom sizes", "Ready to be moved"],
      },
    ],
    caseTitle: "17 tanks in 3 months",
    caseText:
      "Designed and built at our plant in Neuquén, and delivered between November 2025 and February 2026.",
  },
  piping: {
    title: "Piping and structures.",
    lead: "Pipework, structures and skids for processing facilities, drilling and other oil and gas operations.",
    items: [
      {
        title: "Structures and platforms",
        text: "They provide support and access to equipment in different industrial settings. We build them in standard or custom sizes.",
      },
      {
        title: "Equipment skids",
        text: "They are modular platforms, easy to transport, to mount mechanical, electrical and instrumentation components. Units can be installed and removed quickly. We also build gas lift skids, which inject gas into the well to help it produce.",
      },
      {
        title: "Industrial piping",
        text: "They are piping systems to carry mud, oil, natural gas and other industrial liquids or gases. We take care of design, fabrication, installation and repair.",
      },
    ],
  },
  blasting: {
    title: "Blasting and painting.",
    lead: "We prepare and protect the surfaces of oil industry parts and equipment, at our plant or at your work site.",
    imageAlt: "A tank halfway through the process: painted white on the left, blasted bare metal on the right.",
    items: [
      {
        title: "Industrial blasting",
        text: "An abrasive cleaning process that removes rust, scale and old coatings. It leaves the surface ready to take the paint.",
      },
      {
        title: "Anti-corrosion painting",
        text: "We apply coatings that protect the metal from corrosion in aggressive environments, so the equipment lasts longer.",
      },
      {
        title: "Field equipment",
        text: "We work on process tanks, cisterns, storage tanks, structures and other metal components for the sector.",
      },
    ],
  },
  equipment: {
    title: "Equipment for rent and sale.",
    lead: "To store, mix and transfer fluids while oil wells are drilled and completed.",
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
      text: "We are a team of specialist professionals, committed to the industrial, social and environmental development of the oil and gas sector.",
    },
    plantAlt: "Scale model of a plant: the Rolcka workshop, a larger shed with a red roof and 17 tanks in a row.",
    moments: {
      arranque: {
        mark: "2013",
        title: "We started",
        text: "Rolcka is founded in Neuquén, with services and equipment for the oil and gas sector.",
        alt: "The model's base almost empty, with the first equipment: two pumps, a cistern and a tank.",
      },
      taller: {
        mark: "2023",
        title: "Our own workshop",
        text: "We took over a metal shop and began developing our own equipment, around what each client needs.",
        alt: "The same model, now with the workshop shed and a tank being built inside.",
      },
      entrega: {
        mark: "17",
        title: "tanks in 3 months",
        text: "Designed, built and delivered between November 2025 and February 2026.",
        alt: "The model with 17 finished tanks, lined up in front of the workshop.",
      },
      naves: {
        mark: "2026",
        title: "RC estructuras",
        text: "We added a business unit that develops turnkey industrial buildings: engineering, fabrication and assembly.",
        alt: "The complete model, with a second, larger shed with a red roof.",
      },
    },
    missionTitle: "Mission",
    mission:
      "As a complete service company for the oil and gas sector, we work for the satisfaction of every client, efficiently and effectively, with a positive economic, social and environmental impact.",
    visionTitle: "Vision",
    vision: "To lead the oil and gas sector with a complete solution, nationally and internationally.",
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
    lead: "Tell us what equipment or project you have in mind and we will give it personal attention. You can also visit our plant: we'll arrange the day.",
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
    placeText: "Lot 11, Block 2A, Neuquén Industrial Park, Argentina",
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
    lead: "Complete service for the oil and gas sector, in Neuquén.",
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
