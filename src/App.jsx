/** @format */

import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { Camera, Heart, Rocket, Zap, Cloud, Globe } from "lucide-react";
import { Fullscreen, Container, Image, Text } from "@react-three/uikit";
import { Button } from "@react-three/uikit-default";
import {
  Camera as UiCamera,
  Heart as UiHeart,
  Rocket as UiRocket,
  Zap as UiZap,
  Cloud as UiCloud,
} from "@react-three/uikit-lucide";
import "./App.css";
import rocketSvg from "./assets/rocket.svg";
import cameraSvg from "./assets/camera.svg";
import rocketPng from "./assets/rocket.png";
import cameraPng from "./assets/camera.png";
import { Perf } from "r3f-perf";

function GLStatsOverlay() {
  const { gl } = useThree();
  const statsRef = useRef(null);

  useFrame(() => {
    if (!statsRef.current) return;

    const info = gl.info;
    if (!info?.render || !info?.memory) return;

    const calls = info.render.calls ?? 0;
    const triangles = info.render.triangles ?? 0;
    const geometries = info.memory.geometries ?? 0;
    const textures = info.memory.textures ?? 0;

    statsRef.current.textContent = [
      `Draw Calls: ${calls}`,
      `Triangles: ${triangles}`,
      `Geometries: ${geometries}`,
      `Textures: ${textures}`,
    ].join("\n");

    info.reset();
  });

  return (
    <Html fullscreen>
      <pre
        ref={statsRef}
        style={{
          background: "rgba(0,0,0,0.75)",
          color: "lime",
          fontFamily: "monospace",
          fontSize: 12,
          margin: 0,
          padding: 8,
          whiteSpace: "pre",
        }}
      />
    </Html>
  );
}

const htmlIcons = [Camera, Heart, Rocket, Zap, Cloud, Globe];
const uikitIcons = [UiCamera, UiHeart, UiRocket, UiZap, UiCloud];
const uikitLabels = ["Camera", "Heart", "Rocket", "Zap", "Cloud"];
const imageIcons = [rocketSvg, cameraSvg, rocketPng, cameraPng];

function createGlobePoints(total, radius) {
  if (total <= 1) return [[0, radius, 0]];
  const points = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < total; i += 1) {
    const t = i / (total - 1);
    const y = 1 - 2 * t;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    points.push([x * radius, y * radius, z * radius]);
  }
  return points;
}

function HtmlIconScene({ count, positions }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.2, 0]}>
        <planeGeometry args={[12, 12, 1, 1]} />
        <meshBasicMaterial color="#1c2336" wireframe />
      </mesh>
      <group>
        {Array.from({ length: count }).map((_, index) => {
          const Icon = htmlIcons[index % htmlIcons.length];
          const position = positions[index];
          return (
            <Html
              key={`html-${index}`}
              position={position}
              transform
              distanceFactor={8}
              center
            >
              <button className="html-button">
                <Icon size={18} strokeWidth={1.5} />
              </button>
            </Html>
          );
        })}
      </group>
      <GLStatsOverlay />
    </>
  );
}

function UiKitLucideScene({ count, positions }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.2, 0]}>
        <planeGeometry args={[12, 12, 1, 1]} />
        <meshBasicMaterial color="#1c2336" wireframe />
      </mesh>
      <group>
        {Array.from({ length: count }).map((_, index) => {
          const iconIndex = index % uikitIcons.length;
          const Icon = uikitIcons[iconIndex];
          const label = uikitLabels[iconIndex];
          const position = positions[index];
          return (
            <group key={`uikit-${index}`} position={position}>
              <Container flexDirection="column" alignItems="center" gap={4}>
                <Button size="icon" variant="outline">
                  <Icon size={16} />
                </Button>
                <Text fontSize={12}>{label}</Text>
              </Container>
            </group>
          );
        })}
      </group>
      <GLStatsOverlay />
    </>
  );
}

function UiKitImageScene({ count, positions }) {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -3.2, 0]}>
        <planeGeometry args={[12, 12, 1, 1]} />
        <meshBasicMaterial color="#1c2336" wireframe />
      </mesh>
      <group>
        {Array.from({ length: count }).map((_, index) => {
          const iconIndex = index % imageIcons.length;
          const src = imageIcons[iconIndex];
          const label = `Image ${iconIndex + 1}`;
          const position = positions[index];
          return (
            <group key={`uikit-img-${index}`} position={position}>
              <Container flexDirection="column" alignItems="center" gap={4}>
                <Button size="icon" variant="outline">
                  <Image src={src} width={18} height={18} />
                </Button>
                <Text fontSize={12}>{label}</Text>
              </Container>
            </group>
          );
        })}
      </group>
      <GLStatsOverlay />
    </>
  );
}

function CanvasPanel({
  title,
  description,
  isVisible,
  onToggle,
  showPerf,
  children,
}) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <label className="toggle">
          <input type="checkbox" checked={isVisible} onChange={onToggle} />
          <span>{isVisible ? "Hide" : "Show"}</span>
        </label>
      </div>
      <div className="panel-body">
        {isVisible ? (
          <Canvas
            className="canvas"
            gl={{ antialias: true, alpha: true }}
            dpr={[1, 2]}
            camera={{ position: [0, 0, 6], fov: 45 }}
          >
            {children}
            {showPerf ? <Perf position="top-left" /> : null}
            <OrbitControls makeDefault />
          </Canvas>
        ) : (
          <div className="panel-placeholder">Canvas hidden</div>
        )}
      </div>
    </section>
  );
}

function App() {
  const [count, setCount] = useState(160);
  const [showHtml, setShowHtml] = useState(true);
  const [showUiKitLucide, setShowUiKitLucide] = useState(true);
  const [showUiKitImages, setShowUiKitImages] = useState(true);
  const radius = 2.5;
  const positions = useMemo(
    () => createGlobePoints(count, radius),
    [count, radius],
  );
  const perfTarget = showHtml
    ? "html"
    : showUiKitLucide
      ? "uikit"
      : showUiKitImages
        ? "images"
        : null;

  return (
    <div className="app">
      <header className="controls">
        <div>
          <h1>R3F Icon Stress Harness</h1>
          <p>
            Compare Html overlays, React Three UI kit + Lucide, and UI kit with
            image icons. No scene optimizations applied.
          </p>
        </div>
        <div className="slider">
          <label htmlFor="icon-count">Icons per canvas</label>
          <input
            id="icon-count"
            type="range"
            min={20}
            max={2000}
            step={10}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
          <span>{count}</span>
        </div>
      </header>

      <main className="grid">
        <CanvasPanel
          title="Html + Lucide"
          description="Drei Html overlay with native buttons and lucide-react icons."
          isVisible={showHtml}
          onToggle={() => setShowHtml((value) => !value)}
          showPerf={perfTarget === "html"}
        >
          <HtmlIconScene count={count} positions={positions} />
        </CanvasPanel>
        <CanvasPanel
          title="UI Kit + Lucide"
          description="React Three UI kit buttons using react-three lucide icons."
          isVisible={showUiKitLucide}
          onToggle={() => setShowUiKitLucide((value) => !value)}
          showPerf={perfTarget === "uikit"}
        >
          <UiKitLucideScene count={count} positions={positions} />
        </CanvasPanel>
        <CanvasPanel
          title="UI Kit + Images"
          description="React Three UI kit buttons with SVG/PNG image icons."
          isVisible={showUiKitImages}
          onToggle={() => setShowUiKitImages((value) => !value)}
          showPerf={perfTarget === "images"}
        >
          <UiKitImageScene count={count} positions={positions} />
        </CanvasPanel>
      </main>
    </div>
  );
}

export default App;
