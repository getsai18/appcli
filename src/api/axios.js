import axios from 'axios'

/*
  En desarrollo: Vite proxea /api → http://localhost:8080  (vite.config.js)
  En producción: usa VITE_API_URL definida en Netlify como variable de entorno.
  Si no hay backend disponible, las llamadas fallan silenciosamente y se muestran
  los datos del caché IndexedDB (ver useOfflineStorage).
*/
const baseURL = import.meta.env.VITE_API_URL ?? '/api/v1'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.message || err.message || 'Error inesperado'
    return Promise.reject(new Error(msg))
  }
)

export default api
