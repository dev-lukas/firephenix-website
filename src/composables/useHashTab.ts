import { onBeforeUnmount, onMounted, ref } from 'vue';

/** Keeps the open tab in the URL hash. The first id is the default. */
export function useHashTab(ids: string[]) {
  const readHash = () => {
    const hash = window.location.hash.substring(1);
    return ids.includes(hash) ? hash : ids[0];
  };

  const activeTab = ref(readHash());
  const syncFromHash = () => {
    activeTab.value = readHash();
  };
  const navigate = (id: string) => {
    if (!ids.includes(id)) return;
    activeTab.value = id;
    window.location.hash = id;
  };

  onMounted(() => window.addEventListener('hashchange', syncFromHash));
  onBeforeUnmount(() => window.removeEventListener('hashchange', syncFromHash));

  return { activeTab, navigate };
}
