import { createAuthLoadGate } from './authLoadGate'

describe('authentication data loading gate', () => {
  it('loads once across repeated auth events for the same user', () => {
    const gate = createAuthLoadGate()

    expect(gate.shouldLoad('user-1')).toBe(true)
    expect(gate.shouldLoad('user-1')).toBe(false)
    expect(gate.shouldLoad('user-1')).toBe(false)
  })

  it('loads again after logout and login', () => {
    const gate = createAuthLoadGate()

    expect(gate.shouldLoad('user-1')).toBe(true)
    gate.reset()
    expect(gate.shouldLoad('user-1')).toBe(true)
  })

  it('does not mix sessions between different users', () => {
    const gate = createAuthLoadGate()

    expect(gate.shouldLoad('user-1')).toBe(true)
    gate.reset()
    expect(gate.shouldLoad('user-2')).toBe(true)
  })
})
