<template>
<RPageWrapper>
  <RContent>
    
        <div class="flex justify-between items-center">
          <h2 class="text-xl font-bold">STUDENT ATTENDANCE</h2>
          <div class="flex gap-2">
            <RSelect 
              v-model="selectedCourse" 
              :options="courses" 
              placeholder="Select Course"
            />
            <RTYDateRangePicker  v-model="dateRange"  @update:modelValue="handleDateChange" />
            <RBtn
              type="run"
              color="run" 
              icon="run"
              :label="$t('refresh')" 
              @click="fetchAttendance"/>
          </div>
        </div>

      <div class="overflow-x-auto attendance-wrapper">
        <table class="attendance-table">
          <thead>
            <tr>
              <th class="sticky-left student-header sticky text-left whitespace-nowrap left-0 z-50 !min-w-[50px]">
                {{ $t('student_name') }}
              </th>
              <th
                v-for="day in visibleDays"
                :key="day"
                :class="{ disabled: disabledDays.includes(day) }"
              >
                {{ day }}
              </th>
              <th class="sticky-right" style="width: 100px;">{{ $t('action') }} </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in students" :key="student?.Id">
              <td class="sticky-left student-name">
                <RTooltip :text="tBy({ en: student?.NameEnglish, km: student?.Name })">
                  <RTruncatedText
                    :text="tBy({ en: student?.NameEnglish, km: student?.Name })"
                  />
                </RTooltip>
              </td>
              <td
                v-for="day in visibleDays"
                :key="`${student?.Id}-${day}`"
                class="select-cell"
              >
              <AttendanceSelect
                v-model="attendanceId"
                :options="attendanceTypeList"
                @change="(selected) => handleAttendanceChange(student, day, selected)"
              />
              </td>
              <td class="sticky-right">
                <RTblBtns :items="btnAction" @onClick="(action) => recordScore(action, row)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
        <div class="flex justify-end gap-2">
          <RBtn type="reset" color="reset" icon="reset" :label="$t('reset')" @click="resetForm()" />
          <RBtn type="save" color="save" icon="save" :label="$t('save')" @click="saveAll()" />
        </div>
    </RContent>
  </RPageWrapper>
</template>

  <script setup>
  const { t } = useI18n();
  const selectedDate = ref(new Date().toISOString().split('T')[0])
  const selectedCourse = ref(null);
//   const selectedDate = ref('');
  const courses = ref([]);
  const students = ref([]);
  const attendanceData = ref({});
  const disabledDays = ref([]);
  const isSaving = ref(false);
  const attendanceTypeList = ref([])
  
  // Generate 30 days by default
  const visibleDays = ref([...Array(30)].map((_, i) => i + 1));
const localOptions = [
  { value: 1, text: 'Math', pk: 101 },
  { value: 2, text: 'Science', pk: 102 },
  { value: 3, text: 'English', pk: 103 }
]
  const statusOptions = [
    { value: 'P', label: 'Present', icon: 'ri-checkbox-circle-fill', color: 'text-green-500' },
    { value: 'A', label: 'Absent', icon: 'ri-close-circle-fill', color: 'text-red-500' },
    { value: 'L', label: 'Late', icon: 'ri-time-line', color: 'text-orange-500' },
    { value: 'E', label: 'Excused', icon: 'ri-edit-circle-line', color: 'text-blue-500' },
    { value: 'U', label: 'Unknown', icon: 'ri-question-line', color: 'text-gray-400' }
  ];

  const statusOptions1 = [
    { value: 'A', label: 'A' },
    { value: 'P', label: 'P' },
    { value: 'U', label: 'U' },
    { value: 'L', label: 'L' },
    { value: 'E', label: 'E' }
  ];
//   const getStatus = (value) => {
//   return statusOptions.find((s) => s.value === value) || { icon: '', label: '', color: '' };
// };

// Fetch courses on component mount
onMounted(async () => {
  await Promise.all([
    fetchAttendance(),
    getAttendanceType(),
    getDayList(),
    getCourseList()
  ])
});

async function getCourseList() {
  try {
    const {data,error} = await useHttp('/api/course/list',{method:'POST'});
    if(error.value) throw error.value
    courses.value = data.value.map((d,i) => ({ value: d.Id, label: tBy({km:d.Title, en: d.TitleEnlgish})}))
  } catch (error) {
    useToast().add({title:error?.Message || 'Error fetching data' , color:'red'})
  }
}
async function getDayList(){
  try{
    const {data, error} = await useHttp('/api/student_attendance/disabled_days',{method:'POST'});
    if(error.value) throw error.value
    disabledDays.value = data.value;
  } catch(e){
    useToast().add({ title:e?.Message ,color:'red' })
  }
}
async function getAttendanceType() {
  const { data, error } = await useHttp('/api/attendance_type/list', { method: 'POST' });
  if (error.value) throw error.value
  attendanceTypeList.value = data.value.map((d) => ({
    value: d.Code,         // or use d.Id if needed
    label: tBy({ km: d.Name, en: d.Name }),
    color: d.ColorCode,
    raw: d // store full raw object for fallback access
  }));
}

const btnAction = [
  { label: t('record'), type: 'record', icon: 'record', disabled: false },
  { label: t('detail'), type: 'view', icon: 'view', disabled: false },
]

  // Utility to get current month date range
const getDefaultMonthRange = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const start = new Date(year, month, 1).toISOString().split('T')[0];
  const end = new Date(year, month + 1, 0).toISOString().split('T')[0];

  return { startDate: start, endDate: end };
};

const dateRange = ref({
  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)
})

function handleDateChange(newRange) {
  console.log('Date range changed:', newRange)
  fetchAttendance()
}

const getStatusClass = (value) => {
  switch (value) {
    case 'P': return 'status-cell status-present';
    case 'A': return 'status-cell status-absent';
    case 'L': return 'status-cell status-late';
    case 'E': return 'status-cell status-excused';
    case 'U': return 'status-cell status-unknown';
    default: return '';
  }
};

const getStatus = (value) => {
  return statusOptions.find((s) => s.value === value) || statusOptions.find((s) => s.value === 'P')
}
  // API Methods
async function fetchAttendance() {
    // if (!selectedCourse.value || !dateRange.value.start || !dateRange.value.end) return;
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        useHttp(`/api/students/list`, { method: 'POST', data: { CourseId: selectedCourse.value } }),
        useHttp(`/api/student_attendance/date_range_list`, {
          method: 'POST',
          data: {
            StartDate: dateRange.value.start?.toISOString().split('T')[0],
            EndDate: dateRange.value.end?.toISOString().split('T')[0],
            ClassId: selectedCourse.value
          }
        })
      ])

      students.value = studentsRes.data.value;
      attendanceData.value = attendanceRes.data.value ?? {}
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

watch([dateRange, selectedCourse], fetchAttendance, { immediate: true })


async function handleAttendanceChange(student, day, selected){
  try {
    const { data, error } = await useHttp('/api/student_attendance/update_type', {
      method: 'POST',
      data: {
        StudentId: student.Id,
        AttendanceTypeId: selected.Id || null,
        Date: null,
        // Date: rtydate(day).format('MMM dd, yyyy'),
        ScheduleId:  null,
        Notes: null,
      },
    });
    if(error.value) throw error.value
    useToast().add({title: data.value?.Message || 'Successfully updated!', color:'green'})
  } catch (error) {
    useToast().add({title:error?.Message || 'Error updating attendance',description: error.Details?.Message || '', color:'red'})
  }
};
  
async function saveAll(){
    if (!selectedCourse.value || !selectedDate.value) return;
    isSaving.value = true;
    try {
      const payload1 = {
        COURSE_ID: selectedCourse.value,
        START_DATE: dateRange.value.start?.toISOString().split('T')[0],
        END_DATE: dateRange.value.end?.toISOString().split('T')[0],
        ATTENDANCE: Object.entries(attendanceData.value).map(([studentId, days]) => ({
          StudentId: studentId,
          DAYS: Object.entries(days).map(([day, status]) => ({
            DAY: parseInt(day),
            STATUS: status
          }))
        }))
      }
      const payload = {
        COURSE_ID: selectedCourse.value,
        DATE: selectedDate.value,
        ATTENDANCE: Object.entries(attendanceData.value).map(([studentId, days]) => ({
          StudentId: studentId,
          DAYS: Object.entries(days).map(([day, status]) => ({
            DAY: parseInt(day),
            STATUS: status
          }))
        }))
      };
      const { data, error } = await useHttp('/api/attendance/bulk',{method:'POST',data:payload} );
      if(error.value) throw error.value
    } catch (error) {
      useToast().add({title: error?.Message || 'Error saving all attendance', color:'red'})
    } finally {
      isSaving.value = false;
    }
  };
  
  const resetForm = () => {
    selectedCourse.value = null;
    selectedDate.value = '';
    students.value = [];
    attendanceData.value = {};
  };

definePageMeta({middleware:'auth',layout:'navbar'})
</script>
<style lang="scss" scoped>
.attendance-wrapper {
  overflow-x: auto;
  width: 100%;
  // background: var(--bg-wrapper);

  .attendance-table {
    width: max-content;
    border-collapse: collapse;
    min-width: 100%;
    th{background: var(--bg-wrapper);}
    th, td {
      padding: 0.75rem 1rem;
      white-space: nowrap;
      border: 1px solid var(--color-w-b-5); // Tailwind gray-200
    }
    thead {
      position: sticky;
      top: 0;
      background-color:  var(--bg-content); // Tailwind gray-50
      z-index: 40;
    }

    // Sticky left (Student Name)
    .sticky-left {
      position: sticky;
      left: 0;
      z-index: 999;
      background-color:  var(--bg-content);
      box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
    }

    // Sticky right (Action)
    .sticky-right {
      text-align: left;
      position: sticky;
      right: 0;
      z-index: 999;
      background-color:  var(--bg-content);
      box-shadow: -2px 0 5px rgba(0, 0, 0, 0.05);
    }

    .disabled {
      background-color: var(--color-w-b-5); // Tailwind gray-100
      color: #9ca3af; // Tailwind gray-400
      pointer-events: none;
    }

    .select-cell {
      text-align: center;
    }

    .student-name {
      max-width: 200px;
    }
  }
}

// .status-cell {
//   font-weight: 500;
//   &.status-present { color: #16a34a; } // green
//   &.status-absent { color: #dc2626; }  // red
//   &.status-late { color: #d97706; }    // orange
//   &.status-excused { color: #2563eb; } // blue
//   &.status-unknown { color: #6b7280; } // gray
// }


</style>

