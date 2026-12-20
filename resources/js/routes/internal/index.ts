import variants from './variants'
import pos from './pos'
import ai from './ai'
import geo from './geo'
import ownerPin from './owner-pin'
const internal = {
    variants: Object.assign(variants, variants),
pos: Object.assign(pos, pos),
ai: Object.assign(ai, ai),
geo: Object.assign(geo, geo),
ownerPin: Object.assign(ownerPin, ownerPin),
}

export default internal