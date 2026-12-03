import { productosService } from '../services/api'
import { useAsync } from './useAsync'

export const useProductos = () => useAsync(() => productosService.listar())
