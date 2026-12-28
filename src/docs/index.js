import { workflows, recipes } from './workflows.js'
import { gettingStarted, model } from './model.js'
import { components } from './components.js'
import { customization } from './customization.js'

export const groups = [
  ['Getting started', gettingStarted],
  ['Model API', model],
  ['Customization', customization],
  ['Built-in components', components],
  ['Training and inference', workflows],
  ['Recipes and help', recipes],
]

export const pages = groups.flatMap(([, entries]) => entries)
