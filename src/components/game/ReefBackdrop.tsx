/**
 * Purpose: Minimal reef set dressing for the placeholder scene.
 * Caller: Scene
 * Dependencies: react
 * Main Exports: ReefBackdrop
 * Side Effects: none.
 */

"use client";

const ROCKS: { x: number; z: number; s: number; color: string }[] = [
  { x: -3.4, z: -2.2, s: 1.5, color: "#5c7a83" },
  { x: 3.1, z: -2.9, s: 1.1, color: "#4a6b74" },
  { x: 2.3, z: -1.5, s: 0.8, color: "#6b8a90" },
  { x: -2.1, z: -3.1, s: 1.9, color: "#4a6b74" },
  { x: 4.3, z: -3.5, s: 1.4, color: "#5c7a83" },
  { x: -4.5, z: -3.7, s: 1.2, color: "#6b8a90" },
];

const CORALS: { x: number; z: number; h: number; color: string }[] = [
  { x: -3.0, z: -1.9, h: 1.3, color: "#ff6b4a" },
  { x: 2.9, z: -2.4, h: 0.9, color: "#f3dfae" },
  { x: 1.9, z: -2.8, h: 1.1, color: "#3f9d63" },
  { x: -4.0, z: -3.0, h: 1.0, color: "#1c8ea3" },
  { x: 3.9, z: -3.1, h: 0.8, color: "#ff6b4a" },
];

export function ReefBackdrop() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <planeGeometry args={[34, 34]} />
        <meshStandardMaterial color="#b99a63" roughness={1} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.19, 0]}>
        <circleGeometry args={[5.5, 32]} />
        <meshStandardMaterial color="#c9ab72" roughness={1} />
      </mesh>

      {ROCKS.map((rock, index) => (
        <mesh key={index} position={[rock.x, -1.2 + rock.s * 0.28, rock.z]} scale={[rock.s, rock.s * 0.6, rock.s]}>
          <dodecahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial color={rock.color} flatShading roughness={1} />
        </mesh>
      ))}

      {CORALS.map((coral, index) => (
        <group key={index} position={[coral.x, -1.2, coral.z]}>
          {[0, 1, 2].map((branch) => {
            const angle = (branch - 1) * 0.5;
            return (
              <mesh
                key={branch}
                position={[Math.sin(angle) * coral.h * 0.22, coral.h * 0.45, Math.cos(angle) * 0.1]}
                rotation={[0, 0, -angle * 0.7]}
              >
                <cylinderGeometry args={[0.06, 0.11, coral.h, 5]} />
                <meshStandardMaterial color={coral.color} flatShading />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}
