import { useState } from 'react';
import { Dialog } from '../../../../components/Dialog';
import {
    formatReason,
    getStudentNumber,
    type OutSleepingApplication,
} from '../../../../types/outSleeping';
import { formatMonthDay } from '../../../../utils/date';

interface Props {
    application: OutSleepingApplication;
    isPending: boolean;
    error: string | null;
    onClose: () => void;
    onAllow: () => void;
    onDeny: (reason?: string) => void;
    onRevert: () => void;
}

/** 신청 한 건의 상세와 승인/거절/되돌리기 */
export const ApplicationDialog = ({
    application,
    isPending,
    error,
    onClose,
    onAllow,
    onDeny,
    onRevert,
}: Props) => {
    const [denyReason, setDenyReason] = useState('');
    const [isDenying, setIsDenying] = useState(false);
    const isHandled = application.status !== 'PENDING';

    return (
        <Dialog
            label={`${application.student.name} 외박 신청`}
            onClose={onClose}
        >
            <h2 className="dialog__title">{application.student.name}</h2>

            <div className="dialog__rows">
                <p className="dialog__row">
                    학생 정보 : {getStudentNumber(application.student)}
                </p>
                <p className="dialog__row">
                    출발 일자 : {formatMonthDay(application.startAt)}
                </p>
                <p className="dialog__row">
                    도착 일자 : {formatMonthDay(application.endAt)}
                </p>
                <p className="dialog__row">사유 : {formatReason(application)}</p>
            </div>

            {error && <p className="dialog__error">{error}</p>}

            {isDenying ? (
                <div className="dialog__actions">
                    <input
                        className="dialog__input"
                        type="text"
                        placeholder="거절 사유 (선택)"
                        value={denyReason}
                        onChange={(e) => setDenyReason(e.target.value)}
                        autoFocus
                    />
                    <div className="dialog__action-row">
                        <button
                            type="button"
                            className="dialog__button dialog__button--neutral"
                            onClick={() => setIsDenying(false)}
                            disabled={isPending}
                        >
                            취소
                        </button>
                        <button
                            type="button"
                            className="dialog__button dialog__button--danger"
                            onClick={() => onDeny(denyReason.trim() || undefined)}
                            disabled={isPending}
                        >
                            거절하기
                        </button>
                    </div>
                </div>
            ) : (
                <div className="dialog__actions">
                    {isHandled ? (
                        <button
                            type="button"
                            className="dialog__button dialog__button--danger"
                            onClick={onRevert}
                            disabled={isPending}
                        >
                            되돌리기
                        </button>
                    ) : (
                        <div className="dialog__action-row">
                            <button
                                type="button"
                                className="dialog__button dialog__button--allow"
                                onClick={onAllow}
                                disabled={isPending}
                            >
                                승인
                            </button>
                            <button
                                type="button"
                                className="dialog__button dialog__button--danger"
                                onClick={() => setIsDenying(true)}
                                disabled={isPending}
                            >
                                거절
                            </button>
                        </div>
                    )}

                    <button
                        type="button"
                        className="dialog__button dialog__button--neutral"
                        onClick={onClose}
                        disabled={isPending}
                    >
                        닫기
                    </button>
                </div>
            )}
        </Dialog>
    );
};

export default ApplicationDialog;
