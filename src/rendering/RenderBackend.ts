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

/** What the WebGL backend drives on a model runtime. */
export interface WebGLDrawable {
  /** Whether `UNPACK_FLIP_Y_WEBGL` must be enabled when uploading the model's textures. */
  readonly textureFlipY: boolean
  /** WebGL viewport as `[x, y, width, height]`. Set before `draw()`. */
  viewport: [number, number, number, number]
  /**
   * Binds a WebGL context to the model.
   * @returns Whether the context changed, in which case textures must be uploaded again.
   */
  bindWebGLContext(gl: WebGLRenderingContext): boolean
  bindTexture(index: number, texture: WebGLTexture): void
  draw(gl: WebGLRenderingContext): void
}

/** A model runtime that any backend can draw. */
export type Drawable = DrawSourceProvider & WebGLDrawable

export interface FrameContext {
  runtime: Drawable
  /** Textures selected for this frame, indexed like the model's texture list. */
  textures: Texture[]
  opacity: number
  /**
   * Called when a texture cannot be uploaded.
   * @returns The texture to use instead, or `undefined` when there is none.
   */
  recoverTexture?(index: number, failed: Texture): Texture | undefined
}

/** Draws a model on one Pixi renderer. */
export interface RenderBackend {
  render(frame: FrameContext): void
  /** Resolves when the GPU has finished the commands recorded so far, if the backend defers them. */
  commandsFinished?(): Promise<void>
  destroy(): void
}
