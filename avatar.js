import { AnimationMixer, Group, LoopOnce } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import avatar from './avatar/ismail.glb'

// The group stays at floor level and can be positioned before the embedded textures decode.
export function addPortrait(parent) {
  const portrait = new Group()
  portrait.name = 'Ismail'
  parent.add(portrait)
  const poses = new Map()
  let requested = 'wave'
  let active, mixer, head, look

  function transition(name) {
    const motion = poses.get(name)
    if (!motion || motion === active) return
    if (name !== 'idle') motion.action.reset().play()
    for (const pose of poses.values()) pose.previous = pose.action.weight
    active = motion
    active.elapsed = 0
    active.fade = name === 'idle' ? 0.32 : 0.22
  }

  portrait.userData.greet = (name = 'wave') => {
    if (!['wave', 'dance', 'surprise', 'idle'].includes(name)) return
    requested = name
    if (mixer) transition(name)
  }

  portrait.userData.update = (delta) => {
    if (!mixer || delta <= 0) return
    // Interpolate the entire current pose when a gesture interrupts another gesture.
    // Keeping the sum at one prevents the skeleton slipping back into the bind pose.
    active.elapsed += delta
    const t = Math.min(1, active.elapsed / active.fade)
    const blend = t * t * (3 - 2 * t)
    for (const pose of poses.values()) {
      pose.action.weight = pose.previous * (1 - blend) + (pose === active ? blend : 0)
      if (
        pose !== active &&
        pose.action.weight === 0 &&
        pose.name !== 'idle' &&
        pose.action.isScheduled()
      ) {
        pose.action.stop()
      }
    }
    // Restore the pose before mixing so the viewing angle never accumulates.
    if (head) head.quaternion.copy(look)
    mixer.update(delta)
    if (head) {
      look.copy(head.quaternion)
      head.rotateX(-0.09)
    }
    if (active.name !== 'idle' && active.action.time >= active.duration - 0.24) transition('idle')
  }

  portrait.userData.ready = new GLTFLoader()
    .parseAsync(avatar.buffer, '')
    .then(({ scene, animations }) => {
      // Idle height is 1.857 m. The shoes extend 2 mm below the rig's origin.
      scene.scale.setScalar(1.8 / 1.857)
      scene.position.y = 0.002
      scene.traverse((node) => {
        if (!node.isMesh) return
        node.frustumCulled = false
        node.castShadow = true
        node.receiveShadow = false
        const material = node.material
        if (material.map && material.emissive) {
          material.emissiveMap = material.map
          material.emissive.setRGB(1, 1, 1)
          material.emissiveIntensity = /Skin|Eye/.test(material.name) ? 0.27 : 0.12
        }
      })
      head = scene.getObjectByName('Head')
      if (head) {
        head.scale.multiplyScalar(1.14)
        look = head.quaternion.clone()
      }
      mixer = new AnimationMixer(scene)
      for (const clip of animations) {
        const action = mixer.clipAction(clip)
        const name = clip.name
        action.weight = name === requested ? 1 : 0
        if (name === 'idle') action.play()
        else {
          action.setLoop(LoopOnce, 1)
          action.clampWhenFinished = true
        }
        poses.set(name, { action, name, duration: clip.duration })
      }
      transition(requested)
      mixer.update(0)
      if (head) {
        look.copy(head.quaternion)
        head.rotateX(-0.09)
      }
      portrait.add(scene)
      portrait.updateWorldMatrix(true, true)
      return scene
    })
    .catch((error) => {
      console.warn('The portrait could not load.', error)
      return null
    })

  return portrait
}
