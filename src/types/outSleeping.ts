import { apiClient } from '../api/client.ts';
import type { PageResponse } from '@b1nd/api-client';

export type OutSleepingStatus = 'PENDING' | 'ALLOWED' | 'DENIED';

export type OutSleepingReasonType =
    | 'PERSONAL'
    | 'TRAINING'
    | 'INTERNSHIP'
    | 'SILICON_VALLEY'
    | 'SICK_LEAVE'
    | 'ETC';

export const OUT_SLEEPING_REASON_LABELS: Record<OutSleepingReasonType, string> = {
    PERSONAL: '일반 외박',
    TRAINING: '연수',
    INTERNSHIP: '현장실습',
    SILICON_VALLEY: '실리콘벨리',
    SICK_LEAVE: '병가',
    ETC: '기타',
};

export interface OutSleepingStudent {
    name: string;
    grade: number;
    room: number;
    number: number;
}

export interface OutSleepingApplication {
    publicId: string;
    reasonType: OutSleepingReasonType;
    reason: string | null;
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

/** 사유 표기 — 기타는 학생이 쓴 사유를 괄호로 붙인다 */
export const formatReason = ({ reasonType, reason }: OutSleepingApplication) =>
    reasonType === 'ETC' && reason
        ? `기타 (${reason})`
        : OUT_SLEEPING_REASON_LABELS[reasonType];
