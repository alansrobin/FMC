import { addDays, subDays, setYear, setMonth, setDate, startOfDay, isSunday, nextSunday, previousSunday } from 'date-fns';

/**
 * Calculates the date of Easter for a given year using the anonymous algorithm (Meeus/Jones/Butcher).
 * @param {number} year 
 * @returns {Date}
 */
function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(year, month - 1, day);
}

/**
 * Returns a list of Christian holidays for the given year.
 * @param {number} year 
 * @returns {Array} List of holiday objects
 */
export function getChristianHolidays(year) {
    const easter = getEasterDate(year);
    const christmas = new Date(year, 11, 25); // Dec 25
    const epiphany = new Date(year, 0, 6); // Jan 6

    // Movable Feasts relative to Easter
    const ashWednesday = subDays(easter, 46);
    const palmSunday = subDays(easter, 7);
    const goodFriday = subDays(easter, 2);
    const easterMonday = addDays(easter, 1);
    const ascension = addDays(easter, 39); // 40th day of Easter (Easter is day 1) -> +39 days
    const pentecost = addDays(easter, 49); // 50th day
    const corpusChristi = addDays(easter, 60); // Thursday after Trinity Sunday (which is Pentecost + 7)

    // Other Fixed/Calculated
    const baptismOfLord = nextSunday(epiphany); // Usually Sunday after Epiphany
    const stPatrick = new Date(year, 2, 17);
    const stGeorge = new Date(year, 3, 23);
    const allSaints = new Date(year, 10, 1);
    const allSouls = new Date(year, 10, 2);
    const stAndrew = new Date(year, 10, 30);

    // Christ the King: Last Sunday before Advent
    // Advent: 4th Sunday before Christmas.
    // Simplest way for Advent 1: Sunday nearest Nov 30?
    // Actually: First Sunday of Advent is the Sunday between Nov 27 and Dec 3.
    let advent1 = new Date(year, 10, 27); // Nov 27
    while (!isSunday(advent1)) {
        advent1 = addDays(advent1, 1);
    }

    const christTheKing = subDays(advent1, 7);

    const holidays = [
        { title: "Epiphany", date: epiphany, color: '#f39c12' }, // Gold
        { title: "Baptism of the Lord", date: baptismOfLord, color: '#f39c12' },
        { title: "Ash Wednesday", date: ashWednesday, color: '#8e44ad' }, // Purple
        { title: "St. Patrick's Day", date: stPatrick, color: '#27ae60' }, // Green
        { title: "Palm Sunday", date: palmSunday, color: '#e74c3c' }, // Red
        { title: "Good Friday", date: goodFriday, color: '#e74c3c' }, // Red
        { title: "Easter Sunday", date: easter, color: '#f1c40f' }, // Gold/White
        { title: "Easter Monday", date: easterMonday, color: '#f1c40f' },
        { title: "St. George's Day", date: stGeorge, color: '#c0392b' },
        { title: "Ascension of the Lord", date: ascension, color: '#f1c40f' },
        { title: "Pentecost", date: pentecost, color: '#e74c3c' }, // Red
        { title: "Corpus Christi", date: corpusChristi, color: '#f1c40f' },
        { title: "All Saints' Day", date: allSaints, color: '#f1c40f' },
        { title: "All Souls' Day", date: allSouls, color: '#7f8c8d' }, // Black/Violet
        { title: "Christ the King", date: christTheKing, color: '#f1c40f' },
        { title: "First Sunday of Advent", date: advent1, color: '#8e44ad' }, // Purple
        { title: "St. Andrew's Day", date: stAndrew, color: '#e74c3c' },
        { title: "Christmas", date: christmas, color: '#f1c40f' },
    ];

    return holidays.map(h => ({
        ...h,
        id: `holiday-${h.title}-${year}`,
        isHoliday: true,
        time: 'All Day'
    }));
}
