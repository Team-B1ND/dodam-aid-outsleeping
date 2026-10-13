import type { ComponentProps } from 'react';
import type { Dropdown } from '@b1nd/dodam-design-system/components';

type DropdownStyle = NonNullable<
    ComponentProps<typeof Dropdown>['customStyle']
>;

const FONT_SIZE = 'clamp(13px, 3.8vw, 16px)';

/**
 * 드롭다운은 기본 너비가 min-content라서 칸마다 너비가 들쭉날쭉하다.
 * 칸을 꽉 채우게 하고, 한 줄에 4개가 들어가도록 여백과 글자 크기를 줄인 뒤
 * 그래도 모자라면 말줄임표로 잘라낸다.
 */
export const DROPDOWN_STYLE: DropdownStyle = {
    height: '44px',
    width: '100%',
    gap: '4px',
    padding: '8px',

    // 선택된 값
    '> p': {
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        fontSize: FONT_SIZE,
    },

    // 펼쳤을 때 나오는 선택지 — 목록 너비가 드롭다운을 따라가므로 같이 줄인다
    '> div > div': {
        whiteSpace: 'nowrap',
        fontSize: FONT_SIZE,
    },
};
