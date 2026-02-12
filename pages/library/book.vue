Code<template>
  <div class="container mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">Excel Import</h1>

    <!-- File Upload -->
    <form @submit.prevent="handleUpload" class="mb-6">
      <input type="file" @change="handleFile" accept=".xlsx,.xls" class="border p-2" />
      <button
        type="submit"
        class="bg-blue-500 text-white px-4 py-2 rounded ml-2"
        :disabled="!selectedFile || loading"
      >
        {{ loading ? 'Uploading...' : 'Upload Excel' }}
      </button>
    </form>

    <!-- Status Message -->
    <div v-if="message" class="mb-4 text-red-500">{{ message }}</div>

    <!-- Display Imported Rows -->
    <div v-if="rows.length">
      <h2 class="text-xl font-semibold mb-2">Imported Rows</h2>
      <table class="border-collapse border border-gray-400 w-full">
        <thead>
          <tr class="bg-gray-200">
            <th class="border border-gray-400 p-2">Id</th>
            <th class="border border-gray-400 p-2">Code</th>
            <th class="border border-gray-400 p-2">ISBN</th>
            <th class="border border-gray-400 p-2">Title</th>
            <th class="border border-gray-400 p-2">Author</th>
            <th class="border border-gray-400 p-2">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.Id">
            <td class="border border-gray-400 p-2">{{ row.Id }}</td>
            <td class="border border-gray-400 p-2">{{ row.Code }}</td>
            <td class="border border-gray-400 p-2">{{ row.ISBN }}</td>
            <td class="border border-gray-400 p-2">{{ row.Title }}</td>
            <td class="border border-gray-400 p-2">{{ row.Author }}</td>
            <td class="border border-gray-400 p-2">{{ row.Price }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const selectedFile = ref(null)
const rows = ref([])
const message = ref('')
const loading = ref(false)

const handleFile = (event) => {
  selectedFile.value = event.target.files[0]
}

const handleUpload = async () => {
  if (!selectedFile.value) {
    message.value = 'Please select a file'
    return
  }

  loading.value = true
  message.value = ''

  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)

    // Replace with your backend API URL
    const response = await axios.post('http://localhost:65532/api/books/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })

    if (response.data.success) {
      rows.value = response.data.data
      message.value = 'Excel imported successfully!'
    } else {
      message.value = response.data.message || 'Import failed'
    }
  } catch (err) {
    console.error(err)
    message.value = err.response?.data?.message || 'Upload error'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.container {
  max-width: 900px;
}
</style>
