import * as T from "three";
import { assemble } from "./life.js";

// Shape a continuous silhouette with elliptical cross sections. The first
// and last rings are inside the adjoining part or tapered to a point.
function rings(builder, rows, color, segments = 12) {
  const geometry = new T.CylinderGeometry(
    1,
    1,
    1,
    segments,
    rows.length - 1,
    true,
  );
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [y, w, d, z = 0] = rows[Math.floor(i / (segments + 1))];
    pos.setXYZ(i, w * pos.getX(i), y, z + d * pos.getZ(i));
  }
  // Join the duplicate cylinder seam before computing the cheek normals.
  const indices = geometry.index.array;
  for (let i = 0; i < indices.length; i++) {
    if (indices[i] % (segments + 1) === segments) indices[i] -= segments;
  }
  geometry.computeVertexNormals();
  builder.add(geometry, 0, 0, 0, 1, 1, 1, color);
}
export function jacket(b, h, coat) {
  rings(
    b,
    [
      [h + 0.5, 0.092, 0.084],
      [h + 0.46, 0.219, 0.123],
      [h + 0.39, 0.248, 0.148],
      [h + 0.28, 0.221, 0.161],
      [h + 0.09, 0.202, 0.153],
      [h + 0.015, 0.224, 0.166],
      [h - 0.04, 0.22, 0.16],
      [h - 0.045, 0.01, 0.01],
    ],
    coat,
  );
  b.drum(0, h + 0.009, 0, 0.451, 0.014, 0.336, 0x423a39);
}
export function features(b, skin, hair) {
  rings(
    b,
    [
      [0.34, 0.005, 0.005],
      [0.308, 0.102, 0.104],
      [0.232, 0.146, 0.146],
      [0.163, 0.151, 0.156],
      [0.111, 0.145, 0.156],
      [0.047, 0.122, 0.138, 0.004],
      [-0.001, 0.074, 0.083, 0.032],
      [-0.009, 0.02, 0.025, 0.033],
    ],
    skin,
    16,
  );
  b.oval(0, 0.203, -0.052, 0.316, 0.349, 0.299, hair);
  b.oval(0, 0.126, 0.158, 0.041, 0.051, 0.045, skin);
  for (const s of [-1, 1]) {
    b.oval(s * 0.147, 0.131, 0, 0.046, 0.071, 0.046, skin);
    b.plank(s * 0.135, 0.203, 0.049, 0.021, 0.088, 0.035, hair, -s * 0.09);
    b.oval(0.06 * s, 0.166, 0.144, 0.053, 0.025, 0.021, 0xffebd3);
    b.oval(0.059 * s, 0.167, 0.154, 0.023, 0.026, 0.012, 0x2c1917);
    b.plank(0.059 * s - 0.004, 0.172, 0.161, 0.006, 0.006, 0.003, 0xffffff);
    b.plank(
      0.061 * s,
      0.201,
      0.144,
      0.063,
      0.011,
      0.012,
      hair,
      -s * 0.12,
      s * 0.02,
      s * 0.31,
    );
    b.plank(
      0.021 * s,
      0.072,
      0.149,
      0.046,
      0.01,
      0.009,
      0x712c24,
      s * 0.23,
      0,
      s * 0.14,
    );
  }
}
export function leg(root, side, hip, trousers, shoe) {
  const thigh = assemble(root);
  thigh.oval(0, -0.196, 0, 0.192, 0.531, 0.207, trousers);
  const upper = thigh.finish();
  upper.position.set(side * 0.108, hip, 0);
  const calf = assemble(upper);
  rings(
    calf,
    [
      [0.052, 0.026, 0.035],
      [0.004, 0.083, 0.088],
      [-0.112, 0.081, 0.085],
      [-0.262, 0.067, 0.072],
    ],
    trousers,
    8,
  );
  calf.drum(0, -0.251, 0, 0.154, 0.092, 0.171, shoe);
  calf.oval(0, -0.337, 0.043, 0.164, 0.142, 0.277, shoe);
  calf.plank(0, -0.389, 0.04, 0.145, 0.028, 0.245, 0x262123);
  const knee = calf.finish();
  knee.position.y = 0.403 - hip;
  return { upper, knee };
}

// Match the planted part of each stride to distance travelled. Flex the
// trailing knee on the return swing to lift the toe above the paving.
export function walk(legs, arms, phase, weight) {
  for (let i = 0; i < 2; i++) {
    const t = phase + i * Math.PI;
    const swing = Math.sin(t) * weight;
    const bend = 0.55 * weight * Math.max(0, Math.cos(t)) ** 2;
    legs[i].upper.rotation.x = -0.37 * swing - bend * 0.48;
    legs[i].knee.rotation.x = bend;
    arms[i].rotation.x = 0.33 * swing;
  }
  return -0.046 * (Math.sin(phase) * weight) ** 2;
}
