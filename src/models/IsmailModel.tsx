import * as THREE from "three";
import { useCallback, useEffect, useMemo, useRef } from "react";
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

  const FADE = 0.5;
  const isGesture = useRef(true);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>();
  const isFirstPlay = useRef(true);
  const isSurprised = useRef(false);
  const currentAnimation = useRef(animation);
  currentAnimation.current = animation;

  // Starts the normal gesture→idle loop
  const startGestureLoop = useCallback(() => {
    const gesture = actions[currentAnimation.current];
    const idle = actions["idle"];
    if (!gesture || !idle) return;

    isSurprised.current = false;
    isGesture.current = true;
    gesture.setLoop(THREE.LoopOnce, 1);
    gesture.clampWhenFinished = true;
    gesture.reset().fadeIn(FADE).play();
  }, [actions]);

  const handleClick = useCallback(() => {
    if (isSurprised.current) return; // already playing surprised
    const surprised = actions["surprised"];
    if (!surprised) return;

    // Stop everything
    isSurprised.current = true;
    clearTimeout(idleTimer.current);
    Object.values(actions).forEach((a) => a?.fadeOut(FADE));

    // Play surprised once
    surprised.setLoop(THREE.LoopOnce, 1);
    surprised.clampWhenFinished = true;
    surprised.reset().fadeIn(FADE).play();
  }, [actions]);

  useEffect(() => {
    const gesture = actions[animation];
    const idle = actions["idle"];
    if (!gesture || !idle) return;

    const getFade = () => {
      if (isFirstPlay.current) {
        isFirstPlay.current = false;
        return 0.01;
      }
      return FADE;
    };

    const onFinished = (e: any) => {
      const finishedAction = e.action;

      // Surprised just ended → resume normal loop
      if (isSurprised.current && finishedAction === actions["surprised"]) {
        actions["surprised"]?.fadeOut(FADE);
        startGestureLoop();
        return;
      }

      // Normal gesture just ended → go to idle, then loop back
      if (isGesture.current && finishedAction === gesture) {
        gesture.fadeOut(FADE);
        idle.reset().fadeIn(FADE).play();
        idle.setLoop(THREE.LoopRepeat, Infinity);
        isGesture.current = false;

        idleTimer.current = setTimeout(() => {
          idle.fadeOut(FADE);
          isGesture.current = true;
          gesture.setLoop(THREE.LoopOnce, 1);
          gesture.clampWhenFinished = true;
          gesture.reset().fadeIn(FADE).play();
        }, 3000 + Math.random() * 3000);
      }
    };

    const mixer = gesture.getMixer();
    mixer.addEventListener("finished", onFinished);

    // Kick off with the gesture
    isSurprised.current = false;
    isGesture.current = true;
    gesture.setLoop(THREE.LoopOnce, 1);
    gesture.clampWhenFinished = true;
    gesture.reset().fadeIn(getFade()).play();

    return () => {
      mixer.removeEventListener("finished", onFinished);
      clearTimeout(idleTimer.current);
      Object.values(actions).forEach((a) => a?.fadeOut(0.2).stop());
    };
  }, [animation, actions, startGestureLoop]);

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Invisible capsule hitbox for click detection */}
      <mesh visible={false} onClick={handleClick} position={[0, 0.8, 0]} rotation-x={0}>
        <capsuleGeometry args={[0.3, 1.2, 4, 8]} />
      </mesh>
      <group rotation-x={-Math.PI / 2}>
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



