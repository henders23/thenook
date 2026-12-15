import { bark } from "./landscape.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import guideFile from "./art/keeper.glb";
import oakFile from "./art/oak.glb";
import scoutFile from "./art/mistral.glb";
import flagshipFile from "./art/flagship.glb";
import canopy from "./canopy.webp";

export function collection(scene, ship, trees, foliage, visibility) {
  const loader = new GLTFLoader();
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let display,
    keeper,
    head,
    arm,
    forearm,
    hand,
    lids,
    rest,
    elapsed = 0,
    wave = 0,
    inRange = false;
  const image = new Image();
  image.src = canopy;
  const leaves = new T.Texture(image);
  leaves.colorSpace = T.SRGBColorSpace;
  foliage.map = leaves;
  foliage.alphaTest = 0.53;
  const texture = image.decode().then(() => (leaves.needsUpdate = true));
  const load = async (uri) => {
    const buffer = Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (c) =>
      c.charCodeAt(0),
    );
    const { scene: model } = await loader.parseAsync(buffer.buffer, "");
    model.traverse((o) => {
      if (o.isMesh) {
        o.receiveShadow = true;
        o.castShadow = true;
      }
    });
    return model;
  };
  const ready = Promise.all([
    load(guideFile),
    load(oakFile),
    load(scoutFile),
    load(flagshipFile),
    texture,
  ]).then(([guide, tree, scout, flagship]) => {
    guide.position.set(2.3, 0, -0.63);
    guide.rotation.y = -0.21;
    // The village shadow map is too coarse for a face. Paul carries his own
    // baked contact shading and only casts onto the ground.
    guide.traverse((o) => {
      if (!o.isMesh) return;
      o.receiveShadow = false;
      if (o.material.transparent) o.castShadow = false;
    });
    scene.add(guide);
    keeper = guide;
    head = guide.getObjectByName("Paul");
    arm = guide.getObjectByName("Greeting");
    forearm = guide.getObjectByName("Wave");
    hand = guide.getObjectByName("WaveHand");
    lids = guide.getObjectByName("Lids");
    rest = guide.getObjectByName("Rest");
    // Relax both arms: elbows a little out, forearms hanging forward.
    guide.getObjectByName("Sleeve").rotation.z = 0.05;
    arm.rotation.z = -0.05;
    rest.rotation.x = forearm.rotation.x = -0.3;
    ship.add(scout);
    visibility.prop(ship, 15);
    display = flagship;
    flagship.position.set(-18, 3.58, -23);
    scene.add(flagship);
    visibility.prop(flagship, 20);
    const oak = tree.getObjectByName("Oak");
    bark(oak.geometry, oak.material);
    const grove = new T.InstancedMesh(oak.geometry, oak.material, trees.length);
    const o = new T.Object3D();
    trees.forEach(([x, y, z, h], i) => {
      o.position.set(x, y, z);
      o.scale.setScalar(h / 5);
      o.rotation.y = i * 2.4;
      o.updateMatrix();
      grove.setMatrixAt(i, o.matrix);
    });
    grove.castShadow = grove.receiveShadow = true;
    scene.add(grove);
  });
  return {
    flagship: () => display,
    ready,
    guide: () => keeper,
    update(dt, p, at, presenting = false) {
      if (keeper.position.x !== at.x || keeper.position.z !== at.z) {
        keeper.position.set(at.x, at.y, at.z);
        keeper.rotation.y = at.angle;
        head.rotation.y = 0;
        inRange = false;
      }
      const distance = Math.hypot(p.x - at.x, p.z - at.z);
      keeper.visible = distance < 19;
      if (still) return;
      elapsed += dt;

      if (distance < 10 && !inRange) {
        wave = 2.4;
        inRange = true;
      }
      if (distance > 11) inRange = false;
      const offset = Math.atan2(p.x - at.x, p.z - at.z) - at.angle;
      const target =
        distance < 7 && Math.abs(offset) < 1.68 ? offset * 0.72 : 0;
      head.rotation.y = T.MathUtils.damp(head.rotation.y, target, 4, dt);
      head.rotation.x = 0.028 * Math.sin(elapsed * 1.8);
      wave = Math.max(0, wave - dt);
      const lift =
        T.MathUtils.smoothstep(wave, 0, 0.55) *
        T.MathUtils.smoothstep(2.4 - wave, 0, 0.48);
      // Keep the elbow out to the side. The forearm swings above it.
      arm.rotation.z = -0.05 - lift * (presenting ? 0.84 : 1.22);
      arm.rotation.x = -0.13 * lift;
      forearm.rotation.z =
        -lift * (presenting ? 0.59 : 1.64 + 0.26 * Math.sin(wave * 10));
      if (presenting) head.rotation.y -= lift * 0.5 * (1 - Math.exp(-4 * dt));
      forearm.rotation.x = -0.3 * (1 - lift);
      // Turn the palm towards the visitor as the hand comes up.
      hand.rotation.y = -lift * (presenting ? 1.15 : 1.5);
      rest.rotation.x = -0.3 - 0.03 * Math.sin(elapsed * 1.8);
      lids.rotation.x =
        0.78 * Math.max(0, 1 - Math.abs((elapsed % 4.7) - 3.5) / 0.085);
      head.rotation.z = 0.048 * lift;
    },
  };
}
