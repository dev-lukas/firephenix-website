import { ref } from 'vue';

export interface Toast {
  id: number;
  type: 'success' | 'error';
  message: string;
}

const toasts = ref<Toast[]>([]);
let nextId = 0;

export function useToast() {
  const showToast = (message: string, type: Toast['type'] = 'success') => {
    const id = nextId++;
    toasts.value.push({ id, type, message });
    window.setTimeout(() => {
      toasts.value = toasts.value.filter((toast) => toast.id !== id);
    }, 4500);
  };

  return { toasts, showToast };
}
