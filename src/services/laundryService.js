import initialMachines from '../data/machines.json';
import initialUsers from '../data/users.json';
import initialHistory from '../data/history.json';

const STORAGE_KEYS = {
    machines: 'laundry_machines_v1',
    history: 'laundry_history_v1',
    users: 'laundry_users_v1',
    simulateError: 'laundry_simulate_error',
}

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))
function checkSimulatedError() {
    if (localStorage.getItem(STORAGE_KEYS.simulateError) === '1') {
        throw new Error('Не вдалося зв’язатися із сервером пральні. Спробуйте ще раз.')
    }
}

function read(key, fallbackData) {
    const raw = localStorage.getItem(key)
    if (raw) {
        try {
            return JSON.parse(raw)
        } catch {
            // Повертання даних за замовчуванням у разі пошкодження
        }
    }
    localStorage.setItem(key, JSON.stringify(fallbackData))
    return fallbackData
}

export const laundryService = {
    async fetchAllData() {
        await delay(350)
        checkSimulatedError()
        const machines = read(STORAGE_KEYS.machines, initialMachines)
        const history = read(STORAGE_KEYS.history, initialHistory)
        const users = read(STORAGE_KEYS.users, initialUsers)

        return { machines, history, users }
    },
    async saveMachines(machines) {
        await delay(150)
        checkSimulatedError()
        localStorage.setItem(STORAGE_KEYS.machines, JSON.stringify(machines))
        return machines
    },
    async saveHistory(history) {
        await delay(100)
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
        return history
    },
    resetStorage() {
        localStorage.removeItem(STORAGE_KEYS.machines)
        localStorage.removeItem(STORAGE_KEYS.history)
        localStorage.removeItem(STORAGE_KEYS.users)
    },
};