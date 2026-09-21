import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import Holiday from "../models/Holiday.js";
import { DB } from "../configs/db.js";

const DEFAULT_HOLIDAYS = [
    { name: "Republic Day", date: new Date("2026-01-26"), description: "National Holiday", isOptional: false },
    { name: "Holi", date: new Date("2026-03-04"), description: "Festival of Colors", isOptional: false },
    { name: "Eid-ul-Fitr", date: new Date("2026-03-21"), description: "Islamic Festival", isOptional: false },
    { name: "Good Friday", date: new Date("2026-04-03"), description: "Christian Observance", isOptional: true },
    { name: "Independence Day", date: new Date("2026-08-15"), description: "National Holiday", isOptional: false },
    { name: "Raksha Bandhan", date: new Date("2026-08-28"), description: "Cultural Festival", isOptional: true },
    { name: "Mahatma Gandhi Jayanti", date: new Date("2026-10-02"), description: "National Holiday", isOptional: false },
    { name: "Dussehra", date: new Date("2026-10-20"), description: "Vijayadashami", isOptional: false },
    { name: "Diwali", date: new Date("2026-11-08"), description: "Festival of Lights", isOptional: false },
    { name: "Christmas", date: new Date("2026-12-25"), description: "Christian Observance", isOptional: false }
];

export const seedDefaultHolidays = async () => {
    let seeded = 0;
    for (const h of DEFAULT_HOLIDAYS) {
        const exists = await Holiday.findOne({ name: h.name });
        if (!exists) {
            await Holiday.create(h);
            seeded++;
        }
    }
    return seeded;
};

if (process.argv[1] && process.argv[1].endsWith("seedHolidays.js")) {
    DB()
        .then(async () => {
            const count = await seedDefaultHolidays();
            console.log(`✅ Holiday seeding complete: ${count} new holidays inserted.`);
            await mongoose.disconnect();
            process.exit(0);
        })
        .catch(err => {
            console.error("❌ Holiday seeding failed:", err);
            process.exit(1);
        });
}
