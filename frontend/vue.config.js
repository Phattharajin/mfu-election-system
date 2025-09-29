module.exports = {
  lintOnSave: false,
  runtimeCompiler: true,
  devServer: {
    host: '0.0.0.0',       // Accept connections from LAN (e.g. 192.168.1.x)
    port: 8080,
    disableHostCheck: true, // Allows access from any hostname (deprecated but works)
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  },
  configureWebpack: {
    resolve: {
      symlinks: false
    }
  },
  transpileDependencies: [
    '@coreui/utils'
  ]
}
