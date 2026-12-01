"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDxsEntries = parseDxsEntries;
exports.dxsMap = dxsMap;
exports.parseDxsMap = parseDxsMap;
function parseDxsEntries(rawData) {
    if (rawData == null || !rawData.trim()) {
        throw new Error(`Empty answer from Piko.`);
    }
    const parsed = JSON.parse(rawData);
    const entries = parsed?.dxsEntries;
    if (!Array.isArray(entries)) {
        throw new Error(`Incomplete answer from Piko.`);
    }
    return entries;
}
function dxsMap(entries) {
    const values = new Map();
    for (const entry of entries) {
        if (typeof entry?.dxsId === "number") {
            values.set(entry.dxsId, entry.value);
        }
    }
    return values;
}
function parseDxsMap(rawData) {
    return dxsMap(parseDxsEntries(rawData));
}
//# sourceMappingURL=pikoResponse.js.map