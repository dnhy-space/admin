<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';

import {
  createCollectionApi,
  deleteCollectionApi,
  getCollectionsApi,
  updateCollectionApi,
} from '#/api/content';
import type {
  CreateUpdatePostCollectionInput,
  PostCollection,
  PostCollectionKind,
} from '#/api/content';
import { POST_COLLECTION_KIND_LABEL } from '#/api/content';
import { formatDate } from '#/utils/format';

import { message } from 'ant-design-vue';

defineOptions({ name: 'ContentCollection' });

const loading = ref(false);
const items = ref<PostCollection[]>([]);
const modalOpen = ref(false);
const saving = ref(false);
const editingId = ref<null | string>(null);
const kindFilter = ref<PostCollectionKind | undefined>(undefined);

const form = reactive<{
  description: string;
  icon: string;
  kind: PostCollectionKind;
  name: string;
  sortOrder: number;
}>({
  description: '',
  icon: '',
  kind: 1,
  name: '',
  sortOrder: 0,
});

const columns = [
  { key: 'name', title: '名称', width: 220 },
  { key: 'kind', title: '类型', width: 90 },
  { key: 'description', title: '简介' },
  { dataIndex: 'postCount', key: 'postCount', title: '内容数', width: 90 },
  { key: 'lastUpdatedAt', title: '最近更新', width: 130 },
  { dataIndex: 'sortOrder', key: 'sortOrder', title: '排序', width: 80 },
  { key: 'action', title: '操作', width: 140 },
];

const filteredItems = computed(() =>
  kindFilter.value === undefined
    ? items.value
    : items.value.filter((item) => item.kind === kindFilter.value),
);

function kindLabel(kind: PostCollectionKind) {
  return POST_COLLECTION_KIND_LABEL[kind];
}

async function load() {
  loading.value = true;
  try {
    items.value = await getCollectionsApi();
  } finally {
    loading.value = false;
  }
}

function resetForm() {
  form.kind = kindFilter.value ?? 1;
  form.name = '';
  form.icon = '';
  form.description = '';
  form.sortOrder = items.value.length + 1;
}

function openCreate() {
  editingId.value = null;
  resetForm();
  modalOpen.value = true;
}

function openEdit(item: PostCollection) {
  editingId.value = item.id;
  form.kind = item.kind;
  form.name = item.name;
  form.icon = item.icon ?? '';
  form.description = item.description ?? '';
  form.sortOrder = item.sortOrder;
  modalOpen.value = true;
}

async function save() {
  const name = form.name.trim();
  if (!name) {
    message.warning('请填写名称');
    return;
  }

  const payload: CreateUpdatePostCollectionInput = {
    description: form.description.trim() || null,
    icon: form.icon.trim() || null,
    kind: form.kind,
    name,
    sortOrder: form.sortOrder,
  };

  saving.value = true;
  try {
    if (editingId.value) {
      await updateCollectionApi(editingId.value, payload);
      message.success('已更新');
    } else {
      await createCollectionApi(payload);
      message.success('已创建');
    }
    modalOpen.value = false;
    await load();
  } finally {
    saving.value = false;
  }
}

async function remove(record: PostCollection) {
  await deleteCollectionApi(record.id);
  message.success('已删除，原有内容会变为未归类');
  await load();
}

onMounted(load);
</script>

<template>
  <div class="p-5">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">专栏与分类</h2>
        <p class="mt-1 text-sm text-gray-500">
          手记归入专栏，文稿归入分类。图标支持 emoji 或图片地址。
        </p>
      </div>
      <a-button type="primary" @click="openCreate">新建</a-button>
    </div>

    <a-card :bordered="true">
      <a-space class="mb-4" wrap>
        <a-select
          v-model:value="kindFilter"
          allow-clear
          placeholder="全部类型"
          style="width: 140px"
        >
          <a-select-option :value="1">专栏</a-select-option>
          <a-select-option :value="2">分类</a-select-option>
        </a-select>
      </a-space>

      <a-table
        :columns="columns"
        :data-source="filteredItems"
        :loading="loading"
        :pagination="false"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <div class="flex items-center gap-3">
              <span
                v-if="record.icon && !record.icon.startsWith('http')"
                class="text-xl"
              >
                {{ record.icon }}
              </span>
              <a-avatar
                v-else-if="record.icon"
                shape="square"
                :size="32"
                :src="record.icon"
              />
              <div class="font-medium">{{ record.name }}</div>
            </div>
          </template>

          <template v-else-if="column.key === 'kind'">
            <a-tag :color="record.kind === 1 ? 'purple' : 'blue'">
              {{ kindLabel(record.kind) }}
            </a-tag>
          </template>

          <template v-else-if="column.key === 'description'">
            <span class="text-sm text-gray-500">
              {{ record.description || '—' }}
            </span>
          </template>

          <template v-else-if="column.key === 'lastUpdatedAt'">
            <span class="text-sm text-gray-500">
              {{ record.lastUpdatedAt ? formatDate(record.lastUpdatedAt) : '—' }}
            </span>
          </template>

          <template v-else-if="column.key === 'action'">
            <a-button size="small" type="link" @click="openEdit(record)">
              编辑
            </a-button>
            <a-popconfirm
              cancel-text="取消"
              ok-text="删除"
              title="删除后，原本归入这里的内容会变为未归类。确定删除吗？"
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
      :title="editingId ? '编辑' : '新建'"
      cancel-text="取消"
      destroy-on-close
      ok-text="保存"
      @ok="save"
    >
      <a-form layout="vertical">
        <a-form-item label="类型" required>
          <a-radio-group
            v-model:value="form.kind"
            button-style="solid"
            :disabled="Boolean(editingId)"
          >
            <a-radio-button :value="1">手记专栏</a-radio-button>
            <a-radio-button :value="2">文稿分类</a-radio-button>
          </a-radio-group>
          <p v-if="editingId" class="mt-1 text-xs text-gray-400">
            拥有内容后不再修改集合类型。
          </p>
        </a-form-item>

        <a-form-item label="名称" required>
          <a-input
            v-model:value="form.name"
            :maxlength="60"
            placeholder="例如：年终总结 / 技术"
          />
        </a-form-item>

        <a-form-item label="图标">
          <a-input
            v-model:value="form.icon"
            :maxlength="200"
            placeholder="emoji（📝）或图片地址（https://...）"
          />
        </a-form-item>

        <a-form-item label="简介">
          <a-textarea
            v-model:value="form.description"
            :maxlength="300"
            :rows="3"
            placeholder="一两句话介绍这个集合（可选）"
            show-count
          />
        </a-form-item>

        <a-form-item label="排序">
          <a-input-number v-model:value="form.sortOrder" class="w-full" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>
