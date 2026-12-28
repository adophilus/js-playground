import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { createAgent, registerTools } from "@ui-sdk/react/agent"
import "./index.css"
import App from "./App.tsx"

declare global {
  interface Window {
    __grove: ReturnType<typeof createAgent>
  }
}

const queryClient = new QueryClient()

const agent = createAgent({
  allow: (step) => !step.confirm || window.confirm(step.confirm),
})

registerTools(agent, { allow: () => true })

if (import.meta.env.DEV) {
  window.__grove = agent
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
