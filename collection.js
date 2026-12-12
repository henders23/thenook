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
    scene.add(guide);
    keeper = guide;
    head = guide.getObjectByName("Paul");
    arm = guide.getObjectByName("Greeting");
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
    update(dt, p, at) {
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
      const lift = Math.sin((Math.PI * wave) / 2.4) ** 0.8;
      arm.rotation.z = -lift * (2.24 + 0.19 * Math.sin(wave * 11));
      arm.rotation.x = -lift * 0.35;
    },
  };
}
