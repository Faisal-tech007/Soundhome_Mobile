import { AppTabs } from '@/components/app-tabs';

export default function FanTabs() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', title: 'Listen', icon: 'music' },
        { name: 'feed', title: 'Feed', icon: 'comment' },
        { name: 'shows', title: 'Shows', icon: 'ticket' },
        { name: 'you', title: 'You', icon: 'person' },
      ]}
    />
  );
}
