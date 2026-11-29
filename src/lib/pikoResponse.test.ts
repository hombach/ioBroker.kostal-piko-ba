import { strict as assert } from "node:assert";
import { dxsMap, parseDxsEntries, parseDxsMap } from "./pikoResponse";

describe("parseDxsEntries", () => {
	it("returns entries even when some requested ids are missing", () => {
		const raw = JSON.stringify({
			dxsEntries: [
				{ dxsId: 1, value: 10 },
				{ dxsId: 3, value: "PIKO 20" },
			],
		});
		const result = parseDxsEntries(raw);
		assert.equal(result.length, 2);
		assert.equal(result[0].value, 10);
		assert.equal(result[1].value, "PIKO 20");
	});

	it("returns an empty list for an empty dxsEntries array", () => {
		assert.deepEqual(parseDxsEntries(JSON.stringify({ dxsEntries: [] })), []);
	});

	it("throws Empty answer from Piko. for a missing, empty or whitespace body", () => {
		assert.throws(() => parseDxsEntries(undefined), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries(null), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries(""), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries("   \n"), /Empty answer from Piko/);
	});

	it("throws Incomplete answer from Piko. when dxsEntries is missing", () => {
		assert.throws(() => parseDxsEntries("{}"), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ status: { code: 0 } })), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ dxsEntries: null })), /Incomplete answer from Piko/);
	});

	it("throws SyntaxError for truncated or malformed JSON", () => {
		assert.throws(() => parseDxsEntries(`{"dxsEntries":[{"dxsId":1,"value":1}`), SyntaxError);
		assert.throws(() => parseDxsEntries(`{"dxsEntries":[{"dxsId":1,]}`), SyntaxError);
	});
});

describe("dxsMap", () => {
	it("looks up values by dxsId regardless of array order", () => {
		const values = dxsMap([
			{ dxsId: 3, value: "PIKO 20" },
			{ dxsId: 1, value: 10 },
			{ dxsId: 2, value: 0 },
		]);
		assert.equal(values.get(1), 10);
		assert.equal(values.get(2), 0);
		assert.equal(values.get(3), "PIKO 20");
		assert.equal(values.has(2), true);
		assert.equal(values.has(99), false);
	});

	it("ignores entries without a numeric dxsId", () => {
		const values = dxsMap([{ value: 1 }, { dxsId: 5, value: 7 }]);
		assert.equal(values.size, 1);
		assert.equal(values.get(5), 7);
	});
});

describe("parseDxsMap", () => {
	it("parses a response and indexes it by dxsId", () => {
		const values = parseDxsMap(
			JSON.stringify({
				dxsEntries: [
					{ dxsId: 33556736, value: 123.4 },
					{ dxsId: 67109120, value: 0 },
				],
			}),
		);
		assert.equal(values.get(33556736), 123.4);
		assert.equal(values.get(67109120), 0);
		assert.equal(values.has(1), false);
	});
});
