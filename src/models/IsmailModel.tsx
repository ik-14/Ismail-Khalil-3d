import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { useGraph } from "@react-three/fiber";
import { useGLTF, useAnimations, useFBX } from "@react-three/drei";
import { GLTF, SkeletonUtils } from "three-stdlib";

type GLTFResult = GLTF & {
  nodes: {
    Wolf3D_Hair: THREE.SkinnedMesh;
    Wolf3D_Outfit_Top: THREE.SkinnedMesh;
    Wolf3D_Outfit_Bottom: THREE.SkinnedMesh;
    Wolf3D_Outfit_Footwear: THREE.SkinnedMesh;
    Wolf3D_Body: THREE.SkinnedMesh;
    EyeLeft: THREE.SkinnedMesh;
    EyeRight: THREE.SkinnedMesh;
    Wolf3D_Head: THREE.SkinnedMesh;
    Wolf3D_Teeth: THREE.SkinnedMesh;
    Hips: THREE.Bone;
  };
  materials: {
    Wolf3D_Hair: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Top: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Bottom: THREE.MeshStandardMaterial;
    Wolf3D_Outfit_Footwear: THREE.MeshStandardMaterial;
    Wolf3D_Body: THREE.MeshStandardMaterial;
    Wolf3D_Eye: THREE.MeshStandardMaterial;
    Wolf3D_Skin: THREE.MeshStandardMaterial;
    Wolf3D_Teeth: THREE.MeshStandardMaterial;
  };
};

type IsmailModelProps = JSX.IntrinsicElements["group"] & {
  animation?: string;
};

export function IsmailModel({ animation = "idle", ...props }: IsmailModelProps) {
  const group = useRef<THREE.Group>(null!);
  const { scene } = useGLTF("/models/ismailModel.glb");
  const clone = useMemo(() => SkeletonUtils.clone(scene), [scene]);
  const { nodes, materials } = useGraph(clone) as GLTFResult;
    // const { nodes, materials } = useGLTF('/models/ismailModel.glb') as GLTFResult


  // Load FBX animations
  const { animations: idleAnimation }     = useFBX("/animations/BreathingIdle.fbx");
  const { animations: waveAnimation }     = useFBX("/animations/Waving.fbx");
  const { animations: danceAnimation }    = useFBX("/animations/Wave Hip Hop Dance.fbx");
  const { animations: surprisedAnimation } = useFBX("/animations/Surprised.fbx");
  const { animations: pointingAnimation } = useFBX("/animations/Pointing Gesture.fbx");

  // Name them for easy lookup
  idleAnimation[0].name     = "idle";
  waveAnimation[0].name     = "wave";
  danceAnimation[0].name    = "dance";
  surprisedAnimation[0].name = "surprised";
  pointingAnimation[0].name = "pointing";

  const { actions } = useAnimations(
    [idleAnimation[0], waveAnimation[0], danceAnimation[0], surprisedAnimation[0], pointingAnimation[0]] ,
    group
  );

  // Secondary gestures to randomly pick from after the wave
  const SECONDARY_GESTURES = ["pointing", "dance", "surprised"];

  // Helper: play a clip once, resolve when done
  const playOnce = (name: string): Promise<void> => {
    return new Promise((resolve) => {
      const action = actions[name];
      if (!action) return resolve();
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.reset().fadeIn(0.01).play();
      const onFinished = (e: THREE.Event) => {
        if ((e as any).action !== action) return;
        action.getMixer().removeEventListener("finished", onFinished);
        action.fadeOut(0.3);
        resolve();
      };
      action.getMixer().addEventListener("finished", onFinished);
    });
  };

  // Helper: idle for a given duration
  const idleFor = (ms: number): Promise<void> => {
    return new Promise((resolve) => {
      const idle = actions["idle"];
      if (idle) idle.reset().fadeIn(0.01).play();
      const t = setTimeout(() => {
        if (idle) idle.fadeOut(0.3);
        resolve();
      }, ms);
      // Store so we can cancel on unmount
      sequenceTimer.current = t;
    });
  };

  const sequenceTimer = useRef<ReturnType<typeof setTimeout>>();
  const sequenceActive = useRef(false);

  const runWaveSequence = async () => {
    sequenceActive.current = true;
    while (sequenceActive.current) {
      await playOnce("wave");
      if (!sequenceActive.current) break;
      // Wait 3–6 seconds in idle
      await idleFor(3000 + Math.random() * 3000);
      if (!sequenceActive.current) break;
      // Pick a random secondary gesture
      const gesture = SECONDARY_GESTURES[Math.floor(Math.random() * SECONDARY_GESTURES.length)];
      await playOnce(gesture);
      if (!sequenceActive.current) break;
      // Short idle pause before looping
      await idleFor(2000 + Math.random() * 2000);
    }
  };

  useEffect(() => {
    if (animation === "wave") {
      sequenceActive.current = false; // cancel any previous loop
      // Small delay to let previous fadeOut settle
      const t = setTimeout(() => runWaveSequence(), 100);
      return () => {
        sequenceActive.current = false;
        clearTimeout(t);
        clearTimeout(sequenceTimer.current);
        Object.values(actions).forEach((a) => a?.fadeOut(0.2));
      };
    }

    // Default: just play the animation as-is
    sequenceActive.current = false;
    clearTimeout(sequenceTimer.current);
    const current = actions[animation];
    if (!current) return;
    current.reset().fadeIn(0.01).play();
    return () => { current.fadeOut(0.2); };
  }, [animation, actions]);

  return (
    <group ref={group} {...props} dispose={null}>
      <group  rotation-x={-Math.PI / 2}>
      <primitive object={nodes.Hips} />
      <skinnedMesh castShadow geometry={nodes.Wolf3D_Hair.geometry} material={materials.Wolf3D_Hair} skeleton={nodes.Wolf3D_Hair.skeleton} />
      <skinnedMesh castShadow geometry={nodes.Wolf3D_Outfit_Top.geometry} material={materials.Wolf3D_Outfit_Top} skeleton={nodes.Wolf3D_Outfit_Top.skeleton} />
      <skinnedMesh castShadow geometry={nodes.Wolf3D_Outfit_Bottom.geometry} material={materials.Wolf3D_Outfit_Bottom} skeleton={nodes.Wolf3D_Outfit_Bottom.skeleton} />
      <skinnedMesh castShadow geometry={nodes.Wolf3D_Outfit_Footwear.geometry} material={materials.Wolf3D_Outfit_Footwear} skeleton={nodes.Wolf3D_Outfit_Footwear.skeleton} />
      <skinnedMesh castShadow geometry={nodes.Wolf3D_Body.geometry} material={materials.Wolf3D_Body} skeleton={nodes.Wolf3D_Body.skeleton} />
      <skinnedMesh castShadow name="EyeLeft" geometry={nodes.EyeLeft.geometry} material={materials.Wolf3D_Eye} skeleton={nodes.EyeLeft.skeleton} morphTargetDictionary={nodes.EyeLeft.morphTargetDictionary} morphTargetInfluences={nodes.EyeLeft.morphTargetInfluences} />
      <skinnedMesh castShadow name="EyeRight" geometry={nodes.EyeRight.geometry} material={materials.Wolf3D_Eye} skeleton={nodes.EyeRight.skeleton} morphTargetDictionary={nodes.EyeRight.morphTargetDictionary} morphTargetInfluences={nodes.EyeRight.morphTargetInfluences} />
      <skinnedMesh castShadow name="Wolf3D_Head" geometry={nodes.Wolf3D_Head.geometry} material={materials.Wolf3D_Skin} skeleton={nodes.Wolf3D_Head.skeleton} morphTargetDictionary={nodes.Wolf3D_Head.morphTargetDictionary} morphTargetInfluences={nodes.Wolf3D_Head.morphTargetInfluences} />
      <skinnedMesh castShadow name="Wolf3D_Teeth" geometry={nodes.Wolf3D_Teeth.geometry} material={materials.Wolf3D_Teeth} skeleton={nodes.Wolf3D_Teeth.skeleton} morphTargetDictionary={nodes.Wolf3D_Teeth.morphTargetDictionary} morphTargetInfluences={nodes.Wolf3D_Teeth.morphTargetInfluences} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/ismailModel.glb");
useFBX.preload("/animations/BreathingIdle.fbx");
useFBX.preload("/animations/Waving.fbx");
useFBX.preload("/animations/Wave Hip Hop Dance.fbx");
useFBX.preload("/animations/Surprised.fbx");
useFBX.preload("/animations/Pointing Gesture.fbx");



