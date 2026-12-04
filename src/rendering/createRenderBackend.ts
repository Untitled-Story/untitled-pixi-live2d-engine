import { WebGLRenderer, WebGPURenderer, type Renderer } from 'pixi.js'
import type { RenderBackend } from './RenderBackend'
import { WebGLBackend } from './webgl/WebGLBackend'
import { WebGPUBackend } from './webgpu/WebGPUBackend'

let webGPUExperimentalWarned = false

/** Creates the backend that draws models on the given Pixi renderer. */
export function createRenderBackend(renderer: Renderer): RenderBackend {
  if (renderer instanceof WebGPURenderer) {
    if (!webGPUExperimentalWarned) {
      webGPUExperimentalWarned = true
      console.warn(
        '[untitled-pixi-live2d-engine] WebGPU rendering is experimental and may change in minor releases.'
      )
    }

    return new WebGPUBackend(renderer)
  }

  if (renderer instanceof WebGLRenderer) {
    return new WebGLBackend(renderer)
  }

  throw new Error(`Renderer is not supported`)
}
