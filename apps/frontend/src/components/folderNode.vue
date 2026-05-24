<script setup lang="ts">
import { ref } from 'vue'

import type { Folder } from '../types/folder'

import {
  getFolderChildren,
  createFolder,
  updateFolder,
  removeFolder,
} from '../services/folder.service'

defineOptions({
  name: 'FolderNode',
})

const props = defineProps<{
  folder: Folder
  selectedFolderId?: string
}>()

const emit = defineEmits<{
  (e: 'select-folder', folder: Folder): void
  (e: 'folder-created', payload: { parentId: string, folder: Folder }): void
}>()

const isOpen = ref(false)
const showRenameModal = ref(false)
const renameValue = ref('')

const isLoading = ref(false)
const children = ref<Folder[]>([])
// const isLoaded = ref(false)

const showCreateModal = ref(false)
const newFolderName = ref('')
const isCreating = ref(false)

async function handleSelect() {
  emit('select-folder', props.folder)

  isOpen.value = !isOpen.value
  if (!isOpen.value) return

  isLoading.value = true
  children.value = await getFolderChildren(props.folder.id)
  isLoading.value = false
}

async function handleCreateFolder() {
  if (!newFolderName.value.trim()) return

  isCreating.value = true

  try {
    const newFolder = await createFolder({
      name: newFolderName.value,
      parentId: props.folder.id,
    })

    emit('folder-created', {
      parentId: props.folder.id,
      folder: newFolder,
    })

    showCreateModal.value = false
    newFolderName.value = ''
  } finally {
    isCreating.value = false
  }
}
async function handleRename() {
  renameValue.value = props.folder.name
  showRenameModal.value = true
}

async function submitRename() {
  if (!renameValue.value.trim()) return

  isCreating.value = true
  try {
    await updateFolder(props.folder.id, {
      name: renameValue.value,
    })

    await loadChildren() // refresh children kalau open

    showRenameModal.value = false
  } finally {
    isCreating.value = false
  }
}

async function handleDelete() {
  const ok = confirm('Delete this folder?')
  if (!ok) return

  await removeFolder(props.folder.id)

  emit('folder-created', {
    parentId: props.folder.id,
    folder: null as any,
  })
}

async function loadChildren() {
  isLoading.value = true
  children.value = await getFolderChildren(props.folder.id)
  isLoading.value = false
}

function toggleOpen() {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div v-if="showRenameModal" class="modal-overlay">
    <div class="modal">
      <h3>Rename Folder</h3>

      <input v-model="renameValue" class="modal-input" />

      <div class="modal-actions">
        <button @click="showRenameModal = false">Cancel</button>

        <button @click="submitRename">Save</button>
      </div>
    </div>
  </div>
  <div v-if="showCreateModal" class="modal-overlay">
  <div class="modal">
    <h3>Create Folder</h3>

    <input
      v-model="newFolderName"
      placeholder="Folder name"
      class="modal-input"
    />

    <div class="modal-actions">
      <button @click="showCreateModal = false">
        Cancel
      </button>

      <button
        :disabled="isCreating"
        @click="handleCreateFolder"
      >
        Create
      </button>
    </div>
  </div>
</div>

  <div class="folder-node">
    <div class="folder-label" @click="handleSelect">
      <span @click.stop="toggleOpen">
        {{ isOpen ? '📂' : '📁' }}
      </span>

      <span>
        {{ folder.name }}
      </span>

      <!-- BUTTON DI SINI -->
      <div class="actions">
        <div class="actions">
          <button @click.stop="showCreateModal = true">＋</button>
          <button @click.stop="handleRename">✏️</button>
          <button @click.stop="handleDelete">🗑️</button>
        </div>
      </div>
    </div>

    <div v-if="isLoading">
      Loading...
    </div>

    <div
      v-if="isOpen && children.length"
      class="folder-children"
    >
      <FolderNode
        v-for="child in children"
        :key="child.id"
        :folder="child"
        :selected-folder-id="selectedFolderId"
        @select-folder="$emit('select-folder', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.folder-node {
  padding-left: 12px;
}

.folder-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 8px;
  border-radius: 6px;
  user-select: none;
}

.folder-label:hover {
  background: #f3f3f3;
}

.actions {
  margin-left: auto;
  display: none;
}

.folder-label:hover .actions {
  display: flex;
  gap: 4px;
}

.folder-children {
  padding-left: 12px;
}

.actions {
  margin-left: auto;
  display: none;
}

.folder-label:hover .actions {
  display: flex;
  gap: 4px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal {
  background: white;
  padding: 16px;
  border-radius: 8px;
  width: 320px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.modal-actions button {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  cursor: pointer;
  background: #fff;
}

.modal-actions button:hover {
  background: #f3f3f3;
}

.modal-actions button:last-child {
  background: #2d6cdf;
  color: white;
  border: none;
}

.modal-actions button:last-child:hover {
  background: #1f56b3;
}
</style>