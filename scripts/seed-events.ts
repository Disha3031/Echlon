/**
 * Seed script — populates MongoDB with mythology-themed events.
 * Run with:  npx ts-node -P tsconfig.json scripts/seed-events.ts
 * (requires MONGODB_URI + MONGODB_DB in .env.local)
 */

import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import mongoose from 'mongoose';
import Event from '../src/lib/models/Event';

const EVENTS = [
    {
        title: 'Code of Zeus',
        description:
            'A 24-hour hackathon where teams forge digital solutions to real-world problems under the watchful eye of the Thunderer. Build, innovate, and present your creation to a panel of Olympian judges.',
        rules: [
            'Teams of 2–5 members',
            'All code must be written during the hackathon period',
            'No plagiarism or pre-built templates',
            'Final submission must include a working demo and GitHub repo',
            'Each team gets one mentor consultation of 15 minutes',
        ],
        venue: 'Main Auditorium, Block A',
        date: '2026-03-20',
        time: '09:00 AM',
        teamBased: true,
        minTeamSize: 2,
        maxTeamSize: 5,
        category: 'Technical',
    },
    {
        title: "Athena's Debate",
        description:
            'Channel the wisdom of the goddess of strategy. Teams clash in rapid-fire debates on technology, ethics, and society. Wit, logic, and eloquence are your weapons.',
        rules: [
            'Teams of 2–3 members',
            'Topics announced 30 minutes before each round',
            'Each team gets 5 minutes to speak + 2 minutes rebuttal',
            'Judges score on argument strength, delivery, and rebuttals',
            'Mobile phones not permitted during debates',
        ],
        venue: 'Seminar Hall 2, Block B',
        date: '2026-03-21',
        time: '10:00 AM',
        teamBased: true,
        minTeamSize: 2,
        maxTeamSize: 3,
        category: 'Literary',
    },
    {
        title: "Hermes' Relay",
        description:
            'A multi-stage relay of programming puzzles, riddles, and logic challenges. Speed and teamwork are everything — pass the baton before the timer runs out.',
        rules: [
            'Teams of 4–5 members',
            'Each member must complete one relay stage individually',
            'Output of each stage becomes input of the next',
            'Only one team member may be active at a time',
            'External help and internet access are prohibited',
        ],
        venue: 'Lab Complex, Ground Floor',
        date: '2026-03-21',
        time: '02:00 PM',
        teamBased: true,
        minTeamSize: 4,
        maxTeamSize: 5,
        category: 'Technical',
    },
    {
        title: "Apollo's Quiz",
        description:
            'A high-stakes general knowledge and tech quiz inspired by the god of knowledge and light. From ancient history to cutting-edge AI — no domain is safe.',
        rules: [
            'Teams of 2–4 members',
            'Three rounds: Prelims, Quarter-finals, Finals',
            'Passing round is mandatory to advance',
            'Lifelines: Skip (×2), Audience Poll (×1)',
            'Decision of quiz master is final',
        ],
        venue: 'Seminar Hall 1, Block A',
        date: '2026-03-22',
        time: '11:00 AM',
        teamBased: true,
        minTeamSize: 2,
        maxTeamSize: 4,
        category: 'General',
    },
    {
        title: "Hephaestus' Forge",
        description:
            "Craft digital art, UI/UX designs, or game prototypes in a 6-hour design sprint inspired by the divine craftsman's workshop. Beauty meets function.",
        rules: [
            'Teams of 2–4 members',
            'Any design tool is permitted (Figma, Adobe XD, Unity, etc.)',
            'Theme announced at the start of the event',
            'Final deliverable: working prototype or high-fidelity mockup',
            'Open-source assets only; commercial assets prohibited',
        ],
        venue: 'Design Studio, Block C',
        date: '2026-03-22',
        time: '09:30 AM',
        teamBased: true,
        minTeamSize: 2,
        maxTeamSize: 4,
        category: 'Design',
    },
    {
        title: "Ares' CTF",
        description:
            'Enter the arena of cyber warfare. Capture-the-Flag challenges spanning web exploitation, reverse engineering, cryptography, and forensics — only the most skilled warriors survive.',
        rules: [
            'Teams of 2–5 members',
            'Jeopardy-style CTF with dynamic scoring',
            'No attacking the CTF infrastructure itself',
            'Sharing flags between teams results in immediate disqualification',
            'Challenges unlock progressively',
        ],
        venue: 'Cybersecurity Lab, Block D',
        date: '2026-03-20',
        time: '02:00 PM',
        teamBased: true,
        minTeamSize: 2,
        maxTeamSize: 5,
        category: 'Cybersecurity',
    },
];

async function seed() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('MONGODB_URI is not defined in .env.local');

    await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || 'echelon' });
    console.log('✅ Connected to MongoDB');

    // Clear existing events
    await Event.deleteMany({});
    console.log('🗑️  Cleared existing events');

    // Insert new events
    const inserted = await Event.insertMany(EVENTS);
    console.log(`🌱 Seeded ${inserted.length} events:`);
    inserted.forEach((e) => console.log(`   • ${e.title} (${e._id})`));

    await mongoose.disconnect();
    console.log('🔌 Disconnected. Done!');
}

seed().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
});
