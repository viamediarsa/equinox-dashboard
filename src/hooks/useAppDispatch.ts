import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/redux/types/Root.type'

export const useAppDispatch = () => useDispatch<AppDispatch>()
