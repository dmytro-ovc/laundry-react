import { describe, expect, test } from 'vitest'
import { validateMachine } from './machineValidation.js'

const existingMachines = [
    { id: 1, readableId: 1, occupied: false, occupiedBy: null, queue: [], type: "washer", working: true, note: "" },
    { id: 2, readableId: 1, occupied: false, occupiedBy: null, queue: [], type: "dryer", working: true, note: "" }
]

describe('validateMachine', () => {
    test('нормалізує коректні поля, не змінюючи вхідний обʼєкт', () => {
        const input = Object.freeze({
            type: 'washer',
            readableId: ' 2 ',
            working: true,
            note: '  2 поверх  ',
        })

        const result = validateMachine(input, existingMachines)

        expect(result).toEqual({
            ok: true,
            errors: {},
            value: {
                type: 'washer',
                readableId: 2,
                working: true,
                note: '2 поверх',
            },
        })
        expect(input.readableId).toBe(' 2 ')
    })

    test.each([1, 99])('приймає граничний номер машини %i', (readableId) => {
        const result = validateMachine(
            { type: 'washer', readableId, working: true, note: '' },
            []
        )

        expect(result.ok).toBe(true)
    })

    test.each(['', '0', '100', '1.5', '-3'])(
        'відхиляє некоректний номер машини %j',
        (readableId) => {
            const result = validateMachine(
                { type: 'washer', readableId, working: true, note: '' },
                []
            )

            expect(result.ok).toBe(false)
            expect(result.errors.readableId).toBeTruthy()
        }
    )

    test('відхиляє дублікат номера для того ж типу, але дозволяє при редагуванні себе', () => {
        const duplicate = validateMachine(
            { type: 'washer', readableId: 1, working: true, note: '' },
            existingMachines
        )
        expect(duplicate.ok).toBe(false)
        expect(duplicate.errors.readableId).toBeTruthy()

        const editingSelf = validateMachine(
            { type: 'washer', readableId: 1, working: true, note: '' },
            existingMachines,
            1
        )
        expect(editingSelf.ok).toBe(true)
    })

    test('вимагає примітку від 5 символів, якщо машина не працює', () => {
        const brokenShortNote = validateMachine(
            { type: 'dryer', readableId: 5, working: false, note: 'злам' },
            existingMachines
        )
        expect(brokenShortNote.ok).toBe(false)
        expect(brokenShortNote.errors.note).toBeTruthy()

        const brokenValidNote = validateMachine(
            { type: 'dryer', readableId: 5, working: false, note: 'Не гріє тен' },
            existingMachines
        )
        expect(brokenValidNote.ok).toBe(true)
    })

    test('відхиляє примітку довшу за 100 символів', () => {
        const result = validateMachine(
            { type: 'washer', readableId: 3, working: true, note: 'а'.repeat(101) },
            existingMachines
        )

        expect(result.ok).toBe(false)
        expect(result.errors.note).toBeTruthy()
    })
})