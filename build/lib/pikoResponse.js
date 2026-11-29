"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDxsEntries = parseDxsEntries;
function parseDxsEntries(rawData, minLength) {
    if (rawData == null || !rawData.trim()) {
        throw new Error(`Empty answer from Piko.`);
    }
    const parsed = JSON.parse(rawData);
    const entries = parsed?.dxsEntries;
    if (!Array.isArray(entries) || entries.length < minLength) {
        throw new Error(`Incomplete answer from Piko.`);
    }
    return entries;
}
//# sourceMappingURL=pikoResponse.js.map