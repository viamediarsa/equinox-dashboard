import { createStore, applyMiddleware, compose, type StoreEnhancer } from 'redux'
import createSagaMiddleware from 'redux-saga'
import { persistStore } from 'redux-persist'
import { PersistedRootReducer } from '@/redux/reducers/Root.reducer'
import { RootSaga } from '@/redux/sagas/Root.saga'

const sagaMiddleware = createSagaMiddleware()

// Enables the Redux DevTools browser extension if it is installed.
const composeEnhancers =
	(window as Window & { __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose })
		.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ ?? compose

const enhancer: StoreEnhancer = composeEnhancers(applyMiddleware(sagaMiddleware))

export const store = createStore(PersistedRootReducer, undefined, enhancer)

// Loads the saved state back into the store. main.tsx waits for it (PersistGate).
// What gets saved is chosen in Root.reducer.ts (PERSISTED_SLICES).
export const persistor = persistStore(store)

sagaMiddleware.run(RootSaga)
