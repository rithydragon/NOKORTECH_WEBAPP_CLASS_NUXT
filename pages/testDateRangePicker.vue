<script setup lang="ts">
const dateRange = ref({
  start: new Date(),
  end: new Date(new Date().setDate(new Date().getDate() + 7))
})

function handleDateChange(newRange: { start: Date; end: Date }) {
  console.log('Date range changed:', newRange)
}
</script>

<template>
  <div>
    <RTYDateRangePicker
      v-model="dateRange"
      @update:modelValue="handleDateChange"
    />
    <RTYDateRangePickerImplement_v2 v-model="dateRange"/>
    <RTYDateRangePickerImplement_v1 v-model="dateRange"/>
    <RTYDateRangePicker1 v-model="dateRange"/>

       <RTYSelect
                v-model="selectedCourse"
                :options="localOptions"
                placeholder="Choose a course"
                allowClear
                @change="handleCourseChange"
              />
              <RTYSelect
                v-model="selectedItem"
                :api="{ url: '/api/courses/list', method: 'POST' }"
                pk="Id"
                labelAttribute="title"
                pkAttribute="primaryKey"
                showClear
              />
  </div>
</template>


<!-- 
Auto-apply mode (default):

vue
<DateRangePicker v-model="dateRange" />
Manual apply mode:

vue
<DateRangePicker v-model="dateRange" :auto-apply="false" /> -->