import type { Matrix, Texture } from 'pixi.js'

export type DrawableColor = { r: number; g: number; b: number; a: number }

/** Geometry and per-frame values a render backend reads from a model. */
export interface DrawableModel {
  getDrawableCount(): number
  getDrawableMaskCounts(): Int32Array
  getDrawableMasks(): Int32Array[]
  getDrawableTextureIndex(index: number): number
  getDrawableVertices(index: number): Float32Array
  getDrawableVertexUvs(index: number): Float32Array
  getDrawableVertexIndices(index: number): Uint16Array
  getDrawableVertexIndexCount(index: number): number
  getMultiplyColor(index: number): DrawableColor
  getScreenColor(index: number): DrawableColor
  getDrawableOpacity(index: number): number
  getDrawableInvertedMaskBit(index: number): boolean
  getDrawableBlendMode(index: number): number
  getDrawableCulling(index: number): boolean
  getDrawableRenderOrders(): Int32Array
  getDrawableDynamicFlagIsVisible(index: number): boolean
}

/** Everything a backend needs from a model runtime to draw one frame. */
export interface DrawSource {
  readonly drawable: DrawableModel
  /** Model to clip space transform. */
  readonly matrix: Matrix
  /** Winding of front-facing triangles. Backend default when omitted. */
  readonly frontFace?: GPUFrontFace
  /** Model-wide multiply color. White when omitted. */
  readonly color?: DrawableColor
}

export interface DrawSourceProvider {
  /**
   * Refreshes and returns the draw source for the current frame.
   * @param offscreen - Whether the active render target is not the root canvas.
   */
  getDrawSource(offscreen: boolean): DrawSource
}

export interface FrameContext {
  runtime: DrawSourceProvider
  /** Textures selected for this frame, indexed like the model's texture list. */
  textures: Texture[]
  opacity: number
}

/** Draws a model on one Pixi renderer. */
export interface RenderBackend {
  render(frame: FrameContext): void
  destroy(): void
}
