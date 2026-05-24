<script setup lang="ts">
import { computed, onMounted, ref, watch, nextTick } from 'vue'
// import { useDebounceFn } from '@vueuse/core'

import FolderTree from './components/folderTree.vue'

import {
  getFolderContent,
  getRootFolders,
  // searchFolders,
  getBreadcrumb,
} from './services/folder.service'

import type { Folder } from './types/folder'

const folders = ref<Folder[]>([])

const selectedFolder = ref<Folder | null>(null)

const folderContent = ref<Folder | null>(null)

const keyword = ref('')

const searchResults = ref<Folder[]>([])

const isSearching = ref(false)

const breadcrumbs = ref<
  {
    id: string
    name: string
  }[]
>([])

const viewMode = ref<'list' | 'grid'>('list')

onMounted(async () => {
  folders.value = await getRootFolders()

  console.log('ROOT FOLDERS:', folders.value)
})


// const debouncedSearch = useDebounceFn(async (value: string) => {
//   if (!value.trim()) {
//     searchResults.value = []
//     return
//   }

//   isSearching.value = true

//   searchResults.value = await searchFolders(value)

//   isSearching.value = false
// }, 300)

watch(folders, async () => {
  if (!selectedFolder.value) return

  const id = selectedFolder.value.id

  const [content, breadcrumb] = await Promise.all([
    getFolderContent(id),
    getBreadcrumb(id),
  ])

  folderContent.value = content
  breadcrumbs.value = breadcrumb
})

const selectedChildren = computed(() => {
  return folderContent.value?.children ?? []
})

const selectedFiles = computed(() => {
  return folderContent.value?.files ?? []
})

async function selectFolder(folder: Folder) {
  selectedFolder.value = folder

  folderContent.value = null
  breadcrumbs.value = []

  const [content, breadcrumb] = await Promise.all([
    getFolderContent(folder.id),
    getBreadcrumb(folder.id),
  ])

  folderContent.value = content
  breadcrumbs.value = breadcrumb
}

async function refreshTree() {
  console.log('REFRESH TREE')

  const data = await getRootFolders()

  folders.value = []
  await nextTick()

  folders.value = data
}

</script>

<template>
  <div class="container">
    <div class="left-panel">
      <div class="search-box">
        <input
          v-model="keyword"
          placeholder="Search folders..."
          class="search-input"
        />

        <div v-if="isSearching">
          Searching...
        </div>

        <div
          v-if="searchResults.length"
          class="search-results"
        >
          <div
            v-for="folder in searchResults"
            :key="folder.id"
            class="search-item"
            @click="selectedFolder = folder"
          >
            📁 {{ folder.name }}
          </div>
        </div>
      </div>

      <FolderTree
        :folders="folders"
        :selected-folder-id="selectedFolder?.id"
        @select-folder="selectFolder"
        @folder-created="refreshTree"
      />
    </div>

    <div class="right-panel">

      <div class="view-toggle">
        <button
          :class="{ active: viewMode === 'list' }"
          @click="viewMode = 'list'"
        >
          List
        </button>

        <button
          :class="{ active: viewMode === 'grid' }"
          @click="viewMode = 'grid'"
        >
          Grid
        </button>
      </div>

    <template v-if="folderContent">

      <div class="breadcrumb">
        <span
          v-for="(item, index) in breadcrumbs"
          :key="item.id"
        >
          {{ item.name }}
          <span v-if="index !== breadcrumbs.length - 1"> / </span>
        </span>
      </div>

      <h2>{{ folderContent.name }}</h2>

      <!-- LIST -->
      <div v-if="viewMode === 'list'">
        <div
          v-for="folder in selectedChildren"
          :key="folder.id"
          class="folder-item"
        >
          📁 {{ folder.name }}
        </div>

        <div
          v-for="file in selectedFiles"
          :key="file.id"
          class="folder-item"
        >
          📄 {{ file.name }}
        </div>
      </div>

      <!-- GRID -->
      <div v-else class="grid">
        <div
          v-for="folder in selectedChildren"
          :key="folder.id"
          class="folder-card"
        >
          📁 {{ folder.name }}
        </div>

        <div
          v-for="file in selectedFiles"
          :key="file.id"
          class="folder-card"
        >
          📄 {{ file.name }}
        </div>
      </div>

    </template>

    <template v-else>
      Select folder
    </template>

    </div>
  </div>
</template>

<style scoped>
.container {
  display: flex;
  height: 100vh;
  font-family: Arial, sans-serif;
}

.left-panel {
  width: 320px;
  border-right: 1px solid #ddd;
  padding: 12px;
  overflow: auto;
}

.view-toggle {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.view-toggle button {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  transition: 0.15s;
}

.view-toggle button:hover {
  background: #f3f3f3;
}

.view-toggle button.active {
  background: #2d6cdf;
  color: white;
  border-color: #2d6cdf;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.folder-card {
  padding: 14px;
  border: 1px solid #e5e5e5;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  transition: 0.15s ease;
  text-align: left;
}

.folder-card:hover {
  background: #f6f6f6;
  transform: translateY(-1px);
}

.right-panel {
  flex: 1;
  padding: 20px;
  text-align: left;
  background: #fafafa;
}

.folder-item {
  padding: 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.15s;
}

.folder-item:hover {
  background: #f3f3f3;
}

.search-box {
  margin-bottom: 12px;
}

.search-input {
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
  margin-bottom: 8px;
}

.search-results {
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 12px;
}

.search-item {
  padding: 8px;
  cursor: pointer;
}

.search-item:hover {
  background: #f3f3f3;
}

.breadcrumb {
  margin-bottom: 16px;
  color: #666;
  font-size: 14px;
}
</style>