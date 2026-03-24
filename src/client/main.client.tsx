import React, { useState } from "@rbxts/react";
import { createRoot } from "@rbxts/react-roblox";
import { SplashScreen } from "./SplashScreen";

const Players = game.GetService("Players");

const playerGui = Players.LocalPlayer.WaitForChild("PlayerGui") as PlayerGui;

// Root ScreenGui
const gui = new Instance("ScreenGui");
gui.Name           = "SplashScreen";
gui.ResetOnSpawn   = false;
gui.DisplayOrder   = 999;
gui.IgnoreGuiInset = true;
gui.Parent         = playerGui;

// App root
function App() {
	const [visible, setVisible] = useState(true);
	if (!visible) return <></>;
	return <SplashScreen onDone={() => setVisible(false)} />;
}

const root = createRoot(gui);
root.render(<App />);
