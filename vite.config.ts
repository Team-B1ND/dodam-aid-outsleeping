import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    /**
     * 스킴(`https://`)이 빠지면 프록시가 연결도 못 해보고 502만 뱉어서
     * 원인을 알기 어렵다. 빠져 있으면 붙여 주고, 아예 없으면 알려준다.
     */
    const apiUrl = env.VITE_API_URL?.trim();
    const target =
        apiUrl && !/^https?:\/\//.test(apiUrl) ? `https://${apiUrl}` : apiUrl;

    if (!target) {
        console.warn('[vite] VITE_API_URL 이 비어 있어요. .env 를 확인해주세요.');
    }

    const createDodamProxy = () => ({
        target,
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
    });

    return {
        plugins: [react()],
        base: './',
        server: {
            proxy: {
                '/out-sleeping': createDodamProxy(),
                '/out-going': createDodamProxy(),
                '/auth': createDodamProxy(),
                '/user': createDodamProxy(),
                '/oauth': createDodamProxy(),
            },
        },
    };
});
