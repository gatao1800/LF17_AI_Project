/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_MODEL?: string
  readonly VITE_PRODUCTION_API_URL?: string
  readonly VITE_PRODUCTION_MODEL?: string
  readonly VITE_PLANTUML_SERVER_URL?: string
  readonly VITE_PLANTUML_RENDERER?: 'local' | 'server'
  readonly VITE_MOCK_LLM?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-empty-object-type
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module '@plantuml/core' {
  export interface RenderOptions {
    dark?: boolean
    maxSvgSize?: number
  }
  export function render(lines: string[], targetId: string, options?: RenderOptions): void
  export function renderToString(
    lines: string[],
    onSuccess: (svg: string) => void,
    onError: (message: string) => void,
    options?: RenderOptions,
  ): void
}
