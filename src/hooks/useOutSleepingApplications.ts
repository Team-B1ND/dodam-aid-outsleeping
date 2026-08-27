import { useCallback, useEffect, useState } from 'react';
import {
    getOutSleepingApplications,
    type OutSleepingApplication,
    type OutSleepingStatus,
} from '../types/outSleeping';
import { getAuthFailure, type AuthFailure } from '../api/error';
import { fetchAllPages } from '../api/paging';

const PAGE_SIZE = 100;

/** 처리해야 할 신청이 위로 오도록 하는 순서 */
const STATUS_ORDER: Record<OutSleepingStatus, number> = {
    PENDING: 0,
    ALLOWED: 1,
    DENIED: 2,
};

/**
 * 하루치 외박 신청 목록.
 * 서버가 상태를 섞어 내려주므로 대기중 → 승인 → 거절 순으로 다시 세운다.
 */
export const useOutSleepingApplications = (date: string) => {
    const [applications, setApplications] = useState<OutSleepingApplication[]>(
        []
    );
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [authFailure, setAuthFailure] = useState<AuthFailure | null>(null);

    const fetch = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        setAuthFailure(null);

        try {
            const all = await fetchAllPages((page) =>
                getOutSleepingApplications({ date, page, size: PAGE_SIZE })
            );

            // sort는 안정 정렬이라 같은 상태끼리는 서버가 준 순서가 유지된다
            setApplications(
                [...all].sort(
                    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
                )
            );
        } catch (e) {
            const failure = getAuthFailure(e);
            if (failure) setAuthFailure(failure);
            else setError('외박 신청을 불러오지 못했어요.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [date]);

    useEffect(() => {
        void Promise.resolve().then(fetch);
    }, [fetch]);

    return { applications, isLoading, error, authFailure, refetch: fetch };
};
