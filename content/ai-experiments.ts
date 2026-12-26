/**
 * All the copy for /projects/ai-experiments, as data. The layout lives in
 * components/AiExperiments.tsx. The hero text and "The numbers" panel stay in
 * content/projects/ai-experiments.mdx with every other project.
 *
 * Written for someone skimming: one or two sentences per item, two links at most.
 * Every fact here traces to a repo. Don't add one that doesn't.
 */

export type AiLink = { label: string; href: string };

const GH = "https://github.com/albinjoby82-ops";

export type Build = {
  type: string;
  title: string;
  what: string;
  check: string;
  links: AiLink[];
  tint: string;
};

export const builds: { heading: string; checkLabel: string; items: Build[] } = {
  heading: "What I made",
  checkLabel: "How I keep it in check",
  items: [
    {
      type: "Live shop",
      title: "Cubi",
      what: "An online store with a 3D customiser, real checkout and printed orders.",
      check: "The AI can't change pricing or business decisions without my OK.",
      links: [
        { label: "cubi-3d.com", href: "https://cubi-3d.com" },
        { label: "How it works", href: "/projects/cubi" },
      ],
      tint: "#F5C63C",
    },
    {
      type: "Hackathon, Hack UCD Team 5",
      title: "Teamly",
      what: "A team's org chart decides who approves each purchase, and AI sorts out messy bank exports.",
      check: "Any number the AI adds gets thrown away, and a person confirms every suggestion.",
      links: [
        { label: "Try the demo", href: "https://teamly.albinjoby82.workers.dev" },
        { label: "Code", href: `${GH}/HachUCD_Team5` },
      ],
      tint: "#EE8570",
    },
    {
      type: "One-day hackathon, with cjindub",
      title: "RapidCare",
      what: "Picks where an ambulance should go by which hospital can treat the patient and how soon, not just which is nearest.",
      check: "Anything simulated is labelled as simulated in the app.",
      links: [
        { label: "Try the demo", href: "https://albinjoby82-ops.github.io/RapidCare/" },
        { label: "Code", href: `${GH}/RapidCare` },
      ],
      tint: "#C6E4F5",
    },
    {
      type: "Robotics",
      title: "Robot parts",
      what: "I describe a part, Claude builds it in code, and I get files for Onshape and the 3D printer.",
      check: "I reject what doesn't fit. The brace in the photo above took eight versions.",
      links: [{ label: "See the parts", href: "/projects/pcb-embedded-builds" }],
      tint: "#C8E6A0",
    },
    {
      type: "Exam prep",
      title: "Study sites",
      what: "Four sites that turn my engineering modules into practice questions.",
      check: "In the newest two, a real C compiler and a circuit solver check the answers.",
      links: [
        { label: "Try one", href: "https://albinjoby82-ops.github.io/DE_Lock-In/" },
        { label: "The method", href: "/projects/lock-in" },
      ],
      tint: "#E4DDCC",
    },
    {
      type: "Reusable instructions",
      title: "Claude skills",
      what: "14 sets of instructions that teach Claude jobs I repeat, like drawing circuit schematics or designing printed parts.",
      check: "When something fails, the fix goes into the skill so the next run starts with it.",
      links: [{ label: "See all 14", href: `${GH}/Personal-Claude-Skills-` }],
      tint: "#F5C63C",
    },
  ],
};

export const gap = {
  heading: "When the AI got it wrong",
  intro:
    "For one robot part I gave Claude a motor gap of 30.5 mm. The part looked wrong in Onshape, so we both doubted that number.",
  steps: [
    { value: "30.5", who: "My number", right: true },
    { value: "21.8", who: "Claude, from a screenshot", right: false },
    { value: "17.8", who: "Claude, worked out", right: false },
    { value: "30.5", who: "Measured against a known hole spacing", right: true },
  ],
  outro: "My number was right. The real fault was a mounting hole in the wrong place, and moving it fixed the part.",
};

export const rules = {
  heading: "How I work with AI",
  items: [
    { title: "Give it evidence", body: "Real dimensions, datasheets and screenshots with something to scale from." },
    { title: "Agree the plan first", body: "Changing a plan costs a line. Changing a model costs a rebuild." },
    { title: "Make something else check it", body: "A compiler, a circuit solver, or the real part on the bench." },
    { title: "Save the correction", body: "Once a mistake is written down, it shouldn't happen twice." },
  ],
};
