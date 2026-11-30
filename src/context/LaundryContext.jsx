import {createContext, useContext, useState} from 'react';
import initialMachines from '../data/machines.json';
import initialUsers from '../data/users.json';
import initialHistory from '../data/history.json';
import {validateMachine} from "../domain/machineValidation.js";

const LaundryContext = createContext(null);

const getLocalISOString = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now - offset).toISOString().slice(0, 19);
};

export function LaundryProvider({ children }) {
    const user = initialUsers[0];

    const [machines, setMachines] = useState(initialMachines);
    const [users, setUsers] = useState(initialUsers);
    const [history, setHistory] = useState(initialHistory);
    const [popupMessage, setPopupMessage] = useState(null);

    const showPopup = (text) => {
        setPopupMessage(text);
        setTimeout(() => setPopupMessage(null), 3000);
    };

    const handleOccupy = (type, machineId = null) => {
        const machine = machineId
            ? machines.find(m => m.type === type && m.id === machineId && !m.occupied)
            : machines.find(m => m.type === type && !m.occupied);

        if (!machine) return null;

        setMachines(prev =>
            prev.map(m =>
                m.id === machine.id ? { ...m, occupied: true, occupiedBy: user.id } : m
            )
        );

        const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
        showPopup(`Ви зайняли ${title} машину №${machine.readableId}`);

        const now = new Date()
        setHistory(
            [
                {
                    userId: user.id,
                    machineId: machine.id,
                    dateBegin: getLocalISOString(),
                    dateEnd: null
                },
                ...history,
            ]
        )

        return machine;
    };

    const handleRelease = (machineId) => {
        const machine = machines.find(m => m.id === machineId);

        setMachines(prev =>
            prev.map(m =>
                m.id === machineId ? { ...m, occupied: false, occupiedBy: null } : m
            )
        );

        const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
        showPopup(`Ви звільнили ${title} машину №${machine.readableId}`);

        setHistory(prev =>
            prev.map(item =>
                item.machineId === machineId && item.dateEnd === null
                    ? { ...item, dateEnd: getLocalISOString() }
                    : item
            )
        );
    };

    const handleJoinQueue = (machineId) => {
        const machine = machines.find(m => m.id === machineId);

        setMachines(prev =>
            prev.map(m =>
                m.id === machineId && !m.queue.includes(user.id)
                    ? { ...m, queue: [...m.queue, user.id] }
                    : m
            )
        );

        const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
        showPopup(`Ви стали в чергу на ${title} машину №${machine.readableId}`);
    };

    const handleLeaveQueue = (machineId) => {
        const machine = machines.find(m => m.id === machineId);

        setMachines(prev =>
            prev.map(m =>
                m.id === machineId
                    ? { ...m, queue: m.queue.filter(id => id !== user.id) }
                    : m
            )
        );

        const title = machine.type === 'washer' ? 'пральну' : 'сушильну';
        showPopup(`Ви покинули чергу на ${title} машину №${machine.readableId}`);
    };

    const getUserName = (id) => {
        return users.find(u => u.id === id)?.name ?? 'Невідомий користувач';
    };

    const addMachine = (machineData) => {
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
        setMachines(prev => [...prev, newMachine]);
        showPopup('Нову машину додано');
        return { ok: true, record: newMachine };
    };

    const editMachine = (machineId, updatedFields) => {
        if (!user?.isAdmin) return { ok: false, message: 'Недостатньо прав' };
        const current = machines.find(m => m.id === machineId);
        if (!current) return { ok: false, message: 'Машину не знайдено' };

        const validation = validateMachine({ ...current, ...updatedFields }, machines, machineId);
        if (!validation.ok) return validation;

        setMachines(prev =>
            prev.map(m => (m.id === machineId ? { ...m, ...validation.value } : m))
        );
        showPopup('Зміни збережено');
        return { ok: true };
    };

    const deleteMachine = (machineId) => {
        if (!user?.isAdmin) return { ok: false, message: 'Недостатньо прав' };
        const target = machines.find(m => m.id === machineId);
        if (!target) return { ok: false, message: 'Машину не знайдено' };
        if (target.occupied) return { ok: false, message: 'Неможливо видалити зайняту машину' };

        setMachines(prev => prev.filter(m => m.id !== machineId));
        showPopup('Машину видалено');
        return { ok: true };
    };

    const value = {
        user,
        machines,
        popupMessage,
        history,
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

export function useLaundry() {
    return useContext(LaundryContext);
}