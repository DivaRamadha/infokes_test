<script setup lang="ts">
import FolderNode from './folderNode.vue'
import type { Folder } from '../types/folder'

const props = defineProps<{
  folders: Folder[]
  selectedFolderId?: string
}>()

const emit = defineEmits<{
  (e: 'select-folder', folder: Folder): void
  (e: 'folder-created'): void
}>()

function handleFolderCreated() {
  emit('folder-created')
}
</script>

<template>
  <div>
    <FolderNode
      v-for="folder in props.folders"
      :key="folder.id"
      :folder="folder"
      :selected-folder-id="selectedFolderId"
      @select-folder="emit('select-folder', $event)"
      @folder-created="handleFolderCreated"
    />
  </div>
</template>