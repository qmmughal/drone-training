import {createEngine} from './public/race-engine.mjs'

const engine=createEngine()
setInterval(engine.sweep,1000).unref()
export const race=engine.race
