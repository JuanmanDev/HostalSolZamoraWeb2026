/** WebMCP (W3C Community Group draft, not a standard yet): lets a page offer tools to AI agents. */
export interface AgentTool {
  name: string
  title?: string
  description: string
  inputSchema?: object
  annotations?: { readOnlyHint?: boolean }
  execute: (input: any) => Promise<{ content: { type: 'text'; text: string }[] }>
}
export interface ModelContext {
  registerTool: (tool: AgentTool, options?: { signal?: AbortSignal }) => unknown
}

/** The draft API lives on `document`; earlier versions had it on `navigator`. */
export function getModelContext(): ModelContext | undefined {
  if (!import.meta.client) return
  const ctx = (document as any).modelContext ?? (navigator as any).modelContext
  return typeof ctx?.registerTool === 'function' ? ctx : undefined
}
