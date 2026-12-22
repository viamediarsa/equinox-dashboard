import type { RootReducer } from '@/redux/reducers/Root.reducer'
import type { store } from '@/redux/store'

// The shape of the whole Redux state, e.g. state.auth, state.partners.
// Use this whenever you type state (selectors, sagas, hooks).
export type RootState = ReturnType<typeof RootReducer>

// Every action the reducers handle (AuthAction | PartnerAction | ...).
export type RootAction = Parameters<typeof RootReducer>[1]

// The store's dispatch, used by useAppDispatch.
export type AppDispatch = typeof store.dispatch
