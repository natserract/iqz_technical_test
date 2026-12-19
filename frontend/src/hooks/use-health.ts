import { useEffect, useState } from "react"
import { healthSchema, type Health } from "@/contracts"
import { API_BASE_URL } from "@/lib/api"

type HealthState =
  | { status: "loading" }
  | { status: "ok"; data: Health }
  | { status: "error"; message: string }

export function useHealth() {
  const [state, setState] = useState<HealthState>({ status: "loading" })

  useEffect(() => {
    let cancelled = false

    async function check() {
      try {
        const response = await fetch(`${API_BASE_URL}/health`)
        if (!response.ok) {
          throw new Error(`Health check failed (${response.status})`)
        }

        const payload: unknown = await response.json()
        const data = healthSchema.parse(payload)
        if (!cancelled) {
          setState({ status: "ok", data })
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            status: "error",
            message: error instanceof Error ? error.message : "API unavailable",
          })
        }
      }
    }

    void check()
    const timer = window.setInterval(() => {
      void check()
    }, 15000)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [])

  return state
}
