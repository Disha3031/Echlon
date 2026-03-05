
import mongoose from "mongoose";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

// 🔹 Import Models
import ShowcaseSubmission from "../src/lib/models/ShowcaseSubmission";
import InferenceX from "../src/lib/models/InferenceXEvent";
import HackOlympus from "../src/lib/models/HackOlympusEvent";
import QuantArenaEvent from "../src/lib/models/QuantArenaEvent";
import PortfolioEvent from "../src/lib/models/PortfolioEvent";
// 1️⃣ Showcase Submission
const showcaseData = {
  teamName: "Byte Builders",
  members: [
    {
      name: "Disha",
      email: "disha@example.com",
      githubProfile: "https://github.com/disha",
    },
  ],
  githubRepoLink: "https://github.com/disha/ai-project",
  technicalAbstract:
    "This project demonstrates real-time AI inference deployment with optimization techniques.",
  videoDemoLink: "https://youtube.com/demo",
};

// 2️⃣ InferenceX Event
const inferenceXData = {
  targetAudience: "Developers & AI Enthusiasts",
  objective: "Teach production AI deployment",
  overview: "Hands-on inference and model optimization event.",
  sessions: [
    {
      title: "Intro to Inference",
      type: "Talk",
      startTime: "10:00 AM",
      endTime: "11:00 AM",
      description: "Introduction to inference systems",
    },
  ],
  technicalFocus: {},
  competition: {
    evaluationFocus: ["Latency", "Accuracy", "Optimization"],
  },
};

// 3️⃣ HackOlympus Event
const hackOlympusData = {
  overview: "Two-day national hackathon.",
  objectives: ["Build innovative solutions", "Encourage teamwork"],
  eligibility: "Open to all college students",
  tracks: [
    { name: "Beginner Track" },
    { name: "Advanced Track" },
  ],
  schedule: [
    {
      day: "Day 1",
      startTime: "9:00 AM",
      activity: "Opening Ceremony",
    },
  ],
  judgingCriteria: {},
  participantRequirements: {},
  organizerRequirements: {
    wirelessMics: 2,
    podiumMic: 1,
    backupMics: 1,
    highSpeedWiFi: true,
    backupPowerUnits: true,
    technicalSupportTeam: 5,
    displayProjector: true,
    tables: 50,
    chairs: 300,
    waterBottles: "500 bottles",
  },
  outcomes: ["Top 3 winners rewarded"],
  rules: ["No plagiarism"],
};

// 4️⃣ Quant Arena Event
const quantArenaData = {
  duration: "8 Hours",
  targetAudience: "Students interested in finance and AI",
  objective: "Build algorithmic trading strategies",
  coreOutcome: "Deploy a working trading strategy",
  coreLearningOutcomes: {},
  phases: [
    {
      name: "Training Phase",
      duration: "2 Hours",
      timeSlot: "10AM-12PM",
    },
  ],
  leaderboardMetrics: {},
  participantRequirements: {},
  organizerRequirements: {
    wirelessMics: 2,
    podiumMic: 1,
    backupMics: 1,
    highSpeedWiFi: "1Gbps",
    backupPowerUnits: true,
    technicalSupportTeam: 4,
    displayProjector: true,
    tables: 30,
    chairs: 200,
    waterBottles: "300 bottles",
  },
  softwareRequirements: {
    colabNotebookReady: true,
    trainingDataset: true,
    testDataset: true,
    offlineNotebookBackup: true,
  },
  conclusion: "Participants gain real trading exposure.",
};

// 5️⃣ Portfolio Event
const portfolioData = {
  overview: {
    mode: "Offline",
    duration: "6 Hours",
    targetAudience: "Students",
    eligibility: "Open to all",
    coreOutput: "Personal Portfolio Website",
  },
  objectives: ["Build a strong developer portfolio"],
  structure: {
    openingSession: "Intro",
    transitionSetup: "Environment Setup",
    workshopModules: ["HTML Basics", "Deploying Portfolio"],
    closing: "Final Review",
  },
  judgingCriteria: {
    structureCompleteness: "10%",
    designAesthetics: "20%",
    contentClarity: "20%",
    personalBranding: "20%",
    technicalExecution: "30%",
  },
  logistics: {
    wirelessMics: 2,
    podiumMic: 1,
    backupMics: 1,
    highSpeedWiFi: true,
    powerExtensions: true,
    technicalTeamMembers: 3,
    displayProjector: true,
    tables: 20,
    chairs: 150,
    waterBottles: "200 bottles",
  },
  outcomes: ["Students leave with live portfolio"],
};
async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!, {
      dbName: process.env.MONGODB_DB,
    });

    console.log("✅ Connected to MongoDB");

    await ShowcaseSubmission.deleteMany({});
    await InferenceX.deleteMany({});
    await HackOlympus.deleteMany({});
    await QuantArenaEvent.deleteMany({});
    await PortfolioEvent.deleteMany({});

    console.log("🗑️ Old data cleared");

    // Insert new data
    await ShowcaseSubmission.create(showcaseData);
    await InferenceX.create(inferenceXData);
    await HackOlympus.create(hackOlympusData);
    await QuantArenaEvent.create(quantArenaData);
    await PortfolioEvent.create(portfolioData);

    console.log("🌱 Production data seeded successfully!");

    await mongoose.disconnect();
    console.log("🔌 Disconnected");
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
}

seed();