/**
 * One entry of a Piko `/api/dxs.json` response.
 */
export interface DxsEntry {
	/** Kostal dxs identifier. */
	dxsId?: number;
	/** Numeric measurements, or a string for type/name/UI version. */
	value?: any;
}

/**
 * Parse a Piko `/api/dxs.json` body and require a minimum number of `dxsEntries`.
 *
 * @param rawData Raw response body
 * @param minLength Minimum expected number of entries
 * @throws {Error} if the body is empty or the `dxsEntries` array is missing or too short
 * @throws {SyntaxError} if the body is not valid JSON
 */
export function parseDxsEntries(rawData: string | null | undefined, minLength: number): DxsEntry[] {
	if (rawData == null || !rawData.trim()) {
		throw new Error(`Empty answer from Piko.`);
	}
	const parsed = JSON.parse(rawData) as { dxsEntries?: unknown };
	const entries = parsed?.dxsEntries;
	if (!Array.isArray(entries) || entries.length < minLength) {
		throw new Error(`Incomplete answer from Piko.`);
	}
	return entries as DxsEntry[];
}
