import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface InstanceObject {
	_id: string;
	type: string;
	common?: {
		role?: string;
		unit?: string;
		type?: string;
	};
}

const ioPackage = JSON.parse(readFileSync(join(__dirname, "..", "..", "io-package.json"), "utf8")) as {
	instanceObjects: InstanceObject[];
};

function getState(id: string): InstanceObject {
	const obj = ioPackage.instanceObjects.find(o => o._id === id);
	assert.ok(obj, `instanceObject ${id} is missing`);
	assert.equal(obj.type, "state", `${id} is not a state`);
	return obj;
}

describe("energy state roles in io-package.json", () => {
	for (const id of ["Statistics_Daily.Yield", "Statistics_Total.Yield"]) {
		it(`${id} (kWh) uses role value.energy.produced`, () => {
			const state = getState(id);
			assert.equal(state.common?.unit, "kWh");
			assert.equal(state.common?.role, "value.energy.produced");
		});
	}

	for (const id of [
		"Statistics_Daily.HouseConsumption",
		"Statistics_Daily.SelfConsumption",
		"Statistics_Total.HouseConsumption",
		"Statistics_Total.SelfConsumption",
	]) {
		it(`${id} (kWh) uses role value.energy.consumed`, () => {
			const state = getState(id);
			assert.equal(state.common?.unit, "kWh");
			assert.equal(state.common?.role, "value.energy.consumed");
		});
	}

	it("keeps value.power.consumption for the consumption power states in W", () => {
		const powerStates = ioPackage.instanceObjects.filter(
			o => o.type === "state" && o._id.startsWith("Power.") && o.common?.role === "value.power.consumption",
		);
		assert.deepEqual(
			powerStates.map(o => o._id),
			["Power.SelfConsumption", "Power.HouseConsumption", "Power.HouseConsumptionPhase1", "Power.HouseConsumptionPhase2", "Power.HouseConsumptionPhase3"],
		);
		for (const state of powerStates) {
			assert.equal(state.common?.unit, "W", `${state._id} is not in W`);
		}
	});

	it("uses energy roles only for states with unit kWh and power roles only for states in W", () => {
		for (const obj of ioPackage.instanceObjects) {
			const role = obj.common?.role;
			if (obj.type !== "state" || !role) {
				continue;
			}
			if (role.startsWith("value.energy")) {
				assert.equal(obj.common?.unit, "kWh", `${obj._id} has role ${role} but unit ${obj.common?.unit}`);
			}
			if (role.startsWith("value.power")) {
				assert.equal(obj.common?.unit, "W", `${obj._id} has role ${role} but unit ${obj.common?.unit}`);
			}
		}
	});
});
