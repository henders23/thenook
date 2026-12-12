import * as T from "three";
import atlas from "./surfaces.webp";

// The atlas travels inside the single-file build. Split it before creating
// mipmaps so distant roofs never sample pixels from the adjacent paving.
export function materials() {
  const image = new Image();
  image.src = atlas;
  const maps = Array.from({ length: 4 }, () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 620;
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = map.wrapT = T.MirroredRepeatWrapping;
    map.anisotropy = 4;
    return map;
  });
  const ready = image.decode().then(() => {
    maps.forEach((map, i) => {
      const ctx = map.image.getContext("2d");
      const size = image.width / 2;
      ctx.filter = [
        "saturate(66%) brightness(112%)",
        "saturate(26%) brightness(139%)",
        "saturate(59%) brightness(108%)",
        "saturate(86%)",
      ][i];
      ctx.drawImage(
        image,
        (i % 2) * size + 3,
        Math.floor(i / 2) * size + 3,
        size - 6,
        size - 6,
        0,
        0,
        620,
        620,
      );
      map.needsUpdate = true;
    });
  });
  function surface(i, uv, strength) {
    const m = new T.MeshStandardMaterial({
      map: maps[i],
      bumpMap: maps[i],
      bumpScale: strength,
      roughness: 0.94,
    });
    m.customProgramCacheKey = () => uv;
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <uv_vertex>",
        `
    #include <uv_vertex>
    #ifdef USE_INSTANCING
      vec3 pt=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      ${uv}
      #ifdef USE_BUMPMAP
      vBumpMapUv=vMapUv;
      #endif
    #endif
   `,
      );
    };
    return m;
  }
  const brick = surface(
    0,
    `vMapUv=vec2(abs(normal.x)>.6?pt.z:pt.x,abs(normal.y)>.6?-pt.z:pt.y)/3.65;`,
    0.058,
  );
  const timber = surface(
    1,
    `
   vec2 dim=abs(normal.y)>.5?size.xz:abs(normal.x)>.5?size.zy:size.xy;
   vec2 board=dim.x>dim.y?uv*dim:uv.yx*dim.yx;
   vMapUv=board/vec2(3.6,1.65)+fract(instanceMatrix[3].xz*vec2(.671,.872));
 `,
    0.022,
  );
  const paving = surface(2, "", 0.05);
  const roof = surface(
    3,
    "vMapUv=vec2(position.z*size.z,position.x*size.x*sign(instanceMatrix[0].y))/3.2;",
    0.055,
  );
  return { brick, timber, paving, roof, ready };
}

// A soft, static occlusion mask anchors walls and props to the ground.
// One lookup on the quay and floorboards covers the entire island.
export function contactShadows(walls, materials, lamps, trees) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1024, 1024);
  for (const [x, z, w, d] of walls) {
    const u = (x + 30) * 16,
      v = (z + 49) * 16;
    const a = Math.max(0.07, w - 0.23) * 16,
      b = Math.max(0.07, d - 0.23) * 16;
    ctx.fillStyle = "#585453";
    ctx.shadowColor = "#20190de0";
    ctx.shadowBlur = 13;
    ctx.fillRect(u - a, v - b, 2 * a, 2 * b);
    ctx.shadowBlur = 4;
    ctx.fillRect(u - a, v - b, 2 * a, 2 * b);
  }
  // Pack canopy shade and lamp falloff in the ground mask. The green
  // channel loses light under lamps, leaving red minus green as intensity.
  ctx.shadowBlur = 0;
  for (const [x, , z, h] of trees) {
    const u = (x + 29.52) * 16,
      v = (z + 48.64) * 16,
      r = h * 7;
    const shade = ctx.createRadialGradient(u, v, 0, u, v, r);
    shade.addColorStop(0, "#1515158c");
    shade.addColorStop(1, "#15151500");
    ctx.fillStyle = shade;
    ctx.fillRect(u - r, v - r, 2 * r, 2 * r);
  }
  ctx.globalCompositeOperation = "multiply";
  for (const [x, z, radius] of lamps) {
    const u = (x + 30) * 16,
      v = (z + 49) * 16,
      r = radius * 16;
    const pool = ctx.createRadialGradient(u, v, 0, u, v, r);
    pool.addColorStop(0, "#ff0000");
    pool.addColorStop(0.4, "#ff000081");
    pool.addColorStop(1, "#ff000000");
    ctx.fillStyle = pool;
    ctx.fillRect(u - r, v - r, 2 * r, 2 * r);
  }
  const warmth = { value: 0 };
  const mask = new T.CanvasTexture(canvas);
  mask.flipY = false;
  for (const material of materials) {
    const prior = material.onBeforeCompile;
    material.onBeforeCompile = (shader) => {
      prior(shader);
      shader.uniforms.warmth = warmth;
      shader.uniforms.occlusion = { value: mask };
      shader.vertexShader =
        "varying vec3 pointWS;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
    #include <project_vertex>
    vec4 qPos=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      qPos=instanceMatrix*qPos;
    #endif
    pointWS=(modelMatrix*qPos).xyz;`,
        );
      shader.fragmentShader =
        "uniform float warmth; uniform sampler2D occlusion; varying vec3 pointWS;\n" +
        shader.fragmentShader.replace(
          "#include <map_fragment>",
          `
    #include <map_fragment>
    float ht=pointWS.y-1.45*smoothstep(35.,37.,-pointWS.z);
    vec2 shade=texture2D(occlusion,(pointWS.xz+vec2(30.,49.))/64.).rg;
    float ao=shade.r;
    float pool=max(0.,shade.r-shade.g)*warmth*(1.-smoothstep(.8,3.9,ht));
    totalEmissiveRadiance+=vec3(1.,.46,.14)*diffuseColor.rgb*pool;
    diffuseColor.rgb*=mix(ao,1.,smoothstep(0.,.78,ht));
    `,
        );
    };
  }
  return warmth;
}
