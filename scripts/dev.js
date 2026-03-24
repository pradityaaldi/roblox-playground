// Dev watcher: runs rbxtsc -w AND auto-patches output on every compile.

const { spawn }  = require("child_process");
const fs         = require("fs");
const path       = require("path");

const OUT_DIR = path.join(__dirname, "..", "out");
const FROM    = `game:GetService("node_modules")`;
const TO      = `game:WaitForChild("node_modules")`;

function patchFile(filePath) {
	const original = fs.readFileSync(filePath, "utf8");
	if (original.includes(FROM)) {
		fs.writeFileSync(filePath, original.replaceAll(FROM, TO));
		console.log(`[patch] ${path.relative(OUT_DIR, filePath)}`);
	}
}

function watchOut() {
	if (!fs.existsSync(OUT_DIR)) {
		setTimeout(watchOut, 500);
		return;
	}
	fs.watch(OUT_DIR, { recursive: true }, (_, filename) => {
		if (!filename) return;
		const full = path.join(OUT_DIR, filename);
		if (!fs.existsSync(full)) return;
		if (!full.endsWith(".luau") && !full.endsWith(".lua")) return;
		// Debounce: wait 50ms for the file write to finish
		setTimeout(() => {
			try { patchFile(full); } catch {}
		}, 50);
	});
	console.log(`[patch] Watching out/ for changes...`);
}

// Start rbxtsc in watch mode
const tsc = spawn(
	"npx", ["rbxtsc", "-w"],
	{ stdio: "inherit", shell: true, cwd: path.join(__dirname, "..") }
);

tsc.on("close", (code) => process.exit(code ?? 0));

// Start file watcher
watchOut();
