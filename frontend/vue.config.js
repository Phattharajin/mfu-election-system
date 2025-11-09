// vue.config.js
module.exports = {
    lintOnSave: false,
    runtimeCompiler: true,

    devServer: {
        host: '0.0.0.0',
        port: 8081,
        disableHostCheck: true,                 // ✅ ใช้กับ webpack-dev-server v3
        headers: { 'Access-Control-Allow-Origin': '*' },

        // ชี้ proxy ไป backend (แก้ target ให้ตรงของคุณ)
        proxy: {
            '^/api':     { target: 'http://127.0.0.1:8082', changeOrigin: true },
            '^/uploads': { target: 'http://127.0.0.1:8082', changeOrigin: true },
        },
    },

    configureWebpack: { resolve: { symlinks: false } },
    transpileDependencies: ['@coreui/utils'],
};
