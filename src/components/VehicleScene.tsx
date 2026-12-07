import { Suspense, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";
import type { Championship } from "../data/championships";

interface VehicleSceneProps {
  championship: Championship;
}

function LoadingIndicator() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="model-loading" role="status" aria-live="polite">
        <span className="loading-ring" />
        <span>PREPARING THE MACHINE</span>
        <span className="loading-percent">{Math.round(progress)}%</span>
      </div>
    </Html>
  );
}

function Vehicle({ championship }: VehicleSceneProps) {
  const { scene } = useGLTF(championship.model.path);
  const vehicle = useMemo(() => {
    const clone = scene.clone(true);
    const adjustments = championship.model.materialAdjustments;

    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const sourceMaterials = Array.isArray(object.material) ? object.material : [object.material];
      const materials = sourceMaterials.map((source) => {
        const material = source.clone();
        if (adjustments && material instanceof THREE.MeshStandardMaterial) {
          if (adjustments.metalness !== undefined) material.metalness = adjustments.metalness;
          if (adjustments.roughness !== undefined) material.roughness = adjustments.roughness;
          if (material instanceof THREE.MeshPhysicalMaterial && adjustments.clearcoat !== undefined) {
            material.clearcoat = adjustments.clearcoat;
          }
        }
        return material;
      });
      object.material = Array.isArray(object.material) ? materials : materials[0];
    });

    return clone;
  }, [championship.model.materialAdjustments, scene]);

  return (
    <group
      position={championship.model.position}
      rotation={championship.model.rotation}
      scale={championship.model.scale}
    >
      <primitive object={vehicle} />
    </group>
  );
}

function CameraDrift({ championship }: VehicleSceneProps) {
  const { camera, pointer, size } = useThree();
  const target = new THREE.Vector3(...championship.model.cameraTarget);
  const basePosition = new THREE.Vector3(...championship.model.cameraPosition);

  useFrame(() => {
    const cameraScale = THREE.MathUtils.clamp(1.18 - Math.max(0, size.width - 375) * 0.00045, 0.8, 1.18);
    const pointerMotion = championship.model.rotateOnPointer ? 0.12 : 0;
    const destination = new THREE.Vector3(
      target.x + (basePosition.x - target.x) * cameraScale + pointer.x * pointerMotion,
      target.y + (basePosition.y - target.y) * cameraScale + pointer.y * pointerMotion * 0.55,
      target.z + (basePosition.z - target.z) * cameraScale,
    );
    camera.position.lerp(destination, 0.035);
    camera.lookAt(target);
  });

  return null;
}

export default function VehicleScene({ championship }: VehicleSceneProps) {
  const accent = new THREE.Color(championship.accent);
  const isMotoGP = championship.sport === "motogp";
  const sceneBackground = isMotoGP ? "#17101c" : "#111315";
  const secondaryAccent = "#e44752";

  return (
    <Canvas
      camera={{ position: championship.model.cameraPosition, fov: 38, near: 0.1, far: 100 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      shadows
      aria-label={`${championship.title} champion vehicle 3D presentation`}
    >
      <color attach="background" args={[sceneBackground]} />
      <fog attach="fog" args={[sceneBackground, 10, 23]} />
      <ambientLight intensity={0.38 * championship.model.lightingIntensity} />
      <hemisphereLight args={["#e2edf0", "#17191b", 0.58]} />
      <spotLight
        position={[-4, 7, 3]}
        angle={0.48}
        penumbra={0.9}
        intensity={(isMotoGP ? 62 : 82) * championship.model.lightingIntensity}
        color="#f0f3f4"
        castShadow
      />
      <spotLight
        position={[4, 4, -3]}
        angle={0.55}
        penumbra={1}
        intensity={78 * championship.model.lightingIntensity}
        color={accent}
      />
      <pointLight position={[0, 1, 5]} intensity={14 * championship.model.lightingIntensity} color="#c6d9d8" />
      <pointLight position={[-2, 1.2, 4]} intensity={24 * championship.model.lightingIntensity} color={accent} />
      <pointLight position={[0, 0.45, -2]} intensity={30 * championship.model.lightingIntensity} color={accent} />
      {isMotoGP && (
        <>
          <spotLight
            position={[-4, 4, -2]}
            angle={0.6}
            penumbra={1}
            intensity={24 * championship.model.lightingIntensity}
            color={secondaryAccent}
          />
          <pointLight position={[1.5, 1.8, 2.4]} intensity={10 * championship.model.lightingIntensity} color={secondaryAccent} />
        </>
      )}
      <mesh position={[0, -1.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#181a1c" metalness={0.32} roughness={0.48} />
      </mesh>
      <mesh position={[0, -0.99, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.5, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.075} />
      </mesh>
      <CameraDrift championship={championship} />
      <Suspense fallback={<LoadingIndicator />}>
        <Vehicle championship={championship} />
      </Suspense>
    </Canvas>
  );
}
