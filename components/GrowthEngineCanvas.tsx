"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type LayerRig = {
  group: THREE.Group;
  rest: THREE.Vector3;
  from: THREE.Vector3;
  restRot: THREE.Euler;
  fromRot: THREE.Euler;
};

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function segment(progress: number, start: number, end: number) {
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3;
}

function makeWireCore() {
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.05, 1);
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(geo),
    new THREE.LineBasicMaterial({
      color: 0xc8ff3d,
      transparent: true,
      opacity: 0.85,
    }),
  );
  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 1),
    new THREE.MeshStandardMaterial({
      color: 0x0b1612,
      emissive: 0x145c3a,
      emissiveIntensity: 0.35,
      metalness: 0.4,
      roughness: 0.35,
      transparent: true,
      opacity: 0.55,
    }),
  );
  group.add(inner, wire);
  return { group, wire, inner };
}

function makeRingLayer(color: number, radius: number, tube: number) {
  const group = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 18, 96),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.22,
      transparent: true,
      opacity: 0,
    }),
  );
  const glow = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube * 2.4, 12, 64),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  group.add(glow, ring);

  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xf4f7f5,
        emissive: color,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0,
      }),
    );
    node.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    group.add(node);
  }

  return group;
}

function setLayerOpacity(group: THREE.Group, opacity: number) {
  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.material) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      material.transparent = true;
      material.opacity = opacity * (material instanceof THREE.MeshBasicMaterial ? 0.18 : 1);
    });
  });
}

export function GrowthEngineCanvas({ progress }: { progress: number }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 0.1, 8.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x9fb8ad, 0.45));
    const key = new THREE.PointLight(0xc8ff3d, 18, 16);
    key.position.set(2.4, 2.2, 3.4);
    const fill = new THREE.PointLight(0x22d3ee, 14, 16);
    fill.position.set(-2.6, -1.4, 2.8);
    const rim = new THREE.PointLight(0x34d399, 10, 14);
    rim.position.set(0, 2.8, -2.2);
    scene.add(key, fill, rim);

    const root = new THREE.Group();
    scene.add(root);

    const core = makeWireCore();
    root.add(core.group);

    const layer1 = makeRingLayer(0x22d3ee, 1.55, 0.035);
    const layer2 = makeRingLayer(0xc8ff3d, 1.92, 0.032);
    const layer3 = makeRingLayer(0x34d399, 2.28, 0.03);
    root.add(layer1, layer2, layer3);

    const rigs: LayerRig[] = [
      {
        group: layer1,
        rest: new THREE.Vector3(0, 0, 0),
        from: new THREE.Vector3(-2.3, 0.7, -0.8),
        restRot: new THREE.Euler(Math.PI / 2.4, 0.2, 0.1),
        fromRot: new THREE.Euler(0.2, 1.2, -0.8),
      },
      {
        group: layer2,
        rest: new THREE.Vector3(0, 0, 0),
        from: new THREE.Vector3(2.4, -0.8, -0.9),
        restRot: new THREE.Euler(Math.PI / 1.9, -0.35, 0.4),
        fromRot: new THREE.Euler(-0.4, -1.1, 0.9),
      },
      {
        group: layer3,
        rest: new THREE.Vector3(0, 0, 0),
        from: new THREE.Vector3(0.15, 2.15, -1.0),
        restRot: new THREE.Euler(Math.PI / 2.1, 0.55, -0.25),
        fromRot: new THREE.Euler(1.1, 0.2, 0.6),
      },
    ];

    const particles = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({
        color: 0xc8ff3d,
        size: 0.035,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const radius = 2.5 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    particles.geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    root.add(particles);

    const pointer = { x: 0, y: 0 };
    const onPointer = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    mount.addEventListener("pointermove", onPointer);

    const resize = () => {
      const width = Math.max(1, mount.clientWidth);
      const height = Math.max(1, mount.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let running = true;
    const clock = new THREE.Clock();

    const render = () => {
      if (!running) return;
      const t = clock.getElapsedTime();
      const p = reduceMotion ? 1 : progressRef.current;
      const assemble1 = easeOutCubic(segment(p, 0.2, 0.4));
      const assemble2 = easeOutCubic(segment(p, 0.4, 0.6));
      const assemble3 = easeOutCubic(segment(p, 0.6, 0.8));
      const finale = easeOutCubic(segment(p, 0.8, 1));
      const amounts = [assemble1, assemble2, assemble3];

      rigs.forEach((rig, index) => {
        const amount = amounts[index] ?? 0;
        rig.group.position.lerpVectors(rig.from, rig.rest, amount);
        rig.group.rotation.set(
          THREE.MathUtils.lerp(rig.fromRot.x, rig.restRot.x, amount),
          THREE.MathUtils.lerp(rig.fromRot.y, rig.restRot.y, amount),
          THREE.MathUtils.lerp(rig.fromRot.z, rig.restRot.z, amount),
        );
        setLayerOpacity(rig.group, amount);
      });

      core.group.rotation.y = t * 0.18 + p * 0.8;
      core.group.rotation.x = 0.18 + Math.sin(t * 0.4) * 0.04;
      const wireMat = core.wire.material as THREE.LineBasicMaterial;
      wireMat.opacity = 0.55 + finale * 0.4;
      const innerMat = core.inner.material as THREE.MeshStandardMaterial;
      innerMat.opacity = 0.35 + finale * 0.5;
      innerMat.emissiveIntensity = 0.3 + finale * 0.9 + Math.sin(t * 3) * finale * 0.15;

      root.rotation.y += (pointer.x * 0.28 - root.rotation.y) * 0.06;
      root.rotation.x += (-pointer.y * 0.16 - root.rotation.x) * 0.06;
      root.position.y = Math.sin(t * 0.7) * 0.04;

      const particleMat = particles.material as THREE.PointsMaterial;
      particleMat.opacity = finale * 0.85;
      particles.rotation.y = t * 0.12;
      particles.rotation.x = p * 0.4;

      key.intensity = 14 + finale * 10;
      fill.intensity = 10 + assemble2 * 8;

      renderer.render(scene, camera);
      frame = window.requestAnimationFrame(render);
    };

    frame = window.requestAnimationFrame(render);

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      mount.removeEventListener("pointermove", onPointer);
      renderer.dispose();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material;
        if (!material) return;
        const materials = Array.isArray(material) ? material : [material];
        materials.forEach((item) => item.dispose());
      });
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" aria-hidden="true" />;
}
