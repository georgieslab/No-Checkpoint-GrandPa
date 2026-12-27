import type Phaser from 'phaser';

/**
 * Immutable per-tick input record consumed strictly inside the 60Hz fixed physics step.
 * Ready to be recorded/replayed verbatim for World 2's Echo Clone mechanic.
 */
export interface TickInput {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  dashJustPressed: boolean;
  firePortalA: boolean;
  firePortalB: boolean;
  aimWorldX: number;
  aimWorldY: number;
  restartJustPressed: boolean;
  escapeJustPressed: boolean;
}

export function createEmptyTickInput(aimWorldX = 0, aimWorldY = 0): TickInput {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    jumpHeld: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
    dashJustPressed: false,
    firePortalA: false,
    firePortalB: false,
    aimWorldX,
    aimWorldY,
    restartJustPressed: false,
    escapeJustPressed: false,
  };
}

export class InputController {
  private readonly scene: Phaser.Scene;
  private keys: {
    leftA: Phaser.Input.Keyboard.Key;
    leftArrow: Phaser.Input.Keyboard.Key;
    rightD: Phaser.Input.Keyboard.Key;
    rightArrow: Phaser.Input.Keyboard.Key;
    upW: Phaser.Input.Keyboard.Key;
    upArrow: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    downS: Phaser.Input.Keyboard.Key;
    downArrow: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    restartR: Phaser.Input.Keyboard.Key;
    esc: Phaser.Input.Keyboard.Key;
  };

  private prevJumpHeld = false;
  private latchedJumpPressed = false;
  private latchedJumpReleased = false;
  private latchedDashPressed = false;
  private latchedPortalA = false;
  private latchedPortalB = false;
  private latchedRestart = false;
  private latchedEscape = false;

  private readonly onPointerDownBound: (pointer: Phaser.Input.Pointer) => void;
  private readonly onKeyDownBound: (event: KeyboardEvent) => void;
  private readonly onKeyUpBound: (event: KeyboardEvent) => void;
  private readonly onContextMenuBound: (event: MouseEvent) => void;

  private overrideQueue: TickInput[] | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const kb = scene.input.keyboard!;
    this.keys = {
      leftA: kb.addKey('A', false),
      leftArrow: kb.addKey('LEFT', false),
      rightD: kb.addKey('D', false),
      rightArrow: kb.addKey('RIGHT', false),
      upW: kb.addKey('W', false),
      upArrow: kb.addKey('UP', false),
      space: kb.addKey('SPACE', false),
      downS: kb.addKey('S', false),
      downArrow: kb.addKey('DOWN', false),
      shift: kb.addKey('SHIFT', false),
      restartR: kb.addKey('R', false),
      esc: kb.addKey('ESC', false),
    };

    scene.input.mouse?.disableContextMenu();

    this.onPointerDownBound = (pointer: Phaser.Input.Pointer) => {
      if (pointer.button === 0) {
        this.latchedPortalA = true;
      } else if (pointer.button === 1) {
        this.latchedDashPressed = true;
      } else if (pointer.button === 2) {
        this.latchedPortalB = true;
      }
    };

    this.onKeyDownBound = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const code = event.code;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        this.latchedJumpPressed = true;
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.latchedDashPressed = true;
      } else if (code === 'KeyR') {
        this.latchedRestart = true;
      } else if (code === 'Escape') {
        this.latchedEscape = true;
      }
    };

    this.onKeyUpBound = (event: KeyboardEvent) => {
      const code = event.code;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        // Defer exact check to poll() against composite jumpHeld
        if (!this.isJumpHeldNow()) {
          this.latchedJumpReleased = true;
        }
      }
    };

    this.onContextMenuBound = (event: MouseEvent) => {
      event.preventDefault();
    };

    scene.input.on('pointerdown', this.onPointerDownBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    scene.game.canvas.addEventListener('contextmenu', this.onContextMenuBound);
  }

  private isJumpHeldNow(): boolean {
    return this.keys.space.isDown || this.keys.upW.isDown || this.keys.upArrow.isDown;
  }

  setOverrideQueue(queue: TickInput[] | null): void {
    this.overrideQueue = queue ? queue.slice() : null;
  }

  hasOverrideQueue(): boolean {
    return this.overrideQueue !== null && this.overrideQueue.length > 0;
  }

  clearLatches(): void {
    this.latchedJumpPressed = false;
    this.latchedJumpReleased = false;
    this.latchedDashPressed = false;
    this.latchedPortalA = false;
    this.latchedPortalB = false;
    this.latchedRestart = false;
    this.latchedEscape = false;
  }

  consumeTickInput(): TickInput {
    if (this.overrideQueue && this.overrideQueue.length > 0) {
      const next = this.overrideQueue.shift()!;
      if (this.overrideQueue.length === 0) {
        this.overrideQueue = null;
      }
      return next;
    }

    const pointer = this.scene.input.activePointer;
    const worldPt = this.scene.cameras.main.getWorldPoint(pointer.x, pointer.y);

    const jumpHeld = this.isJumpHeldNow();
    const jumpJustPressed = this.latchedJumpPressed || (jumpHeld && !this.prevJumpHeld);
    const jumpJustReleased = this.latchedJumpReleased || (!jumpHeld && this.prevJumpHeld);
    this.prevJumpHeld = jumpHeld;

    const record: TickInput = {
      left: this.keys.leftA.isDown || this.keys.leftArrow.isDown,
      right: this.keys.rightD.isDown || this.keys.rightArrow.isDown,
      up: this.keys.upW.isDown || this.keys.upArrow.isDown,
      down: this.keys.downS.isDown || this.keys.downArrow.isDown,
      jumpHeld,
      jumpJustPressed,
      jumpJustReleased,
      dashJustPressed: this.latchedDashPressed,
      firePortalA: this.latchedPortalA,
      firePortalB: this.latchedPortalB,
      aimWorldX: worldPt.x,
      aimWorldY: worldPt.y,
      restartJustPressed: this.latchedRestart,
      escapeJustPressed: this.latchedEscape,
    };

    this.clearLatches();
    return record;
  }

  destroy(): void {
    this.scene?.input?.off('pointerdown', this.onPointerDownBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.scene?.game?.canvas?.removeEventListener('contextmenu', this.onContextMenuBound);
  }
}
