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
 uniform float time,night,dusk; uniform bool lean;
 varying vec3 v;
 float n(vec2 p){return texture2D(field,p/256.).r;}
 float f(vec2 p){if(lean)return .7*n(p)+.3*n(2.1*p);return .53*n(p)+.26*n(2.1*p)+.14*n(4.3*p)+.07*n(9.4*p);}
 `;
  const time = sea.material.uniforms.time;
  for (const m of [sky, sea])
    Object.assign(m.material.uniforms, {
      time,
      lean: { value: false },
      dusk: { value: 0 },
      field: { value: field },
    });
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
 vec3 gold=mix(vec3(1.,.42,.14),vec3(.075,.119,.32),smoothstep(.0,.61,h));
 gold=mix(gold,vec3(1.,.52,.3),.74*clouds);
 float eveningSun=max(0.,dot(r,normalize(vec3(.83,.19,.63))));
 gold+=vec3(1.,.54,.17)*(pow(eveningSun,32.)+2.*pow(eveningSun,2200.));
 c=mix(c,gold,dusk);
 vec2 starCell=r.xy*183.;
 float stars=step(.979,n(floor(starCell)+.5))*(1.-smoothstep(.0,.24,length(fract(starCell)-.5)))*smoothstep(.05,.28,h);
 c=mix(c,vec3(.009,.02,.061)+clouds*.018+stars*.9+pow(s,1800.),night);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`;
  sea.material.uniforms.cutter = { value: new T.Vector4() };
  sea.material.fragmentShader =
    common +
    `
 uniform vec4 cutter;
 float coast(vec2 p,vec2 centre,vec2 radius){
   return length(max(abs(p-centre)-radius,vec2(0.)));
 }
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
 // Reuse the wave field to break the foam into irregular bands along
 // the stone quays. No reflection camera or additional texture lookups.
 if(abs(p.x)<40.&&p.y<5.&&p.y> -53.){
   float shore=min(coast(p,vec2(0.,-9.),vec2(11.5,9.)),coast(p,vec2(-5.,-25.),vec2(21.5,11.)));
   shore=min(shore,coast(p,vec2(28.,-22.),vec2(7.)));
   shore=min(shore,coast(p,vec2(0.,-40.),vec2(17.5,7.)));
   float line=shore+.49*a+.23*b+.18*sin(t*3.1+p.x*.64+p.y*.72);
   float crest=(1.-smoothstep(.065,.42,abs(line-1.18)))*smoothstep(-.22,.2,a+b);
   c=mix(c,vec3(.12,.69,.59),.38*(1.-smoothstep(0.,3.,line)));
   c=mix(c,vec3(.82,.98,.96),.78*crest);
   c*=.58+.42*smoothstep(.15,1.02,line);
 }
 vec2 local=p-cutter.xy;
 if(dot(local,local)<400.){
  float aft=-dot(local,cutter.zw);
  float beam=abs(dot(local,vec2(cutter.w,-cutter.z)));
  float edge=beam-.32*max(aft+4.,0.);
  float trail=smoothstep(-4.,-.5,aft)*(1.-smoothstep(3.,17.,aft));
  float foam=1.-smoothstep(.0,.69,abs(edge+a*.53));
  c*=.62+.38*smoothstep(.6,1.4,length(vec2(beam*.62,aft*.22)));
  c=mix(c,vec3(.85,.96,.94),trail*foam*(.53+.44*a));
 }
 c=mix(c,vec3(.36,.61,.83),smoothstep(45.,139.,distance(v,cameraPosition)));
 float shine=pow(max(0.,dot(ref,normalize(vec3(.83,.19,.63)))),125.);
 c=mix(c,c*vec3(.4,.25,.43)+vec3(.9,.25,.05)*(fresnel*.68+shine*1.4),dusk);
 c*=mix(1.,.072,night);
 if(abs(p.x)<6.&&abs(p.y-6.)<10.){
   vec2 post=vec2(sign(p.x)*1.78,clamp(floor(p.y/6.+.5),0.,2.)*6.);
   vec2 delta=p-post;
   float gleam=dot(normalize(vec3(-delta.x,1.74,-delta.y)),ref);
   c+=vec3(1.,.47,.12)*(.08+dusk*.6+night)*pow(max(0.,gleam),32.)/(1.+dot(delta,delta)*.28);
 }
 gl_FragColor=vec4(c,1.);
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

// A shared additive halo for lanterns. The windows use emissive glass,
// rather than a costly real-time point light for every pane.
export function lanterns(scene, texture) {
  const map = texture((g) => {
    const fill = g.createRadialGradient(256, 256, 0, 256, 256, 256);
    for (const [r, c] of [
      [0, "#fffddc"],
      [0.12, "#ffba59cf"],
      [0.35, "#ff8a2948"],
      [1, "#ff8f2100"],
    ])
      fill.addColorStop(r, c);
    g.fillStyle = fill;
    g.fillRect(0, 0, 512, 512);
  });
  const halo = new T.SpriteMaterial({
    map,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    opacity: 0.19,
  });
  const glass = new T.MeshStandardMaterial({
    color: 0x588594,
    emissive: 0xffaf51,
    emissiveIntensity: 0.035,
  });
  // Offset towards the camera to keep the glow centred on the lamp at any angle.
  halo.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "gl_Position = projectionMatrix * mvPosition;",
      "mvPosition.xyz-=normalize(mvPosition.xyz)*min(.18,length(mvPosition.xyz)*.12); gl_Position = projectionMatrix * mvPosition;",
    );
  };
  function add(x, y, z, width) {
    const sprite = new T.Sprite(halo);
    sprite.scale.setScalar(width);
    sprite.position.set(x, y, z);
    scene.add(sprite);
  }
  const beam = new T.Mesh(
    new T.ConeGeometry(4.2, 53, 32, 1, true)
      .rotateZ(Math.PI / 2)
      .translate(26.5, 0, 0),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying float fade;void main(){fade=1.-position.x/53.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying float fade;void main(){gl_FragColor=vec4(1.,.87,.52,.23*fade*fade);}`,
    }),
  );
  beam.position.set(12, 18.95, -42);
  beam.visible = false;
  scene.add(beam);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    add,
    glass,
    update(t, dusk, night, above) {
      halo.opacity = night ? 0.97 : dusk ? 0.72 : 0.12;
      glass.emissiveIntensity = night ? 1.1 : dusk ? 0.62 : 0.035;
      beam.visible = (night || dusk) && !above;
      beam.rotation.y = still ? -1.1 : -t * 0.00028;
    },
  };
}
