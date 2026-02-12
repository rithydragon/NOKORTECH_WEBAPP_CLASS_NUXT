<template>
<RTYPageWrapper>
    <div class="attendance-container">
      <UCard>
        <template #header>
          <div class="flex justify-between items-center">
            <h2 class="text-xl font-bold">STUDENT ATTENDANCE</h2>
            <div class="flex gap-2">
              <USelect 
                v-model="selectedCourse" 
                :options="courses" 
                option-attribute="Title"
                value-attribute="Id"
                placeholder="Select Course"
              />
              <RTYDateRangePicker  v-model="dateRange"  @update:modelValue="handleDateChange" />
              <UButton 
                color="primary" 
                @click="fetchAttendance"
              >
                Load
              </UButton>
            </div>
          </div>
        </template>
  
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
            <RTYTooltip :text="tBy({ en: student?.StudentNameEnglish, km: student?.StudentName })">
              <RTYTruncateText
                :text="tBy({ en: student?.StudentNameEnglish, km: student?.StudentName })"
              />
            </RTYTooltip>
          </td>
          <td
            v-for="day in visibleDays"
            :key="`${student?.Id}-${day}`"
            class="select-cell"
          >
            <!-- <RTYStatusSelect
              v-model="students[student.Id]"
              :options="statusOptions"
              :disabled="disabledDays?.includes(day)"
              @change="updateAttendance(student?.Id, day, $event)"
            /> -->
            <!-- :options="statusOptions"  -->
            <!-- <RTYStatusSelect
              v-model="studentAttTypeId"
              :options="attendanceTypeList"
              :disabled="disabledDays?.includes(day)"
              @change="updateAttendance(student, $event)"
            >
          
            <template #leading="{ item }">
              <span
                class="w-2 h-2 rounded-full mr-2"
                :style="{ backgroundColor: item?.color || '#ccc' }"
              ></span>
            </template>

         
            <template #option="{ item }">
              <div class="flex items-center gap-2">
                <span
                  class="w-2 h-2 rounded-full"
                  :style="{ backgroundColor: item?.color || '#ccc' }"
                ></span>
                <span>{{ item.label }}</span>
              </div>
            </template>
          </RTYStatusSelect> -->

            <!-- <RTYSelect
              v-model="studentStatus"
              :api="{ url: '/api/attendance_type/list', method: 'POST' }"
              @change="updateAttendance(student, day, $event)"
            /> -->
            <!-- <select
              :disabled="disabledDays?.includes(day)"
              @change="handleAttendanceChange(student, day, $event)"
            >
              <option value="">Select</option>
              <option
                v-for="type in attendanceTypeList"
                :key="type.raw.Id"
                :value="type.raw.Id"
              >
                {{ type.raw.Name }}
              </option>
            </select> -->
          <AttendanceSelect
            v-model="attendanceId"
            :options="attendanceTypeList"
            @change="(selected) => handleAttendanceChange(student, day, selected)"
          />
          </td>
          <td class="sticky-right">
            <RTYTblBtn :actions="btnAction" @onClick="(action) => recordScore(action, row)" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton color="gray" @click="resetForm">Reset</UButton>
            <UButton color="primary" @click="saveAll" :loading="isSaving">Save All</UButton>
          </div>
        </template>
      </UCard>
    </div>

    </RTYPageWrapper>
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
    await fetchAttendance()
    await getAttendanceType()
    try {
      const {data,error} = await useHttp('/api/course/list',{method:'POST'});
      courses.value = data;
      
      // Also fetch disabled days
      const {data:disabledResponse} = await useHttp('/api/attendance/disabled_days',{method:'POST'});
      disabledDays.value = disabledResponse.data;
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  });

async function getAttendanceType() {
  const { data, error } = await useHttp('/api/attendance_type/list', { method: 'POST' });
  if (error) {
    console.log("Error:", error);
  } else {
    attendanceTypeList.value = data.map((d) => ({
      value: d.Code,         // or use d.Id if needed
      label: tBy({ km: d.Name, en: d.Name }),
      color: d.ColorCode,
      raw: d // store full raw object for fallback access
    }));
  }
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


// const dateRange = ref()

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

  const fetchAttendance = async () => {
    // if (!selectedCourse.value || !dateRange.value.start || !dateRange.value.end) return;
  
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        useHttp(`/api/student/list`, { method: 'POST', data: { CourseId: selectedCourse.value } }),
        useHttp(`/api/student_attendance/date_range_list`, {
          method: 'POST',
          data: {
            StartDate: dateRange.value.start?.toISOString().split('T')[0],
            EndDate: dateRange.value.end?.toISOString().split('T')[0],
            ClassId: selectedCourse.value
          }
        })
      ])

      console.log("Students Response: ", studentsRes)
      console.log("Attendance Response: ", attendanceRes)

      students.value = studentsRes.data;
      attendanceData.value = {}

// students.value.forEach((student) => {
//   const sid = student.Id;

//   // Make sure to initialize each student record
//   if (!attendanceData.value[sid]) {
//     attendanceData.value[sid] = {};
//   }

//   visibleDays.value.forEach((day) => {
//     const attendanceDates = student.AttendanceDate?.split(',') ?? [];
//     const attendanceTypes = student.AttendanceType?.split(',') ?? [];

//     const foundIndex = attendanceDates.findIndex(date => {
//       const d = new Date(date);
//       return d.getDate() === day;
//     });

//     attendanceData.value[sid][day] = foundIndex !== -1 ? attendanceTypes[foundIndex] : 'U';
//   });
// });


      // students.value.forEach(student => {
      //   const sid = student.Id || student.StudentId

      //   attendanceData.value[sid] = {}

      //   visibleDays.value.forEach(day => {
      //     const record = attendanceRes.records?.find(r =>
      //       r.StudentId === sid &&
      //       new Date(r.AttendanceDate).getDate() === day
      //     )
      //     attendanceData.value[sid][day] = record?.AttendanceCode || 'U'
      //   })
      // })

      // Initialize attendance data structure
      // attendanceData.value = {};
      // students.value.forEach(student => {
      //   attendanceData.value[student.StudentId] = {};
      //   visibleDays.value.forEach(day => {
      //     // Set default to 'U' (Unknown) or from fetched data
      //     const found = attendanceRes.data?.find(a => 
      //       a.StudentId === student.StudentId && a.DAY === day
      //     );
      //     attendanceData.value[student.StudentId][day] = found ? found.Status : 'U';
      //   });
      // });
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

// ✅ Auto-fetch when filters change
watch([dateRange, selectedCourse], fetchAttendance, { immediate: true })


const handleAttendanceChange = async (student, day, selected) => {
  try {
    await useHttp('/api/student_attendance/update_type', {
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
  } catch (error) {
    console.error('Error updating attendance:', error);
  }
};
  
  const saveAll = async () => {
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
  
      await useHttp('/api/attendance/bulk',{method:'POST',data:payload} );
    } catch (error) {
      console.error('Error saving all attendance:', error);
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

  definePageMeta({middleware:'auth',layout:'layout'})
  </script>
  <style lang="scss" scoped>
  
  .attendance-wrapper {
  overflow-x: auto;
  width: 100%;
  background-color: #fff;

  .attendance-table {
    width: max-content;
    border-collapse: collapse;
    min-width: 100%;

    th, td {
      padding: 0.75rem 1rem;
      white-space: nowrap;
      border: 1px solid #e5e7eb; // Tailwind gray-200
      background: #fff;
    }

    thead {
      position: sticky;
      top: 0;
      background-color: #f9fafb; // Tailwind gray-50
      z-index: 40;
    }

    // Sticky left (Student Name)
    .sticky-left {
      position: sticky;
      left: 0;
      z-index: 999;
      background-color: #fff;
      box-shadow: 2px 0 5px rgba(0, 0, 0, 0.05);
    }

    // Sticky right (Action)
    .sticky-right {
      text-align: left;
      position: sticky;
      right: 0;
      z-index: 999;
      background-color: #fff;
      box-shadow: -2px 0 5px rgba(0, 0, 0, 0.05);
    }

    .disabled {
      background-color: #f3f4f6; // Tailwind gray-100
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

// .attendance-table {
//   width: 100%;
//   border-collapse: collapse;
//   font-size: 0.875rem;
//   background-color: white;
//   box-shadow: 0 0 5px rgba(0, 0, 0, 0.08);
//   border-radius: 0.5rem;
//   overflow: hidden;

//   thead {
//     background-color: #f9fafb;
//     color: #4b5563;

//     th {
//       padding: 0.75rem 1rem;
//       text-align: center;
//       font-weight: 600;
//       white-space: nowrap;
//       border-bottom: 1px solid #e5e7eb;

//       &.student-header {
//         position: sticky;
//         left: 0;
//         background-color: white;
//         z-index: 999;
//         text-align: left;
//       }

//       &.disabled {
//         opacity: 0.5;
//       }
//     }


//   }

//   tbody {
//     tr {
//       &:nth-child(even) {
//         background-color: #f9fafb;
//       }

//       &:hover {
//         background-color: #f3f4f6;
//       }

//       td {
//         padding: 0.5rem 0.75rem;
//         text-align: center;
//         border-bottom: 1px solid #e5e7eb;
//         vertical-align: middle;

//         &.student-name {
//           position: sticky;
//           left: 0;
//           background-color: white;
//           text-align: left;
//           z-index: 20;
//           min-width: 150px;
//           white-space: nowrap;
//         }

//         &.select-cell {
//           padding: 0.25rem 0.5rem;
//         }
//       }
//     }
//   }
// }

// .status-cell {
//   font-weight: 500;
//   &.status-present { color: #16a34a; } // green
//   &.status-absent { color: #dc2626; }  // red
//   &.status-late { color: #d97706; }    // orange
//   &.status-excused { color: #2563eb; } // blue
//   &.status-unknown { color: #6b7280; } // gray
// }


</style>

