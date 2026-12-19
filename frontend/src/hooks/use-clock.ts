import { useEffect, useState } from "react"

function formatClock(date: Date) {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? "+" : "-"
  const abs = Math.abs(offsetMinutes)
  const hours = String(Math.floor(abs / 60)).padStart(2, "0")
  const minutes = String(abs % 60).padStart(2, "0")
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date)

  return `GMT${sign}${hours}${minutes === "00" ? "" : `:${minutes}`} ${time}`
}

export function useClock() {
  const [label, setLabel] = useState(() => formatClock(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLabel(formatClock(new Date()))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  return label
}
