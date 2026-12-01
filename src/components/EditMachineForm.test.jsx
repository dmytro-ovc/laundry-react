import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import EditMachineForm from './EditMachineForm.jsx'
import { useLaundry } from '../context/LaundryContext.jsx'

vi.mock('../context/LaundryContext.jsx', () => ({
    useLaundry: vi.fn(),
}))

const mockMachines = [
    { id: 10, readableId: 1, occupied: false, occupiedBy: null, queue: [], type: "washer", working: true, note: "" },
]

describe('EditMachineForm', () => {
    const addMachine = vi.fn()
    const editMachine = vi.fn()
    const deleteMachine = vi.fn()
    const handleRelease = vi.fn()
    const onCloseForm = vi.fn()

    beforeEach(() => {
        useLaundry.mockReturnValue({
            machines: mockMachines,
            addMachine,
            editMachine,
            deleteMachine,
            handleRelease,
        })
    })

    test('не відправляє форму з порожнім номером і показує помилку біля поля', async () => {
        const user = userEvent.setup()
        render(<EditMachineForm machineId="new-washer" onCloseForm={onCloseForm} />)

        await user.click(screen.getByRole('button', { name: 'Зберегти' }))

        const numberInput = screen.getByLabelText(/Номер/i)
        expect(numberInput).toHaveAttribute('aria-invalid', 'true')
        expect(screen.getByText('Укажіть номер машини.')).toBeInTheDocument()
        expect(addMachine).not.toHaveBeenCalled()
        expect(onCloseForm).not.toHaveBeenCalled()
    })

    test('після відмови збереження залишає введені дані та дозволяє повторити спробу', async () => {
        const user = userEvent.setup()
        addMachine
            .mockResolvedValueOnce({ ok: false, message: 'Сервіс тимчасово недоступний.' })
            .mockResolvedValueOnce({ ok: true })

        render(<EditMachineForm machineId="new-dryer" onCloseForm={onCloseForm} />)

        const numberInput = screen.getByLabelText(/Номер/i)
        const noteInput = screen.getByLabelText(/Примітка/i)

        await user.type(numberInput, '4')
        await user.type(noteInput, 'Біля вікна')
        await user.click(screen.getByRole('button', { name: 'Зберегти' }))

        // Помилка відобразилась, але чернетка збереглася
        expect(await screen.findByText('Сервіс тимчасово недоступний.')).toBeInTheDocument()
        expect(numberInput).toHaveValue(4)
        expect(noteInput).toHaveValue('Біля вікна')
        expect(onCloseForm).not.toHaveBeenCalled()

        // Повторне натискання після відновлення
        await user.click(screen.getByRole('button', { name: 'Зберегти' }))

        expect(addMachine).toHaveBeenCalledTimes(2)
        expect(addMachine).toHaveBeenLastCalledWith({
            type: 'dryer',
            readableId: 4,
            working: true,
            note: 'Біля вікна',
        })
        expect(onCloseForm).toHaveBeenCalledTimes(1)
    })

    test('скасування підтвердження не викликає видалення машини', async () => {
        const user = userEvent.setup()
        const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)

        render(<EditMachineForm machineId={10} onCloseForm={onCloseForm} />)

        await user.click(screen.getByRole('button', { name: 'Видалити' }))

        expect(confirmSpy).toHaveBeenCalledTimes(1)
        expect(deleteMachine).not.toHaveBeenCalled()
        expect(onCloseForm).not.toHaveBeenCalled()

        confirmSpy.mockRestore()
    })
})