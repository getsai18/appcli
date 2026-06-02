import { useState, useCallback } from 'react'

export function usePushNotifications() {
  const [permission, setPermission] = useState(
    'Notification' in window ? Notification.permission : 'denied'
  )

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return 'denied'
    const result = await Notification.requestPermission()
    setPermission(result)
    return result
  }, [])

  const sendLocalNotification = useCallback((title, options = {}) => {
    if (permission !== 'granted') return null
    // Use ServiceWorker showNotification when available (persistent, works in background)
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(reg =>
        reg.showNotification(title, {
          icon:    '/pwa-192x192.png',
          badge:   '/pwa-64x64.png',
          vibrate: [200, 100, 200],
          ...options,
        })
      )
    } else {
      // Fallback to basic Notification API
      return new Notification(title, {
        icon: '/pwa-192x192.png',
        ...options,
      })
    }
  }, [permission])

  /**
   * Envía una notificación local de prueba.
   * Llama a esta función desde la consola del navegador:
   *   window.__testNotification()
   */
  const sendTestNotification = useCallback(() => {
    if (permission !== 'granted') {
      console.warn('[UniPro] Permisos de notificación no otorgados. Llama requestPermission() primero.')
      return
    }
    sendLocalNotification('UniPro — Prueba de notificación', {
      body:      'El sistema de notificaciones push está funcionando correctamente.',
      tag:       'test-notification',
      renotify:  true,
      data:      { url: '/' },
    })
    console.info('[UniPro] Notificación de prueba enviada.')
  }, [permission, sendLocalNotification])

  return { permission, requestPermission, sendLocalNotification, sendTestNotification }
}
