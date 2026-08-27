/** 오늘 날짜를 서버가 쓰는 `YYYY-MM-DD` 형식으로 반환 */
export const getToday = () => toDateString(new Date());

/** `Date` -> `YYYY-MM-DD` (기기의 로컬 날짜 기준) */
export const toDateString = (date: Date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * `YYYY-MM-DD`에서 며칠 앞뒤로 옮긴 날짜.
 * `new Date('2026-08-27')`는 UTC로 읽혀서 시간대에 따라 하루가 밀리므로
 * 연·월·일을 직접 넣어 로컬 날짜로 만든다.
 */
export const shiftDate = (date: string, days: number) => {
    const [year, month, day] = date.split('-').map(Number);
    return toDateString(new Date(year, month - 1, day + days));
};

/** `YYYY-MM-DD` -> `MM월 DD일` (뒤에 시각이 붙어 와도 날짜만 본다) */
export const formatMonthDay = (date: string) => {
    const [, month, day] = date.slice(0, 10).split('-');
    return `${month}월 ${day}일`;
};

/** 외박 기간 표기 — 하루짜리면 한 번만 쓴다 */
export const formatPeriod = (startAt: string, endAt: string) => {
    const start = formatMonthDay(startAt);
    const end = formatMonthDay(endAt);

    return start === end ? start : `${start} ~ ${end}`;
};
