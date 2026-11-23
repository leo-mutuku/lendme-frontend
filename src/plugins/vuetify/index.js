import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

export default createVuetify({
  components,
  directives,

  icons: {
    defaultSet: 'mdi',
  },

  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#0F4C5C',
          'primary-light': '#286371',
          'primary-tint': '#EAF2F3',
          secondary: '#E99A3F',
          background: '#F5F7F6',
          surface: '#FFFFFF',
          'on-primary': '#FFFFFF',
          'on-secondary': '#18383F',
          'on-background': '#18383F',
          'on-surface': '#18383F',
          'on-surface-muted': '#6B7D81',
          'border-subtle': '#DFE7E5',
          success: '#3F6D48',
          'success-soft': '#EAF4E8',
          warning: '#8A5B20',
          'warning-soft': '#FFF3E2',
          error: '#B3402A',
          info: '#286371',
        },
        variables: {
          'border-color': '#DFE7E5',
          'border-opacity': 1,
        },
      },
    },
  },
})