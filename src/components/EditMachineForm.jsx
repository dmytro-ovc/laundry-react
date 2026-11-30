import { useState, useEffect } from "react";
import { useLaundry } from "../context/LaundryContext.jsx";

function EditMachineForm({ machineId, onCloseForm }) {
    const { machines, addMachine, editMachine, deleteMachine, handleRelease } = useLaundry()
    if (!machineId) return null;
    const isNew = typeof machineId === 'string'
    const machine = isNew ? null : machines.find(m => m.id === machineId)

    const [type, setType] = useState('washer')
    const [readableId, setReadableId] = useState('')
    const [working, setWorking] = useState(1)
    const [error, setError] = useState('')

    useEffect(() => {
        setError('')
        if (machine) {
            setType(machine.type)
            setReadableId(machine.readableId)
            setWorking(machine.working ? 1 : 0)
        } else if (isNew) {
            setType(machineId.split('-')[1])
            setReadableId('')
            setWorking(1)
        }
    }, [machineId, machine, isNew])

    if (!machineId) return null
    if (!isNew && !machine) return null

    const handleSubmit = (e) => {
        e.preventDefault()
        const numId = Number(readableId)

        if (!readableId || numId < 1) {
            setError('Введіть коректний номер (від 1)')
            return
        }

        const isDuplicate = machines.some(
            m => m.type === type && m.readableId === numId && m.id !== machine?.id
        );
        if (isDuplicate) {
            setError('Машина цього типу з таким номером вже існує')
            return
        }

        const payload = {
            type,
            readableId: numId,
            working: Boolean(Number(working))
        };

        if (isNew) {
            addMachine(payload)
        } else {
            editMachine(machine.id, payload)
        }
        onCloseForm()
    };

    const handleDelete = () => {
        if (machine.occupied) {
            setError('Неможливо видалити машину, поки вона зайнята')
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
            <form className='edit-machine-form' onSubmit={handleSubmit}>
                <div className='edit-machine-form-header'>
                    <h2>{title}</h2>
                    <button type='button' className='button close-form' onClick={onCloseForm}>X</button>
                </div>

                <div className='machine-form-entry'>
                    <p>Тип машини</p>
                    <select value={type} onChange={(e) => setType(e.target.value)}>
                        <option value='washer'>Пральна</option>
                        <option value='dryer'>Сушильна</option>
                    </select>
                </div>

                <div className='machine-form-entry'>
                    <p>Номер</p>
                    <input
                        type='number'
                        min='1'
                        value={readableId}
                        onChange={(e) => setReadableId(e.target.value)}
                    />
                </div>

                <div className='machine-form-entry'>
                    <p>Статус</p>
                    <select value={working} onChange={(e) => setWorking(e.target.value)}>
                        <option value={1}>Працює</option>
                        <option value={0}>Не працює</option>
                    </select>
                </div>

                {error && <p style={{ color: '#ff5252', marginTop: '10px' }}>{error}</p>}

                <div className='machine-form-actions'>
                    <button type='submit' className='button occupy'>Зберегти</button>
                    {!isNew && machine.occupied && (
                        <button type='button' className='button edit' onClick={() => {handleRelease(machine.id)}}>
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