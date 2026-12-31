import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { api } from '@/api';
import { useEarningsSummary, usePricing, useSend, useShow } from '@/api/hooks';
import { Choice, Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, T } from '@/components/ui';
import { naira, shortNumber } from '@/lib/format';
import { useColors } from '@/theme';

export default function PromoteScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const show = useShow(id).data;
  const pricing = usePricing();
  const balance = useEarningsSummary().data?.availableKobo;
  const [times, setTimes] = useState<'1' | '3' | '8'>('1');
  const [key] = useState(() => randomUUID());
  const promote = useSend((budget: number) => api.promoteShow(id, budget, key));
  if (!pricing || !show || balance === undefined) return <SubScrollPage>{null}</SubScrollPage>;

  const budget = pricing.minPromotionKobo * Number(times);
  return (
    <SubScrollPage>
      <T kind="title">Promote {show.name}</T>
      <T>It plays as the ad for free listeners and goes to the top of the feed.</T>
      <Choice
        label="Budget"
        value={times}
        onChange={setTimes}
        options={(['1', '3', '8'] as const).map((value) => ({ value, label: naira(pricing.minPromotionKobo * Number(value)) }))}
      />
      <View>
        <T kind="strong">About {shortNumber(Math.floor(budget / pricing.adViewKobo))} views</T>
        <T color={colors.muted}>Paid from your balance of {naira(balance)}.</T>
      </View>
      <Problem error={promote.error} />
      {budget > balance && <T>Your balance is too low for this. Choose less, or wait for more income.</T>}
      <Button
        label={`Pay ${naira(budget)} from my balance`}
        disabled={budget > balance || promote.isPending}
        onPress={() => promote.mutate(budget, { onSuccess: () => router.back() })}
      />
    </SubScrollPage>
  );
}
