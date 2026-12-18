<template>
  <RCard @click="navigate">
    <h2 class="text-xl font-semibold text-gray-800">{{ title }}</h2>
    <p class="text-sm text-gray-500 mt-1">Click to configure {{ title.toLowerCase() }}</p>
  </RCard>
</template>

<script setup>
const props = defineProps({
  title: String,
  route: String
})
const toast = useToast()
const router = useRouter()

const navigate = () => {
  if (props.route === '/telegramSetup') {
    router.push(props.route)
  } else {
    toast.add({ color: 'orange', title: `This function is not available now` })
    router.push(!props.route)
  }
}
</script>
  