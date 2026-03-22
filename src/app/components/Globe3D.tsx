import * as THREE from 'three';
import { useRef, useEffect, useState, useCallback } from 'react';



export interface CityScreenPos {
  lux: { x: number; y: number; visible: boolean };
  lagos: { x: number; y: number; visible: boolean };
}

interface Props {
  onCityPositions?: (pos: CityScreenPos) => void;
}

export function Globe3D({ onCityPositions }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const w = Math.max(mount.clientWidth, 400);
    const h = Math.max(mount.clientHeight, 400);

    // ── Renderer ──────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    // ── Scene & Camera ────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    camera.position.set(0, 0.25, 3.0);
    camera.lookAt(0, 0, 0);

    // ── Globe Group ───────────────────────────────────────────────────────
    const globeGroup = new THREE.Group();
    globeGroup.rotation.y = -Math.PI; // Start with Europe/Africa facing camera
    scene.add(globeGroup);

    // ── Texture Loader ────────────────────────────────────────────────────
    const loader = new THREE.TextureLoader();

    // Public domain NASA Blue Marble textures via unpkg CDN
    const EARTH_DAY    = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
    const EARTH_NIGHT  = 'https://unpkg.com/three-globe/example/img/earth-night.jpg';
    const EARTH_WATER  = 'https://unpkg.com/three-globe/example/img/earth-water.png';
    const EARTH_TOPO   = 'https://unpkg.com/three-globe/example/img/earth-topology.png';

    // Fallback dark sphere shown while textures load
    const fallbackMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 72, 72),
      new THREE.MeshPhongMaterial({ color: 0x060e1f, emissive: 0x020509 })
    );
    globeGroup.add(fallbackMesh);

    // Load all textures in parallel then build the real earth
    Promise.all([
      new Promise<THREE.Texture>(res => loader.load(EARTH_DAY,   res, undefined, () => res(new THREE.Texture()))),
      new Promise<THREE.Texture>(res => loader.load(EARTH_NIGHT, res, undefined, () => res(new THREE.Texture()))),
      new Promise<THREE.Texture>(res => loader.load(EARTH_WATER, res, undefined, () => res(new THREE.Texture()))),
      new Promise<THREE.Texture>(res => loader.load(EARTH_TOPO,  res, undefined, () => res(new THREE.Texture()))),
    ]).then(([dayTex, nightTex, waterTex, topoTex]) => {
      // offset.x = 0.5 shifts the equirectangular texture by 180° so that
      // Greenwich (lon=0) faces the camera. The ll() helper negates longitude
      // so east longitudes place markers correctly on the same face.
      [dayTex, nightTex, waterTex, topoTex].forEach(t => {
        if (t.image) {
          t.offset.x   = 0.5;
          t.wrapS      = THREE.RepeatWrapping;
          t.needsUpdate = true;
        }
      });

      // Day / night blend + specular ocean shader
      const earthMat = new THREE.ShaderMaterial({
        uniforms: {
          dayTex:      { value: dayTex },
          nightTex:    { value: nightTex },
          waterTex:    { value: waterTex },
          sunDir:      { value: new THREE.Vector3(5, 2, 4).normalize() },
        },
        vertexShader: `
          varying vec2  vUv;
          varying vec3  vNormal;
          varying vec3  vViewPos;
          void main() {
            vUv      = uv;
            vNormal  = normalize(normalMatrix * normal);
            vViewPos = (modelViewMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D dayTex;
          uniform sampler2D nightTex;
          uniform sampler2D waterTex;
          uniform vec3 sunDir;
          varying vec2  vUv;
          varying vec3  vNormal;
          varying vec3  vViewPos;
          void main() {
            vec3  n         = normalize(vNormal);
            float nDotL     = dot(n, sunDir);
            float blend     = smoothstep(-0.18, 0.38, nDotL);

            vec4  day       = texture2D(dayTex,   vUv);
            vec4  night     = texture2D(nightTex, vUv) * 1.5; // brighten city lights
            float oceanMask = texture2D(waterTex, vUv).r;

            // Phong specular on ocean only
            vec3  viewDir   = normalize(-vViewPos);
            vec3  halfV     = normalize(sunDir + viewDir);
            float spec      = pow(max(dot(n, halfV), 0.0), 80.0)
                              * oceanMask * blend * 0.6;

            vec4 color  = mix(night, day, blend);
            color.rgb  += vec3(spec);
            gl_FragColor = color;
          }
        `,
      });

      const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 72), earthMat);
      globeGroup.remove(fallbackMesh);
      globeGroup.add(earthMesh);

      // Subtle cloud / water layer
      if (waterTex.image) {
        const cloudMesh = new THREE.Mesh(
          new THREE.SphereGeometry(1.007, 72, 72),
          new THREE.MeshPhongMaterial({
            map: waterTex, transparent: true, opacity: 0.22,
            depthWrite: false, blending: THREE.NormalBlending,
          })
        );
        globeGroup.add(cloudMesh);
        // Store ref for slow cloud rotation in tick
        (globeGroup as any).__clouds = cloudMesh;
      }
    });

    // ── Grid Lines ────────────────────────────────────────────────────────
    const gridMat = new THREE.LineBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.055,
    });
    for (let lat = -75; lat <= 75; lat += 15) {
      const pts: THREE.Vector3[] = [];
      for (let lon = 0; lon <= 360; lon += 3) {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = -lon * Math.PI / 180;
        pts.push(new THREE.Vector3(
          1.003 * Math.sin(phi) * Math.cos(theta),
          1.003 * Math.cos(phi),
          1.003 * Math.sin(phi) * Math.sin(theta)
        ));
      }
      globeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }
    for (let lon = 0; lon < 360; lon += 15) {
      const pts: THREE.Vector3[] = [];
      for (let lat = -90; lat <= 90; lat += 3) {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = -lon * Math.PI / 180;
        pts.push(new THREE.Vector3(
          1.003 * Math.sin(phi) * Math.cos(theta),
          1.003 * Math.cos(phi),
          1.003 * Math.sin(phi) * Math.sin(theta)
        ));
      }
      globeGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
    }

    // ── Atmosphere ────────────────────────────────────────────────────────
    const makeAtmo = (color: string, side: THREE.Side, power: number, alpha: number, r: number) =>
      new THREE.ShaderMaterial({
        uniforms: { glowColor: { value: new THREE.Color(color) } },
        vertexShader: `
          varying float vI;
          void main() {
            vec3 n = normalize(normalMatrix * normal);
            vI = pow(1.0 - abs(dot(n, vec3(0,0,1))), ${power.toFixed(1)});
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`,
        fragmentShader: `
          uniform vec3 glowColor;
          varying float vI;
          void main() { gl_FragColor = vec4(glowColor, vI * ${alpha.toFixed(2)}); }`,
        side, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
      });

    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 64), makeAtmo('#4fa3e0', THREE.FrontSide, 2.2, 0.50, 1.08)));
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.25, 64, 64), makeAtmo('#0a2a6e', THREE.BackSide,  3.0, 0.40, 1.25)));

    // ── Coordinate helper ─────────────────────────────────────────────────
    // Negate lon: Three.js sphere UVs wrap eastward in the opposite direction.
    function ll(lat: number, lon: number, r = 1.018): THREE.Vector3 {
      const phi   = (90 - lat) * Math.PI / 180;
      const theta = -lon * Math.PI / 180;
      return new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
    }

    // ── City Markers ──────────────────────────────────────────────────────
    const GOLD = 0xC9A84C;
    const pulsingMats: THREE.MeshBasicMaterial[] = [];

    function addCity(pos: THREE.Vector3) {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.021, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      core.position.copy(pos);
      globeGroup.add(core);

      const matInner = new THREE.MeshBasicMaterial({
        color: GOLD, transparent: true, opacity: 0.55,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 16), matInner);
      inner.position.copy(pos);
      globeGroup.add(inner);
      pulsingMats.push(matInner);

      const matOuter = new THREE.MeshBasicMaterial({
        color: GOLD, transparent: true, opacity: 0.14,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const outer = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), matOuter);
      outer.position.copy(pos);
      globeGroup.add(outer);
      pulsingMats.push(matOuter);
    }

    const luxPos   = ll(49.6, 6.1);
    const lagosPos = ll(6.5,  3.4);
    addCity(luxPos);
    addCity(lagosPos);

    // ── Flight Arc ────────────────────────────────────────────────────────
    const arcPts: THREE.Vector3[] = [];
    const ARC_N = 180;
    for (let i = 0; i <= ARC_N; i++) {
      const t = i / ARC_N;
      const p = new THREE.Vector3()
        .lerpVectors(luxPos.clone().setLength(1), lagosPos.clone().setLength(1), t)
        .normalize()
        .multiplyScalar(1.018 + 0.10 * Math.sin(Math.PI * t));
      arcPts.push(p);
    }
    const arcCurve = new THREE.CatmullRomCurve3(arcPts);

    globeGroup.add(new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, ARC_N, 0.0042, 8, false),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.9 })
    ));
    globeGroup.add(new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, ARC_N, 0.012, 8, false),
      new THREE.MeshBasicMaterial({
        color: 0xe8d090, transparent: true, opacity: 0.18,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    ));

    // ── Animated Plane Dot ────────────────────────────────────────────────
    const planeDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const planeGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 10),
      new THREE.MeshBasicMaterial({
        color: 0xffe08a, transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    globeGroup.add(planeDot);
    globeGroup.add(planeGlow);

    // ── Stars ─────────────────────────────────────────────────────────────
    const mkStars = (n: number, rMin: number, rMax: number, color: number, size: number, opacity: number) => {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        const r = rMin + Math.random() * (rMax - rMin);
        pos[i * 3]     = r * Math.sin(p) * Math.cos(t);
        pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t);
        pos[i * 3 + 2] = r * Math.cos(p);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity, sizeAttenuation: true })));
    };
    mkStars(3200, 9, 24, 0xffffff, 0.036, 0.72);
    mkStars(200,  9, 19, 0xC9A84C, 0.045, 0.55);

    // ── Lighting ──────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x112244, 1.5));
    const sun = new THREE.DirectionalLight(0xfff8e8, 2.2);
    sun.position.set(5, 2, 4);
    scene.add(sun);

    // ── Animation Loop ────────────────────────────────────────────────────
    let planeT = 0;
    let rafId: number;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const time = Date.now() * 0.001;

      // Slow globe rotation
      globeGroup.rotation.y += 0.0015;

      // Slow cloud drift
      const clouds = (globeGroup as any).__clouds as THREE.Mesh | undefined;
      if (clouds) clouds.rotation.y += 0.00008;

      planeT = (planeT + 0.0014) % 1;
      const pp = arcCurve.getPointAt(planeT);
      planeDot.position.copy(pp);
      planeGlow.position.copy(pp);

      const pulse = (Math.sin(time * 2.6) + 1) / 2;
      for (let i = 0; i < pulsingMats.length; i++) {
        pulsingMats[i].opacity = i % 2 === 0
          ? 0.25 + pulse * 0.5
          : 0.05 + pulse * 0.18;
      }

      renderer.render(scene, camera);

      // Project city world positions → screen pixels and emit to parent
      if (onCityPositions) {
        const project = (worldPos: THREE.Vector3) => {
          // worldPos is in globeGroup local space; transform to world space
          const wp = worldPos.clone().applyMatrix4(globeGroup.matrixWorld);
          const ndc = wp.clone().project(camera);
          const rect = mount!.getBoundingClientRect();
          const x = (ndc.x * 0.5 + 0.5) * rect.width;
          const y = (-ndc.y * 0.5 + 0.5) * rect.height;
          // Visible if in front of camera (ndc.z < 1) and z > 0 in camera space
          const camSpace = wp.clone().applyMatrix4(camera.matrixWorldInverse);
          const visible = camSpace.z < 0 && ndc.z < 1;
          return { x, y, visible };
        };
        onCityPositions({ lux: project(luxPos), lagos: project(lagosPos) });
      }
    };
    tick();

    // ── Resize ────────────────────────────────────────────────────────────
    const onResize = () => {
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      if (nw && nh) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
}