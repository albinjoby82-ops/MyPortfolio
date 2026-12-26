'use client';

import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * The flip clock from Albin's 3D Builds design. The GLB holds that design's
 * own meshes, in mm with Z up, and the motion it calculated for one flip
 * (scene extras, sampled evenly from 0 to 1).
 */
const MODEL = '/models/flip-clock/flip-clock.glb';
const FLIP_SECONDS = 5;

type Mode = 'clock' | 'flip';
type Curve = number[];
type Motion = Record<'W' | 'Ca' | 'La' | 'Ly' | 'Lz', Curve> & Record<'FY' | 'FZ' | 'FA', Curve[]>;
type Vec3 = [number, number, number];

/** How far each part travels when the clock is pulled apart, in mm. */
function apart(name: string): Vec3 {
  const part = name.replace(/^m\d_/, '');
  if (part === 'lid') return [0, 0, 75];
  if (part.startsWith('plunger')) return [0, 0, 105];
  if (part === 'bezel') return [0, -175, 0];
  if (part.startsWith('dot')) return [0, -205, 0];
  if (part === 'uno') return [95, 0, 0];
  if (part.startsWith('push') || part === 'breadboard') return [0, 0, 30];
  if (/^(servo|crank|arm|link)$/.test(part)) return [0, -70, 45];
  if (name.startsWith('m')) return [0, -105, 0];
  return [0, 0, 0];
}

/** The colours the design's own Mechanism tab uses. */
function flipColour(part: string) {
  if (/^(servo|crank|arm)$/.test(part)) return '#3b82e0';
  if (part === 'link') return '#9a5be0';
  if (part === 'drum' || part === 'cap') return '#f2b632';
  if (part === 'flap5_card') return '#f0762b';
  if (part.endsWith('_digits')) return '#f4f1e8';
  if (part === 'left') return '#c9ced6';
  return '#3a3d44';
}

function sample(curve: Curve, t: number) {
  const x = t * (curve.length - 1);
  const i = Math.min(Math.floor(x), curve.length - 2);
  return curve[i] + (curve[i + 1] - curve[i]) * (x - i);
}

const turned = new THREE.Matrix4();
const shift = new THREE.Matrix4();

/** Turn about the X axis through (y, z), then slide by (dy, dz). */
function swing(out: THREE.Matrix4, degrees: number, y: number, z: number, dy = 0, dz = 0) {
  out.makeTranslation(0, y + dy, z + dz);
  out.multiply(turned.makeRotationX(THREE.MathUtils.degToRad(degrees)));
  return out.multiply(shift.makeTranslation(0, -y, -z));
}

function flipMove(part: string, m: Motion, t: number, out: THREE.Matrix4) {
  if (part === 'drum' || part === 'cap') return swing(out, sample(m.W, t), 0, 47);
  if (part === 'crank' || part === 'arm') return swing(out, sample(m.Ca, t), 57, 75);
  if (part === 'link') {
    return swing(out, sample(m.La, t), 51.4081, 66.7096, sample(m.Ly, t), sample(m.Lz, t));
  }
  const flap = /^flap(\d)/.exec(part);
  if (!flap) return out.identity();
  const n = (Number(flap[1]) + 5) % 10; // 0 is the flap showing the 5
  const hinge = THREE.MathUtils.degToRad(162 - 36 * n);
  return swing(
    out,
    sample(m.FA[n], t),
    5.5 * Math.cos(hinge),
    47 + 5.5 * Math.sin(hinge),
    sample(m.FY[n], t),
    sample(m.FZ[n], t),
  );
}

function Clock({ mode, value, playing, onPlay }: {
  mode: Mode;
  value: number;
  playing: RefObject<boolean>;
  onPlay: (t: number) => void;
}) {
  const { scene } = useGLTF(MODEL, false, false);
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const invalidate = useThree((s) => s.invalidate);
  const wide = useThree((s) => s.size.width > s.size.height * 1.3);
  const time = useRef(value);

  const parts = useMemo(() => {
    const smooth = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
    const list: { name: string; mesh: THREE.Mesh; home: THREE.Matrix4; plain: THREE.Material; flip: THREE.Material }[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      let geometry = smooth.get(mesh.geometry);
      if (!geometry) {
        geometry = toCreasedNormals(mesh.geometry, 0.6);
        smooth.set(mesh.geometry, geometry);
      }
      const copy = new THREE.Mesh(geometry);
      copy.matrixAutoUpdate = false;
      const ghost = mesh.name === 'm3_left';
      list.push({
        name: mesh.name,
        mesh: copy,
        home: mesh.matrix.clone(),
        plain: mesh.material as THREE.Material,
        flip: new THREE.MeshStandardMaterial({
          color: flipColour(mesh.name.replace(/^m\d_/, '')),
          roughness: 0.65,
          transparent: ghost,
          opacity: ghost ? 0.22 : 1,
          depthWrite: !ghost,
        }),
      });
    });
    return list;
  }, [scene]);

  const root = useMemo(() => {
    const group = new THREE.Group();
    parts.forEach((p) => group.add(p.mesh));
    return group;
  }, [parts]);

  // Each view starts from its own angle. After that the visitor is in charge.
  useEffect(() => {
    if (mode === 'clock') camera.position.set(-150, 135, 420);
    else camera.position.set(-205, 85, 155);
    if (wide) camera.position.multiplyScalar(0.8);
    controls?.target.set(0, 0, 0);
    controls?.update();
    invalidate();
  }, [mode, wide, camera, controls, invalidate]);

  // No dependency list: pressing Play re-renders this, which starts the draw loop.
  useEffect(() => {
    time.current = value;
    invalidate();
  });

  useFrame((_, delta) => {
    if (mode === 'flip' && playing.current) {
      time.current = (time.current + Math.min(delta, 0.05) / FLIP_SECONDS) % 1;
      onPlay(time.current);
      invalidate();
    }
    const t = time.current;
    const motion = scene.userData.flip as Motion;
    for (const p of parts) {
      const part = p.name.replace(/^m\d_/, '');
      p.mesh.visible = mode === 'clock' || (p.name.startsWith('m3_') && part !== 'right');
      p.mesh.material = mode === 'clock' ? p.plain : p.flip;
      if (!p.mesh.visible) continue;
      if (mode === 'clock') {
        const [x, y, z] = apart(p.name);
        p.mesh.matrix.makeTranslation(x * t, y * t, z * t);
      } else {
        flipMove(part, motion, t, p.mesh.matrix);
      }
      p.mesh.matrix.multiply(p.home);
      p.mesh.matrixWorldNeedsUpdate = true;
    }
    // Shrink and recentre as the parts spread, so nothing leaves the frame.
    const spread = mode === 'clock' ? t : 0;
    root.rotation.x = -Math.PI / 2;
    root.scale.setScalar(1 - 0.38 * spread);
    if (mode === 'clock') root.position.set(-20 * spread, -48 + 13 * spread, 42 - 58 * spread);
    else root.position.set(-73, -47, 14);
  });

  return <primitive object={root} />;
}

export default function FlipClockViewer() {
  const [mode, setMode] = useState<Mode>('clock');
  const [spread, setSpread] = useState(0);
  const [flip, setFlip] = useState(0);
  const [playing, setPlayingState] = useState(false);
  // The draw loop reads this ref, so a drag on the slider stops playback at once.
  const playingNow = useRef(false);

  function setPlaying(next: boolean) {
    playingNow.current = next;
    setPlayingState(next);
  }

  function showFlip() {
    setMode('flip');
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  return (
    <div className="aiViewer">
      <div className="aiViewerTabs" role="group" aria-label="Choose a view">
        <button type="button" aria-pressed={mode === 'clock'} onClick={() => { setPlaying(false); setMode('clock'); }}>
          Whole clock
        </button>
        <button type="button" aria-pressed={mode === 'flip'} onClick={showFlip}>
          How it flips
        </button>
      </div>

      <div className="aiViewerStage" role="img" aria-label="Interactive 3D model of the flip clock. Drag to turn it.">
        <Canvas frameloop="demand" dpr={[1, 2]} camera={{ fov: 32, near: 5, far: 2000, position: [-150, 135, 420] }}>
          <color attach="background" args={['#1b1e25']} />
          <hemisphereLight intensity={1.5} color="#ffffff" groundColor="#59606c" />
          <directionalLight position={[-200, 400, 350]} intensity={2.1} />
          <directionalLight position={[300, 120, -200]} intensity={0.8} />
          <Suspense fallback={<Html center className="aiViewerLoading">Loading…</Html>}>
            <Clock
              mode={mode}
              value={mode === 'clock' ? spread : flip}
              playing={playingNow}
              onPlay={setFlip}
            />
          </Suspense>
          <OrbitControls makeDefault enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08} />
        </Canvas>
        <span className="aiViewerHint">Drag to turn</span>
      </div>

      <div className="aiViewerBar">
        {mode === 'clock' ? (
          <label>
            Pull it apart
            <input type="range" min={0} max={1} step={0.005} value={spread} onChange={(e) => setSpread(Number(e.target.value))} />
          </label>
        ) : (
          <>
            <button type="button" onClick={() => setPlaying(!playing)}>
              {playing ? 'Pause' : 'Play'}
            </button>
            <label>
              5 to 6
              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={flip}
                onChange={(e) => {
                  setPlaying(false);
                  setFlip(Number(e.target.value));
                }}
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
