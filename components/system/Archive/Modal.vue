<template>
    <RTModal v-if="isModalOpen" :show="isModalOpen" :mode="modalMode" :message="confirmMessage" :modalTitle="modalMode"
        actionLabel="Save" :actionButtons="[
            { label: 'Cancel', event: 'close', class: 'bg-gray-500 text-white' },
            { label: 'Delete', event: 'delete', class: 'bg-red-500 text-white' },
            { label: 'Save', event: 'save', class: 'bg-green-500 text-white' }
        ]" :hideFooter="false" :width="'90vw'" :height="'95vh'" :disabled="true" :data="modalData" @close="closeModal"
        @submit="handleSubmit" @confirm="handleConfirm" @delete="handleDelete" @save="handleSave"
        >
        <template #default="{ data }">
            <header class="w-full items-center">
                    <div class="text-center mb-6 w-full flex justify-end">
                        <div>
                            <h1 class="text-lg font-bold khmer-moul">{{ $t('kingdom_of_cambodia')}}</h1>
                            <h1 class="text-gray-600">{{ $t('nation_religion_king')}}</h1>
                        </div>
                    </div>
                    <div class="text-center mb-6 w-full flex justify-start">
                        <div>
                            <h1 class="text-lg font-bold">{{ $t('moeys')}}</h1>
                            <h1 class="text-gray-600">{{ $t('school') }} {{ $t('school_name') }}</h1>
                        </div>
                    </div>
                </header>

                <h2 class="text-xl font-bold text-center w-full">បញ្ជីពិន្ទុសិស្ស</h2>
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
                                value-attribute="Title"
                                placeholder="Select Course"
                            />
                            <UInput 
                                type="date" 
                                v-model="selectedDate"
                                placeholder="Select Date"
                            />
                            <UButton 
                                color="primary" 
                                @click="fetchAttendance"
                                :disabled="!selectedCourse || !selectedDate"
                            >
                                Load
                            </UButton>
                            </div>
                        </div>
                        </template>
                
                        <div class="overflow-x-auto">
                        <table class="min-w-full attendance-table">
                            <thead>
                            <tr>
                                <th class="sticky left-0 z-10">{{$t('student_name')}}</th>
                                <th v-for="day in visibleDays" :key="day" :class="{ 'opacity-50': disabledDays.includes(day) }">
                                {{ day }}
                                </th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr v-for="student in students" :key="student.StudentId">
                                <td class="sticky left-0 z-10">{{ tBy({en:student?.student?.StudentNameEnglish,km:student?.student?.StudentName}) }}</td>
                                {{ console.log("Sstueedne  K : , ", tBy({en:student?.student?.StudentNameEnglish,km:student?.student?.StudentName})) }}
                                <td v-for="day in visibleDays" :key="`${student.StudentId}-${day}`">
                                <USelect
                                    v-model="attendanceData[student.StudentId][day]"
                                    :options="statusOptions"
                                    :disabled="disabledDays.includes(day)"
                                    @change="updateAttendance(student.StudentId, day, $event)"
                                />
                                <!-- <USelect v-model="statusOptions" :options="statusOptions" /> -->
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
        </template>
    </RTModal>
</template>

<script setup>

import { data } from 'autoprefixer';
import { computed } from 'vue';
const toast = useToast()
defineProps({
    isModalOpen: Boolean,
    modalMode: String,
    modalData: Object,
    confirmMessage: String,
});

const emit = defineEmits(["close", "submit", "confirm"]);

// Methods for handling events
const closeModal = () => emit("close");
const handleSubmit = () => emit("submit", modalData);
const handleConfirm = () => emit("confirm", modalData);
const selectedDate = ref(new Date().toISOString().split('T')[0])
  const selectedCourse = ref(null);
//   const selectedDate = ref('');
  const courses = ref([]);
  const students = ref([]);
  const attendanceData = ref({});
  const disabledDays = ref([]);
  const isSaving = ref(false);
  
  // Generate 30 days by default
  const visibleDays = ref([...Array(30)].map((_, i) => i + 1));
  
  const statusOptions1 = [
    { value: 'A', label: 'Absent' },
    { value: 'P', label: 'Present' },
    { value: 'U', label: 'Unknown' },
    { value: 'L', label: 'Late' },
    { value: 'E', label: 'Excused' }
  ];
  const statusOptions = [
    { value: 'A', label: 'A' },
    { value: 'P', label: 'P' },
    { value: 'U', label: 'U' },
    { value: 'L', label: 'L' },
    { value: 'E', label: 'E' }
  ];

  // Fetch courses on component mount
onMounted(async () => {
  try {
    // Fetch course list
    const { data: courseData } = await useHttp('/api/course/list', {
      method: 'POST'
    });
    courses.value = courseData;

    // Fetch disabled days
    const { data: disabledResponse } = await useHttp('/api/attendance/disabled_days', {
      method: 'POST'
    });
    disabledDays.value = disabledResponse.data;

    // Optionally preload attendance if course and date are set
    if (selectedCourse.value && selectedDate.value) {
      await fetchAttendance();
    }

  } catch (error) {
    console.error('Error fetching initial data:', error);
    toast.error('Failed to load initial data.');
  }
});

const fetchAttendance = async () => {
  if (!selectedCourse.value || !selectedDate.value) return;

  try {
    const { data: studentsData } = await useHttp(`/api/students?course=${selectedCourse.value}`, {
      method: 'POST'
    });

    const { data: attendanceDataRes } = await useHttp(`/api/student_attendance/date_range_list`, {
      method: 'POST',
      data: {
        EndDate: selectedDate.value,
        Course: selectedCourse.value
      }
    });

    students.value = studentsData;
    attendanceData.value = {};

    students.value.forEach((student) => {
      attendanceData.value[student.StudentId] = {};

      visibleDays.value.forEach((day) => {
        const found = attendanceDataRes?.find(
          (a) => a.StudentId === student.StudentId && a.DAY === day
        );
        attendanceData.value[student.StudentId][day] = found ? found.Status : 'U';
      });
    });

  } catch (error) {
    console.error('Error fetching attendance:', error);
    toast.error('Failed to fetch attendance data.');
  }
};



  const fetchAttendance12 = async () => {
  if (!selectedCourse.value || !selectedDate.value) return;

  try {
    const [coursesRes, attendanceRes] = await Promise.all([
      useHttp(`/api/course/list`, { method: 'POST' }),
      useHttp(`/api/student_attendance/date_range_list`, {
        method: 'POST',
        data: {
          EndDate: selectedDate.value,
          Course: selectedCourse.value,
        },
      }),
    ]);

    // Assuming coursesRes returns a list of students for the selected course

    students.value = coursesRes; // Corrected this line
    attendanceData.value = {};

    students.value.forEach((student) => {
      attendanceData.value[student.StudentId] = {};

      visibleDays.value.forEach((day) => {
        const found = attendanceRes.data?.find(
          (a) => a.StudentId === student.StudentId && a.DAY === day
        );

        attendanceData.value[student.StudentId][day] = found
          ? found.Status
          : 'U'; // U = Unknown
      });
    });
  } catch (error) {
    console.error('Error fetching attendance:', error);
    toast.error('Failed to fetch attendance data.');
  }
};
  
  // API Methods
  const fetchAttendance1 = async () => {
    try {
      loading.value = true
      const { data } = await useHttp('/api/student_attendance/date_range_list', {
        method:'POST',
        data: {
          StartDate: startDate.value,
          EndDate: endDate.value
        }
      })
      attendanceRecords.value = data.records
      console.log("-----------",attendanceRecords.value)
      console.log("-----------",attendanceRecords.value)

      classes.value = [...new Set(data.classes.map(r => ({
        ClassId: r.ClassID,
        ClassName: r.ClassName
      })))]
    } catch (error) {
      useToast().add({
        title: 'Error',
        description: error.message,
        icon: 'i-ri-error-warning-line',
        color: 'red'
      })
    } finally {
      loading.value = false
    }
  }
  
  const updateAttendance = async (studentId, day, status) => {
    console.log("Update action : _=- > ",{studentId, day, status})
    try {
      await useHttp('/api/attendance/update', {method:"POST",data:{ 
        StudentId: studentId,
        CourseId: selectedCourse.value,
        Date: selectedDate.value,
        Day: day,
        Status: status
      }});
    } catch (error) {
      console.error('Error updating attendance:', error);
      // Revert the change in UI if API fails
      // You might want to implement a more robust solution
    }
  };
  
  const saveAll = async () => {
    if (!selectedCourse.value || !selectedDate.value) return;
  
    isSaving.value = true;
    try {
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
  
<style lang="scss">
.attendance-container {
  padding: 1rem;
  max-width: 100%;
  overflow-x: auto;

  .attendance-table {
    th, td {
      padding: 0.5rem 0.75rem;
      text-align: center;
      border: 1px solid #e2e8f0;
    }

    th {
      background-color: #f7fafc;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.75rem;
    }

    .sticky {
      background-color: white;
    }
  }

  .u-select {
    min-width: 60px;
  }
}
</style>
