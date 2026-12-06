<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import {
  createProjectApi,
  deleteProjectApi,
  getProjectsApi,
  updateProjectApi,
} from '#/api/content';
import type { CreateUpdateProjectInput, ProjectItem } from '#/api/content';

import { message } from 'ant-design-vue';

defineOptions({ name: 'ContentProject' });

const loading = ref(false);
const items = ref<ProjectItem[]>([]);
const modalOpen = ref(false);
const saving = ref(false);
const editingId = ref<null | string>(null);

const form = reactive<{
  avatarUrl: string;
  name: string;
  sortOrder: number;
  url: string;
}>({
  avatarUrl: '',
  name: '',
  sortOrder: 0,
  url: '',
});

const columns = [
  { key: 'name', title: '项目', width: 280 },
  { key: 'url', title: 'GitHub 地址' },
  { dataIndex: 'sortOrder', key: 'sortOrder', title: '排序', width: 80 },
  { key: 'action', title: '操作', width: 140 },
];

function firstLetter(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

async function load() {
  loading.value = true;
  try {
    items.value = await getProjectsApi();
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.name = '';
  form.url = '';
  form.avatarUrl = '';
  form.sortOrder = items.value.length + 1;
}

function openCreate() {
  editingId.value = null;
  resetForm();
  modalOpen.value = true;
}

function openEdit(item: ProjectItem) {
  editingId.value = item.id;
  form.name = item.name;
  form.url = item.url;
  form.avatarUrl = item.avatarUrl ?? '';
  form.sortOrder = item.sortOrder;
  modalOpen.value = true;
}

async function save() {
  const name = form.name.trim();
  const url = form.url.trim();
  const avatarUrl = form.avatarUrl.trim();

  if (!name) {
    message.warning('请填写项目名称');
    return;
  }

  if (!isValidUrl(url)) {
    message.warning('请填写有效的 GitHub 地址（http/https）');
    return;
  }

  if (avatarUrl && !isValidUrl(avatarUrl)) {
    message.warning('预览图片地址必须是有效的 http/https 链接');
    return;
  }

  const payload: CreateUpdateProjectInput = {
    avatarUrl: avatarUrl || null,
    name,
    sortOrder: form.sortOrder,
    url,
  };

  saving.value = true;
  try {
    if (editingId.value) {
      await updateProjectApi(editingId.value, payload);
      message.success('项目已更新');
    } else {
      await createProjectApi(payload);
      message.success('项目已创建');
    }
    modalOpen.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function remove(record: ProjectItem) {
  await deleteProjectApi(record.id);
  message.success('项目已删除');
  await load();
}

onMounted(load);
</script>

<template>
  <div class="p-5">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">项目集</h2>
        <p class="mt-1 text-sm text-gray-500">
          展示在个人站点的项目卡片，点击跳转到 GitHub 地址。
        </p>
      </div>
      <a-button type="primary" @click="openCreate">新建项目</a-button>
    </div>

    <a-card :bordered="true">
      <a-table
        :columns="columns"
        :data-source="items"
        :loading="loading"
        :pagination="false"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <div class="flex items-center gap-3">
              <a-avatar
                shape="square"
                :size="40"
                :src="record.avatarUrl || undefined"
              >
                <span class="font-mono text-sm">
                  {{ firstLetter(record.name) }}
                </span>
              </a-avatar>
              <div class="font-medium">{{ record.name }}</div>
            </div>
          </template>

          <template v-else-if="column.key === 'url'">
            <a
              :href="record.url"
              class="break-all text-blue-600"
              rel="noreferrer"
              target="_blank"
            >
              {{ record.url }}
            </a>
          </template>

          <template v-else-if="column.key === 'action'">
            <a-button size="small" type="link" @click="openEdit(record)">
              编辑
            </a-button>
            <a-popconfirm
              cancel-text="取消"
              ok-text="删除"
              title="确定删除这个项目吗？"
              @confirm="remove(record)"
            >
              <a-button danger size="small" type="link">删除</a-button>
            </a-popconfirm>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="modalOpen"
      :confirm-loading="saving"
      :title="editingId ? '编辑项目' : '新建项目'"
      cancel-text="取消"
      destroy-on-close
      ok-text="保存"
      @ok="save"
    >
      <a-form layout="vertical">
        <a-form-item label="项目名称" required>
          <a-input
            v-model:value="form.name"
            :maxlength="200"
            placeholder="例如：dnhy-space"
          />
        </a-form-item>

        <a-form-item label="GitHub 地址" required>
          <a-input
            v-model:value="form.url"
            :maxlength="500"
            placeholder="https://github.com/owner/repo"
          />
        </a-form-item>

        <a-form-item label="预览图片">
          <a-input
            v-model:value="form.avatarUrl"
            :maxlength="1000"
            placeholder="https://...（可选，留空则使用项目名首字母）"
          />
          <div v-if="form.avatarUrl" class="mt-2">
            <a-avatar shape="square" :size="48" :src="form.avatarUrl">
              <span class="font-mono text-sm">
                {{ firstLetter(form.name) }}
              </span>
            </a-avatar>
          </div>
        </a-form-item>

        <a-form-item label="排序">
          <a-input-number v-model:value="form.sortOrder" class="w-full" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>
