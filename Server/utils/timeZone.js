/**
 * Centralized Timezone utilities for Asia/Kolkata (IST)
 */

export const getISTNow = () => {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
};

export const getISTDateString = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(d); // YYYY-MM-DD
};

export const getISTStartOfDay = (dateInput = new Date()) => {
    const dateStr = getISTDateString(dateInput);
    // Return start of day corresponding to 00:00:00 in IST (which is -5:30 in UTC)
    return new Date(`${dateStr}T00:00:00.000+05:30`);
};

export const getISTEndOfDay = (dateInput = new Date()) => {
    const dateStr = getISTDateString(dateInput);
    return new Date(`${dateStr}T23:59:59.999+05:30`);
};

export const getISTHoursAndMinutes = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        hour: "numeric",
        minute: "numeric",
        hourCycle: "h23",
        hour12: false
    }).formatToParts(d);

    let hour = 0;
    let minute = 0;
    for (const part of parts) {
        if (part.type === "hour") hour = parseInt(part.value, 10);
        if (part.type === "minute") minute = parseInt(part.value, 10);
    }
    return { hour, minute, totalMinutes: hour * 60 + minute };
};

export const getISTMonthAndYear = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "numeric"
    }).formatToParts(d);

    let year = 0;
    let month = 0;
    for (const part of parts) {
        if (part.type === "year") year = parseInt(part.value, 10);
        if (part.type === "month") month = parseInt(part.value, 10);
    }
    return { year, month };
};

export const getISTStartOfMonth = (dateInput = new Date()) => {
    const { year, month } = getISTMonthAndYear(dateInput);
    const monthStr = String(month).padStart(2, "0");
    return new Date(`${year}-${monthStr}-01T00:00:00.000+05:30`);
};

export const getISTStartOfYear = (dateInput = new Date()) => {
    const { year } = getISTMonthAndYear(dateInput);
    return new Date(`${year}-01-01T00:00:00.000+05:30`);
};

