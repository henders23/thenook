import * as T from "three";

// Balanced and High draw the village into a multisampled half-float target,
// then add a quarter-resolution glow, roll off the highlights and grade the
// frame in a single full-screen pass. Light keeps drawing straight to the
// canvas, so older laptops pay nothing for any of this.
const vertex = `varying vec2 uv_;void main(){uv_=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const pass = (fragmentShader, uniforms) =>
  new T.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: "varying vec2 uv_;\n" + fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
export function pipeline(renderer) {
  const gl = renderer.getContext();
  const supported =
    renderer.capabilities.isWebGL2 !== false &&
    Boolean(
      gl.getExtension("EXT_color_buffer_float") ||
      gl.getExtension("EXT_color_buffer_half_float"),
    );
  const size = new T.Vector2(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    triangle = new T.Mesh(
      new T.BufferGeometry()
        .setAttribute(
          "position",
          new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
        )
        .setAttribute(
          "uv",
          new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2),
        ),
    );
  triangle.frustumCulled = false;
  const target = (samples = 0, depthBuffer = false) =>
    new T.WebGLRenderTarget(4, 4, {
      type: T.HalfFloatType,
      samples,
      depthBuffer,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    });
  let frame = null,
    samples = 0;
  const down = [target(), target(), target(), target()],
    up = [target(), target(), target()];
  // Keep only light brighter than white paint in full sun, with a soft knee.
  const bright = pass(
    `uniform sampler2D map;uniform vec2 texel;uniform float threshold;
    void main(){
      vec3 c=texture2D(map,uv_+texel*vec2(-1.,-1.)).rgb+texture2D(map,uv_+texel*vec2(1.,-1.)).rgb
        +texture2D(map,uv_+texel*vec2(-1.,1.)).rgb+texture2D(map,uv_+texel).rgb;
      c=min(c*.25,vec3(12.));
      float peak=max(c.r,max(c.g,c.b));
      float soft=clamp(peak-threshold+.35,0.,.7);
      float keep=max(soft*soft/1.4,peak-threshold)/max(peak,1e-4);
      gl_FragColor=vec4(c*keep,1.);
    }`,
    {
      map: { value: null },
      texel: { value: new T.Vector2() },
      threshold: { value: 1 },
    },
  );
  const shrink = pass(
    `uniform sampler2D map;uniform vec2 texel;
    void main(){
      vec3 c=texture2D(map,uv_).rgb*4.;
      c+=texture2D(map,uv_-texel).rgb+texture2D(map,uv_+texel).rgb;
      c+=texture2D(map,uv_+vec2(texel.x,-texel.y)).rgb+texture2D(map,uv_-vec2(texel.x,-texel.y)).rgb;
      gl_FragColor=vec4(c/8.,1.);
    }`,
    { map: { value: null }, texel: { value: new T.Vector2() } },
  );
  const grow = pass(
    `uniform sampler2D map,detail;uniform vec2 texel;
    void main(){
      vec3 c=texture2D(map,uv_+vec2(-2.*texel.x,0.)).rgb+texture2D(map,uv_+vec2(2.*texel.x,0.)).rgb
        +texture2D(map,uv_+vec2(0.,2.*texel.y)).rgb+texture2D(map,uv_+vec2(0.,-2.*texel.y)).rgb;
      c+=2.*(texture2D(map,uv_+vec2(-texel.x,texel.y)).rgb+texture2D(map,uv_+texel).rgb
        +texture2D(map,uv_+vec2(texel.x,-texel.y)).rgb+texture2D(map,uv_-texel).rgb);
      gl_FragColor=vec4(c/12.+texture2D(detail,uv_).rgb,1.);
    }`,
    {
      map: { value: null },
      detail: { value: null },
      texel: { value: new T.Vector2() },
    },
  );
  // The roll-off leaves everything below 0.76 untouched, so colours chosen
  // for the direct path look the same here. Only clipped highlights change.
  const finish = pass(
    `uniform sampler2D map,glow;uniform float strength,vignette,time;
    vec3 shoulder(vec3 c){
      float peak=max(c.r,max(c.g,c.b));
      if(peak<.76)return c;
      float next=1.-.0576/(peak-.52);
      c*=next/peak;
      return mix(c,vec3(next),1.-1./(.15*(peak-next)+1.));
    }
    void main(){
      vec3 c=texture2D(map,uv_).rgb+texture2D(glow,uv_).rgb*strength;
      c=shoulder(c);
      float grey=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(grey),c,1.07);
      vec2 q=uv_-.5;
      c*=1.-vignette*smoothstep(.32,.92,dot(q,q)*2.2);
      gl_FragColor=vec4(max(c,0.),1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
    }`,
    {
      map: { value: null },
      glow: { value: null },
      strength: { value: 0.3 },
      vignette: { value: 0.22 },
      time: { value: 0 },
    },
  );
  function draw(material, output) {
    triangle.material = material;
    renderer.setRenderTarget(output);
    renderer.render(triangle, camera);
  }
  return {
    supported,
    strength: finish.uniforms.strength,
    threshold: bright.uniforms.threshold,
    // Zero samples turns the pipeline off.
    configure(count) {
      count = supported ? count : 0;
      if (count === samples) return;
      samples = count;
      frame?.dispose();
      frame = count ? target(count, true) : null;
      size.set(0, 0);
    },
    get active() {
      return Boolean(frame);
    },
    render(scene, view) {
      if (!frame) {
        renderer.render(scene, view);
        return;
      }
      renderer.getDrawingBufferSize(size);
      if (frame.width !== size.x || frame.height !== size.y) {
        frame.setSize(size.x, size.y);
        down.forEach((t, i) =>
          t.setSize(
            Math.max(2, size.x >> (i + 2)),
            Math.max(2, size.y >> (i + 2)),
          ),
        );
        up.forEach((t, i) => t.setSize(down[i].width, down[i].height));
      }
      renderer.setRenderTarget(frame);
      renderer.render(scene, view);
      bright.uniforms.map.value = frame.texture;
      bright.uniforms.texel.value.set(1 / size.x, 1 / size.y);
      draw(bright, down[0]);
      for (let i = 1; i < down.length; i++) {
        shrink.uniforms.map.value = down[i - 1].texture;
        shrink.uniforms.texel.value.set(
          0.5 / down[i].width,
          0.5 / down[i].height,
        );
        draw(shrink, down[i]);
      }
      let wide = down[down.length - 1];
      for (let i = up.length - 1; i >= 0; i--) {
        grow.uniforms.map.value = wide.texture;
        grow.uniforms.detail.value = down[i].texture;
        grow.uniforms.texel.value.set(0.5 / wide.width, 0.5 / wide.height);
        draw(grow, up[i]);
        wide = up[i];
      }
      finish.uniforms.map.value = frame.texture;
      finish.uniforms.glow.value = up[0].texture;
      finish.uniforms.time.value = (performance.now() * 0.06) % 97;
      draw(finish, null);
    },
  };
}
