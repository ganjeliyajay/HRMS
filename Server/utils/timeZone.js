/**
 * Centralized Timezone utilities for Asia/Kolkata (IST)
 */

export const getISTNow = () => {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
};

export const getISTDateString = (dateInput = new Date()) => {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(d); // YYYY-MM-DD
};

export const getISTStartOfDay = (dateInput = new Date()) => {
    const dateStr = getISTDateString(dateInput);
    if (!dateStr) return null;
    // Return start of day corresponding to 00:00:00 in IST (which is -5:30 in UTC)
    return new Date(`${dateStr}T00:00:00.000+05:30`);
};

export const getISTEndOfDay = (dateInput = new Date()) => {
    const dateStr = getISTDateString(dateInput);
    if (!dateStr) return null;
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

export const isValidCalendarDate = (year, month, day) => {
    const y = Number(year);
    const m = Number(month);
    const d = Number(day);
    if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    
    // Check days in month
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
    const daysInMonth = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return d <= daysInMonth[m - 1];
};

export const parseBooleanStrict = (val, defaultVal = false) => {
    if (val === undefined || val === null) return defaultVal;
    if (typeof val === "boolean") return val;
    if (typeof val === "string") {
        const lower = val.trim().toLowerCase();
        if (lower === "true" || lower === "1") return true;
        if (lower === "false" || lower === "0") return false;
    }
    if (typeof val === "number") return val === 1;
    return Boolean(val);
};

export const normalizeToISTMidnight = (dateInput) => {
    if (!dateInput) return null;
    if (typeof dateInput === "string") {
        const trimmed = dateInput.trim();
        // If it's a date-only string YYYY-MM-DD
        if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
            const [y, m, d] = trimmed.split("-").map(Number);
            if (!isValidCalendarDate(y, m, d)) return null;
            const resDate = new Date(`${trimmed}T00:00:00.000+05:30`);
            return isNaN(resDate.getTime()) ? null : resDate;
        }
    }
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return null;
    const dateStr = getISTDateString(d);
    if (!dateStr) return null;
    const [y, m, day] = dateStr.split("-").map(Number);
    if (!isValidCalendarDate(y, m, day)) return null;
    const normalized = new Date(`${dateStr}T00:00:00.000+05:30`);
    return isNaN(normalized.getTime()) ? null : normalized;
};

export const getISTDaysDifference = (targetDate, fromDate = new Date()) => {
    const targetStr = getISTDateString(targetDate);
    const fromStr = getISTDateString(fromDate);
    if (!targetStr || !fromStr) return 0;
    
    const [tY, tM, tD] = targetStr.split("-").map(Number);
    const [fY, fM, fD] = fromStr.split("-").map(Number);
    
    const targetUtc = Date.UTC(tY, tM - 1, tD);
    const fromUtc = Date.UTC(fY, fM - 1, fD);
    
    return Math.round((targetUtc - fromUtc) / (1000 * 60 * 60 * 24));
};

export const formatHolidayItem = (h, fromDate = new Date()) => {
    const hDate = new Date(h.date);
    if (isNaN(hDate.getTime())) {
        return {
            id: h._id,
            _id: h._id,
            name: h.name || "Holiday",
            date: "",
            month: "",
            dayNum: "",
            daysRemaining: "",
            rawDate: h.date,
            diffDays: 0,
            description: h.description || "",
            isOptional: Boolean(h.isOptional)
        };
    }

    const diffDays = getISTDaysDifference(hDate, fromDate);
    
    const dayNum = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", day: "2-digit" }).format(hDate);
    const month = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", month: "short" }).format(hDate).toUpperCase();
    const dateDisplay = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", month: "short", day: "2-digit" }).format(hDate);

    let daysRemaining = `${diffDays} days remaining`;
    if (diffDays === 0) {
        daysRemaining = "Today";
    } else if (diffDays === 1) {
        daysRemaining = "Tomorrow";
    } else if (diffDays < 0) {
        daysRemaining = "Past";
    }

    return {
        id: h._id,
        _id: h._id,
        name: h.name,
        date: dateDisplay,
        month,
        dayNum,
        daysRemaining,
        rawDate: h.date,
        diffDays,
        description: h.description || "",
        isOptional: Boolean(h.isOptional)
    };
};

