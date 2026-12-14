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
 vec3 sun=normalize(vec3(.78,.49,.46));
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
 float starSeed=n(floor(starCell)+.5);
 float stars=step(.979,starSeed)*(1.-smoothstep(.0,.24,length(fract(starCell)-.5)))*smoothstep(.05,.28,h);
 stars*=1.25+.55*sin(time*11.+starSeed*900.);
 float moon=max(0.,dot(r,normalize(vec3(-.32,.475,-.82))));
 float disc=smoothstep(.99941,.99956,moon);
 vec3 midnight=mix(vec3(.066,.108,.174),vec3(.005,.011,.042),smoothstep(0.,.58,h));
 midnight+=vec3(.38,.57,1.)*(pow(moon,46.)*.18+pow(moon,580.)*.23);
 midnight+=disc*vec3(1.6,1.52,1.3)+stars*.93*(1.-disc);
 c=mix(c,mix(midnight,vec3(.058,.08,.135),clouds*.71),night);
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
 // Broad swells carry short ripples. Fade fine detail near the horizon.
 float ripple=1.-smoothstep(14.,78.,distance(v,cameraPosition));
 vec2 swell=vec2(sin(dot(p,vec2(.6,1.1))+t*.71),sin(dot(p,vec2(1.3,-.73))+t));
 vec3 normal=normalize(vec3((.22+.08*ripple)*a+.039*swell.x,1.,(.14+.27*ripple)*b+.048*swell.y));
 vec3 ref=reflect(-ray,normal);
 float froth=smoothstep(.75,.9,f(p*2.+a));
 float fresnel=pow(1.-clamp(dot(ray,normal),.0,1.),3.);
 vec3 c=mix(vec3(.011,.57,.51),vec3(.004,.155,.32),depth);
 c=mix(c,vec3(.55,.79,.96),fresnel*.82)+.09*a+froth*.12;
 // Scattered glints along the path of the sun or moon. Values above one
 // feed the glow pass and simply clip to white without it.
 float glint=0.;
 if(!lean)glint=smoothstep(.36,.5,n(p*6.1+vec2(t*1.7,-t))*n(p*4.3-vec2(t,.6*t)))*ripple;
 c+=vec3(2.,1.6,1.)*(pow(max(0.,dot(ref,normalize(vec3(.78,.49,.46)))),180.)+glint*pow(max(0.,dot(ref,normalize(vec3(.78,.49,.46)))),9.));
 c+=.47*ripple*smoothstep(.39,.51,b+a*.33);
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
 float lowSun=max(0.,dot(ref,normalize(vec3(.83,.19,.63))));
 float shine=pow(lowSun,125.)+1.5*glint*pow(lowSun,7.);
 c=mix(c,c*vec3(.4,.25,.43)+vec3(.9,.25,.05)*(fresnel*.68+shine*1.4),dusk);
 // Approximate the launch reflection by projecting the reflected ray
 // onto three horizontal slices of the moving hull and wheelhouse.
 if(dot(local,local)<289.&&ref.y>.01){
   vec2 slope=ref.xz/ref.y;
   vec2 crossAxis=vec2(cutter.w,-cutter.z);
   vec2 hull=local+slope*.46;
   float u=dot(hull,cutter.zw);
   float shape=1.-smoothstep(1.,1.45,abs(dot(hull,crossAxis))+.062*u*u);
   vec2 cabin=local+slope*1.45-cutter.zw*.82;
   float upper=1.-smoothstep(.91,1.36,max(abs(dot(cabin,cutter.zw)),abs(dot(cabin,crossAxis))));
   vec2 mast=local+slope*2.67-cutter.zw*.75;
   float spar=1.-smoothstep(.09,.23,length(mast));
   c=mix(c,vec3(.24,.25,.21),upper*.62);
   c=mix(c,vec3(.013,.078,.075),max(shape*.86,spar*.58));
 }
 c*=mix(1.,.083,night);
 float silver=max(0.,dot(ref,normalize(vec3(-.32,.475,-.82))));
 c+=night*vec3(.62,.79,1.)*(pow(silver,154.)*.86+pow(silver,19.)*.069+1.6*glint*pow(silver,10.));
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
  // Subtle differences in brightness between panes, with darker edges
  // where the frame interrupts the light.
  glass.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec2 paneUV;varying float paneLight;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    paneUV=uv;
    paneLight=.94;
    #ifdef USE_INSTANCING
    paneLight=.58+.42*fract(dot(instanceMatrix[3].xyz,vec3(.73,.64,.207)));
    #endif
    `,
      );
    shader.fragmentShader =
      "varying vec2 paneUV;varying float paneLight;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    #include <emissivemap_fragment>
    vec2 edge=min(paneUV,1.-paneUV);
    float pane=.51+.49*smoothstep(0.,.127,min(edge.x,edge.y));
    totalEmissiveRadiance*=pane*paneLight*(.71+.56*paneUV.y);
    `,
      );
  };
  // Offset towards the camera to keep the glow centred on the lamp at any angle.
  halo.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "gl_Position = projectionMatrix * mvPosition;",
      "mvPosition.xyz-=normalize(mvPosition.xyz)*min(.18,length(mvPosition.xyz)*.12); gl_Position = projectionMatrix * mvPosition;",
    );
  };
  const pools = [];
  function add(x, y, z, width) {
    if (y < 5) pools.push([x, z, Math.min(4.9, y * 1.41)]);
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
    pools,
    glass,
    gain: 1,
    // Dusk and night arrive as weights so the lamps fade up with the sky.
    update(t, dusk, night, above) {
      halo.opacity = (0.12 + 0.6 * dusk + 0.85 * night) * this.gain;
      glass.emissiveIntensity = 0.035 + 0.585 * dusk + 1.065 * night;
      beam.visible = dusk + night > 0.5 && !above;
      beam.rotation.y = still ? -1.1 : -t * 0.00028;
    },
  };
}

// Fireflies drift around the oaks and the orchard once the light fades.
// A single draw call of points. The vertex shader does all the movement.
export function fireflies(scene, random, trees) {
  const spots = [];
  for (const [x, y, z, h] of trees)
    for (let i = 0; i < 5; i++) {
      const a = random() * Math.PI * 2,
        r = 0.9 + random() * h * 0.55;
      spots.push(
        x + Math.cos(a) * r,
        y + 0.5 + random() * 2.3,
        z + Math.sin(a) * r,
      );
    }
  for (let i = 0; i < 46; i++)
    spots.push(-9 + random() * 16, 1.85 + random() * 1.9, -46 + random() * 8);
  const seeds = Float32Array.from({ length: spots.length / 3 }, random);
  const geometry = new T.BufferGeometry()
    .setAttribute("position", new T.Float32BufferAttribute(spots, 3))
    .setAttribute("seed", new T.BufferAttribute(seeds, 1));
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      time: { value: 0 },
      amount: { value: 0 },
      scale: { value: 600 },
    },
    vertexShader: `attribute float seed;uniform float time,scale;varying float lit;
    void main(){
      vec3 q=position+vec3(sin(time*.31+seed*40.),.45*sin(time*.47+seed*17.),cos(time*.27+seed*29.))*.8;
      lit=smoothstep(.1,1.,sin(time*(1.1+seed)+seed*90.));
      vec4 mv=modelViewMatrix*vec4(q,1.);
      gl_PointSize=min(18.,scale*(.035+.05*lit)/-mv.z);
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `uniform float amount;varying float lit;
    void main(){
      float d=length(gl_PointCoord-.5)*2.;
      float core=smoothstep(1.,0.,d);
      gl_FragColor=vec4(vec3(1.9,1.75,.55)*core*core*(.25+lit)*amount,1.);
      #include <colorspace_fragment>
    }`,
  });
  const swarm = new T.Points(geometry, material);
  swarm.frustumCulled = false;
  swarm.visible = false;
  scene.add(swarm);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (t, amount, height) => {
    swarm.visible = amount > 0.02;
    material.uniforms.amount.value = amount;
    material.uniforms.scale.value = height;
    if (!still) material.uniforms.time.value = t * 0.001;
  };
}
