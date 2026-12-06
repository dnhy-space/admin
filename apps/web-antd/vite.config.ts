import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      resolve: {
        // pnpm 为 vue-router 生成了两个物理副本（peer 变体），两个副本的
        // injection key 不同，@vben/layouts 里的 useRouter() 会拿到 undefined。
        dedupe: ['vue', 'vue-router'],
      },
      server: {
        proxy: {
          '/api-proxy': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api-proxy/, ''),
            target: 'http://localhost:44300',
            ws: true,
          },
          // 编辑器中直接使用 /api/app/file/xxx 展示图片
          '/api/app/file': {
            changeOrigin: true,
            target: 'http://localhost:44300',
          },
        },
      },
    },
  };
});
