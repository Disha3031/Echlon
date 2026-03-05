import mongoose, { Schema, Document } from "mongoose";

/* =========================
   Interfaces (Type Safety)
========================= */

export interface IEventOverview {
  mode: string;
  duration: string;
  targetAudience: string;
  eligibility: string;
  coreOutput: string;
}

export interface IEventStructure {
  openingSession: string;
  transitionSetup: string;
  workshopModules: string[];
  closing: string;
}

export interface IJudgingCriteria {
  structureCompleteness: string;
  designAesthetics: string;
  contentClarity: string;
  personalBranding: string;
  technicalExecution: string;
}

export interface ILogistics {
  wirelessMics: number;
  podiumMic: number;
  backupMics: number;
  highSpeedWiFi: boolean;
  hdmiAdapters: string[];
  powerExtensions: boolean;
  technicalTeamMembers: number;
  displayProjector: boolean;
  tables: number;
  chairs: number;
  waterBottles: string;
}

export interface IPortfolioEvent extends Document {
  title: string;
  organizer: string;
  overview: IEventOverview;
  objectives: string[];
  structure: IEventStructure;
  judgingCriteria: IJudgingCriteria;
  logistics: ILogistics;
  outcomes: string[];
  createdAt: Date;
  updatedAt: Date;
}

/* =========================
   Sub Schemas
========================= */

const OverviewSchema = new Schema<IEventOverview>({
  mode: { type: String, required: true },
  duration: { type: String, required: true },
  targetAudience: { type: String, required: true },
  eligibility: { type: String, required: true },
  coreOutput: { type: String, required: true },
});

const StructureSchema = new Schema<IEventStructure>({
  openingSession: { type: String, required: true },
  transitionSetup: { type: String, required: true },
  workshopModules: [{ type: String, required: true }],
  closing: { type: String, required: true },
});

const JudgingSchema = new Schema<IJudgingCriteria>({
  structureCompleteness: { type: String, required: true },
  designAesthetics: { type: String, required: true },
  contentClarity: { type: String, required: true },
  personalBranding: { type: String, required: true },
  technicalExecution: { type: String, required: true },
});

const LogisticsSchema = new Schema<ILogistics>({
  wirelessMics: { type: Number, required: true },
  podiumMic: { type: Number, required: true },
  backupMics: { type: Number, required: true },
  highSpeedWiFi: { type: Boolean, required: true },
  hdmiAdapters: [{ type: String }],
  powerExtensions: { type: Boolean, required: true },
  technicalTeamMembers: { type: Number, required: true },
  displayProjector: { type: Boolean, required: true },
  tables: { type: Number, required: true },
  chairs: { type: Number, required: true },
  waterBottles: { type: String, required: true },
});

/* =========================
   Main Schema
========================= */

const PortfolioEventSchema = new Schema<IPortfolioEvent>(
  {
    title: {
      type: String,
      required: true,
      default: "MLSA Portfolio Build Event",
    },
    organizer: {
      type: String,
      required: true,
      default: "Microsoft Learn Student Ambassadors (MLSA)",
    },
    overview: {
      type: OverviewSchema,
      required: true,
    },
    objectives: [
      {
        type: String,
        required: true,
      },
    ],
    structure: {
      type: StructureSchema,
      required: true,
    },
    judgingCriteria: {
      type: JudgingSchema,
      required: true,
    },
    logistics: {
      type: LogisticsSchema,
      required: true,
    },
    outcomes: [
      {
        type: String,
        required: true,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.PortfolioEvent ||
  mongoose.model<IPortfolioEvent>("PortfolioEvent", PortfolioEventSchema);