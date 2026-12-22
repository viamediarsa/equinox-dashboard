import { useSelector, type TypedUseSelectorHook } from 'react-redux'
import type { RootState } from '@/redux/types/Root.type'

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
