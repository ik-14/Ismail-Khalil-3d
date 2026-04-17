import {
  AccumulativeShadows,
  Center,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  PerspectiveCamera,
  RandomizedLight,
  Sphere,
  Text3D,
  useGLTF,
} from "@react-three/drei";

import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { DEG2RAD } from "three/src/math/MathUtils";
import { IsmailModel } from "../models/IsmailModel";

const FONT_URL = "/fonts/Inter_Bold.json";

const SECTION_STYLES = {
  hero: { color: "#1e3a5f", position: [0, 2.4, -1.5], size: 0.5 },
  experience: { color: "#312e81", position: [0, 2.6, -1.5], size: 0.55 },
  contact: { color: "#4c1d95", position: [0, 2.6, -1.5], size: 0.45 },
};

// const SceneTitle = ({ text, section }) => {
//   const meshRef = useRef();
//   const style = SECTION_STYLES[section];

//   useFrame((state) => {
//     if (meshRef.current) {
//       meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.03;
//     }
//   });

//   if (!style) return null;

//   return (
//     <Float floatIntensity={0.1} speed={1}>
//       <group ref={meshRef} position={style.position}>
//         <Center>
//           <Text3D
//             font={FONT_URL}
//             size={style.size}
//             height={0.12}
//             curveSegments={12}
//             bevelEnabled
//             bevelThickness={0.02}
//             bevelSize={0.01}
//             bevelSegments={5}
//           >
//             {text}
//             <meshStandardMaterial
//               color={style.color}
//               metalness={0.2}
//               roughness={0.5}
//             />
//           </Text3D>
//         </Center>
//       </group>
//     </Float>
//   );
// };

export const Scene = ({ mainColor, path, animation = "idle", name, section, ...props }) => {
  const { scene } = useGLTF(path);
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene]);
  const ratioScale = Math.min(1.2, Math.max(0.5, window.innerWidth / 1920));

  return (
    <>
      <color attach="background" args={["#ffffff"]} />
      <group {...props} dispose={null}>
        <PerspectiveCamera makeDefault position={[1, 0, 8]} near={0.5} />
        <OrbitControls
          autoRotate
          enablePan={false}
          target={[0, 0.5, 0]}
          maxPolarAngle={DEG2RAD * 75}
          minDistance={3}
          maxDistance={7}
          autoRotateSpeed={0.07}
        />
        <primitive object={scene} scale={ratioScale} />

            <directionalLight
          castShadow
          position={[5, 10, 5]}
          intensity={1.5}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.1}
          shadow-camera-far={30}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={8}
          shadow-camera-bottom={-2}
          shadow-bias={-0.001}
        />
        <ambientLight intensity={0.4} />

        {/* Floor plane that receives the animated shadow */}
        <mesh receiveShadow rotation-x={-Math.PI / 2} position-y={0}>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial transparent opacity={0.4} color="black" />
        </mesh>

        <IsmailModel animation={animation}  />

        {/* 3D floating section title */}
        {/* {name && <SceneTitle text={name} section={section} />} */}

        <Environment blur={0.8} background>
          <Sphere scale={15}>
            <meshBasicMaterial color={mainColor} side={THREE.BackSide} />
          </Sphere>
          <Lightformer position={[5, 0, -5]} form="rect" intensity={1} color="red" scale={[3, 5]} target={[0, 0, 0]} />
          <Lightformer position={[-5, 0, 1]} form="circle" intensity={1} color="green" scale={[2, 5]} target={[0, 0, 0]} />
          <Lightformer position={[0, 5, -2]} form="ring" intensity={0.5} color="orange" scale={[10, 5]} target={[0, 0, 0]} />
          <Lightformer position={[0, 0, 5]} form="rect" intensity={1} color="purple" scale={[10, 5]} target={[0, 0, 0]} />
        </Environment>
      </group>
    </>
  );
};

useGLTF.preload("/models/cybertruck_scene.glb");
useGLTF.preload("/models/model3_scene.glb");
useGLTF.preload("/models/semi_scene.glb");
