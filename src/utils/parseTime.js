export function parseTime(entry) {
    const start = new Date(entry.dateBegin);
    const end = entry.dateEnd ? new Date(entry.dateEnd) : null;

    const dateStr = start.toLocaleDateString('uk-UA', {
        day: '2-digit',
        month: '2-digit',
        year: start.getFullYear() === new Date().getFullYear() ? undefined : 'numeric'
    });

    const timeOpts = { hour: '2-digit', minute: '2-digit' };
    const startTime = start.toLocaleTimeString('uk-UA', timeOpts);

    if (!end) {
        return {
            dateStr,
            timeRange: `${startTime} - триває`,
            durationMinutes: 0,
            durationText: 'активна сесія'
        };
    }

    const endTime = end.toLocaleTimeString('uk-UA', timeOpts);

    const durationMinutes = Math.round((end - start) / 60000);
    const hours = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;

    const durationText = hours > 0
        ? `${hours} год. ${mins} хв.`
        : `${mins} хв.`;

    return {
        dateStr,
        timeRange: `${startTime} - ${endTime}`,
        durationMinutes,
        durationText
    };
}