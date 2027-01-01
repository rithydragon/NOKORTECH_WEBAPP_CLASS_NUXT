<template>
  <RPageWrapper>
    <RContent>
      <div class="telegram-setup">
          <div class="setup-header">
              <h2>{{ $t('telegram_link_setup') }}</h2>
              <p class="subheader">{{ $t('configure_telegram_links') }}</p>
          </div>
          <form @submit.prevent="submitForm()" id="myForm" class="setup-form">
              <!-- Link Type Selection -->
              <div class="form-section">
                  <label class="section-label">{{ $t('link_type') }}</label>
                  <div class="type-selector">
                      <button v-for="type in linkTypes" :key="type.value" type="button" class="type-option"
                          :class="{ active: form.linkType === type.value }" @click="form.linkType = type.value">
                          <i :class="type.icon" class="type-icon"></i>
                          <span>{{ $t(type?.label) }}</span>
                      </button>
                  </div>
              </div>
              <!-- Link Information -->
              <div class="form-section">
                    <label class="section-label">{{ $t('link_information') }}</label>
                    <RInput v-model="form.linkTitle" :placeholder="$t('enter_link_title')" :label="$t('link_title')" />
                    <RFormGroup :label=" $t('telegram_link')">
                        <RInput v-model="form.telegramLink" :placeholder="$t('enter_link_path')">
                            <template #leading>
                                <span class="prefix">t.me/</span>
                            </template>
                        </RInput>
                    </RFormGroup>
                    <RFormGroup :label="$t('description')" :hint="$t('optional')">
                      <RTextarea v-model="form.linkDescription" :placeholder="$t('enter_description')" />
                    </RFormGroup>
              </div>
              <!-- Relationship Selection -->
              <div class="form-section">
                  <label class="section-label">{{ $t('link_to') }}</label>
                  <div class="relationship-grid">
                      <RSelect v-model="form.courseId" :label="$t('course')" :placeholder="$t('select_course')" :options="courses" />
                      <RSelect v-model="form.classId" :label="$t('class')" :placeholder="$t('select_class')" :options="classes" />
                      <RSelect v-model="form.academicId" :label="$t('select_academic')" :placeholder="$t('select_academic')" :options="academics" />
                      <RSelect v-model="form.departmentId" :label="$t('select_department')" :placeholder="$t('select_department')" :options="departments" />
                  </div>
              </div>
              <!-- Options -->
              <div class="form-section options-section">
                  <div class="option-toggle">
                      <label class="toggle-label">
                          <input type="checkbox" v-model="form.isOfficial" class="toggle-input">
                          <span class="toggle-slider"></span>
                          <span class="toggle-text">{{ $t('official_link') }}</span>
                      </label>
                      <p class="option-description">{{ $t('official_link_description') }}</p>
                  </div>
                  <div class="option-toggle">
                      <label class="toggle-label">
                          <input type="checkbox" v-model="form.isActive" class="toggle-input">
                          <span class="toggle-slider"></span>
                          <span class="toggle-text">{{ $t('active_link') }}</span>
                      </label>
                      <p class="option-description">{{ $t('active_link_description') }}</p>
                  </div>
              </div>
          </form>
      </div>
      <!-- Form Actions -->
      <div class="form-actions">
          <button type="button" class="cancel-btn" @click="resetForm">
              {{ $t('cancel') }}
          </button>
          <button type="submit" form="myForm" class="submit-btn" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="spinner"></span>
              {{ $t('save_changes') }}
          </button>
      </div>
    </RContent>
  </RPageWrapper>
</template>

<script setup>
import { ref ,onMounted} from 'vue';
const toast = useToast()
const linkTypes = [
    { value: 'GROUP', label: 'group_chat', icon: 'ri-telegram-line' },
    { value: 'PERSONAL', label: 'personal_chat', icon: 'ri-telegram-line' },
    { value: 'OFFICIAL', label: 'official_channel', icon: 'ri-telegram-line' },
    { value: 'STUDY_GROUP', label: 'study_group', icon: 'ri-telegram-line' }
];

const form = ref({
    linkType: 'GROUP',
    linkTitle: '',
    telegramLink: '',
    linkDescription: '',
    courseId: '',
    classId: '',
    academicId: '',
    departmentId: '',
    isOfficial: false,
    isActive: true
});

const courses = ref([]);
const classes = ref([]);
const academics = ref([]);
const departments = ref([]);
const isSubmitting = ref(false);

async function courseData() {
    const { data, error } = await useHttp('/api/course/list', { method: 'POST' });
    if (error.value) return;
    courses.value = data.value.map((d,i) => ({ value: d.Id, label: tBy({km:d.Title, en: d.TitleEnlgish})}))
}

async function classData() {
    const { data, error } = await useHttp('/api/class/list', { method: 'POST' });
    if (error.value) return;
    classes.value = data.value.map((d,i) => ({ value: d.Id, label: d.Room}))
}

async function academicData() {
    const { data, error } = await useHttp('/api/academic/list', { method: 'POST' });
    if (error.value) return;
    academics.value = data.value.map((d,i) => ({ value: d.Id, label: tBy({km:d.Name, en: d.NameEnlgish})}))
}
async function departmentData() {
    const { data, error } = await useHttp('/api/department/list', { method: 'POST' });
    if (error.value) return;
    departments.value = data.value.map((d,i) => ({ value: d.Id, label: tBy({km:d.Name, en: d.NameEnlgish})}))
}

onMounted(async () => {
  await Promise.all([departmentData(),courseData(),classData(),academicData()])
});

function resetForm() {
    form.value = {
        linkType: 'GROUP',
        linkTitle: '',
        telegramLink: '',
        linkDescription: '',
        courseId: '',
        classId: '',
        academicId: '',
        departmentId: '',
        isOfficial: false,
        isActive: true
    };
}

async function submitForm() {
    isSubmitting.value = true
    try {
        if (!form.value.courseId && !form.value.classId && !form.value.academicId && !form.value.departmentId) {
            toast.add({
                color: 'yellow',
                title: 'Please select at least one relationship (course, class, academic period, or department)'
            })
            return
        }

        const { data, error } = await useHttp('/api/telegram/create', { method: 'POST', data: form.value })
        if(error.value) throw error.value
        toast.add({ color: 'green', title: 'Link created successfully!' })
        resetForm()
    } catch (err) {
        toast.add({ color: 'red', title: 'Submission failed. Try again.' })
    } finally {
        isSubmitting.value = false
    }
}

definePageMeta({ layout: 'navbar', middleware: 'auth' })
</script>

<style lang="scss" scoped>
.setup-header {
    margin-bottom: 2rem;
    text-align: center;

    h2 {
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 0.5rem;
    }

    .subheader {
        color: var(--text-secondary);
        font-size: 1rem;
    }
}

.setup-form {
    display: flex;
    flex-direction: column;
    gap: 2rem;
}

.form-section {
    background: var(--section-bg);
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: var(--section-shadow);
}

.section-label {
    display: block;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 1rem;
    font-size: 1.1rem;
}

.type-selector {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
}

.type-option {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    border-radius: 8px;
    background: var(--bg-wrapper);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        // border: 1px solid var(--primary-color);
        background: var(--bg-active);
    }

    &.active {
        border-color: var(--primary-color);
        box-shadow: 0 0 0 1px var(--primary-color);
    }

    .type-icon {
        width: 24px;
        height: 24px;
        margin-bottom: 0.5rem;
        fill: currentColor;
    }

    span {
        font-size: 0.9rem;
        font-weight: 500;
    }
}

.input-group {
    margin-bottom: 1.5rem;

    label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: var(--text-primary);

        .optional {
            color: var(--text-tertiary);
            font-weight: 400;
        }
    }
}

.styled-input,
.styled-select {
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 1rem;
    transition: all 0.2s ease;

    &:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 2px rgba(var(--primary-color-rgb), 0.1);
    }
}

.link-input-wrapper {
    display: flex;
    align-items: center;
    background: var(--input-bg);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    overflow: hidden;

    .prefix {
        padding: 0 0.75rem;
        background: var(--prefix-bg);
        color: var(--text-secondary);
        font-size: 0.9rem;
        white-space: nowrap;
    }

    .styled-input {
        border: none;
        border-radius: 0;
        padding-left: 0.5rem;
    }
}

.relationship-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
}

.options-section {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

.option-toggle {
    display: flex;
    align-items: flex-start;
    gap: 1rem;

    .toggle-label {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        cursor: pointer;
    }

    .toggle-input {
        position: absolute;
        opacity: 0;
        width: 0;
        height: 0;

        &:checked+.toggle-slider {
            background-color: var(--primary-color);

            &::before {
                transform: translateX(20px);
            }
        }
    }

    .toggle-slider {
        position: relative;
        width: 48px;
        height: 24px;
        background-color: var(--toggle-bg);
        border-radius: 12px;
        transition: all 0.3s ease;

        &::before {
            content: '';
            position: absolute;
            width: 20px;
            height: 20px;
            left: 2px;
            top: 2px;
            background-color: white;
            border-radius: 50%;
            transition: all 0.3s ease;
        }
    }

    .toggle-text {
        font-weight: 500;
        color: var(--text-primary);
    }

    .option-description {
        margin-top: 0.25rem;
        font-size: 0.85rem;
        color: var(--text-secondary);
        line-height: 1.4;
    }
}

.form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
    margin-top: 1rem;

    button {
        padding: 0.75rem 1.5rem;
        border-radius: 8px;
        font-weight: 600;
        font-size: 1rem;
        cursor: pointer;
        transition: all 0.2s ease;
    }
}

.cancel-btn {
    border: 1px solid var(--border-color);
    background: transparent;
    color: var(--text-primary);

    &:hover {
        background: var(--button-hover-bg);
    }
}

.submit-btn {
    border: none;
    background: var(--primary-color);
    color: white;

    &:hover {
        background: var(--primary-dark);
    }

    &:disabled {
        background: var(--button-disabled-bg);
        cursor: not-allowed;
    }
}

.spinner {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 1s ease-in-out infinite;
    margin-right: 8px;
}

@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}
</style>