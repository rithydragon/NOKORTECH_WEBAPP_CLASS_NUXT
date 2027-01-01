export default defineAppConfig({
  ui: {
    // class hooks only: the look lives in assets/scss/toast.scss
    notification: {
      background: 'r-toast r-toast--{color}', // {color} is replaced with the toast's color
      container: 'r-toast__card',
      title: 'r-toast__title',
      description: 'r-toast__desc',
      icon: { base: 'r-toast__icon' },
      progress: { base: 'r-toast__progress' },
      default: { timeout: 4000 }
    },
    notifications: {
      position: 'r-toast_position top-0 bottom-auto end-0' // delete for the default bottom-right
    }
  }
})