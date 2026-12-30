import { useMessages } from '../i18n';
export type Tab = 'retrieve' | 'create';

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export default function TabBar({ activeTab, onTabChange }: TabBarProps) {
  const t = useMessages();
  return (
    <div className="tab-bar">
      <button
        type="button"
        className={`tab ${activeTab === 'retrieve' ? 'tab-active' : ''}`}
        onClick={() => onTabChange('retrieve')}
      >
        {t.get}
      </button>
      <button
        type="button"
        className={`tab ${activeTab === 'create' ? 'tab-active' : ''}`}
        onClick={() => onTabChange('create')}
      >
        {t.create}
      </button>
    </div>
  );
}
