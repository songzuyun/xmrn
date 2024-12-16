import { init, RematchDispatch, RematchRootState } from '@rematch/core'
import immerPlugin from '@rematch/immer'
import { enableAllPlugins, setAutoFreeze } from 'immer'
import { models, RootModel } from './models'

enableAllPlugins()
setAutoFreeze(false)

export const store = init<RootModel>({
  plugins: [immerPlugin()],
  models,
})

export type Store = typeof store
export type RootDispatch = RematchDispatch<RootModel>
export type RootState = RematchRootState<RootModel>
