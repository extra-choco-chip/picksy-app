import test from 'node:test'
import assert from 'node:assert/strict'
import {search,initial,modes} from './data.ts'

test('the weekend top has three offers under one product ID',()=>{
  const hits=search('A burgundy fitted top with a square neckline under ₹1,200',{},'Balanced',initial)
  assert.equal(hits.length,1)
  assert.equal(hits[0].p.offers.length,3)
  assert.equal(hits[0].offer.cost,899)
})
test('all ranking modes honour size and budget on the same offer',()=>{
  for(const mode of modes){
    const find=budget=>search('burgundy top',{size:'XS',budget},mode,initial)
    assert.equal(find('1000').length,0)
    assert.equal(find('1100')[0].offer.store,'AJIO')
  }
})
test('college trousers match the query',()=>{
  assert.equal(search('black wide-leg trousers for college',{},'Balanced',initial)[0].p.id,4)
})

import {guidance,products} from './data.ts'
test('XS costs more than the all-size average and M costs less',()=>{
  const top=products[0]
  for(const days of [30,60,90]){
    const xs=guidance(top,'XS',days),m=guidance(top,'M',days)
    assert.equal(xs.current,1049)
    assert.equal(m.current,899)
    assert.ok(xs.difference>0 && m.difference<0)
    assert.equal(xs.avg,m.avg)
    assert.equal(guidance(top,'',days).current,899)
  }
})
test('sold-out XL has no current price or recommendation',()=>{
  const xl=guidance(products[0],'XL',60)
  assert.equal(xl.current,undefined)
  assert.equal(xl.difference,null)
})
