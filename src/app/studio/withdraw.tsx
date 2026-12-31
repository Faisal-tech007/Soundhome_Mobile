import { randomUUID } from 'expo-crypto';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { useBanks, useEarningsSummary, usePayoutAccount, usePricing, useSend, useWithdrawals } from '@/api/hooks';
import type { PayoutAccount } from '@/api/types';
import { Choice, Field, Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { naira, parseNaira, shortDate } from '@/lib/format';
import { useColors } from '@/theme';

export default function WithdrawScreen() {
  const account = usePayoutAccount();
  const [changing, setChanging] = useState(false);
  return (
    <SubScrollPage>
      <T kind="title">Withdraw</T>
      <Loaded query={account}>
        {(bank) =>
          bank && !changing ? (
            <Amount bank={bank} onChangeBank={() => setChanging(true)} />
          ) : (
            <BankForm onDone={() => setChanging(false)} />
          )
        }
      </Loaded>
      <Past />
    </SubScrollPage>
  );
}

function Amount({ bank, onChangeBank }: { bank: PayoutAccount; onChangeBank: () => void }) {
  const colors = useColors();
  const balance = useEarningsSummary().data?.availableKobo ?? 0;
  const least = usePricing()?.minWithdrawalKobo ?? 0;
  const [text, setText] = useState('');
  // One key per withdrawal: pressing again after a lost connection can't send the money twice.
  const [key, setKey] = useState(() => randomUUID());
  const send = useSend((amount: number) => api.withdraw(amount, key));
  const amount = parseNaira(text);
  const problem =
    amount === null ? 'Enter an amount in naira.' : amount > balance ? 'That is more than your balance.' : amount < least ? `Enter at least ${naira(least)}.` : null;
  return (
    <View style={styles.group}>
      <T>
        To {bank.accountName}, {bank.bankName}, account ending {bank.accountEnding}.
      </T>
      <Field label={`Amount, ₦ (you have ${naira(balance)})`} value={text} onChangeText={setText} keyboardType="decimal-pad" />
      {!!text && problem && <T color={colors.accent}>{problem}</T>}
      <Problem error={send.error} />
      <Button
        label={amount && !problem ? `Withdraw ${naira(amount)}` : 'Withdraw'}
        disabled={!!problem || send.isPending}
        onPress={() =>
          send.mutate(amount!, {
            onSuccess: () => {
              setText('');
              setKey(randomUUID());
            },
          })
        }
      />
      <Button look="outline" label="Use another bank account" onPress={onChangeBank} />
    </View>
  );
}

function BankForm({ onDone }: { onDone: () => void }) {
  const banks = useBanks();
  const [bankCode, setBankCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const bankName = banks.data?.items.find((b) => b.code === bankCode)?.name;
  const save = useSend(() => api.setPayoutAccount({ bankCode, bankName: bankName!, accountNumber, accountName: accountName.trim() }));
  const ready = bankName && /^\d{10}$/.test(accountNumber) && accountName.trim();
  return (
    <View style={styles.group}>
      <T>Where should we send your money?</T>
      <Loaded query={banks}>
        {({ items }) => (
          <Choice label="Bank" value={bankCode} onChange={setBankCode} options={items.map((b) => ({ value: b.code, label: b.name }))} />
        )}
      </Loaded>
      <Field label="Account number, 10 digits" value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" maxLength={10} />
      <Field label="Name on the account" value={accountName} onChangeText={setAccountName} maxLength={100} />
      <Problem error={save.error} />
      <Button label="Save bank account" disabled={!ready || save.isPending} onPress={() => save.mutate(undefined, { onSuccess: onDone })} />
    </View>
  );
}

function Past() {
  const colors = useColors();
  const items = useWithdrawals().data?.items ?? [];
  if (items.length === 0) return null;
  const status = { processing: 'On its way', paid: 'Paid', failed: 'Failed. The money is back in your balance.' };
  return (
    <View style={styles.group}>
      <T kind="heading">Withdrawals</T>
      {items.map((w) => (
        <View key={w.id} accessible>
          <T kind="strong">{naira(w.amountKobo)}</T>
          <T kind="small" color={colors.muted}>
            {status[w.status]}. {shortDate(w.createdAt)}, {w.bankName} ending {w.accountEnding}
          </T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ group: { gap: 14 } });
