import { apiClient } from '../api/client.ts';
import type { PageResponse } from '@b1nd/api-client';

export type OutSleepingStatus = 'PENDING' | 'ALLOWED' | 'DENIED';

export interface OutSleepingStudent {
    name: string;
    grade: number;
    room: number;
    number: number;
}

export interface OutSleepingApplication {
    publicId: string;
    reason: string;
    status: OutSleepingStatus;
    student: OutSleepingStudent;
    /** 출발 일자 (`YYYY-MM-DD`) */
    startAt: string;
    /** 도착 일자 (`YYYY-MM-DD`) */
    endAt: string;
}

/** 하루치 외박 신청 목록 (GET /out-sleeping) */
export const getOutSleepingApplications = (params: {
    date: string;
    page: number;
    size?: number;
}) => {
    const { date, page, size = 20 } = params;
    const qs = new URLSearchParams({
        date,
        page: String(page),
        size: String(size),
    });

    return apiClient.get<PageResponse<OutSleepingApplication>>(
        `/out-sleeping?${qs.toString()}`
    );
};

/** 외박 승인 (PATCH /out-sleeping/{publicId}/allow) */
export const allowOutSleeping = (publicId: string) =>
    apiClient.patch(`/out-sleeping/${encodeURIComponent(publicId)}/allow`);

/** 외박 거절 (PATCH /out-sleeping/{publicId}/deny) — 사유는 없어도 된다 */
export const denyOutSleeping = (publicId: string, denyReason?: string) =>
    apiClient.patch(`/out-sleeping/${encodeURIComponent(publicId)}/deny`, {
        denyReason,
    });

/** 승인/거절 되돌리기 (PATCH /out-sleeping/{publicId}/revert) */
export const revertOutSleeping = (publicId: string) =>
    apiClient.patch(`/out-sleeping/${encodeURIComponent(publicId)}/revert`);

/** 학번 표기 — 예: `2404` */
export const getStudentNumber = ({ grade, room, number }: OutSleepingStudent) =>
    `${grade}${room}${String(number).padStart(2, '0')}`;
