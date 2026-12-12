import * as T from "three";

// The sky and water share a tileable noise field. Sample it in world space
// so turning the camera does not move the cloud bank or the waves.
export function weather(sky, sea, random) {
  const pixels = Uint8Array.from({ length: 256 * 256 }, () => random() * 256);
  const field = new T.DataTexture(pixels, 256, 256, T.RedFormat);
  field.wrapS = field.wrapT = T.RepeatWrapping;
  field.minFilter = field.magFilter = T.LinearFilter;
  field.needsUpdate = true;
  const common = `uniform sampler2D field;
 uniform float time,night;
 varying vec3 v;
 float n(vec2 p){return texture2D(field,p/256.).r;}
 float f(vec2 p){return .53*n(p)+.26*n(2.1*p)+.14*n(4.3*p)+.07*n(9.4*p);}
 `;
  const time = sea.material.uniforms.time;
  for (const m of [sky, sea])
    Object.assign(m.material.uniforms, { time, field: { value: field } });
  sky.material.fragmentShader =
    common +
    `
 void main(){
 vec3 r=normalize(v);
 float h=max(.0,r.y);
 vec3 sun=normalize(vec3(.78,.42,.46));
 float s=max(0.,dot(r,sun));
 vec2 uv=r.xz*3./(h+.06)+vec2(.008*time,0.);
 float clouds=smoothstep(.51,.76,f(uv+.65*f(uv*2.)))*smoothstep(.0,.12,h);
 vec3 c=mix(vec3(1.,.85,.65),vec3(.036,.265,.64),pow(smoothstep(.0,.8,h),.29));
 c=mix(c,vec3(1.,.93,.83),clouds*.88)+vec3(1.,.81,.48)*(pow(s,22.)*.4+pow(s,900.));
 float stars=step(.997,n(floor(r.xy*440.)))*smoothstep(.05,.28,h);
 c=mix(c,vec3(.009,.02,.061)+clouds*.018+stars*.9+pow(s,1800.),night);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`;
  sea.material.fragmentShader =
    common +
    `
 void main(){
 vec3 ray=normalize(cameraPosition-v);
 vec2 p=v.xz;float t=time*.55;
 float depth=smoothstep(1.,32.,length(p-vec2(0.,-13.)));
 float a=f(p*vec2(1.7,5.)+vec2(t,-t))+f(p*3.-vec2(.3*t,t))-1.;
 float b=f(p*vec2(3.,6.)-t*.6)-.5;
 vec3 normal=normalize(vec3(.32*a,1.,.48*b));
 vec3 ref=reflect(-ray,normal);
 float froth=smoothstep(.75,.9,f(p*2.+a));
 float fresnel=pow(1.-clamp(dot(ray,normal),.0,1.),3.);
 vec3 c=mix(vec3(.011,.57,.51),vec3(.004,.155,.32),depth);
 c=mix(c,vec3(.55,.79,.96),fresnel*.82)+.09*a+froth*.12;
 c+=vec3(2.,1.6,1.)*pow(max(0.,dot(ref,normalize(vec3(.78,.42,.46)))),180.);
 c+=.6*smoothstep(.39,.51,b+a*.33);
 c=mix(c,vec3(.36,.61,.83),smoothstep(45.,139.,distance(v,cameraPosition)));
 gl_FragColor=vec4(c*mix(1.,.072,night),1.);
 #include <colorspace_fragment>
 }`;
}

export function garden(texture, random) {
  const leaves = texture((g) => {
    for (let i = 0; i < 980; i++) {
      const a = random() * Math.PI * 2,
        r = Math.sqrt(random()) * 213;
      const light = Math.floor(100 + random() * 150);
      g.fillStyle =
        "rgb(" + light + "," + light + "," + Math.floor(light * 0.85) + ")";
      g.beginPath();
      g.ellipse(
        256 + Math.cos(a) * r,
        256 + Math.sin(a) * r,
        10 + random() * 22,
        5 + random() * 9,
        a + random(),
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  });
  return new T.MeshLambertMaterial({
    map: leaves,
    side: T.DoubleSide,
    alphaTest: 0.43,
  });
}
