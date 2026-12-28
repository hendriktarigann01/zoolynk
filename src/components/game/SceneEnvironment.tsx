/**
 * Purpose: Procedural HDRI environment reflection map via PMREMGenerator for natural PBR lighting.
 * Caller: Scene
 * Dependencies: @react-three/fiber, three, react, ../../lib/game/worlds/types
 * Main Exports: SceneEnvironment
 * Side Effects: generates and disposes a PMREM CubeUV RenderTarget on scene.environment.
 */

"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { WorldConfig } from "@/lib/game/worlds/types";

export function SceneEnvironment({ world }: { world: WorldConfig }) {
  const { gl } = useThree();

  const renderTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();

    const skyGeo = new THREE.SphereGeometry(20, 16, 12);
    const pos = skyGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const bottom = new THREE.Color(world.terrainColors[0]);
    const mid = new THREE.Color(world.skyColors[1]);
    const top = new THREE.Color(world.skyColors[2]);
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const yNorm = (pos.getY(i) / 20 + 1) * 0.5;
      if (yNorm < 0.45) {
        temp.copy(bottom).lerp(mid, yNorm / 0.45);
      } else {
        temp.copy(mid).lerp(top, (yNorm - 0.45) / 0.55);
      }
      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }
    skyGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
    envScene.add(new THREE.Mesh(skyGeo, skyMat));

    const sunGeo = new THREE.SphereGeometry(2.8, 12, 8);
    const sunMat = new THREE.MeshBasicMaterial({ color: world.sunColor });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(8, 12, 6);
    envScene.add(sunMesh);

    const rt = pmrem.fromScene(envScene, 0.04);

    skyGeo.dispose();
    skyMat.dispose();
    sunGeo.dispose();
    sunMat.dispose();
    pmrem.dispose();

    return rt;
  }, [gl, world]);

  useEffect(() => {
    return () => {
      renderTarget.dispose();
    };
  }, [renderTarget]);

  return <primitive object={renderTarget.texture} attach="environment" />;
}
