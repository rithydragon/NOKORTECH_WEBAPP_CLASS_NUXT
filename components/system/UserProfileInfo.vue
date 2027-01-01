<template>
  <RModal v-model="open" size="xl" max-width="90dvw" :title="$t('user_profile_information')">
    <div class="min-h-screen bg-gray-100 py-8">
      <div class="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-200 to-purple-400 p-6">
          <h1 class="text-[20px] font-bold text-white">{{$t('user_information')}}</h1>
        </div>
        <div v-if="loading" class="p-6 space-y-6">
          <!-- Profile Image Skeleton -->
          <div class="flex justify-center">
            <USkeleton class="w-32 h-32 rounded-full" />
          </div>

          <!-- User Details Skeleton -->
          <div class="space-y-4">
            <!-- Basic Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
            </div>

            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <!-- Roles, Permissions, and Groups -->
            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <!-- User Details -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
            </div>

            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <div>
              <USkeleton class="h-4 w-3/4 rounded" />
              <USkeleton class="h-6 w-full mt-2 rounded" />
            </div>

            <!-- Parent's Information -->
            <div class="mt-6">
              <h2 class="text-xl font-bold mb-4">
                <USkeleton class="h-6 w-1/4 rounded" />
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
              </div>
            </div>

            <!-- Guardian's Information -->
            <div class="mt-6">
              <h2 class="text-xl font-bold mb-4">
                <USkeleton class="h-6 w-1/4 rounded" />
              </h2>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
                <div>
                  <USkeleton class="h-4 w-3/4 rounded" />
                  <USkeleton class="h-6 w-full mt-2 rounded" />
                </div>
              </div>
            </div>

            <!-- Latest History Event -->
            <div class="mt-6">
              <h2 class="text-xl font-bold mb-4">
                <USkeleton class="h-6 w-1/4 rounded" />
              </h2>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
              <div>
                <USkeleton class="h-4 w-3/4 rounded" />
                <USkeleton class="h-6 w-full mt-2 rounded" />
              </div>
            </div>
          </div>
        </div>

        <!-- User Profile Data -->
        <div v-show="userData" class="p-6">
          ------ {{ console.log("userData ------------------> ", userData) }}
          <!-- Profile Image -->
          <div class="flex justify-center mb-6">
            <div class="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg">
              <!-- <img
                :src="userData.ImagePath || '/images/profile_male.png'"
                :alt="userData.Name"
                class="w-full h-full object-cover"
                @error="handleImageError"
                v-if="userData.ImagePath"
              /> -->
              <RAvatar
                v-if="userData?.ImagePath"
                :src="userData?.ImagePath || '/images/profile_male.png'"
                size="xl"
                :gender="userData?.Gender"
              />
              <div v-else class="w-full h-full bg-gray-200 flex items-center justify-center">
                <span class="text-gray-500 text-2xl">{{ $t('no_image')}}</span>
              </div>
            </div>
          </div>

          <!-- User Details -->
          <div class="space-y-4">
            <!-- Basic Information -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-500">{{ $t('name') }}</label>
                <p class="text-lg font-semibold">{{ userData.Name }}</p>
              </div>
            <div>
              <label class="text-sm text-gray-500">{{$t('username')}}</label>
              <p class="text-lg font-semibold">{{ userData.Username }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-gray-500">{{$t('email')}}</label>
              <p class="text-lg font-semibold">{{ userData.Email }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{ $t('gender') }}</label>
              <p class="text-lg font-semibold">{{ userData.Gender }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-gray-500">{{$t('dob')}}</label>
              <p class="text-lg font-semibold">{{ formatDate(userData.DateOfBirth) }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{$t('phone_number')}}</label>
              <p class="text-lg font-semibold">{{ userData.PhoneNumber }}</p>
            </div>
          </div>

          <div>
            <label class="text-sm text-gray-500">{{$t('address')}}}</label>
            <p class="text-lg font-semibold">{{ userData.Address }}</p>
          </div>

          <!-- Roles, Permissions, and Groups -->
          <div>
            <label class="text-sm text-gray-500">{{$t('role')}}}</label>
            <p class="text-lg font-semibold">{{ userData.Roles.join(', ') }}</p>
          </div>

          <div>
            <label class="text-sm text-gray-500">{{$t('permission')}}</label>
            <p class="text-lg font-semibold">{{ userData.Permissions.join(', ') }}</p>
          </div>

          <div>
            <label class="text-sm text-gray-500">{{ $t('group') }}</label>
            <p class="text-lg font-semibold">{{ userData.Groups.join(', ') }}</p>
          </div>

          <!-- User Details -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-gray-500">{{$t('nationaliy')}}</label>
              <p class="text-lg font-semibold">{{ userData.Nationality }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{$t('religion')}}</label>
              <p class="text-lg font-semibold">{{ userData.Religion }}</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="text-sm text-gray-500">{{$t('martial_status')}}</label>
              <p class="text-lg font-semibold">{{ userData.MaritalStatus }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{$t('occupation')}}</label>
              <p class="text-lg font-semibold">{{ userData.Occupation }}</p>
            </div>
          </div>

          <div>
            <label class="text-sm text-gray-500">{{ $t('company_name') }}</label>
            <p class="text-lg font-semibold">{{ userData.CompanyName }}</p>
          </div>

          <div>
            <label class="text-sm text-gray-500">{{$t('company_address')}}</label>
            <p class="text-lg font-semibold">{{ userData.CompanyAddress }}</p>
          </div>

          <!-- Parent's Information -->
          <div class="mt-6">
            <h2 class="text-xl font-bold mb-4">{{ $t('parent_information') }}</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-500">{{$t('father_name')}}</label>
                <p class="text-lg font-semibold">{{ userData.FatherName }}</p>
              </div>
              <div>
                <label class="text-sm text-gray-500">{{$t('mother_name')}}</label>
                <p class="text-lg font-semibold">{{ userData.MotherName }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-500">{{$t('father_occupation')}}</label>
                <p class="text-lg font-semibold">{{ userData.FatherOccupation }}</p>
              </div>
              <div>
                <label class="text-sm text-gray-500">{{$t('mother_occupation')}}</label>
                <p class="text-lg font-semibold">{{ userData.MotherOccupation }}</p>
              </div>
            </div>
          </div>

          <!-- Guardian's Information -->
          <div class="mt-6">
            <h2 class="text-xl font-bold mb-4">{{$t('guardian_information')}}</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-500">{{$t('guardian_name')}}</label>
                <p class="text-lg font-semibold">{{ userData.GuardianName }}</p>
              </div>
              <div>
                <label class="text-sm text-gray-500">{{$t('relationship')}}</label>
                <p class="text-lg font-semibold">{{ userData.GuardianRelationship }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-500">{{$t('guardian_information')}}</label>
                <p class="text-lg font-semibold">{{ userData.GuardianOccupation }}</p>
              </div>
              <div>
                <label class="text-sm text-gray-500">{{ $t('guardian_phone_number') }}</label>
                <p class="text-lg font-semibold">{{ userData.GuardianPhoneNumber }}</p>
              </div>
            </div>
          </div>

          <!-- Latest History Event -->
          <div class="mt-6">
            <h2 class="text-xl font-bold mb-4">{{$t('last_activity')}}</h2>
            <div>
              <label class="text-sm text-gray-500">{{$t('event_type')}}</label>
              <p class="text-lg font-semibold">{{ userData.LatestHistoryEvent?.EventType || '' }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{$t('event_description')}}</label>
              <p class="text-lg font-semibold">{{ userData.LatestHistoryEvent?.EventDescription }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-500">{{ $t('event_date') }}</label>
              <p class="text-lg font-semibold">{{ formatDate(userData.LatestHistoryEvent?.EventDate) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-show="!userData && !loading && !error" class="p-6">
        <p class="text-lg text-gray-500">{{$t('no_user_data')}}</p>
      </div>
    </div>
  </div>
</RModal>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { format } from 'date-fns';
const open = defineModel()

const loading = ref(false);
const error = ref(null);
const userData = ref(null);

const safeJsonParse = (str) => {
  try {
    return JSON.parse(str);
  } catch (e) {
    console.log('Failed to parse JSON:', e);
    return [];
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return format(new Date(dateString), 'yyyy-MM-dd');
};

const handleImageError = (event) => {
  event.target.style.display = 'none';
};

async function getUserProfileInformation() {
  try {
    loading.value = true;
    const { data, error } = await useHttp('/api/userData/profile', { method: 'POST'});
    if (error.value) throw error.value
    else {
      userData.value = {
        ...data,
        Roles: safeJsonParse(data.Roles),
        Permissions: safeJsonParse(data.Permissions),
        Groups: safeJsonParse(data.Groups),
      };
    }
  } catch (err) {
    useToast().add({title:err?.Message || 'Failed to fetch userData profile'})
  } finally {
    loading.value = false;
  }
};

watch(open,async () => {
  await getUserProfileInformation();
});

definePageMeta({
  layout:'navbar',
  middleware:'auth',
  title: 'User Profile',
  description: 'View userData profile information',
});
</script>

<style scoped>
</style>