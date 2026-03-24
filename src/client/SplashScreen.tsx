import React, { useEffect, useRef, useState } from "@rbxts/react";

// ─── CONFIG ───────────────────────────────────────────
const GAME_NAME     = "Testing";
const DEV_NAME      = "by hello world"; // ← ganti nama kamu
const VERSION       = "v0.1.0";
const LOAD_DURATION = 2.5; // detik

// ─── PALETTE ──────────────────────────────────────────
const C = {
	BG:      Color3.fromRGB(6,   8,  18),
	BG2:     Color3.fromRGB(12,  14,  32),
	WHITE:   Color3.fromRGB(230, 238, 255),
	DIM:     Color3.fromRGB(72,  80, 115),
	ACCENT:  Color3.fromRGB(60, 130, 255),
	ACCENT2: Color3.fromRGB(140,  80, 255),
	BAR_BG:  Color3.fromRGB(18,  22,  45),
};

// ─── HOOKS ────────────────────────────────────────────
function useLoadingProgress(duration: number) {
	const [progress, setProgress] = useState(0);
	const [done, setDone]         = useState(false);

	useEffect(() => {
		const startTime = os.clock();
		let connection: RBXScriptConnection | undefined;

		connection = game.GetService("RunService").RenderStepped.Connect(() => {
			const pct = math.min((os.clock() - startTime) / duration, 1);
			setProgress(pct);
			if (pct >= 1) {
				setDone(true);
				connection?.Disconnect();
			}
		});

		return () => connection?.Disconnect();
	}, []);

	return { progress, done };
}

// ─── COMPONENTS ───────────────────────────────────────
function AccentLine({ expanded }: { expanded: boolean }) {
	return (
		<frame
			AnchorPoint={new Vector2(0.5, 0)}
			Size={expanded ? new UDim2(0.55, 0, 0, 2) : new UDim2(0, 0, 0, 2)}
			Position={new UDim2(0.5, 0, 0, 72)}
			BackgroundColor3={C.ACCENT}
			BorderSizePixel={0}
		>
			<uicorner CornerRadius={new UDim(0, 999)} />
			<uigradient
				Color={new ColorSequence([
					new ColorSequenceKeypoint(0, C.ACCENT),
					new ColorSequenceKeypoint(1, C.ACCENT2),
				])}
			/>
		</frame>
	);
}

function LoadingBar({ progress }: { progress: number }) {
	return (
		<frame
			Size={new UDim2(1, 0, 0, 5)}
			Position={new UDim2(0, 0, 0, 88)}
			BackgroundColor3={C.BAR_BG}
			BorderSizePixel={0}
		>
			<uicorner CornerRadius={new UDim(0, 999)} />

			{/* Fill */}
			<frame
				Size={new UDim2(progress, 0, 1, 0)}
				BackgroundColor3={C.ACCENT}
				BorderSizePixel={0}
				ClipsDescendants={true}
			>
				<uicorner CornerRadius={new UDim(0, 999)} />
				<uigradient
					Color={new ColorSequence([
						new ColorSequenceKeypoint(0, C.ACCENT),
						new ColorSequenceKeypoint(1, C.ACCENT2),
					])}
				/>
				{/* Shimmer */}
				<frame
					Size={new UDim2(0.3, 0, 1, 0)}
					Position={new UDim2(progress - 0.32, 0, 0, 0)}
					BackgroundColor3={Color3.fromRGB(255, 255, 255)}
					BorderSizePixel={0}
					ZIndex={3}
				>
					<uicorner CornerRadius={new UDim(0, 999)} />
					<uigradient
						Transparency={new NumberSequence([
							new NumberSequenceKeypoint(0,   1),
							new NumberSequenceKeypoint(0.5, 0.5),
							new NumberSequenceKeypoint(1,   1),
						])}
						Rotation={90}
					/>
				</frame>
			</frame>
		</frame>
	);
}

// ─── MAIN COMPONENT ───────────────────────────────────
export function SplashScreen({ onDone }: { onDone: () => void }) {
	const TweenService = game.GetService("TweenService");

	const [phase, setPhase]             = useState<"intro" | "loading" | "outro">("intro");
	const [lineExpanded, setLineExpanded] = useState(false);
	const [barVisible, setBarVisible]    = useState(false);
	const [labelsVisible, setLabelsVisible] = useState(false);

	const bgRef     = useRef<Frame>();
	const swipeRef  = useRef<Frame>();

	const { progress, done } = useLoadingProgress(LOAD_DURATION);

	// Intro sequence
	useEffect(() => {
		task.delay(0.2, () => setPhase("loading"));
		task.delay(0.5, () => setLineExpanded(true));
		task.delay(0.85, () => setBarVisible(true));
		task.delay(LOAD_DURATION * 0.65, () => setLabelsVisible(true));
	}, []);

	// Trigger outro when loading done
	useEffect(() => {
		if (!done) return;

		task.delay(0.6, () => {
			const easeIO = new TweenInfo(0.5, Enum.EasingStyle.Exponential, Enum.EasingDirection.InOut);
			const easeIn = new TweenInfo(0.45, Enum.EasingStyle.Exponential, Enum.EasingDirection.In);

			const swipe = swipeRef.current;
			const bg    = bgRef.current;
			if (!swipe || !bg) return;

			// Swipe masuk dari kanan
			const sweepIn = TweenService.Create(swipe, easeIO, {
				Position: new UDim2(0, 0, 0, 0),
			});
			sweepIn.Play();

			sweepIn.Completed.Connect(() => {
				task.wait(0.06);
				// Swipe + bg keluar ke kiri
				TweenService.Create(swipe, easeIn, { Position: new UDim2(-1, 0, 0, 0) }).Play();
				const bgOut = TweenService.Create(bg, easeIn, { Position: new UDim2(-1, 0, 0, 0) });
				bgOut.Play();
				bgOut.Completed.Connect(() => {
					task.wait(0.05);
					onDone();
				});
			});
		});
	}, [done]);

	const pctText = done ? "Ready!" : `Loading...  ${math.floor(progress * 100)}%`;

	return (
		<>
			{/* Background */}
			<frame
				ref={bgRef}
				Size={UDim2.fromScale(1, 1)}
				BackgroundColor3={C.BG}
				BorderSizePixel={0}
			>
				<uigradient
					Color={new ColorSequence([
						new ColorSequenceKeypoint(0, C.BG2),
						new ColorSequenceKeypoint(1, C.BG),
					])}
					Rotation={135}
				/>

				{/* Glow blob */}
				<imagelabel
					AnchorPoint={new Vector2(0.5, 0.5)}
					Size={UDim2.fromScale(0.7, 0.7)}
					Position={UDim2.fromScale(0.5, 0.45)}
					BackgroundTransparency={1}
					Image={"rbxasset://textures/ui/LightGlow.png"}
					ImageColor3={Color3.fromRGB(40, 80, 200)}
					ImageTransparency={0.88}
				/>

				{/* Center panel */}
				<frame
					AnchorPoint={new Vector2(0.5, 0.5)}
					Size={new UDim2(0, 460, 0, 160)}
					Position={new UDim2(0.5, 0, 0.46, 0)}
					BackgroundTransparency={1}
				>
					{/* Title */}
					<textlabel
						Size={new UDim2(1, 0, 0, 64)}
						BackgroundTransparency={1}
						Text={GAME_NAME}
						TextColor3={C.WHITE}
						TextSize={54}
						Font={Enum.Font.GothamBlack}
						TextXAlignment={Enum.TextXAlignment.Center}
						TextTransparency={phase === "intro" ? 1 : 0}
					/>

					<AccentLine expanded={lineExpanded} />

					{barVisible && <LoadingBar progress={progress} />}

					{/* Percentage */}
					{barVisible && (
						<textlabel
							Size={new UDim2(1, 0, 0, 22)}
							Position={new UDim2(0, 0, 0, 102)}
							BackgroundTransparency={1}
							Text={pctText}
							TextColor3={C.DIM}
							TextSize={13}
							Font={Enum.Font.Gotham}
							TextXAlignment={Enum.TextXAlignment.Center}
						/>
					)}
				</frame>

				{/* Dev name */}
				{labelsVisible && (
					<textlabel
						Size={new UDim2(0.4, 0, 0, 26)}
						Position={new UDim2(0, 22, 1, -36)}
						BackgroundTransparency={1}
						Text={DEV_NAME}
						TextColor3={C.DIM}
						TextSize={12}
						Font={Enum.Font.Gotham}
						TextXAlignment={Enum.TextXAlignment.Left}
					/>
				)}

				{/* Version */}
				{labelsVisible && (
					<textlabel
						Size={new UDim2(0.4, 0, 0, 26)}
						Position={new UDim2(0.6, -22, 1, -36)}
						BackgroundTransparency={1}
						Text={VERSION}
						TextColor3={C.DIM}
						TextSize={12}
						Font={Enum.Font.Gotham}
						TextXAlignment={Enum.TextXAlignment.Right}
					/>
				)}
			</frame>

			{/* Swipe overlay */}
			<frame
				ref={swipeRef}
				Size={UDim2.fromScale(1, 1)}
				Position={UDim2.fromScale(1, 0)}
				BackgroundColor3={C.BG2}
				BorderSizePixel={0}
				ZIndex={50}
			>
				{/* Accent stripe */}
				<frame
					Size={new UDim2(0, 3, 1, 0)}
					BackgroundColor3={C.ACCENT}
					BorderSizePixel={0}
					ZIndex={51}
				>
					<uigradient
						Color={new ColorSequence([
							new ColorSequenceKeypoint(0, C.ACCENT),
							new ColorSequenceKeypoint(1, C.ACCENT2),
						])}
						Rotation={90}
					/>
				</frame>
			</frame>
		</>
	);
}
