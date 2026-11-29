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
 * Map of Kostal dxs identifiers to their values.
 */
export type DxsValues = Map<number, any>;

/**
 * Parse a Piko `/api/dxs.json` body into its `dxsEntries` list.
 *
 * @param rawData Raw response body
 * @throws {Error} if the body is empty or `dxsEntries` is missing
 * @throws {SyntaxError} if the body is not valid JSON
 */
export function parseDxsEntries(rawData: string | null | undefined): DxsEntry[] {
	if (rawData == null || !rawData.trim()) {
		throw new Error(`Empty answer from Piko.`);
	}
	const parsed = JSON.parse(rawData) as { dxsEntries?: unknown };
	const entries = parsed?.dxsEntries;
	if (!Array.isArray(entries)) {
		throw new Error(`Incomplete answer from Piko.`);
	}
	return entries as DxsEntry[];
}

/**
 * Index parsed `dxsEntries` by `dxsId`. Entries without a numeric id are ignored.
 *
 * @param entries Parsed dxs entries
 */
export function dxsMap(entries: DxsEntry[]): DxsValues {
	const values: DxsValues = new Map();
	for (const entry of entries) {
		if (typeof entry?.dxsId === "number") {
			values.set(entry.dxsId, entry.value);
		}
	}
	return values;
}

/**
 * Parse a Piko `/api/dxs.json` body and index the values by `dxsId`.
 *
 * @param rawData Raw response body
 */
export function parseDxsMap(rawData: string | null | undefined): DxsValues {
	return dxsMap(parseDxsEntries(rawData));
}
