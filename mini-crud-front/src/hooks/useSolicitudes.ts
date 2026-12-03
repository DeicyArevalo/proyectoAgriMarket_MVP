import { solicitudesService } from '../services/api'
import { useAsync } from './useAsync'

export const useSolicitudes = (filtro: { consumidorId?: number; productorId?: number }) =>
  useAsync(() => solicitudesService.listar(filtro), [filtro.consumidorId, filtro.productorId])
