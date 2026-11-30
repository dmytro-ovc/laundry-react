export function validateMachine(input, machines, editingId = null) {
    const errors = {}
    if (input.type !== 'washer' && input.type !== 'dryer') {
        errors.type = 'Оберіть коректний тип машини.'
    }

    const rawId = String(input.readableId ?? '').trim()
    const numId = Number(rawId)

    if (rawId === '') errors.readableId = 'Укажіть номер машини.'
    else if (!Number.isInteger(numId) || numId < 1 || numId > 99) errors.readableId = 'Номер має бути цілим числом від 1 до 99.'
    else {
        const isDuplicate = machines.some(
            (m) => m.type === input.type && m.readableId === numId && m.id !== editingId
        )
        if (isDuplicate) errors.readableId = 'Машина цього типу з таким номером вже існує.'
    }

    const working = Boolean(input.working)
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    if (!working && note.length < 5) errors.note = 'Для непрацюючої машини вкажіть причину (від 5 символів).'
    else if (note.length > 100) errors.note = 'Примітка не повинна перевищувати 100 символів.'

    if (Object.keys(errors).length > 0) return { ok: false, errors }
    return {
        ok: true,
        errors: {},
        value: {
            type: input.type,
            readableId: numId,
            working,
            note,
        },
    }
}