import mongoose from "mongoose";

/**
 * Escapes special RegExp characters to prevent regex syntax errors and ReDoS.
 */
export const escapeRegex = (value = "") => {
    if (typeof value !== "string") return "";
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Checks whether a value is a valid MongoDB ObjectId string.
 */
export const isValidObjectId = (id) =>
    typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

/**
 * Parses an integer query/body parameter strictly, returning null on invalid input.
 */
export const parseStrictInt = (value, { min = -Infinity, max = Infinity } = {}) => {
    if (value === undefined || value === null || value === "") return null;
    if (typeof value === "number") {
        if (!Number.isInteger(value) || value < min || value > max) return null;
        return value;
    }
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) return null;
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isInteger(parsed) || parsed < min || parsed > max) return null;
    return parsed;
};

/**
 * Returns a trimmed string if input is a string, otherwise null.
 */
export const asTrimmedString = (value) =>
    typeof value === "string" ? value.trim() : null;
