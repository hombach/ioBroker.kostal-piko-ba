import { strict as assert } from "node:assert";
import { parseDxsEntries } from "./pikoResponse";

describe("parseDxsEntries", () => {
	it("returns entries when the response has the required length", () => {
		const raw = JSON.stringify({
			dxsEntries: [
				{ dxsId: 1, value: 10 },
				{ dxsId: 2, value: 20 },
				{ dxsId: 3, value: "PIKO 20" },
			],
		});
		const result = parseDxsEntries(raw, 3);
		assert.equal(result.length, 3);
		assert.equal(result[0].value, 10);
		assert.equal(result[2].value, "PIKO 20");
	});

	it("throws Empty answer from Piko. for a missing, empty or whitespace body", () => {
		assert.throws(() => parseDxsEntries(undefined, 1), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries(null, 1), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries("", 1), /Empty answer from Piko/);
		assert.throws(() => parseDxsEntries("   \n", 1), /Empty answer from Piko/);
	});

	it("throws Incomplete answer from Piko. when dxsEntries is missing or too short", () => {
		assert.throws(() => parseDxsEntries("{}", 1), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ status: { code: 0 } }), 1), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ dxsEntries: null }), 1), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ dxsEntries: [] }), 1), /Incomplete answer from Piko/);
		assert.throws(() => parseDxsEntries(JSON.stringify({ dxsEntries: [{ dxsId: 1, value: 1 }] }), 3), /Incomplete answer from Piko/);
	});

	it("throws SyntaxError for truncated or malformed JSON", () => {
		assert.throws(() => parseDxsEntries(`{"dxsEntries":[{"dxsId":1,"value":1}`, 1), SyntaxError);
		assert.throws(() => parseDxsEntries(`{"dxsEntries":[{"dxsId":1,]}`, 1), SyntaxError);
	});
});
