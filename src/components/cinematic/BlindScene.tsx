"use client";
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import { ASSETS } from "@/lib/cinematic/assets";
import { CAMERA_TARGETS } from "@/lib/cinematic/sceneConfig";
import type { StoreRef, Tier } from "@/lib/cinematic/store";
import MaterialsProvider from "./BlindMaterials";
import VenetianBlinds from "./VenetianBlinds";
import Room from "./Room";
import FabricSample from "./FabricSample";
import ProductCollection from "./ProductCollection";
import CameraController from "./CameraController";

function Atmosphere() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    let alive = true;
    const pm = new THREE.PMREMGenerator(gl);
    // default: procedural studio reflections
    const fallback = pm.fromScene(new RoomEnvironment(), 0.04);
    let real: THREE.WebGLRenderTarget | null = null;
    scene.environment = fallback.texture;
    scene.environmentIntensity = 0.32;
    scene.background = new THREE.Color("#171310");

    // optional: a real interior HDRI gives the slats, metal and rail believable reflections
    new RGBELoader()
      .loadAsync(ASSETS.environment.hdr)
      .then((hdr) => {
        if (!alive) return hdr.dispose();
        hdr.mapping = THREE.EquirectangularReflectionMapping;
        real = pm.fromEquirectangular(hdr);
        hdr.dispose();
        scene.environment = real.texture;
        scene.environmentIntensity = ASSETS.environment.intensity;
      })
      .catch(() => {}); // no HDRI file: keep the fallback

    return () => {
      alive = false;
      scene.environment = null;
      fallback.dispose();
      real?.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Lighting({ tier }: { tier: Exclude<Tier, "static"> }) {
  const map = tier === "full" ? 2048 : 1024;
  return (
    <group name="Lighting">
      <hemisphereLight args={["#fff1da", "#6d5a45", 0.55]} />
      {/* the sun, behind the window wall: its shadow carries the slat stripes into the room */}
      <directionalLight
        castShadow
        position={[2.2, 3.6, -4.5]}
        intensity={4.2}
        color="#ffd8a0"
        shadow-mapSize={[map, map]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={0.5}
        shadow-camera-far={26}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />
      <pointLight position={[-1.5, 2.4, 3.2]} intensity={5} color="#ffe3b8" distance={9} decay={2} />
      <pointLight position={[1.4, 2.0, 1.4]} intensity={2.2} color="#ffe6c0" distance={5} decay={2} />
      <pointLight position={[4.4, 2.3, 1.6]} intensity={4} color="#ffe3b8" distance={5} decay={2} />
      <pointLight position={[10.5, 2.7, 2.8]} intensity={11} color="#ffe0b0" distance={13} decay={2} />
      <pointLight position={[16.5, 2.3, 1.6]} intensity={6} color="#ffdba6" distance={9} decay={2} />
    </group>
  );
}

export default function BlindScene({
  store,
  tier,
  onReady,
  onSelectProduct,
}: {
  store: StoreRef;
  tier: Exclude<Tier, "static">;
  onReady: () => void;
  onSelectProduct: (slug: string) => void;
}) {
  return (
    <MaterialsProvider store={store} tier={tier} onReady={onReady}>
      <Atmosphere />
      <Lighting tier={tier} />
      <Room tier={tier} />
      <VenetianBlinds store={store} tier={tier} />
      <FabricSample tier={tier} />
      <ProductCollection store={store} onSelect={onSelectProduct} />
      <group name="CameraTargets">
        {Object.entries(CAMERA_TARGETS).map(([name, t]) => (
          <object3D key={name} name={name} position={t.pos} />
        ))}
      </group>
      <CameraController store={store} />
    </MaterialsProvider>
  );
}
