import type { Group, MeshPhysicalMaterial, Scene, Texture } from "three";

export function buildCan(opts?: { lite?: boolean; wet?: unknown }): {
  group: Group;
  labelMat: MeshPhysicalMaterial;
  R: number;
  H: number;
  dispose(): void;
};
export function studio(): Scene;
export function shadowTexture(): Texture;
