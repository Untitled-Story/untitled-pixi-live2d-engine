import type { Texture, WebGLRenderer } from 'pixi.js'
import type { FrameContext, RenderBackend } from '../RenderBackend'

/** Draws a model on a Pixi WebGL renderer through the runtime's own Cubism renderer. */
export class WebGLBackend implements RenderBackend {
  constructor(private readonly renderer: WebGLRenderer) {}

  render(frame: FrameContext): void {
    const { renderer } = this
    const { runtime } = frame

    renderer.geometry.resetState()
    renderer.shader.resetState()
    renderer.texture.resetState()

    const contextChanged = runtime.bindWebGLContext(renderer.gl)

    for (let i = 0; i < frame.textures.length; i++) {
      let texture = frame.textures[i]!

      try {
        this.uploadTexture(frame, texture, contextChanged)
      } catch {
        const fallback = frame.recoverTexture?.(i, texture)

        if (!fallback) {
          throw new Error('Failed to upload Live2D texture.')
        }

        texture = fallback
        this.uploadTexture(frame, texture, contextChanged)
      }

      runtime.bindTexture(i, renderer.texture.getGlSource(texture.source).texture)
    }

    const viewport = renderer.renderTarget.viewport
    const renderTarget = renderer.renderTarget.renderTarget
    let viewportY = viewport.y

    if (renderTarget?.isRoot) {
      const pixelHeight = renderTarget.colorTexture.source.pixelHeight
      viewportY = pixelHeight - viewport.height - viewport.y
    }

    runtime.viewport = [viewport.x, viewportY, viewport.width, viewport.height]
    runtime.draw(renderer.gl)

    renderer.state.resetState()
    renderer.texture.resetState()

    // Restore Pixi's cached clear color so subsequent clears use the expected background.
    const clearColor = renderer.renderTarget?.defaultClearColor
    const clearColorCache = (
      renderer.renderTarget as unknown as { adaptor?: { _clearColorCache?: number[] } }
    )?.adaptor?._clearColorCache
    if (clearColor) {
      renderer.gl.clearColor(clearColor[0], clearColor[1], clearColor[2], clearColor[3])
      if (clearColorCache) {
        clearColorCache[0] = clearColor[0]
        clearColorCache[1] = clearColor[1]
        clearColorCache[2] = clearColor[2]
        clearColorCache[3] = clearColor[3]
      }
    }
  }

  destroy(): void {
    // Holds no GPU resources: textures and programs belong to Pixi and the runtime.
  }

  private uploadTexture(frame: FrameContext, texture: Texture, contextChanged: boolean): void {
    const { renderer } = this

    // getGlSource() cannot be used here, as it will trigger PixiJS's material upload
    // before Cubism's expected UNPACK_FLIP_Y state is applied.
    const hasGlSource = Boolean(texture.source._gpuData[renderer.uid])

    if (contextChanged || !hasGlSource) {
      renderer.gl.pixelStorei(WebGLRenderingContext.UNPACK_FLIP_Y_WEBGL, frame.runtime.textureFlipY)

      renderer.texture.bind(texture, 0)
    }
  }
}
