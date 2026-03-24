// Post-build patch: fix roblox-ts v3 bug where it generates
// game:GetService("node_modules") which is not a valid Roblox service.
// Replace with game:WaitForChild("node_modules") which works correctly.

const fs   = require("fs");
const path = require("path");

const OUT_DIR = path.join(__dirname, "..", "out");
const FROM    = `game:GetService("node_modules")`;
const TO      = `game:WaitForChild("node_modules")`;

let patchCount = 0;

function walkAndPatch(dir) {
	if (!fs.existsSync(dir)) return;
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			walkAndPatch(full);
		} else if (entry.name.endsWith(".luau") || entry.name.endsWith(".lua")) {
			const original = fs.readFileSync(full, "utf8");
			if (original.includes(FROM)) {
				fs.writeFileSync(full, original.replaceAll(FROM, TO));
				patchCount++;
				console.log(`  patched: ${path.relative(OUT_DIR, full)}`);
			}
		}
	}
}

console.log("[patch] Applying node_modules fix...");
walkAndPatch(OUT_DIR);
console.log(`[patch] Done — ${patchCount} file(s) patched.`);
