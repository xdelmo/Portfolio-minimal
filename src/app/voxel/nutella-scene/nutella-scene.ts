import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, effect, ElementRef, inject, input, output, viewChild } from '@angular/core';
import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MeshLambertMaterial,
  Object3D,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { MotionPause } from '../../motion/pause';
import { isoBounds, isoFaces, shadowCells } from '../iso';
import {
  isEar,
  isEye,
  isHead,
  isTail,
  LEFT_EAR,
  lidColor,
  NECK,
  NUTELLA_FRAME,
  nutellaVoxels,
  RIGHT_EAR,
  type NutellaColor,
  type NutellaVoxel,
} from '../nutella.model';
import { createNutellaMotion, POSE_FPS, quantize, type NutellaMood } from '../nutella.motion';
import { addVoxelLights, createShadowMesh, isoCamera, paintShadow } from '../voxel-scene';

const ARRIVAL_CRY_S = 0.5;

/**
 * Nutella on the 404 (issue #632, #639), drawn like the moai: the same cubes, lights and isometric camera. Her pose
 * steps at 12 fps with idle wag bursts, random blinks, head tilts and ear flicks, reacts to the battle menu's mood,
 * barks on arrival and on click, and follows the pointer on desktop; with reduced motion, the pause button or out of
 * sight she stands still. The canvas is decorative: the page's heading says what she is. `drawn` fires after the first
 * frame so the still render underneath can step aside; `failed` fires when WebGL is missing.
 */
@Component({
  selector: 'app-nutella-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host,
    canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class NutellaScene {
  readonly mood = input<NutellaMood>('idle');
  readonly drawn = output();
  readonly barked = output();
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly pause = inject(MotionPause);
  private readonly cleanups: (() => void)[] = [];
  private raf = 0;
  private sync?: () => void;

  constructor() {
    effect(() => {
      this.pause.paused();
      this.sync?.();
    });
    afterNextRender(() => {
      try {
        this.start();
      } catch {
        this.stop();
        this.failed.emit();
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.stop();
    });
  }

  readonly failed = output();

  private start(): void {
    const canvas = this.canvas().nativeElement;
    const root = document.documentElement;
    // create the context ourselves: when WebGL is missing Three.js would log an error before throwing
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
    if (!context) {
      this.failed.emit();
      return;
    }
    const renderer = new WebGLRenderer({ canvas, context });
    renderer.setClearColor(0x000000, 0);
    const geometry = new BoxGeometry(0.94, 0.94, 0.94);
    const scene = new Scene();
    this.cleanups.push(() => {
      geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });

    const dog = new Group();
    scene.add(dog);

    // articulated parts, each turning round its own joint; cubes sit at their centres, x + 0.5
    const voxels = nutellaVoxels();
    const tailVoxels = voxels.filter(isTail);
    const headAll = voxels.filter((v) => !isTail(v) && isHead(v));
    const leftEarVoxels = headAll.filter((v) => isEar(v) && v.x <= 4);
    const rightEarVoxels = headAll.filter((v) => isEar(v) && v.x >= 7);
    const headVoxels = headAll.filter((v) => !isEar(v));
    const bodyVoxels = voxels.filter((v) => !isTail(v) && !isHead(v));

    const meshes: { mesh: InstancedMesh; voxels: NutellaVoxel[] }[] = [];
    const eyeSlots: { mesh: InstancedMesh; index: number; lid: NutellaColor }[] = [];
    const dummy = new Object3D();
    const part = (list: NutellaVoxel[], pivot: Vector3, parent: Object3D = scene, parentPivot: Vector3 = new Vector3()): Group => {
      const material = new MeshLambertMaterial();
      const mesh = new InstancedMesh(geometry, material, list.length);
      list.forEach((v, i) => {
        dummy.position.set(v.x + 0.5 - pivot.x, v.y + 0.5 - pivot.y, v.z + 0.5 - pivot.z);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        if (isEye(v)) eyeSlots.push({ mesh, index: i, lid: lidColor(voxels, v) });
      });
      meshes.push({ mesh, voxels: list });
      this.cleanups.push(() => {
        material.dispose();
      });
      const group = new Group();
      group.position.copy(pivot).sub(parentPivot);
      group.add(mesh);
      parent.add(group);
      return group;
    };

    part(bodyVoxels, new Vector3(), dog);
    const tail = part(
      tailVoxels,
      new Vector3(NECK.x + 0.5, Math.min(...tailVoxels.map((v) => v.y)) + 0.5, Math.max(...tailVoxels.map((v) => v.z)) + 0.5),
      dog,
    );
    const headPivot = new Vector3(NECK.x + 0.5, NECK.y + 0.5, NECK.z + 0.5);
    const head = part(headVoxels, headPivot, dog);
    const leftEar = part(leftEarVoxels, new Vector3(LEFT_EAR.x + 0.5, LEFT_EAR.y + 0.5, LEFT_EAR.z + 0.5), head, headPivot);
    const rightEar = part(rightEarVoxels, new Vector3(RIGHT_EAR.x + 0.5, RIGHT_EAR.y + 0.5, RIGHT_EAR.z + 0.5), head, headPivot);

    const shadow = createShadowMesh(shadowCells(voxels, 4), 0.5);
    scene.add(shadow.mesh);
    addVoxelLights(scene);
    this.cleanups.push(shadow.dispose);

    const bounds = isoBounds(isoFaces(voxels.map(({ x, y, z }) => ({ x, y, z, color: 'stone' as const }))));
    const camera = isoCamera(bounds, Math.max(bounds.width, bounds.height) * NUTELLA_FRAME);

    let hasDrawn = false;
    const renderScene = (): void => {
      renderer.render(scene, camera);
      if (!hasDrawn) {
        hasDrawn = true;
        this.drawn.emit();
      }
    };

    let currentBlink = false;
    const setBlink = (blink: boolean, style = getComputedStyle(root)): void => {
      const color = new Color();
      const updated = new Set<InstancedMesh>();
      for (const slot of eyeSlots) {
        const token = blink ? slot.lid : 'black';
        slot.mesh.setColorAt(slot.index, color.set(style.getPropertyValue(`--nutella-${token}`).trim()));
        updated.add(slot.mesh);
      }
      for (const mesh of updated) {
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    };

    const paint = (): void => {
      const style = getComputedStyle(root);
      const color = new Color();
      for (const { mesh, voxels: list } of meshes) {
        list.forEach((v, i) => {
          mesh.setColorAt(i, color.set(style.getPropertyValue(`--nutella-${v.color}`).trim()));
        });
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      if (currentBlink) setBlink(true, style);
      paintShadow(shadow.material, style);
      renderScene();
    };

    const motion = createNutellaMotion();
    const look = { yaw: 0, pitch: 0 };
    let t = 0;
    let last = 0;
    let lastFrame = -1;
    let arrived = false;

    const applyPose = (): void => {
      const qt = quantize(t);
      const p = motion.pose(qt, this.mood(), look);
      tail.rotation.y = p.tail;
      tail.rotation.x = -p.tailLift;
      head.rotation.set(p.headPitch, p.headYaw, p.headTilt);
      leftEar.rotation.z = -p.earLeft;
      rightEar.rotation.z = p.earRight;
      dog.position.y = p.hop;
      if (p.blink !== currentBlink) {
        currentBlink = p.blink;
        setBlink(currentBlink);
      }
    };

    const frame = (now: number): void => {
      t += Math.min(now - last, 100) / 1000;
      last = now;
      const frameIndex = Math.floor(t * POSE_FPS);
      if (frameIndex !== lastFrame) {
        lastFrame = frameIndex;
        if (!arrived && t >= ARRIVAL_CRY_S) {
          arrived = true;
          motion.bark(quantize(t));
        }
        applyPose();
        renderScene();
      }
      this.raf = requestAnimationFrame(frame);
    };

    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const desktopPointer = matchMedia('(min-width: 1024px) and (hover: hover)');
    let visible = false;
    const sync = (): void => {
      const run = visible && !this.pause.paused() && !still.matches && !document.hidden;
      if (run && !this.raf) {
        last = performance.now();
        this.raf = requestAnimationFrame(frame);
      } else if (!run && this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    };
    this.sync = sync;

    const onPointerDown = (): void => {
      if (this.pause.paused() || still.matches || document.hidden) return;
      motion.bark(quantize(t));
      lastFrame = -1;
      this.barked.emit();
    };
    const onPointerMove = (event: PointerEvent): void => {
      if (!desktopPointer.matches) return;
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      look.yaw = Math.max(-1, Math.min(1, (event.clientX - cx) / (window.innerWidth / 2 || 1))) * 0.35;
      look.pitch = Math.max(-1, Math.min(1, (event.clientY - cy) / (window.innerHeight / 2 || 1))) * 0.2;
    };

    const resize = (): void => {
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      renderScene();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    views.observe(canvas);
    const themes = new MutationObserver(paint);
    themes.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    still.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    this.cleanups.push(() => {
      sizes.disconnect();
      views.disconnect();
      themes.disconnect();
      still.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      this.sync = undefined;
    });
    resize();
    paint();
  }

  private stop(): void {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.cleanups.splice(0).reverse().forEach((cleanup) => {
      cleanup();
    });
  }
}
