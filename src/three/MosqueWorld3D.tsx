import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AppLocationId } from '../types/falakuna';
import {
  createDomeRibTexture,
  createIslamicTileTexture,
  createLabelSprite,
  createLimestoneTexture,
  createTeakWoodTexture,
  detectSoftwareWebGL,
} from './proceduralTextures';

interface MosqueWorld3DProps {
  mode: 'hero' | 'map';
  selectedLocation?: AppLocationId;
  onSelectLocation?: (loc: AppLocationId) => void;
}

interface WaypointDef {
  id: AppLocationId;
  label: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
}

const WAYPOINTS: WaypointDef[] = [
  {
    id: 'masjid',
    label: '1. Halaman Masjid',
    position: [0, 2.2, 10.5],
    cameraOffset: [8, 7, 21],
  },
  {
    id: 'taman',
    label: '2. Taman Ilmu',
    position: [-12, 2.2, 6],
    cameraOffset: [-21, 8, 16],
  },
  {
    id: 'lab',
    label: '3. Lab Geometri',
    position: [12, 2.2, 5.5],
    cameraOffset: [21, 8, 16],
  },
  {
    id: 'musyawarah',
    label: '4. Ruang Musyawarah',
    position: [-11, 2.2, -7.5],
    cameraOffset: [-20, 8, -17],
  },
  {
    id: 'gerbang',
    label: '5. Gerbang Pengetahuan',
    position: [11, 2.2, -7.5],
    cameraOffset: [20, 8, -17],
  },
];

// Reusable math objects outside animation loop
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

export const MosqueWorld3D: React.FC<MosqueWorld3DProps> = ({
  mode,
  selectedLocation,
  onSelectLocation,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef(mode);
  const onSelectRef = useRef(onSelectLocation);
  const selectedLocRef = useRef(selectedLocation);
  const focusTriggerRef = useRef<WaypointDef | null>(null);

  modeRef.current = mode;
  onSelectRef.current = onSelectLocation;
  selectedLocRef.current = selectedLocation;

  useEffect(() => {
    if (selectedLocation) {
      const wp = WAYPOINTS.find((w) => w.id === selectedLocation);
      if (wp) focusTriggerRef.current = wp;
    }
  }, [selectedLocation]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color('#BFE3FA');
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2('#CFE9FA', 0.0095);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.2, 180);
    camera.position.set(17, 10.5, 25);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 9;
    controls.maxDistance = 42;
    controls.target.set(0, 2.5, 0);

    // Warm sun + cool sky/ground fill
    const hemiLight = new THREE.HemisphereLight('#FFF6E3', '#234D3C', 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFE8B6', 2.2);
    sunLight.position.set(22, 32, 18);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -28;
    sunLight.shadow.camera.right = 28;
    sunLight.shadow.camera.top = 28;
    sunLight.shadow.camera.bottom = -28;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#9FE2C7', 0.65);
    rimLight.position.set(-18, 14, -20);
    scene.add(rimLight);

    // Procedural Textures & PBR Materials
    const tileTex = createIslamicTileTexture(renderer, 10, 10);
    const stoneTex = createLimestoneTexture(renderer, 4, 3);
    const woodTex = createTeakWoodTexture(renderer);
    const domeTex = createDomeRibTexture(renderer);

    const matGrass = new THREE.MeshStandardMaterial({
      color: '#2F6F4E',
      roughness: 0.9,
      metalness: 0.02,
    });
    const matTile = new THREE.MeshStandardMaterial({
      map: tileTex,
      roughness: 0.52,
      metalness: 0.06,
    });
    const matStone = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.72,
      metalness: 0.04,
    });
    const matCreamWall = new THREE.MeshStandardMaterial({
      color: '#F6EFE0',
      roughness: 0.65,
      metalness: 0.05,
    });
    const matEmerald = new THREE.MeshStandardMaterial({
      map: domeTex,
      roughness: 0.34,
      metalness: 0.22,
    });
    const matEmeraldSolid = new THREE.MeshStandardMaterial({
      color: '#065F46',
      roughness: 0.42,
      metalness: 0.15,
    });
    const matGold = new THREE.MeshPhysicalMaterial({
      color: '#D4AF37',
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.6,
    });
    const matWood = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.58,
      metalness: 0.05,
    });
    const matWater = new THREE.MeshPhysicalMaterial({
      color: '#0D7D6E',
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    });

    // 1. Extended Ground & Courtyard
    const worldGround = new THREE.Mesh(
      new THREE.CircleGeometry(95, 48),
      matGrass
    );
    worldGround.rotation.x = -Math.PI / 2;
    worldGround.position.y = -0.05;
    worldGround.receiveShadow = true;
    scene.add(worldGround);

    const courtyard = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.18, 28),
      matTile
    );
    courtyard.position.set(0, 0.02, 2);
    courtyard.receiveShadow = true;
    scene.add(courtyard);

    // Stone walkways connecting courtyard to outer pavilions
    const walkwayMain = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.08, 16),
      matStone
    );
    walkwayMain.position.set(0, 0.08, 11);
    walkwayMain.receiveShadow = true;
    scene.add(walkwayMain);

    const walkwayCross = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.08, 2.8),
      matStone
    );
    walkwayCross.position.set(0, 0.08, 5.5);
    walkwayCross.receiveShadow = true;
    scene.add(walkwayCross);

    // 2. Reflecting Pool (Kolam Air Refleksi)
    const poolGroup = new THREE.Group();
    const poolRim = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.28, 8.8), matStone);
    poolRim.position.set(0, 0.14, 10);
    poolRim.receiveShadow = true;
    poolGroup.add(poolRim);

    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 7.8, 16, 16),
      matWater
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.3, 10);
    poolGroup.add(poolWater);
    scene.add(poolGroup);

    // Helper: Golden Crescent Finial (Mustaka)
    function createFinial(scale = 1): THREE.Group {
      const g = new THREE.Group();
      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.14 * scale, 1.1 * scale, 16),
        matGold
      );
      spire.position.y = 0.55 * scale;
      g.add(spire);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.2 * scale, 16, 16),
        matGold
      );
      orb.position.y = 0.55 * scale;
      g.add(orb);

      const crescent = new THREE.Mesh(
        new THREE.TorusGeometry(0.32 * scale, 0.06 * scale, 12, 24, Math.PI * 1.4),
        matGold
      );
      crescent.position.y = 1.32 * scale;
      crescent.rotation.z = Math.PI * 0.25;
      g.add(crescent);
      return g;
    }

    // 3. Main Mosque Structure (Composite 10+ Parts)
    const mosqueGroup = new THREE.Group();
    mosqueGroup.position.set(0, 0.1, -3.8);

    // Plinth base
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.6, 12.6), matStone);
    plinth.position.y = 0.3;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    mosqueGroup.add(plinth);

    // Main prayer hall body
    const hall = new THREE.Mesh(new THREE.BoxGeometry(13.4, 5.2, 10.4), matCreamWall);
    hall.position.y = 3.2;
    hall.castShadow = true;
    hall.receiveShadow = true;
    mosqueGroup.add(hall);

    // Emerald parapet frieze
    const frieze = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.55, 10.8), matEmeraldSolid);
    frieze.position.y = 5.95;
    mosqueGroup.add(frieze);

    // Extruded Pointed Islamic Arch Portal (Mihrab / Entrance)
    const archShape = new THREE.Shape();
    archShape.moveTo(-1.8, 0);
    archShape.lineTo(1.8, 0);
    archShape.lineTo(1.8, 4.4);
    archShape.lineTo(-1.8, 4.4);
    archShape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-1.1, 0);
    hole.lineTo(-1.1, 2.3);
    hole.quadraticCurveTo(-1.05, 3.45, 0, 3.85);
    hole.quadraticCurveTo(1.05, 3.45, 1.1, 2.3);
    hole.lineTo(1.1, 0);
    hole.closePath();
    archShape.holes.push(hole);

    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 0.85,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    const portal = new THREE.Mesh(archGeo, matStone);
    portal.position.set(0, 0.6, 5.1);
    portal.castShadow = true;
    mosqueGroup.add(portal);

    // Side arched colonnade pillars
    for (let x of [-4.6, -2.9, 2.9, 4.6]) {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 4.2, 16),
        matStone
      );
      col.position.set(x, 2.7, 5.4);
      col.castShadow = true;
      mosqueGroup.add(col);
    }

    // Cylindrical Drum + Main Hemispherical Dome (Kubah Setengah Bola)
    const domeDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 3.95, 1.4, 32),
      matCreamWall
    );
    domeDrum.position.y = 6.9;
    domeDrum.castShadow = true;
    mosqueGroup.add(domeDrum);

    const domeRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.85, 0.16, 12, 48),
      matGold
    );
    domeRing.rotation.x = Math.PI / 2;
    domeRing.position.y = 7.6;
    mosqueGroup.add(domeRing);

    const mainDome = new THREE.Mesh(
      new THREE.SphereGeometry(3.78, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      matEmerald
    );
    mainDome.position.y = 7.6;
    mainDome.castShadow = true;
    mosqueGroup.add(mainDome);

    const mainFinial = createFinial(1.3);
    mainFinial.position.y = 11.35;
    mosqueGroup.add(mainFinial);

    // 4. Twin Minarets (Tabung + Kerucut gabungan!)
    function createMinaret(x: number, z: number) {
      const m = new THREE.Group();
      m.position.set(x, 0, z);

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.4, 2.2), matStone);
      base.position.y = 1.2;
      base.castShadow = true;
      m.add(base);

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.82, 0.96, 8.8, 24),
        matCreamWall
      );
      shaft.position.y = 6.8;
      shaft.castShadow = true;
      m.add(shaft);

      const balcony = new THREE.Mesh(
        new THREE.CylinderGeometry(1.22, 0.92, 0.75, 24),
        matEmeraldSolid
      );
      balcony.position.y = 11.2;
      m.add(balcony);

      const balconyGold = new THREE.Mesh(
        new THREE.TorusGeometry(1.22, 0.08, 10, 32),
        matGold
      );
      balconyGold.rotation.x = Math.PI / 2;
      balconyGold.position.y = 11.55;
      m.add(balconyGold);

      const upperShaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.7, 2.2, 20),
        matCreamWall
      );
      upperShaft.position.y = 12.6;
      m.add(upperShaft);

      const spire = new THREE.Mesh(
        new THREE.ConeGeometry(0.75, 2.6, 24),
        matEmerald
      );
      spire.position.y = 15.0;
      spire.castShadow = true;
      m.add(spire);

      const fin = createFinial(0.85);
      fin.position.y = 16.25;
      m.add(fin);

      return m;
    }

    mosqueGroup.add(createMinaret(-7.8, 3.8));
    mosqueGroup.add(createMinaret(7.8, 3.8));
    scene.add(mosqueGroup);

    // 5. Courtyard Beduk Pavilion (Tabung Beduk nyata di serambi)
    const bedukPavilion = new THREE.Group();
    bedukPavilion.position.set(5.4, 0.1, 6.4);
    const pavBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 2.2), matStone);
    pavBase.position.y = 0.12;
    bedukPavilion.add(pavBase);

    const bedukBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 1.5, 24),
      matWood
    );
    bedukBody.rotation.z = Math.PI / 2;
    bedukBody.position.y = 1.1;
    bedukBody.castShadow = true;
    bedukPavilion.add(bedukBody);

    for (const dx of [-0.76, 0.76]) {
      const cap = new THREE.Mesh(
        new THREE.CircleGeometry(0.56, 24),
        matCreamWall
      );
      cap.position.set(dx, 1.1, 0);
      cap.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
      bedukPavilion.add(cap);
    }
    scene.add(bedukPavilion);

    // 6. Taman Ilmu Gazebo & Lab Geometri Pavilion
    function createGardenPavilion(x: number, z: number, roofType: 'dome' | 'cone') {
      const g = new THREE.Group();
      g.position.set(x, 0.1, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.35, 8), matStone);
      base.position.y = 0.17;
      base.receiveShadow = true;
      g.add(base);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 2.8, 12), matCreamWall);
        p.position.set(Math.cos(a) * 2.1, 1.55, Math.sin(a) * 2.1);
        p.castShadow = true;
        g.add(p);
      }

      if (roofType === 'dome') {
        const roof = new THREE.Mesh(
          new THREE.SphereGeometry(2.35, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
          matEmerald
        );
        roof.position.y = 2.9;
        roof.castShadow = true;
        g.add(roof);
      } else {
        const roof = new THREE.Mesh(
          new THREE.ConeGeometry(2.55, 2.3, 24),
          matEmerald
        );
        roof.position.y = 4.05;
        roof.castShadow = true;
        g.add(roof);
      }
      return g;
    }

    scene.add(createGardenPavilion(-12, 6, 'dome'));
    scene.add(createGardenPavilion(12, 5.5, 'cone'));
    scene.add(createGardenPavilion(-11, -7.5, 'dome'));
    scene.add(createGardenPavilion(11, -7.5, 'cone'));

    // 7. Instanced Cypress & Stylized Trees
    const treePositions: [number, number, number][] = [
      [-16, 0, 12], [-18, 0, 2], [-17, 0, -5], [-15, 0, -14],
      [16, 0, 11], [18, 0, 1], [17, 0, -6], [15, 0, -14],
      [-9, 0, 15], [9, 0, 15], [-6, 0, -15], [6, 0, -15],
      [-22, 0, 8], [22, 0, 8], [-21, 0, -10], [21, 0, -10],
      [-24, 0, -1], [24, 0, -1], [0, 0, -18], [-12, 0, 17], [12, 0, 17],
    ];

    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.28, 2.0, 10);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#5A3A22', roughness: 0.9 });
    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);

    const crownGeo = new THREE.ConeGeometry(1.15, 4.4, 12);
    const crownMat = new THREE.MeshStandardMaterial({ color: '#1F5E3F', roughness: 0.85 });
    const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    crownInst.castShadow = !isSoftwareGl;

    const dummy = new THREE.Object3D();
    const colorTmp = new THREE.Color();
    treePositions.forEach(([x, y, z], i) => {
      const s = 0.85 + ((i * 37) % 10) * 0.04;
      dummy.position.set(x, y + 1.0 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 3.6 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i, dummy.matrix);

      colorTmp.setHSL(0.4 + ((i * 7) % 5) * 0.01, 0.52, 0.24 + ((i * 11) % 4) * 0.03);
      crownInst.setColorAt(i, colorTmp);
    });
    trunkInst.instanceMatrix.needsUpdate = true;
    crownInst.instanceMatrix.needsUpdate = true;
    if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
    trunkInst.computeBoundingSphere();
    crownInst.computeBoundingSphere();
    scene.add(trunkInst);
    scene.add(crownInst);

    // 8. Interactive 3D Location Waypoints (Map Mode)
    const waypointGroup = new THREE.Group();
    const beaconMeshes: THREE.Mesh[] = [];

    WAYPOINTS.forEach((wp) => {
      const holder = new THREE.Group();
      holder.position.set(wp.position[0], wp.position[1], wp.position[2]);

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.72, 0),
        matGold
      );
      beacon.position.y = 3.2;
      beacon.userData.locationId = wp.id;
      holder.add(beacon);
      beaconMeshes.push(beacon);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.05, 0.06, 10, 32),
        matGold
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 2.1;
      ring.userData.locationId = wp.id;
      holder.add(ring);

      const label = createLabelSprite(wp.label);
      label.position.set(0, 4.6, 0);
      label.userData.locationId = wp.id;
      holder.add(label);

      waypointGroup.add(holder);
    });
    scene.add(waypointGroup);

    // Click raycasting for 3D waypoints
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      focusTriggerRef.current = null; // Stop scripted flight when user drags
    };

    const onPointerUp = (e: PointerEvent) => {
      if (modeRef.current !== 'map') return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(waypointGroup.children, true);
      if (hits.length > 0) {
        const locId = hits[0].object.userData.locationId as AppLocationId | undefined;
        if (locId && onSelectRef.current) {
          onSelectRef.current(locId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Animation loop with software-WebGL pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      waypointGroup.visible = modeRef.current === 'map';

      // Gentle beacon rotation & bobbing
      beaconMeshes.forEach((b, idx) => {
        b.rotation.y += dt * 1.1;
        b.position.y = 3.2 + Math.sin(elapsed * 2.2 + idx) * 0.22;
      });

      // Subtle reflecting pool wave
      poolWater.position.y = 0.29 + Math.sin(elapsed * 1.4) * 0.012;

      if (modeRef.current === 'hero') {
        const orbitAngle = elapsed * 0.11;
        _camTargetPos.set(
          Math.sin(orbitAngle) * 26,
          9.8 + Math.sin(elapsed * 0.25) * 1.2,
          Math.cos(orbitAngle) * 26
        );
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 2.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 2.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 2.2, dt);
        _lookTarget.set(0, 3.6, 0);
        controls.target.lerp(_lookTarget, 1 - Math.exp(-3 * dt));
      } else if (focusTriggerRef.current) {
        const wp = focusTriggerRef.current;
        _camTargetPos.set(wp.cameraOffset[0], wp.cameraOffset[1], wp.cameraOffset[2]);
        _lookTarget.set(wp.position[0], wp.position[1] + 1.4, wp.position[2]);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, dt);
        controls.target.lerp(_lookTarget, 1 - Math.exp(-3.2 * dt));
        if (camera.position.distanceTo(_camTargetPos) < 0.25) {
          focusTriggerRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative select-none"
      aria-label="Lingkungan 3D Kompleks Masjid Falakuna"
    />
  );
};
