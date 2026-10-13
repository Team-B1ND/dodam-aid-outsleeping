import { useState } from 'react';
import { Dropdown, TextField } from '@b1nd/dodam-design-system/components';
import { PageShell, CenteredScreen } from '../../components/PageShell';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { NoPermission, SessionExpired } from '../../components/NoPermission';
import { DenyDialog } from '../../components/DenyDialog';
import { PullToRefreshList } from '../../components/PullToRefreshList';
import { ApplicationDialog } from './components/ApplicationDialog';
import { useOutSleepingApplications } from '../../hooks/useOutSleepingApplications';
import { useOutSleepingActions } from '../../hooks/useOutSleepingActions';
import {
    getStudentNumber,
    OUT_SLEEPING_REASON_LABELS,
    type OutSleepingApplication,
    type OutSleepingStatus,
} from '../../types/outSleeping';
import { formatPeriod, getToday, shiftDate } from '../../utils/date';
import { DROPDOWN_STYLE } from '../dropdownStyle';

// 드롭다운 라벨이자 "거르지 않음"을 뜻하는 값 — 필터 조건과 반드시 같아야 한다
const ALL_GRADES = '학년';
const ALL_CLASS_ROOMS = '반';
const ALL_STATUSES = '상태';
const ALL_REASONS = '사유';

const GRADES = [
    { name: ALL_GRADES, value: ALL_GRADES },
    { name: '1학년', value: '1학년' },
    { name: '2학년', value: '2학년' },
    { name: '3학년', value: '3학년' },
];

const CLASS_ROOMS = [
    { name: ALL_CLASS_ROOMS, value: ALL_CLASS_ROOMS },
    { name: '1반', value: '1반' },
    { name: '2반', value: '2반' },
    { name: '3반', value: '3반' },
    { name: '4반', value: '4반' },
];

const STATUSES = [
    { name: ALL_STATUSES, value: ALL_STATUSES },
    { name: '대기중', value: '대기중' },
    { name: '승인', value: '승인' },
    { name: '거절', value: '거절' },
];

const REASONS = [
    { name: ALL_REASONS, value: ALL_REASONS },
    ...Object.entries(OUT_SLEEPING_REASON_LABELS).map(([value, name]) => ({
        name,
        value,
    })),
];

const STATUS_TEXT: Record<OutSleepingStatus, string> = {
    PENDING: '대기중',
    ALLOWED: '승인',
    DENIED: '거절',
};

const STATUS_CLASS: Record<OutSleepingStatus, string> = {
    PENDING: '',
    ALLOWED: 'out-sleeping-list__status--allowed',
    DENIED: 'out-sleeping-list__status--denied',
};

export const OutSleepingPage = () => {
    const [date, setDate] = useState(getToday());
    const { applications, isLoading, error, authFailure, refetch } =
        useOutSleepingApplications(date);

    const [gradeSelected, setGradeSelected] = useState(ALL_GRADES);
    const [classRoomSelected, setClassRoomSelected] = useState(ALL_CLASS_ROOMS);
    const [statusSelected, setStatusSelected] = useState(ALL_STATUSES);
    const [reasonSelected, setReasonSelected] = useState(ALL_REASONS);
    const [searchTerm, setSearchTerm] = useState('');
    const [selected, setSelected] = useState<OutSleepingApplication | null>(null);
    const [isBulkDenying, setIsBulkDenying] = useState(false);

    const actions = useOutSleepingActions(() => {
        setSelected(null);
        setIsBulkDenying(false);
        void refetch();
    });

    if (authFailure) {
        return (
            <CenteredScreen>
                {authFailure === 'forbidden' ? (
                    <NoPermission />
                ) : (
                    <SessionExpired onRetry={() => void refetch()} />
                )}
            </CenteredScreen>
        );
    }

    const filtered = applications.filter((application) => {
        const { student } = application;

        const matchGrade =
            gradeSelected === ALL_GRADES ||
            String(student.grade) === gradeSelected[0];
        const matchClass =
            classRoomSelected === ALL_CLASS_ROOMS ||
            String(student.room) === classRoomSelected[0];
        const matchStatus =
            statusSelected === ALL_STATUSES ||
            STATUS_TEXT[application.status] === statusSelected;
        const matchReason =
            reasonSelected === ALL_REASONS ||
            application.reasonType === reasonSelected;
        const matchSearch = searchTerm
            ? student.name.includes(searchTerm.trim())
            : true;

        return (
            matchGrade && matchClass && matchStatus && matchReason && matchSearch
        );
    });

    // 일괄 처리는 지금 화면에 보이는 대기 중 신청만 대상으로 한다
    const pendingIds = filtered
        .filter((application) => application.status === 'PENDING')
        .map((application) => application.publicId);
    const hasPending = pendingIds.length > 0;

    return (
        <PageShell>
            <div className="out-sleeping-page__date">
                <button
                    type="button"
                    className="out-sleeping-page__date-nav"
                    aria-label="이전 날"
                    onClick={() => setDate((current) => shiftDate(current, -1))}
                >
                    ‹
                </button>
                <input
                    className="out-sleeping-page__date-input"
                    type="date"
                    value={date}
                    aria-label="조회할 날짜"
                    // 달력에서 지우면 빈 값이 오는데, 날짜 없이 조회할 수는 없다
                    onChange={(e) => e.target.value && setDate(e.target.value)}
                />
                <button
                    type="button"
                    className="out-sleeping-page__date-nav"
                    aria-label="다음 날"
                    onClick={() => setDate((current) => shiftDate(current, 1))}
                >
                    ›
                </button>
                <button
                    type="button"
                    className="out-sleeping-page__today"
                    onClick={() => setDate(getToday())}
                    disabled={date === getToday()}
                >
                    오늘
                </button>
            </div>

            <div className="out-sleeping-page__field-group">
                <Dropdown
                    items={GRADES}
                    value={gradeSelected}
                    onSelectedItemChange={(item) => setGradeSelected(item.value)}
                    customStyle={DROPDOWN_STYLE}
                />
                <Dropdown
                    items={CLASS_ROOMS}
                    value={classRoomSelected}
                    onSelectedItemChange={(item) =>
                        setClassRoomSelected(item.value)
                    }
                    customStyle={DROPDOWN_STYLE}
                />
                <Dropdown
                    items={STATUSES}
                    value={statusSelected}
                    onSelectedItemChange={(item) => setStatusSelected(item.value)}
                    customStyle={DROPDOWN_STYLE}
                />
                <Dropdown
                    items={REASONS}
                    value={reasonSelected}
                    onSelectedItemChange={(item) => setReasonSelected(item.value)}
                    customStyle={DROPDOWN_STYLE}
                />
            </div>

            <div className="out-sleeping-page__search">
                <TextField
                    type="text"
                    label=""
                    value={searchTerm}
                    placeholder="학생 검색"
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="out-sleeping-page__bulk">
                <button
                    type="button"
                    className="out-sleeping-page__bulk-button out-sleeping-page__bulk-button--allow"
                    onClick={() => void actions.allowAll(pendingIds)}
                    disabled={actions.isPending || !hasPending}
                >
                    일괄 승인
                </button>
                <button
                    type="button"
                    className="out-sleeping-page__bulk-button out-sleeping-page__bulk-button--danger"
                    onClick={() => setIsBulkDenying(true)}
                    disabled={actions.isPending || !hasPending}
                >
                    일괄 거절
                </button>
            </div>

            {actions.error && (
                <p className="out-sleeping-list__error">{actions.error}</p>
            )}

            <section className="out-sleeping-list" aria-label="외박 신청 목록">
                <div className="out-sleeping-list__header">
                    <span>이름</span>
                    <span aria-hidden="true">·</span>
                    <span>학번</span>
                    <span aria-hidden="true">·</span>
                    <span>기간</span>
                    <span className="out-sleeping-list__count">
                        {filtered.length}건
                    </span>
                </div>

                {isLoading && applications.length === 0 ? (
                    <LoadingSpinner />
                ) : error ? (
                    <p className="out-sleeping-list__error">{error}</p>
                ) : filtered.length === 0 ? (
                    <p className="out-sleeping-list__empty">
                        신청한 학생이 없어요.
                    </p>
                ) : (
                    <PullToRefreshList onRefresh={refetch}>
                        {filtered.map((application) => (
                            <li key={application.publicId}>
                                <button
                                    type="button"
                                    className="out-sleeping-list__item"
                                    onClick={() => setSelected(application)}
                                >
                                    <span className="out-sleeping-list__info">
                                        <span className="out-sleeping-list__identity">
                                            <span className="out-sleeping-list__name">
                                                {application.student.name}
                                            </span>
                                            <span className="out-sleeping-list__dot">
                                                ·
                                            </span>
                                            <span className="out-sleeping-list__meta">
                                                {getStudentNumber(
                                                    application.student
                                                )}
                                            </span>
                                        </span>

                                        <span className="out-sleeping-list__period">
                                            {formatPeriod(
                                                application.startAt,
                                                application.endAt
                                            )}
                                        </span>
                                    </span>

                                    <span
                                        className={`out-sleeping-list__status ${
                                            STATUS_CLASS[application.status]
                                        }`}
                                    >
                                        {STATUS_TEXT[application.status]}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </PullToRefreshList>
                )}
            </section>

            {selected && (
                <ApplicationDialog
                    application={selected}
                    isPending={actions.isPending}
                    error={actions.error}
                    onClose={() => setSelected(null)}
                    onAllow={() => void actions.allow(selected.publicId)}
                    onDeny={(reason) =>
                        void actions.deny(selected.publicId, reason)
                    }
                    onRevert={() => void actions.revert(selected.publicId)}
                />
            )}

            {isBulkDenying && (
                <DenyDialog
                    title={`대기 중인 신청 ${pendingIds.length}건`}
                    isPending={actions.isPending}
                    error={actions.error}
                    onClose={() => setIsBulkDenying(false)}
                    onDeny={(reason) => void actions.denyAll(pendingIds, reason)}
                />
            )}
        </PageShell>
    );
};

export default OutSleepingPage;
