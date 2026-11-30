import { useState, useEffect } from "react";
import { useLaundry } from "../context/LaundryContext.jsx";
import { validateMachine } from "../domain/machineValidation.js";

function EditMachineForm({ machineId, onCloseForm }) {
    const { machines, addMachine, editMachine, deleteMachine, handleRelease } = useLaundry()
    const isNew = typeof machineId === 'string'
    const machine = machineId && !isNew ? machines.find(m => m.id === machineId) : null

    const [type, setType] = useState('washer')
    const [readableId, setReadableId] = useState('')
    const [working, setWorking] = useState(1)
    const [note, setNote] = useState('')
    const [errors, setErrors] = useState({})

    useEffect(() => {
        setErrors({})
        if (machine) {
            setType(machine.type)
            setReadableId(String(machine.readableId))
            setWorking(machine.working ? 1 : 0)
            setNote(machine.note ?? '')
        } else if (isNew) {
            setType(machineId.split('-')[1] || 'washer')
            setReadableId('')
            setWorking(1)
            setNote('')
        }
    }, [machineId, machine, isNew])

    if (!machineId) return null
    if (!isNew && !machine) return null

    const handleSubmit = (e) => {
        e.preventDefault()

        const validation = validateMachine(
            { type, readableId, working: Boolean(Number(working)), note },
            machines,
            machine?.id ?? null
        );

        if (!validation.ok) {
            setErrors(validation.errors)
            return
        }

        const result = isNew
            ? addMachine(validation.value)
            : editMachine(machine.id, validation.value)

        if (result && !result.ok) {
            setErrors(result.errors || { form: result.message })
            return
        }
        onCloseForm()
    };

    const handleDelete = () => {
        if (machine.occupied) {
            setErrors({ form: 'Неможливо видалити машину, поки вона зайнята.' })
            return
        }
        if (window.confirm(`Видалити машину №${machine.readableId}?`)) {
            deleteMachine(machine.id)
            onCloseForm()
        }
    };

    const title = isNew
        ? 'Нова машина'
        : `${machine.type === 'washer' ? 'Пральна' : 'Сушильна'} машина №${machine.readableId}`

    return (
        <div className='form-container'>
            <form className='edit-machine-form' onSubmit={handleSubmit} noValidate>
                <div className='edit-machine-form-header'>
                    <h2>{title}</h2>
                    <button type='button' className='button close-form' onClick={onCloseForm}>X</button>
                </div>

                <div className='machine-form-entry'>
                    <label htmlFor='machine-type'>Тип машини</label>
                    <select id='machine-type' value={type} aria-invalid={Boolean(errors.type)}
                        onChange={(e) => setType(e.target.value)}
                    >
                        <option value='washer'>Пральна</option>
                        <option value='dryer'>Сушильна</option>
                    </select>
                    {errors.type && <p style={{ color: '#ff5252', margin: '4px 0 0' }}>{errors.type}</p>}
                </div>

                <div className='machine-form-entry'>
                    <label htmlFor='machine-number'>Номер</label>
                    <input id='machine-number'
                           type='number'
                           min='1'
                           max='99'
                           value={readableId} aria-invalid={Boolean(errors.readableId)}
                        onChange={(e) => setReadableId(e.target.value)}
                    />
                    {errors.readableId && <p style={{ color: '#ff5252', margin: '4px 0 0' }}>{errors.readableId}</p>}
                </div>

                <div className='machine-form-entry'>
                    <label htmlFor='machine-status'>Статус</label>
                    <select id='machine-status' value={working}
                        onChange={(e) => setWorking(e.target.value)}
                    >
                        <option value={1}>Працює</option>
                        <option value={0}>Не працює</option>
                    </select>
                </div>

                <div className='machine-form-entry'>
                    <label htmlFor='machine-note'>
                        Примітка {Number(working) === 0 ? "(обов'язково)" : "(необов'язково)"}
                    </label>
                    <input id='machine-note' type='text' value={note} aria-invalid={Boolean(errors.note)}
                        placeholder={Number(working) === 0 ? 'Вкажіть причину несправності...' : 'Наприклад: 2 поверх'}
                        onChange={(e) => setNote(e.target.value)}
                    />
                    {errors.note && <p style={{ color: '#ff5252', margin: '4px 0 0' }}>{errors.note}</p>}
                </div>

                {errors.form && <p style={{ color: '#ff5252', marginTop: '10px' }}>{errors.form}</p>}

                <div className='machine-form-actions'>
                    <button type='submit' className='button occupy'>Зберегти</button>
                    {!isNew && machine.occupied && (
                        <button type='button' className='button edit' onClick={() => handleRelease(machine.id)}>
                            Звільнити
                        </button>
                    )}
                    {!isNew && (
                        <button type='button' className='button delete' onClick={handleDelete}>
                            Видалити
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default EditMachineForm;