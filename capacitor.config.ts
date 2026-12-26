import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.biigmt.lifeunlimited',
  appName: 'LIFE UNLIMITED',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    backgroundColor: '#101820',
    allowMixedContent: false,
  },
}

export default config
