import { useNetworkStatus } from '../../hooks/useNetworkStatus'
import { WifiOff, Wifi } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function OfflineBanner() {
  const isOnline = useNetworkStatus()
  const [wasOffline, setWasOffline] = useState(false)
  const [showReconnected, setShowReconnected] = useState(false)

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true)
      setShowReconnected(false)
    } else if (wasOffline) {
      setShowReconnected(true)
      const t = setTimeout(() => setShowReconnected(false), 3000)
      return () => clearTimeout(t)
    }
  }, [isOnline, wasOffline])

  if (isOnline && !showReconnected) return null

  return (
    <div
      className={`px-4 py-2.5 flex items-center gap-2 text-sm font-medium transition-all ${
        isOnline
          ? 'bg-green-600 text-white'
          : 'bg-amber-500 text-white'
      }`}
    >
      {isOnline ? (
        <>
          <Wifi size={15} className="flex-shrink-0" />
          <span>Conexión restaurada. Los datos se actualizarán automáticamente.</span>
        </>
      ) : (
        <>
          <WifiOff size={15} className="flex-shrink-0" />
          <span>Sin conexión — mostrando datos guardados localmente.</span>
        </>
      )}
    </div>
  )
}
