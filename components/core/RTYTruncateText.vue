<template>
    <OCTooltip :text="text" class="w-full">
        <div class="oc-text text truncate w-full" :class="props.class">
            {{ $t(`${text}`) }}
        </div>
    </OCTooltip>
</template>

<script setup>
const props = defineProps(['text', 'class']);
const text = computed(() => props.text) 
</script>

<style lang="scss" scoped>
// .text {
   
// }
</style>