export default () => {
  const authStore = useAuthStore()

  const menuData = ref([])

  const loadMenuData = async () => {
    try {
      const { default: data } = await import(
        '~/assets/json/menu_data.json'
      )

      menuData.value = data
    } catch (error) {
      console.error('Error loading menu data:', error)
      menuData.value = []
    }
  }

  const filteredMenu = computed(() => {
    return menuData.value.filter(item => {
      return (
        (
          item.permission &&
          authStore.hasPermission(item.permission)
        ) || item.showGlobal
      )
    })
  })

  loadMenuData()

  console.log("filteredMenu.value", filteredMenu.value)
  return filteredMenu
}
