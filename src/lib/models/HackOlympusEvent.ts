import mongoose, { Schema, Document } from "mongoose";

/* =========================
   Interfaces
========================= */

export interface ITrack {
  name: string; // Beginner / Advanced
  description?: string;
  problemStatements?: string[];
}

export interface IScheduleItem {
  day: string; // Day 1 / Day 2
  startTime: string;
  endTime?: string;
  activity: string;
}

export interface IJudgingCriteria {
  innovation: number;
  uiUx: number;
  technicalImplementation: number;
  backendFunctionality: number;
  presentation: number;
}

export interface IParticipantRequirements {
  laptop: boolean;
  stableInternet: boolean;
}

export interface IOrganizerRequirements {
  wirelessMics: number;
  podiumMic: number;
  backupMics: number;
  highSpeedWiFi: boolean;
  hdmiAdapters: string[];
  backupPowerUnits: boolean;
  technicalSupportTeam: number;
  displayProjector: boolean;
  tables: number;
  chairs: number;
  waterBottles: string;
}

export interface IHackOlympusEvent extends Document {
  eventName: string;
  organizer: string;
  eventType: string;
  expectedParticipants: string;
  teamSize: {
    min: number;
    max: number;
  };
  overview: string;
  objectives: string[];
  eligibility: string;
  tracks: ITrack[];
  schedule: IScheduleItem[];
  judgingCriteria: IJudgingCriteria;
  participantRequirements: IParticipantRequirements;
  organizerRequirements: IOrganizerRequirements;
  outcomes: string[];
  rules: string[];
  createdAt: Date;
  updatedAt: Date;
}

/* =========================
   Sub Schemas
========================= */

const TrackSchema = new Schema<ITrack>({
  name: {
    type: String,
    required: true,
    enum: ["Beginner Track", "Advanced Track"],
  },
  description: { type: String },
  problemStatements: [{ type: String }],
});

const ScheduleSchema = new Schema<IScheduleItem>({
  day: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String },
  activity: { type: String, required: true },
});

const JudgingSchema = new Schema<IJudgingCriteria>({
  innovation: { type: Number, default: 10 },
  uiUx: { type: Number, default: 15 },
  technicalImplementation: { type: Number, default: 30 },
  backendFunctionality: { type: Number, default: 30 },
  presentation: { type: Number, default: 15 },
});

const ParticipantRequirementsSchema = new Schema<IParticipantRequirements>({
  laptop: { type: Boolean, default: true },
  stableInternet: { type: Boolean, default: true },
});

const OrganizerRequirementsSchema = new Schema<IOrganizerRequirements>({
  wirelessMics: { type: Number, required: true },
  podiumMic: { type: Number, required: true },
  backupMics: { type: Number, required: true },
  highSpeedWiFi: { type: Boolean, required: true },
  hdmiAdapters: [{ type: String }],
  backupPowerUnits: { type: Boolean, required: true },
  technicalSupportTeam: { type: Number, required: true },
  displayProjector: { type: Boolean, required: true },
  tables: { type: Number, required: true },
  chairs: { type: Number, required: true },
  waterBottles: { type: String, required: true },
});

/* =========================
   Main Schema
========================= */

const HackOlympusSchema = new Schema<IHackOlympusEvent>(
  {
    eventName: {
      type: String,
      default: "HackOlympus",
      required: true,
    },
    organizer: {
      type: String,
      default: "Microsoft Learn Student Ambassadors (MLSA)",
      required: true,
    },
    eventType: {
      type: String,
      default: "Offline Hackathon - Two Day Event",
      required: true,
    },
    expectedParticipants: {
      type: String,
      default: "400-500",
      required: true,
    },
    teamSize: {
      min: { type: Number, default: 2 },
      max: { type: Number, default: 5 },
    },
    overview: { type: String, required: true },
    objectives: [{ type: String, required: true }],
    eligibility: { type: String, required: true },
    tracks: [TrackSchema],
    schedule: [ScheduleSchema],
    judgingCriteria: {
      type: JudgingSchema,
      required: true,
    },
    participantRequirements: {
      type: ParticipantRequirementsSchema,
      required: true,
    },
    organizerRequirements: {
      type: OrganizerRequirementsSchema,
      required: true,
    },
    outcomes: [{ type: String, required: true }],
    rules: [{ type: String, required: true }],
  },
  { timestamps: true }
);

export default mongoose.models.HackOlympus ||
  mongoose.model<IHackOlympusEvent>("HackOlympus", HackOlympusSchema);