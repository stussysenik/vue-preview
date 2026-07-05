import { describe, expect, it } from 'vitest'
import { canRenderBare, requiredPropNames } from '../src/props'

describe('requiredPropNames', () => {
  it('returns required props with no default', () => {
    const comp = {
      props: {
        label: { type: String, required: true },
        size: { type: String, default: 'md' },
        title: { type: String, required: true, default: 'x' },
        optional: { type: String },
      },
    }
    expect(requiredPropNames(comp)).toEqual(['label'])
  })

  it('treats array-form props as optional', () => {
    expect(requiredPropNames({ props: ['a', 'b'] })).toEqual([])
  })

  it('handles components with no props', () => {
    expect(requiredPropNames({})).toEqual([])
    expect(requiredPropNames({ props: undefined })).toEqual([])
  })

  it('canRenderBare is false only when a required prop is missing a default', () => {
    expect(canRenderBare({ props: { a: { required: true } } })).toBe(false)
    expect(canRenderBare({ props: { a: { default: 1 } } })).toBe(true)
    expect(canRenderBare({})).toBe(true)
  })
})
