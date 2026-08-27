import { useState } from 'react';
import {
    allowOutSleeping,
    denyOutSleeping,
    revertOutSleeping,
} from '../types/outSleeping';
import { runWithLimit } from '../utils/concurrency';

/**
 * 외박 신청의 승인/거절/되돌리기를 처리한다.
 * 성공하면 `onSuccess`로 목록을 다시 불러오게 한다.
 */
export const useOutSleepingActions = (onSuccess?: () => void) => {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const run = async (task: () => Promise<unknown>, failureMessage: string) => {
        if (isPending) return false;

        setIsPending(true);
        setError(null);
        try {
            await task();
            onSuccess?.();
            return true;
        } catch (e) {
            console.error(e);
            setError(failureMessage);
            return false;
        } finally {
            setIsPending(false);
        }
    };

    return {
        isPending,
        error,
        allow: (id: string) => run(() => allowOutSleeping(id), '승인하지 못했어요.'),
        deny: (id: string, reason?: string) =>
            run(() => denyOutSleeping(id, reason), '거절하지 못했어요.'),
        revert: (id: string) =>
            run(() => revertOutSleeping(id), '되돌리지 못했어요.'),
        allowAll: (ids: string[]) =>
            run(
                () => runWithLimit(ids.map((id) => () => allowOutSleeping(id))),
                '일괄 승인하지 못했어요.'
            ),
        denyAll: (ids: string[], reason?: string) =>
            run(
                () =>
                    runWithLimit(
                        ids.map((id) => () => denyOutSleeping(id, reason))
                    ),
                '일괄 거절하지 못했어요.'
            ),
    };
};
