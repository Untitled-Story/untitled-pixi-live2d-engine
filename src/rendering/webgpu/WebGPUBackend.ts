import type { WebGPURenderer } from 'pixi.js'
import type { FrameContext, RenderBackend } from '../RenderBackend'
import { WebGPULive2DRenderer } from './WebGPULive2DRenderer'

/** Draws a model on a Pixi WebGPU renderer, rebuilding GPU resources when the device changes. */
export class WebGPUBackend implements RenderBackend {
  private gpu?: WebGPULive2DRenderer

  constructor(private readonly renderer: WebGPURenderer) {}

  render(frame: FrameContext): void {
    const { renderer } = this
    const target = renderer.renderTarget.getGpuRenderTarget(renderer.renderTarget.renderTarget)
    const source = frame.runtime.getDrawSource(!target.contexts[0])

    if (this.gpu?.device !== renderer.gpu.device) {
      this.release()
      this.gpu = new WebGPULive2DRenderer(renderer, source.drawable, source.frontFace)
      renderer.runners.destroy.add(this.gpu)
    }

    this.gpu.render(source.matrix, frame.textures, frame.opacity, source.color)
  }

  commandsFinished(): Promise<void> {
    return this.renderer.encoder.commandFinished
  }

  destroy(): void {
    this.release()
  }

  private release(): void {
    if (!this.gpu) return
    if (!this.gpu.destroyed) this.renderer.runners.destroy.remove(this.gpu)
    this.gpu.destroy()
    this.gpu = undefined
  }
}
