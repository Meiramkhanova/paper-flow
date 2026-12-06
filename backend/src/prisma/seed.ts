import { SubmissionStatus } from "@prisma/client";
import type { Journal, Manuscript, Researcher } from "@prisma/client";
import { prisma } from "./client";
import { hashPassword } from "../utils/password";

const DEMO_PASSWORD = "Password123!";

const PROFILES = [
  {
    username: "alice",
    fullName: "Alice Morgan",
    institution: "Nazarbayev University",
  },
  { username: "bob", fullName: "Bob Chen", institution: "Tsinghua University" },
  {
    username: "carol",
    fullName: "Carol Diaz",
    institution: "University of Toronto",
  },
  { username: "dmitry", fullName: "Dmitry Volkov", institution: "KAIST" },
  { username: "elena", fullName: "Elena Rossi", institution: "ETH Zurich" },
  {
    username: "farid",
    fullName: "Farid Karimov",
    institution: "Kazakh-British Technical University",
  },
  {
    username: "grace",
    fullName: "Grace Okafor",
    institution: "University of Oxford",
  },
  {
    username: "hiro",
    fullName: "Hiro Tanaka",
    institution: "University of Tokyo",
  },
  { username: "ivan", fullName: "Ivan Petrenko", institution: "TU Munich" },
  {
    username: "julia",
    fullName: "Julia Novak",
    institution: "Seoul National University",
  },
];

const MANUSCRIPTS = [
  {
    title: "Deep Learning for Early Sepsis Detection",
    abstract: "A retrospective study of recurrent networks on ICU time series.",
    keywords: ["deep learning", "sepsis", "ICU"],
    language: "en",
    researcherIndex: 0,
  },
  {
    title: "Graph Neural Networks for Protein Interaction Prediction",
    abstract:
      "A graph-based model for predicting protein-protein interactions.",
    keywords: ["GNN", "bioinformatics"],
    language: "en",
    researcherIndex: 1,
  },
  {
    title: "Carbon Capture Efficiency in Porous Metal-Organic Frameworks",
    abstract: "Experimental measurements of CO2 adsorption in MOF materials.",
    keywords: ["MOF", "carbon capture"],
    language: "en",
    researcherIndex: 2,
  },
  {
    title: "Sustainable Urban Mobility in Almaty",
    abstract: "Survey-based analysis of transport choices in a mid-sized city.",
    keywords: ["urban mobility", "sustainability"],
    language: "en",
    researcherIndex: 3,
  },
  {
    title: "Quantum Error Correction with Surface Codes",
    abstract: "Simulation of logical error rates under realistic noise.",
    keywords: ["quantum", "error correction"],
    language: "en",
    researcherIndex: 4,
  },
  {
    title: "Inflation Expectations and Monetary Policy",
    abstract: "Panel regression on central bank communication data.",
    keywords: ["macroeconomics", "inflation"],
    language: "en",
    researcherIndex: 5,
  },
  {
    title: "Machine Translation for Low-Resource Languages",
    abstract: "A transfer learning approach evaluated on five language pairs.",
    keywords: ["NLP", "machine translation"],
    language: "en",
    researcherIndex: 6,
  },
  {
    title: "Microplastics in Freshwater Sediments",
    abstract: "Sampling across 40 river sites and polymer identification.",
    keywords: ["microplastics", "environment"],
    language: "en",
    researcherIndex: 7,
  },
  {
    title: "Reinforcement Learning for Robotic Grasping",
    abstract: "Sim-to-real transfer for a dexterous gripper.",
    keywords: ["reinforcement learning", "robotics"],
    language: "en",
    researcherIndex: 8,
  },
  {
    title: "Epidemiology of Seasonal Influenza in Central Asia",
    abstract: "Surveillance data analysis from 2015 to 2024.",
    keywords: ["epidemiology", "influenza"],
    language: "en",
    researcherIndex: 9,
  },
  {
    title: "Перспективы цифровой экономики в Казахстане",
    abstract: "Обзор отраслевых индикаторов цифровизации.",
    keywords: ["цифровая экономика", "статистика"],
    language: "ru",
    researcherIndex: 0,
  },
  {
    title: "Climate Adaptation Strategies for Coastal Cities",
    abstract: "Comparative case study of three coastal megacities.",
    keywords: ["climate", "adaptation"],
    language: "en",
    researcherIndex: 1,
  },
];

const JOURNALS = [
  {
    name: "Nature",
    publisher: "Springer Nature",
    website: "https://www.nature.com",
    subjectArea: "Multidisciplinary",
  },
  {
    name: "Science",
    publisher: "AAAS",
    website: "https://www.science.org",
    subjectArea: "Multidisciplinary",
  },
  {
    name: "The Lancet",
    publisher: "Elsevier",
    website: "https://www.thelancet.com",
    subjectArea: "Medicine",
  },
  {
    name: "IEEE Transactions on Neural Networks and Learning Systems",
    publisher: "IEEE",
    website: "https://ieeexplore.ieee.org",
    subjectArea: "Computer Science",
  },
  {
    name: "Journal of Machine Learning Research",
    publisher: "JMLR",
    website: "https://www.jmlr.org",
    subjectArea: "Machine Learning",
  },
  {
    name: "PLOS ONE",
    publisher: "Public Library of Science",
    website: "https://journals.plos.org/plosone",
    subjectArea: "Biology",
  },
  {
    name: "Physical Review Letters",
    publisher: "American Physical Society",
    website: "https://journals.aps.org/prl",
    subjectArea: "Physics",
  },
  {
    name: "Journal of Chemical Physics",
    publisher: "AIP Publishing",
    website: "https://pubs.aip.org/aip/jcp",
    subjectArea: "Chemistry",
  },
  {
    name: "Economics Letters",
    publisher: "Elsevier",
    website: "https://www.sciencedirect.com/journal/economics-letters",
    subjectArea: "Economics",
  },
  {
    name: "Nature Climate Change",
    publisher: "Springer Nature",
    website: "https://www.nature.com/nclimate",
    subjectArea: "Climate Science",
  },
];

const REQUIREMENTS = [
  {
    journalIndex: 0,
    title: "Main text length",
    description: "Main text must not exceed 3000 words.",
    isMandatory: true,
  },
  {
    journalIndex: 0,
    title: "Data availability",
    description: "A data availability statement is mandatory.",
    isMandatory: true,
  },
  {
    journalIndex: 1,
    title: "Main text length",
    description: "Main text must not exceed 2500 words.",
    isMandatory: true,
  },
  {
    journalIndex: 1,
    title: "Supplementary materials",
    description: "Supplementary materials are recommended.",
    isMandatory: false,
  },
  {
    journalIndex: 2,
    title: "Clinical trial registration",
    description: "Clinical studies must have a registration ID.",
    isMandatory: true,
  },
  {
    journalIndex: 2,
    title: "Structured abstract",
    description: "Abstract must be structured (background, methods, results).",
    isMandatory: true,
  },
  {
    journalIndex: 3,
    title: "IEEE template",
    description: "Manuscript must follow the IEEE Transactions template.",
    isMandatory: true,
  },
  {
    journalIndex: 3,
    title: "Page limit",
    description: "Maximum 12 pages including references.",
    isMandatory: false,
  },
  {
    journalIndex: 4,
    title: "Open source code",
    description: "Code for experiments should be publicly available.",
    isMandatory: false,
  },
  {
    journalIndex: 4,
    title: "Reproducibility checklist",
    description: "Reproducibility checklist must be attached.",
    isMandatory: true,
  },
  {
    journalIndex: 5,
    title: "Ethics approval",
    description: "Studies with human subjects need ethics approval.",
    isMandatory: true,
  },
  {
    journalIndex: 5,
    title: "Open access fee",
    description: "Article processing charge applies after acceptance.",
    isMandatory: false,
  },
  {
    journalIndex: 6,
    title: "Letter length",
    description: "Letter must not exceed 4 pages.",
    isMandatory: true,
  },
  {
    journalIndex: 6,
    title: "Cover letter",
    description: "A cover letter explaining novelty is required.",
    isMandatory: true,
  },
  {
    journalIndex: 7,
    title: "Experimental details",
    description: "Experimental conditions must be fully described.",
    isMandatory: true,
  },
  {
    journalIndex: 7,
    title: "Language editing",
    description: "Professional language editing is recommended.",
    isMandatory: false,
  },
  {
    journalIndex: 8,
    title: "Econometric methods",
    description: "Identification strategy must be explicitly stated.",
    isMandatory: true,
  },
  {
    journalIndex: 8,
    title: "Word limit",
    description: "Maximum 2000 words for the main text.",
    isMandatory: true,
  },
  {
    journalIndex: 9,
    title: "Climate data",
    description: "Climate datasets must be cited with version and source.",
    isMandatory: true,
  },
  {
    journalIndex: 9,
    title: "Policy relevance",
    description: "Policy implications section is recommended.",
    isMandatory: false,
  },
];

const SUBMISSIONS = [
  {
    manuscriptIndex: 0,
    journalIndex: 0,
    status: SubmissionStatus.UNDER_REVIEW,
    submittedAt: "2026-03-01T10:00:00.000Z",
    editorComment: "Assigned to reviewers",
  },
  {
    manuscriptIndex: 0,
    journalIndex: 2,
    status: SubmissionStatus.REJECTED,
    submittedAt: "2026-02-10T09:00:00.000Z",
    editorComment: "Scope does not fit",
  },
  {
    manuscriptIndex: 1,
    journalIndex: 3,
    status: SubmissionStatus.ACCEPTED,
    submittedAt: "2026-01-15T12:00:00.000Z",
    editorComment: "Congratulations",
  },
  {
    manuscriptIndex: 2,
    journalIndex: 6,
    status: SubmissionStatus.SUBMITTED,
    submittedAt: "2026-04-02T08:30:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 3,
    journalIndex: 8,
    status: SubmissionStatus.REVISION_REQUIRED,
    submittedAt: "2026-03-18T14:00:00.000Z",
    editorComment: "Please clarify methodology",
  },
  {
    manuscriptIndex: 4,
    journalIndex: 6,
    status: SubmissionStatus.DRAFT,
    submittedAt: "2026-05-01T09:00:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 5,
    journalIndex: 8,
    status: SubmissionStatus.WITHDRAWN,
    submittedAt: "2026-02-20T11:00:00.000Z",
    editorComment: "Authors withdrew the submission",
  },
  {
    manuscriptIndex: 6,
    journalIndex: 4,
    status: SubmissionStatus.UNDER_REVIEW,
    submittedAt: "2026-03-25T16:00:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 7,
    journalIndex: 5,
    status: SubmissionStatus.SUBMITTED,
    submittedAt: "2026-04-10T10:30:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 8,
    journalIndex: 4,
    status: SubmissionStatus.ACCEPTED,
    submittedAt: "2026-01-28T13:00:00.000Z",
    editorComment: "Accepted with minor edits",
  },
  {
    manuscriptIndex: 9,
    journalIndex: 2,
    status: SubmissionStatus.REJECTED,
    submittedAt: "2026-02-05T15:00:00.000Z",
    editorComment: "Sample size too small",
  },
  {
    manuscriptIndex: 10,
    journalIndex: 8,
    status: SubmissionStatus.SUBMITTED,
    submittedAt: "2026-04-15T09:15:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 11,
    journalIndex: 9,
    status: SubmissionStatus.DRAFT,
    submittedAt: "2026-05-03T12:00:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 1,
    journalIndex: 0,
    status: SubmissionStatus.UNDER_REVIEW,
    submittedAt: "2026-03-30T11:45:00.000Z",
    editorComment: null,
  },
  {
    manuscriptIndex: 2,
    journalIndex: 1,
    status: SubmissionStatus.REJECTED,
    submittedAt: "2026-02-18T08:00:00.000Z",
    editorComment: "Insufficient novelty",
  },
];

async function seed(): Promise<void> {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log("Seed skipped: database already contains users.");
    return;
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await prisma.$transaction(
    async (tx) => {
      const researchers: Researcher[] = [];
      for (const profile of PROFILES) {
        const email = `${profile.username}@paperflow.dev`;
        const user = await tx.user.create({
          data: { username: profile.username, email, passwordHash },
        });
        const researcher = await tx.researcher.create({
          data: {
            fullName: profile.fullName,
            email,
            institution: profile.institution,
            userId: user.id,
          },
        });
        researchers.push(researcher);
      }

      const manuscripts: Manuscript[] = [];
      for (const item of MANUSCRIPTS) {
        const manuscript = await tx.manuscript.create({
          data: {
            title: item.title,
            abstract: item.abstract,
            keywords: item.keywords,
            language: item.language,
            researcherId: researchers[item.researcherIndex].id,
          },
        });
        manuscripts.push(manuscript);
      }

      const journals: Journal[] = [];
      for (const item of JOURNALS) {
        journals.push(await tx.journal.create({ data: item }));
      }

      for (const item of REQUIREMENTS) {
        await tx.journalRequirement.create({
          data: {
            journalId: journals[item.journalIndex].id,
            title: item.title,
            description: item.description,
            isMandatory: item.isMandatory,
          },
        });
      }

      for (const item of SUBMISSIONS) {
        await tx.submission.create({
          data: {
            manuscriptId: manuscripts[item.manuscriptIndex].id,
            journalId: journals[item.journalIndex].id,
            status: item.status,
            submittedAt: new Date(item.submittedAt),
            editorComment: item.editorComment,
          },
        });
      }
    },
    { timeout: 60_000 },
  );

  console.log(
    `Seed completed: ${PROFILES.length} users, ${PROFILES.length} researchers, ` +
      `${MANUSCRIPTS.length} manuscripts, ${JOURNALS.length} journals, ` +
      `${REQUIREMENTS.length} requirements, ${SUBMISSIONS.length} submissions.`,
  );
}

seed()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error("Seed failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  });
