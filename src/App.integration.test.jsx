import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, test, vi } from 'vitest'
import Root from './Root.jsx'
import { LaundryProvider } from './context/LaundryContext.jsx'
import { laundryService } from './services/laundryService.js'
import { deferred } from './test/deferred.js'

vi.mock('./services/laundryService.js', () => ({
    laundryService: {
        fetchAllData: vi.fn(),
        saveMachines: vi.fn(),
        saveHistory: vi.fn(),
        resetStorage: vi.fn(),
    },
}))

const initialData = {
    machines: [
        { id: 1, readableId: 1, occupied: false, occupiedBy: null, queue: [], type: "washer", working: true, note: "1 поверх" },
        { id: 2, readableId: 1, occupied: false, occupiedBy: null, queue: [], type: "dryer", working: true, note: "" },
    ],
    history: [],
    users: [
        { id: 1, name: 'Адмін', isAdmin: true },
    ],
}

function renderApp(initialPath = '/') {
    const user = userEvent.setup()
    render(
        <MemoryRouter initialEntries={[initialPath]}>
            <LaundryProvider>
                <Root />
            </LaundryProvider>
        </MemoryRouter>
    )
    return user
}

describe('Інтеграційні сценарії застосунку', () => {
    beforeEach(() => {
        laundryService.fetchAllData.mockReset()
        laundryService.saveMachines.mockReset()
        laundryService.saveHistory.mockReset()

        laundryService.fetchAllData.mockResolvedValue(structuredClone(initialData))
        laundryService.saveMachines.mockImplementation(async (machines) => machines)
        laundryService.saveHistory.mockImplementation(async (history) => history)
    })

    test('показує екран завантаження до отримання даних із сервісу', async () => {
        const pending = deferred()
        laundryService.fetchAllData.mockReturnValueOnce(pending.promise)

        renderApp('/machines')

        expect(screen.getByText('Завантаження даних...')).toBeInTheDocument()

        await act(async () => {
            pending.resolve(structuredClone(initialData))
            await pending.promise
        })

        expect(screen.queryByText('Завантаження даних...')).not.toBeInTheDocument()
        expect((await screen.findAllByText(/Пральні машини/i)).length).toBeGreaterThan(0)
    })

    test('після відмови завантаження показує помилку та дозволяє повторити запит', async () => {
        laundryService.fetchAllData
            .mockRejectedValueOnce(new Error('Не вдалося зв’язатися із сервером пральні.'))
            .mockResolvedValueOnce(structuredClone(initialData))

        const user = renderApp('/machines')

        expect(await screen.findByText('Не вдалося зв’язатися із сервером пральні.')).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Повторити' }))

        expect((await screen.findAllByText(/Пральні машини/i)).length).toBeGreaterThan(0)
        expect(
            screen.queryByText('Не вдалося зв’язатися із сервером пральні.')
        ).not.toBeInTheDocument()
    })

    test('відображає сторінку 404 для невідомого маршруту', async () => {
        renderApp('/unknown-route')
        expect(await screen.findByRole('heading', { name: /404/i })).toBeInTheDocument()
    })

    test('відображає повідомлення для неіснуючої машини', async () => {
        renderApp('/machines/999')
        expect(await screen.findByText(/не знайдено/i)).toBeInTheDocument()
    })

    test('створює нову пральну машину в адмін-панелі та зберігає через сервіс', async () => {
        const user = renderApp('/admin')

        const addButtons = await screen.findAllByRole('button', { name: '+' })
        await user.click(addButtons[0])

        await user.type(screen.getByLabelText(/Номер/i), '3')
        await user.type(screen.getByLabelText(/Примітка/i), 'Нова машина')
        await user.click(screen.getByRole('button', { name: 'Зберегти' }))

        expect(await screen.findByText(/№3/)).toBeInTheDocument()
        expect(laundryService.saveMachines).toHaveBeenCalledTimes(1)
        expect(laundryService.saveMachines).toHaveBeenCalledWith(
            expect.arrayContaining([
                expect.objectContaining({
                    type: 'washer',
                    readableId: 3,
                    note: 'Нова машина',
                }),
            ])
        )
    })
})