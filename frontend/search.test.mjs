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
