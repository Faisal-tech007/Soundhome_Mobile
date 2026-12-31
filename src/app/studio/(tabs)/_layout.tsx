import { AppTabs } from '@/components/app-tabs';

export default function ArtistTabs() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', title: 'Earnings', icon: 'earnings' },
        { name: 'songs', title: 'Songs', icon: 'music' },
        { name: 'shows', title: 'Shows', icon: 'ticket' },
        { name: 'posts', title: 'Posts', icon: 'comment' },
      ]}
    />
  );
}
