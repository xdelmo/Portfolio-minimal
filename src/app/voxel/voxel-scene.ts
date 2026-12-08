import {
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  Vector3,
} from 'three';
import { COS30, type IsoBounds } from './iso';

const ISO_TO_WORLD = Math.sqrt(2 / 3);
const SHADOW = '--moai-shadow';

export function isoCamera(bounds: IsoBounds, widthIso: number, heightIso = widthIso): OrthographicCamera {
  const sx = (bounds.minX + bounds.width / 2) / COS30;
  const sy = 2 * (bounds.minY + bounds.height / 2);
  const target = new Vector3((sx + sy) / 2, 0, (sy - sx) / 2);
  const halfW = (widthIso * ISO_TO_WORLD) / 2;
  const halfH = (heightIso * ISO_TO_WORLD) / 2;
  const camera = new OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 200);
  camera.position.copy(target).add(new Vector3(50, 50, 50));
  camera.lookAt(target);
  return camera;
}

export function addVoxelLights(scene: Scene): void {
  const sun = new DirectionalLight(0xffffff, 1.4);
  sun.position.set(2, 4, 3);
  scene.add(new HemisphereLight(0xffffff, 0x555555, 2.4), sun);
}

export function createShadowMesh(
  cells: readonly { x: number; z: number }[],
  offset = 0,
): { mesh: InstancedMesh; material: MeshBasicMaterial; dispose: () => void } {
  const geometry = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
  const mesh = new InstancedMesh(geometry, material, cells.length);
  const dummy = new Object3D();
  cells.forEach((c, i) => {
    dummy.position.set(c.x + offset, 0.01, c.z + offset);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  return {
    mesh,
    material,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

export function paintShadow(material: MeshBasicMaterial, style: CSSStyleDeclaration): void {
  const [r = 0, g = 0, b = 0, a = 1] = (style.getPropertyValue(SHADOW).match(/[\d.]+/g) ?? []).map(Number);
  material.color.setStyle(`rgb(${String(r)},${String(g)},${String(b)})`);
  material.opacity = a;
}
