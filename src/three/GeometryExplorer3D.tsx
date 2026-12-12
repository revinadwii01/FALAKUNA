import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ShapeType, SolidPartId } from '../types/falakuna';
import {
  createBambooWeaveTexture,
  createContactShadowTexture,
  createDomeRibTexture,
  createDrumheadTexture,
  createLabelSprite,
  createTeakWoodTexture,
  detectSoftwareWebGL,
} from './proceduralTextures';
import { audioEngine } from '../utils/audioEngine';

export interface GeometryExplorerProps {
  shape: ShapeType;
  radiusParam: number;
  heightParam: number;
  explodeAmount: number; // 0 to 1
  showNet: boolean;
  showCrossSection: boolean;
  showDimensions: boolean;
  compareFullSphere?: boolean;
  highlightedPart?: SolidPartId | null;
  onPartClick?: (partId: SolidPartId, label: string) => void;
  resetCameraNonce?: number;
}

const _rayMouse = new THREE.Vector2();

export const GeometryExplorer3D: React.FC<GeometryExplorerProps> = ({
  shape,
  radiusParam,
  heightParam,
  explodeAmount,
  showNet,
  showCrossSection,
  showDimensions,
  compareFullSphere = false,
  highlightedPart = null,
  onPartClick,
  resetCameraNonce = 0,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    shape,
    radiusParam,
    heightParam,
    explodeAmount,
    showNet,
    showCrossSection,
    showDimensions,
    compareFullSphere,
    highlightedPart,
  });
  const onPartClickRef = useRef(onPartClick);
  const rebuildTriggerRef = useRef<() => void>(() => {});
  const resetCamTriggerRef = useRef<() => void>(() => {});

  propsRef.current = {
    shape,
    radiusParam,
    heightParam,
    explodeAmount,
    showNet,
    showCrossSection,
    showDimensions,
    compareFullSphere,
    highlightedPart,
  };
  onPartClickRef.current = onPartClick;

  useEffect(() => {
    rebuildTriggerRef.current();
  }, [shape, radiusParam, heightParam, showCrossSection, showDimensions, compareFullSphere]);

  useEffect(() => {
    resetCamTriggerRef.current();
  }, [resetCameraNonce, shape]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F5EFE2');
    scene.fog = new THREE.Fog('#F5EFE2', 18, 42);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(5.2, 3.8, 6.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 16;
    controls.target.set(0, 1.0, 0);

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight('#FFF8EC', '#274E3E', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFE7B8', 2.0);
    keyLight.position.set(7, 11, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#86E0BE', 0.7);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // Ground Pedestal & Soft Contact Shadow
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 7.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.02;
    scene.add(shadowPlane);

    const floorGrid = new THREE.GridHelper(12, 18, '#B89B5E', '#DDD2BC');
    floorGrid.position.y = -0.03;
    scene.add(floorGrid);

    // Procedural Textures
    const woodTex = createTeakWoodTexture(renderer);
    const hideTex = createDrumheadTexture(renderer);
    const domeTex = createDomeRibTexture(renderer);
    const bambooTex = createBambooWeaveTexture(renderer);

    // Shared materials (cloned per part when highlighting)
    const createMatWood = () =>
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.56,
        metalness: 0.06,
        side: THREE.DoubleSide,
      });
    const createMatHide = () =>
      new THREE.MeshStandardMaterial({
        map: hideTex,
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
    const createMatDome = () =>
      new THREE.MeshStandardMaterial({
        map: domeTex,
        roughness: 0.34,
        metalness: 0.24,
        side: THREE.DoubleSide,
      });
    const createMatBamboo = () =>
      new THREE.MeshStandardMaterial({
        map: bambooTex,
        roughness: 0.74,
        metalness: 0.03,
        side: THREE.DoubleSide,
      });
    const createMatGold = () =>
      new THREE.MeshPhysicalMaterial({
        color: '#D4AF37',
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.6,
      });
    const createMatStone = () =>
      new THREE.MeshStandardMaterial({
        color: '#EAE0CE',
        roughness: 0.7,
        metalness: 0.05,
        side: THREE.DoubleSide,
      });
    const createMatSlice = () =>
      new THREE.MeshStandardMaterial({
        color: '#059669',
        emissive: '#064E3B',
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.55,
        roughness: 0.25,
        side: THREE.DoubleSide,
      });

    // Dynamic subject container
    const subjectRoot = new THREE.Group();
    scene.add(subjectRoot);

    // Animated state variables
    let currentExplode = 0;
    let currentNet = 0;

    // References to animated parts
    interface AnimHandles {
      shape: ShapeType;
      R: number;
      H: number;
      // Cylinder unroll
      cylSheetGeo?: THREE.BufferGeometry;
      cylBasePos?: Float32Array;
      cylSegU?: number;
      cylSegV?: number;
      cylCapTop?: THREE.Group;
      cylCapBot?: THREE.Group;
      cylStand?: THREE.Group;
      // Cone unroll
      coneSheetGeo?: THREE.BufferGeometry;
      coneSegU?: number;
      coneSegV?: number;
      coneCapBase?: THREE.Group;
      coneApex?: THREE.Group;
      // Explode targets
      explodeItems: { obj: THREE.Object3D; basePos: THREE.Vector3; offset: THREE.Vector3 }[];
      clickableMeshes: THREE.Mesh[];
      hoverOrSelectTarget?: SolidPartId | null;
    }

    let handles: AnimHandles = {
      shape: propsRef.current.shape,
      R: 1,
      H: 2,
      explodeItems: [],
      clickableMeshes: [],
    };

    function clearSubject() {
      while (subjectRoot.children.length > 0) {
        const child = subjectRoot.children[0];
        child.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
            else m.material?.dispose();
          }
          if ((obj as THREE.Sprite).isSprite) {
            const s = obj as THREE.Sprite;
            s.material.map?.dispose();
            s.material.dispose();
          }
        });
        subjectRoot.remove(child);
      }
    }

    function registerPart(mesh: THREE.Mesh, partId: SolidPartId, label: string) {
      mesh.userData.partId = partId;
      mesh.userData.partLabel = label;
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = true;
      handles.clickableMeshes.push(mesh);
    }

    function addDimensionLine(
      parent: THREE.Group,
      start: THREE.Vector3,
      end: THREE.Vector3,
      labelText: string,
      color = '#C59B27',
      labelOffset = new THREE.Vector3(0, 0.25, 0)
    ) {
      const geo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const mat = new THREE.LineBasicMaterial({ color });
      const line = new THREE.Line(geo, mat);
      parent.add(line);

      // End spheres
      const dotGeo = new THREE.SphereGeometry(0.055, 10, 10);
      const dotMat = new THREE.MeshBasicMaterial({ color });
      const d1 = new THREE.Mesh(dotGeo, dotMat);
      d1.position.copy(start);
      const d2 = new THREE.Mesh(dotGeo, dotMat);
      d2.position.copy(end);
      parent.add(d1, d2);

      const sprite = createLabelSprite(labelText, '#043927', '#FAF7F0', color);
      sprite.scale.set(1.6, 0.42, 1);
      sprite.position.copy(start).add(end).multiplyScalar(0.5).add(labelOffset);
      parent.add(sprite);
    }

    function updateCylinderUnroll(t: number) {
      if (!handles.cylSheetGeo || handles.cylSegU === undefined || handles.cylSegV === undefined) return;
      const pos = handles.cylSheetGeo.attributes.position as THREE.BufferAttribute;
      const segU = handles.cylSegU;
      const segV = handles.cylSegV;
      const R = handles.R;
      const H = handles.H;

      // Morph smoothly from cylinder (t=0) to flat rectangle (t=1)
      // Angle sweep shrinks from 2*PI to near-zero curvature, or keep arc length 2*PI*R constant!
      const theta = THREE.MathUtils.lerp(Math.PI * 2, 0.001, t);
      const effRadius = (Math.PI * 2 * R) / theta;

      let idx = 0;
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV;
        const y = (v - 0.5) * H;
        for (let iu = 0; iu <= segU; iu++) {
          const u = iu / segU; // 0..1
          const angle = (u - 0.5) * theta;
          const x = Math.sin(angle) * effRadius;
          const z = effRadius - Math.cos(angle) * effRadius - R * (1 - t);
          pos.setXYZ(idx, x, y, z);
          idx++;
        }
      }
      pos.needsUpdate = true;
      handles.cylSheetGeo.computeVertexNormals();

      if (handles.cylCapTop && handles.cylCapBot) {
        // Hinge caps open smoothly when unfolding net
        handles.cylCapTop.position.set(0, H / 2 + t * R, -R * (1 - t) + t * 0.02);
        handles.cylCapTop.rotation.x = THREE.MathUtils.lerp(-Math.PI / 2, 0, t);

        handles.cylCapBot.position.set(0, -H / 2 - t * R, -R * (1 - t) + t * 0.02);
        handles.cylCapBot.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, 0, t);
      }
      if (handles.cylStand) {
        handles.cylStand.visible = t < 0.25;
      }
    }

    function updateConeUnroll(t: number) {
      if (!handles.coneSheetGeo || handles.coneSegU === undefined || handles.coneSegV === undefined) return;
      const pos = handles.coneSheetGeo.attributes.position as THREE.BufferAttribute;
      const segU = handles.coneSegU;
      const segV = handles.coneSegV;
      const R = handles.R;
      const H = handles.H;
      const S = Math.sqrt(R * R + H * H);
      // Sector angle when flat = 2*PI*R / S
      const flatSectorAngle = (Math.PI * 2 * R) / S;

      let idx = 0;
      for (let iv = 0; iv <= segV; iv++) {
        const v = iv / segV; // 0 = apex, 1 = rim
        const slantDist = v * S;
        for (let iu = 0; iu <= segU; iu++) {
          const u = iu / segU; // 0..1

          // 3D cone coordinates
          const phi3d = u * Math.PI * 2;
          const x3d = v * R * Math.sin(phi3d);
          const y3d = H * (1 - v);
          const z3d = v * R * Math.cos(phi3d);

          // Unrolled 2D sector in XY plane (apex near top, curving down)
          const phiFlat = (u - 0.5) * flatSectorAngle;
          const xFlat = slantDist * Math.sin(phiFlat);
          const yFlat = H - slantDist * Math.cos(phiFlat) + 0.4;
          const zFlat = 0;

          const x = THREE.MathUtils.lerp(x3d, xFlat, t);
          const y = THREE.MathUtils.lerp(y3d, yFlat, t);
          const z = THREE.MathUtils.lerp(z3d, zFlat, t);
          pos.setXYZ(idx, x, y, z);
          idx++;
        }
      }
      pos.needsUpdate = true;
      handles.coneSheetGeo.computeVertexNormals();

      if (handles.coneCapBase) {
        handles.coneCapBase.position.set(0, THREE.MathUtils.lerp(0, H - S - R + 0.4, t), 0);
        handles.coneCapBase.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, 0, t);
      }
      if (handles.coneApex) {
        handles.coneApex.visible = t < 0.2;
      }
    }

    function buildSubject() {
      clearSubject();
      const {
        shape: curShape,
        radiusParam: rVal,
        heightParam: hVal,
        showCrossSection: cross,
        showDimensions: dims,
        compareFullSphere: fullSphere,
      } = propsRef.current;

      // Normalize display scale so sliders feel responsive inside the viewport
      const R =
        curShape === 'tabung'
          ? THREE.MathUtils.clamp(rVal / 35, 0.65, 1.55)
          : curShape === 'setengah_bola'
            ? THREE.MathUtils.clamp(rVal / 5.5, 0.85, 1.75)
            : THREE.MathUtils.clamp(rVal / 7, 0.75, 1.55);

      const H =
        curShape === 'tabung'
          ? THREE.MathUtils.clamp(hVal / 42, 1.2, 3.0)
          : curShape === 'kerucut'
            ? THREE.MathUtils.clamp(hVal / 10, 1.4, 3.2)
            : THREE.MathUtils.clamp(hVal / 5, 1.4, 2.8);

      handles = {
        shape: curShape,
        R,
        H,
        explodeItems: [],
        clickableMeshes: [],
      };

      const group = new THREE.Group();
      subjectRoot.add(group);

      if (curShape === 'tabung') {
        // Beduk Masjid (upright or slight cradle; upright makes net & height super intuitive, with timber stand cradle!)
        const bedukHolder = new THREE.Group();
        bedukHolder.position.y = H / 2 + 0.42;
        group.add(bedukHolder);

        const segU = 40;
        const segV = 8;
        const sheetGeo = new THREE.BufferGeometry();
        const verts = new Float32Array((segU + 1) * (segV + 1) * 3);
        const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
        const indices: number[] = [];

        let uvIdx = 0;
        for (let iv = 0; iv <= segV; iv++) {
          for (let iu = 0; iu <= segU; iu++) {
            uvs[uvIdx++] = iu / segU;
            uvs[uvIdx++] = iv / segV;
          }
        }
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * (segU + 1) + iu;
            const b = a + 1;
            const c = a + (segU + 1);
            const d = c + 1;
            indices.push(a, b, d, a, d, c);
          }
        }
        sheetGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        sheetGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        sheetGeo.setIndex(indices);

        const sheetMesh = new THREE.Mesh(sheetGeo, createMatWood());
        registerPart(sheetMesh, 'selimut', 'Selimut Tabung (Badan Kayu Beduk)');
        bedukHolder.add(sheetMesh);

        handles.cylSheetGeo = sheetGeo;
        handles.cylSegU = segU;
        handles.cylSegV = segV;

        // Top Cap (Tutup)
        const topGroup = new THREE.Group();
        const topDisc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), createMatHide());
        registerPart(topDisc, 'tutup', 'Tutup Tabung (Kulit Beduk Atas)');
        const topRing = new THREE.Mesh(new THREE.TorusGeometry(R, 0.045, 10, 40), createMatGold());
        topGroup.add(topDisc, topRing);
        bedukHolder.add(topGroup);
        handles.cylCapTop = topGroup;

        // Bottom Cap (Alas)
        const botGroup = new THREE.Group();
        const botDisc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), createMatHide());
        registerPart(botDisc, 'alas', 'Alas Tabung (Kulit Beduk Bawah)');
        const botRing = new THREE.Mesh(new THREE.TorusGeometry(R, 0.045, 10, 40), createMatGold());
        botGroup.add(botDisc, botRing);
        bedukHolder.add(botGroup);
        handles.cylCapBot = botGroup;

        // Timber Stand Base
        const standGroup = new THREE.Group();
        const standBase = new THREE.Mesh(
          new THREE.BoxGeometry(R * 2.3, 0.18, R * 2.3),
          createMatWood()
        );
        standBase.position.y = 0.09;
        standGroup.add(standBase);
        for (const sx of [-R * 0.9, R * 0.9]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, R * 1.4), createMatWood());
          post.position.set(sx, 0.28, 0);
          standGroup.add(post);
        }
        group.add(standGroup);
        handles.cylStand = standGroup;

        handles.explodeItems.push(
          { obj: topGroup, basePos: new THREE.Vector3(0, H / 2, 0), offset: new THREE.Vector3(0, 0.85, 0) },
          { obj: botGroup, basePos: new THREE.Vector3(0, -H / 2, 0), offset: new THREE.Vector3(0, -0.55, 0) },
          { obj: standGroup, basePos: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, -0.45, 0) }
        );

        if (cross) {
          const slicePlane = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, H), createMatSlice());
          slicePlane.position.y = 0;
          registerPart(slicePlane, 'penampang', 'Penampang Aksial (Persegi Panjang 2r × t)');
          bedukHolder.add(slicePlane);
        }

        if (dims) {
          const dimGroup = new THREE.Group();
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, H / 2 + 0.08, 0),
            new THREE.Vector3(R, H / 2 + 0.08, 0),
            `r = ${rVal} cm`,
            '#C59B27',
            new THREE.Vector3(0, 0.35, 0)
          );
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(R + 0.4, -H / 2, 0),
            new THREE.Vector3(R + 0.4, H / 2, 0),
            `t = ${hVal} cm`,
            '#059669',
            new THREE.Vector3(0.95, 0, 0)
          );
          bedukHolder.add(dimGroup);
        }

        updateCylinderUnroll(0);
      } else if (curShape === 'setengah_bola') {
        const domeHolder = new THREE.Group();
        domeHolder.position.y = fullSphere ? R + 0.35 : 0.45;
        group.add(domeHolder);

        // Upper Hemisphere (Kubah Masjid)
        const upperDome = new THREE.Mesh(
          new THREE.SphereGeometry(R, 42, 24, 0, Math.PI * 2, 0, Math.PI / 2),
          createMatDome()
        );
        registerPart(upperDome, 'kubah_luar', 'Kulit Luar Kubah (Setengah Bola = 2πr²)');
        domeHolder.add(upperDome);

        const collar = new THREE.Mesh(new THREE.TorusGeometry(R, 0.055, 12, 48), createMatGold());
        collar.rotation.x = Math.PI / 2;
        domeHolder.add(collar);

        // Finial Mustaka on top
        const finial = new THREE.Group();
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 16), createMatGold());
        spire.position.y = R + 0.25;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), createMatGold());
        orb.position.y = R + 0.22;
        finial.add(spire, orb);
        domeHolder.add(finial);

        // Equatorial Cross-section Disk
        const equatDisk = new THREE.Mesh(new THREE.CircleGeometry(R, 42), createMatSlice());
        equatDisk.rotation.x = -Math.PI / 2;
        equatDisk.visible = cross || propsRef.current.explodeAmount > 0.1 || !fullSphere;
        registerPart(equatDisk, 'penampang', 'Bidang Penampang Lingkaran (πr²)');
        domeHolder.add(equatDisk);

        handles.explodeItems.push(
          { obj: upperDome, basePos: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, 0.75, 0) },
          { obj: finial, basePos: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, 1.25, 0) }
        );

        if (fullSphere) {
          const lowerDome = new THREE.Mesh(
            new THREE.SphereGeometry(R, 42, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
            createMatDome()
          );
          registerPart(lowerDome, 'alas', 'Belahan Bola Bawah (Perbandingan Bola Utuh 4πr²)');
          domeHolder.add(lowerDome);
          handles.explodeItems.push({
            obj: lowerDome,
            basePos: new THREE.Vector3(0, 0, 0),
            offset: new THREE.Vector3(0, -0.55, 0),
          });
        }

        if (dims) {
          const dimGroup = new THREE.Group();
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, 0.06, 0),
            new THREE.Vector3(R, 0.06, 0),
            `r = ${rVal} m`,
            '#C59B27',
            new THREE.Vector3(0, 0.35, 0)
          );
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(-R, -0.15, R + 0.25),
            new THREE.Vector3(R, -0.15, R + 0.25),
            `d = ${rVal * 2} m`,
            '#059669',
            new THREE.Vector3(0, -0.35, 0)
          );
          domeHolder.add(dimGroup);
        }
      } else if (curShape === 'kerucut') {
        const coneHolder = new THREE.Group();
        coneHolder.position.y = 0.25;
        group.add(coneHolder);

        const segU = 40;
        const segV = 12;
        const sheetGeo = new THREE.BufferGeometry();
        const verts = new Float32Array((segU + 1) * (segV + 1) * 3);
        const uvs = new Float32Array((segU + 1) * (segV + 1) * 2);
        const indices: number[] = [];

        let uvIdx = 0;
        for (let iv = 0; iv <= segV; iv++) {
          for (let iu = 0; iu <= segU; iu++) {
            uvs[uvIdx++] = iu / segU;
            uvs[uvIdx++] = iv / segV;
          }
        }
        for (let iv = 0; iv < segV; iv++) {
          for (let iu = 0; iu < segU; iu++) {
            const a = iv * (segU + 1) + iu;
            const b = a + 1;
            const c = a + (segU + 1);
            const d = c + 1;
            indices.push(a, c, d, a, d, b);
          }
        }
        sheetGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
        sheetGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        sheetGeo.setIndex(indices);

        const coneMesh = new THREE.Mesh(sheetGeo, createMatBamboo());
        registerPart(coneMesh, 'selimut', 'Selimut Kerucut (πrs)');
        coneHolder.add(coneMesh);
        handles.coneSheetGeo = sheetGeo;
        handles.coneSegU = segU;
        handles.coneSegV = segV;

        const baseGroup = new THREE.Group();
        const baseDisc = new THREE.Mesh(new THREE.CircleGeometry(R, 40), createMatStone());
        registerPart(baseDisc, 'alas', 'Alas Kerucut (Lingkaran πr²)');
        const baseRing = new THREE.Mesh(new THREE.TorusGeometry(R, 0.04, 10, 40), createMatGold());
        baseGroup.add(baseDisc, baseRing);
        coneHolder.add(baseGroup);
        handles.coneCapBase = baseGroup;

        const apexGroup = new THREE.Group();
        const apexOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), createMatGold());
        apexOrb.position.y = H + 0.06;
        registerPart(apexOrb, 'puncak', 'Titik Puncak Kerucut');
        apexGroup.add(apexOrb);
        coneHolder.add(apexGroup);
        handles.coneApex = apexGroup;

        handles.explodeItems.push(
          { obj: baseGroup, basePos: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, -0.55, 0) },
          { obj: apexGroup, basePos: new THREE.Vector3(0, 0, 0), offset: new THREE.Vector3(0, 0.45, 0) }
        );

        if (cross) {
          const triShape = new THREE.Shape();
          triShape.moveTo(-R, 0);
          triShape.lineTo(R, 0);
          triShape.lineTo(0, H);
          triShape.closePath();
          const triMesh = new THREE.Mesh(new THREE.ShapeGeometry(triShape), createMatSlice());
          registerPart(triMesh, 'penampang', 'Penampang Segitiga (r, t, s)');
          coneHolder.add(triMesh);
        }

        if (dims) {
          const sVal = Math.round(Math.sqrt(rVal * rVal + hVal * hVal) * 10) / 10;
          const dimGroup = new THREE.Group();
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, 0.04, 0),
            new THREE.Vector3(R, 0.04, 0),
            `r = ${rVal} cm`,
            '#C59B27',
            new THREE.Vector3(0, -0.3, 0.25)
          );
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0, H, 0),
            `t = ${hVal} cm`,
            '#059669',
            new THREE.Vector3(-0.9, 0, 0)
          );
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, H, 0.05),
            new THREE.Vector3(R, 0, 0.05),
            `s ≈ ${sVal} cm`,
            '#B45309',
            new THREE.Vector3(0.95, 0.1, 0)
          );
          coneHolder.add(dimGroup);
        }

        updateConeUnroll(0);
      } else {
        // GABUNGAN: Menara Tabung + Kubah Setengah Bola + Menara Kerucut Mini
        const compHolder = new THREE.Group();
        compHolder.position.y = 0.2;
        group.add(compHolder);

        const bodyH = H * 1.05;
        const bodyCyl = new THREE.Mesh(
          new THREE.CylinderGeometry(R, R, bodyH, 36, 1, false),
          createMatStone()
        );
        bodyCyl.position.y = bodyH / 2;
        registerPart(bodyCyl, 'menara_tabung', 'Badan Menara Utama (Tabung 2πrt)');
        compHolder.add(bodyCyl);

        const domeCap = new THREE.Mesh(
          new THREE.SphereGeometry(R, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2),
          createMatDome()
        );
        domeCap.position.y = bodyH;
        registerPart(domeCap, 'kubah_atas', 'Kubah Atas (Setengah Bola 2πr²)');
        compHolder.add(domeCap);

        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 16), createMatGold());
        finial.position.y = bodyH + R + 0.2;
        compHolder.add(finial);

        // Flanking Minaret Spire (Tabung + Kerucut)
        const sideX = R + 1.15;
        const sideR = R * 0.48;
        const sideCylH = bodyH * 0.88;
        const sideCyl = new THREE.Mesh(
          new THREE.CylinderGeometry(sideR, sideR, sideCylH, 24),
          createMatStone()
        );
        sideCyl.position.set(sideX, sideCylH / 2, 0);
        registerPart(sideCyl, 'badan_masjid', 'Tiang Menara Samping (Tabung)');
        compHolder.add(sideCyl);

        const sideConeH = sideR * 2.9;
        const sideCone = new THREE.Mesh(
          new THREE.ConeGeometry(sideR * 1.18, sideConeH, 24),
          createMatDome()
        );
        sideCone.position.set(sideX, sideCylH + sideConeH / 2, 0);
        registerPart(sideCone, 'menara_kerucut', 'Atap Puncak Menara (Kerucut)');
        compHolder.add(sideCone);

        const sideFinial = new THREE.Mesh(
          new THREE.ConeGeometry(0.06, 0.32, 12),
          createMatGold()
        );
        sideFinial.position.set(sideX, sideCylH + sideConeH + 0.14, 0);
        compHolder.add(sideFinial);

        handles.explodeItems.push(
          { obj: domeCap, basePos: new THREE.Vector3(0, bodyH, 0), offset: new THREE.Vector3(0, 0.85, 0) },
          { obj: finial, basePos: new THREE.Vector3(0, bodyH + R + 0.2, 0), offset: new THREE.Vector3(0, 0.85, 0) },
          { obj: sideCone, basePos: new THREE.Vector3(sideX, sideCylH + sideConeH / 2, 0), offset: new THREE.Vector3(0, 0.75, 0) },
          { obj: sideFinial, basePos: new THREE.Vector3(sideX, sideCylH + sideConeH + 0.14, 0), offset: new THREE.Vector3(0, 0.75, 0) }
        );

        if (cross) {
          const seamRing = new THREE.Mesh(new THREE.CircleGeometry(R, 36), createMatSlice());
          seamRing.rotation.x = -Math.PI / 2;
          seamRing.position.y = bodyH + 0.02;
          registerPart(seamRing, 'penampang', 'Bidang Berimpit Tersembunyi (Tidak Dihitung)');
          compHolder.add(seamRing);
        }

        if (dims) {
          const dimGroup = new THREE.Group();
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(0, bodyH + 0.04, 0),
            new THREE.Vector3(R, bodyH + 0.04, 0),
            `r = ${rVal} m`,
            '#C59B27',
            new THREE.Vector3(0, 0.35, 0.3)
          );
          addDimensionLine(
            dimGroup,
            new THREE.Vector3(-R - 0.35, 0, 0),
            new THREE.Vector3(-R - 0.35, bodyH, 0),
            `t = ${hVal} m`,
            '#059669',
            new THREE.Vector3(-0.9, 0, 0)
          );
          compHolder.add(dimGroup);
        }
      }
    }

    rebuildTriggerRef.current = buildSubject;
    resetCamTriggerRef.current = () => {
      if (propsRef.current.shape === 'gabungan') {
        camera.position.set(5.8, 4.4, 7.8);
        controls.target.set(0.45, 1.35, 0);
      } else {
        camera.position.set(5.2, 3.8, 6.8);
        controls.target.set(0, 1.1, 0);
      }
      controls.update();
    };

    buildSubject();

    // Raycasting for clicking 3D parts
    const raycaster = new THREE.Raycaster();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 7) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(handles.clickableMeshes, false);
      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        const partId = hitMesh.userData.partId as SolidPartId;
        const partLabel = hitMesh.userData.partLabel as string;
        handles.hoverOrSelectTarget = partId;

        if (propsRef.current.shape === 'tabung' && (partId === 'alas' || partId === 'tutup')) {
          audioEngine.playBeduk();
        } else {
          audioEngine.playClick();
        }

        if (onPartClickRef.current) {
          onPartClickRef.current(partId, partLabel);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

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
      const { explodeAmount: targetExplode, showNet: targetNetBool, highlightedPart: propHighlight } =
        propsRef.current;

      const targetNet = targetNetBool ? 1 : 0;
      currentExplode = THREE.MathUtils.damp(currentExplode, targetExplode, 6, dt);
      currentNet = THREE.MathUtils.damp(currentNet, targetNet, 4.5, dt);

      // Apply exploded offsets (when net is closed)
      const explodeFactor = currentExplode * (1 - currentNet);
      handles.explodeItems.forEach((item) => {
        item.obj.position.set(
          item.basePos.x + item.offset.x * explodeFactor,
          item.basePos.y + item.offset.y * explodeFactor,
          item.basePos.z + item.offset.z * explodeFactor
        );
      });

      // Apply unfolding net animation
      if (handles.shape === 'tabung') {
        updateCylinderUnroll(currentNet);
      } else if (handles.shape === 'kerucut') {
        updateConeUnroll(currentNet);
      }

      // Highlight selected / mission-targeted part
      const activePart = propHighlight ?? handles.hoverOrSelectTarget;
      handles.clickableMeshes.forEach((m) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (!mat || !mat.emissive) return;
        if (activePart && m.userData.partId === activePart) {
          mat.emissive.set('#C59B27');
          mat.emissiveIntensity = 0.38;
        } else if (m.userData.partId === 'penampang') {
          mat.emissive.set('#064E3B');
          mat.emissiveIntensity = 0.25;
        } else {
          mat.emissive.set('#000000');
          mat.emissiveIntensity = 0;
        }
      });

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      clearSubject();
      shadowTex.dispose();
      woodTex.dispose();
      hideTex.dispose();
      domeTex.dispose();
      bambooTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none"
      aria-label="Penampil Geometri 3D Interaktif"
    />
  );
};
