import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { validateMachine } from "../domain/machineValidation.js";
import { laundryService } from '../services/laundryService.js';

const LaundryContext = createContext(null);

const getLocalISOString = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now - offset).toISOString().slice(0, 19);
};

export function LaundryProvider({ children }) {
    const [machines, setMachines] = useState([]);
    const [users, setUsers] = useState([]);
    const [history, setHistory] = useState([]);
    const [popupMessage, setPopupMessage] = useState(null);

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const user = users[0] ?? null

    const showPopup = (text) => {
        setPopupMessage(text);
        setTimeout(() => setPopupMessage(null), 3000);
    };

    const reload = useCallback(async () => {
        setIsLoading(true)
        setError(null)
        try {
            const data = await laundryService.fetchAllData();
            setMachines(data.machines)
            setUsers(data.users)
            setHistory(data.history)
        } catch (err) {
            setError(err.message || 'Помилка завантаження даних')
        } finally {
            setIsLoading(false)
        }
    }, []);

    useEffect(() => {
        let ignore = false

        laundryService.fetchAllData()
            .then((data) => {
                if (!ignore) {
                    setMachines(data.machines)
                    setUsers(data.users)
                    setHistory(data.history)
                }
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.message || 'Помилка завантаження даних')
                }
            })
            .finally(() => {
                if (!ignore) {
                    setIsLoading(false)
                }
            });

        return () => {
            ignore = true
        };
    }, [])

    const handleOccupy = async (type, machineId = null) => {
        if (!user) return null
        const machine = machineId
            ? machines.find(m => m.type === type && m.id === machineId && !m.occupied && m.working)
            : machines.find(m => m.type === type && !m.occupied && m.working);

        if (!machine) return null;

        const nextMachines = machines.map(m =>
            m.id === machine.id ? { ...m, occupied: true, occupiedBy: user.id } : m
        )
        const nextHistory = [
            {
                userId: user.id,
                machineId: machine.id,
                dateBegin: getLocalISOString(),
                dateEnd: null
            },
            ...history,
        ]

        try {
            await laundryService.saveMachines(nextMachines)
            await laundryService.saveHistory(nextHistory)
            setMachines(nextMachines)
            setHistory(nextHistory)

            const title = machine.type === 'washer' ? 'пральну' : 'сушильну'
            showPopup(`Ви зайняли ${title} машину №${machine.readableId}`)
            return machine
        } catch (err) {
            showPopup(err.message)
            return null
        }
    };

    const handleRelease = async (machineId) => {
        const machine = machines.find(m => m.id === machineId)
        if (!machine) return

        const nextMachines = machines.map(m =>
            m.id === machineId ? { ...m, occupied: false, occupiedBy: null } : m
        )
        const nextHistory = history.map(item =>
            item.machineId === machineId && item.dateEnd === null
                ? { ...item, dateEnd: getLocalISOString() }
                : item
        )

        try {
            await laundryService.saveMachines(nextMachines)
            await laundryService.saveHistory(nextHistory)
            setMachines(nextMachines)
            setHistory(nextHistory)

            const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
            showPopup(`Ви звільнили ${title} машину №${machine.readableId}`);
        } catch (err) {
            showPopup(err.message)
        }
    };

    const handleJoinQueue = async (machineId) => {
        if (!user) return
        const machine = machines.find(m => m.id === machineId);
        if (!machine) return

        const nextMachines = machines.map(m =>
            m.id === machineId && !m.queue.includes(user.id)
                ? { ...m, queue: [...m.queue, user.id] }
                : m
        );

        try {
            await laundryService.saveMachines(nextMachines)
            setMachines(nextMachines)

            const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
            showPopup(`Ви стали в чергу на ${title} машину №${machine.readableId}`);
        } catch (err) {
            showPopup(err.message)
        }
    };

    const handleLeaveQueue = async (machineId) => {
        if (!user) return;
        const machine = machines.find(m => m.id === machineId);
        if (!machine) return

        const nextMachines = machines.map(m =>
            m.id === machineId
                ? { ...m, queue: m.queue.filter(id => id !== user.id) }
                : m
        );

        try {
            await laundryService.saveMachines(nextMachines)
            setMachines(nextMachines)

            const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
            showPopup(`Ви покинули чергу на ${title} машину №${machine.readableId}`);
        } catch (err) {
            showPopup(err.message)
        }
    };

    const getUserName = (id) => {
        return users.find(u => u.id === id)?.name ?? 'Невідомий користувач';
    };

    const addMachine = async (machineData) => {
        if (!user?.isAdmin) return { ok: false, message: 'Недостатньо прав' };
        const validation = validateMachine(machineData, machines);
        if (!validation.ok) return validation;

        const newMachine = {
            id: Date.now(),
            ...validation.value,
            occupied: false,
            occupiedBy: null,
            queue: []
        };
        const nextMachines = [...machines, newMachine];

        try {
            await laundryService.saveMachines(nextMachines);
            setMachines(nextMachines);
            showPopup('Нову машину додано');
            return { ok: true, record: newMachine };
        } catch (err) {
            return { ok: false, message: err.message }
        }
    };

    const editMachine = async (machineId, updatedFields) => {
        if (!user?.isAdmin) return { ok: false, message: 'Недостатньо прав' };
        const current = machines.find(m => m.id === machineId);
        if (!current) return { ok: false, message: 'Машину не знайдено' };

        const validation = validateMachine({ ...current, ...updatedFields }, machines, machineId);
        if (!validation.ok) return validation;

        const nextMachines = machines.map(m =>
            m.id === machineId ? { ...m, ...validation.value } : m
        );

        try {
            await laundryService.saveMachines(nextMachines)
            setMachines(nextMachines)
            showPopup('Зміни збережено');
            return { ok: true };
        } catch (err) {
            return { ok: false, message: err.message }
        }
    };

    const deleteMachine = async (machineId) => {
        if (!user?.isAdmin) return { ok: false, message: 'Недостатньо прав' };
        const target = machines.find(m => m.id === machineId);
        if (!target) return { ok: false, message: 'Машину не знайдено' };
        if (target.occupied) return { ok: false, message: 'Неможливо видалити зайняту машину' };

        const nextMachines = machines.filter(m => m.id !== machineId);

        try {
            await laundryService.saveMachines(nextMachines);
            setMachines(nextMachines);
            showPopup('Машину видалено');
            return { ok: true };
        } catch (err) {
            return { ok: false, message: err.message }
        }
    };

    const value = {
        user,
        machines,
        popupMessage,
        history,
        isLoading,
        error,
        reload,
        setPopupMessage,
        handleOccupy,
        handleRelease,
        handleJoinQueue,
        handleLeaveQueue,
        getUserName,
        addMachine,
        editMachine,
        deleteMachine
    };

    return (
        <LaundryContext.Provider value={value}>
            {children}
        </LaundryContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLaundry() {
    return useContext(LaundryContext);
}