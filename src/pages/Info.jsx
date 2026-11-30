import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useLaundry } from "../context/LaundryContext.jsx";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { BarChart } from '@mui/x-charts/BarChart';
import InfoCard from "../components/InfoCard.jsx";

const darkTheme = createTheme({
    palette: {
        mode: 'dark',
    },
});

function formatMinutes(totalMins) {
    const hours = Math.floor(totalMins / 60);
    const mins = Math.round(totalMins % 60);
    if (hours === 0) return `${mins} хв.`;
    return `${hours} год. ${mins} хв.`;
}

const ALLOWED_RANGES = ['all', 'month', '2-weeks', 'week', 'today']

function Info() {
    const { history, machines, getUserName } = useLaundry();
    const [searchParams, setSearchParams] = useSearchParams()

    const rawRange = searchParams.get('range')
    const timerange = ALLOWED_RANGES.includes(rawRange) ? rawRange : 'all'

    const handleRangeChange = (nextRange) => {
        const next = new URLSearchParams(searchParams)
        if (nextRange === 'all') {
            next.delete('range')
        } else {
            next.set('range', nextRange)
        }
        setSearchParams(next)
    };

    const stats = useMemo(() => {
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const dayInMs = 24 * 60 * 60 * 1000;

        const filteredHistory = history.filter(entry => {
            if (timerange === 'all') return true;

            const entryDate = new Date(entry.dateBegin);

            switch (timerange) {
                case 'today':
                    return entryDate >= startOfToday;
                case 'week':
                    return (now - entryDate) <= 7 * dayInMs;
                case '2-weeks':
                    return (now - entryDate) <= 14 * dayInMs;
                case 'month':
                    return (now - entryDate) <= 30 * dayInMs;
                default:
                    return true;
            }
        });

        let washesCount = 0;
        let dryingsCount = 0;
        let totalMinutes = 0;
        let completedSessions = 0;

        const usagesByMachineId = {};
        const usagesByUserId = {};

        for (const entry of filteredHistory) {
            const machine = machines.find(m => m.id === entry.machineId);

            if (machine?.type === 'washer') washesCount++;
            if (machine?.type === 'dryer') dryingsCount++;

            if (entry.dateEnd) {
                const start = new Date(entry.dateBegin);
                const end = new Date(entry.dateEnd);
                const diffMins = Math.max(0, (end - start) / 60000);
                totalMinutes += diffMins;
                completedSessions++;
            }
            usagesByMachineId[entry.machineId] = (usagesByMachineId[entry.machineId] || 0) + 1;
            usagesByUserId[entry.userId] = (usagesByUserId[entry.userId] || 0) + 1;
        }

        const avgMinutes = completedSessions > 0 ? totalMinutes / completedSessions : 0;
        const machineLabels = machines.map(m =>
            `${m.type === 'washer' ? 'Пральна' : 'Сушильна'} №${m.readableId}`
        );
        const machineData = machines.map(m => usagesByMachineId[m.id] || 0);

        const sortedUsers = Object.entries(usagesByUserId)
            .sort(([, a], [, b]) => b - a);
        const userLabels = sortedUsers.map(([userId]) => getUserName(Number(userId)));
        const userData = sortedUsers.map(([, count]) => count);

        return {
            washesCount,
            dryingsCount,
            totalTimeText: formatMinutes(totalMinutes),
            avgTimeText: formatMinutes(avgMinutes),
            machineLabels,
            machineData,
            userLabels,
            userData
        };
    }, [history, machines, getUserName, timerange]);

    return (
        <div className='info-container'>
            <div className='info-filters'>
                <p>Показати статистику за:</p>
                <select id='info-date-selector' value={timerange} onChange={(e) => handleRangeChange(e.target.value)}>
                    <option value='all'>Весь час</option>
                    <option value='month'>Місяць</option>
                    <option value='2-weeks'>2 тижні</option>
                    <option value='week'>Тиждень</option>
                    <option value='today'>Сьогодні</option>
                </select>
            </div>
            <div className='general-info'>
                <h1>Загальна інформація</h1>
                <div className='card-list'>
                    <InfoCard title={'Всього прань'} value={stats.washesCount} />
                    <InfoCard title={'Всього сушінь'} value={stats.dryingsCount} />
                    <InfoCard title={'Сумарний час роботи'} value={stats.totalTimeText} />
                    <InfoCard title={'Середня тривалість сеансу'} value={stats.avgTimeText} />
                </div>
            </div>

            <ThemeProvider theme={darkTheme}>
                <div className='charts-grid'>
                    <div className='chart-box'>
                        <h1>Завантаженість обладнання</h1>
                        <BarChart
                            xAxis={[{ scaleType: 'band', data: stats.machineLabels }]}
                            series={[{ data: stats.machineData, label: 'Кількість циклів', color: '#5849be' }]}
                            height={300}
                        />
                    </div>

                    <div className='chart-box'>
                        <h1>Активність мешканців</h1>
                        <BarChart
                            xAxis={[{ scaleType: 'band', data: stats.userLabels }]}
                            series={[{ data: stats.userData, label: 'Використань пральні', color: '#33769F' }]}
                            height={300}
                        />
                    </div>
                </div>
            </ThemeProvider>
        </div>
    );
}

export default Info;