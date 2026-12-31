import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { useSend } from '@/api/hooks';
import { Field, Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, T } from '@/components/ui';
import { useColors } from '@/theme';

export default function SignInScreen() {
  const colors = useColors();
  const [isNew, setIsNew] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const send = useSend(() => {
    const login = { email: email.trim(), password };
    return isNew ? api.signUp({ ...login, displayName: displayName.trim() }) : api.signIn(login);
  });
  const ready = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length >= 8 && (!isNew || !!displayName.trim());
  const submit = () => {
    if (ready && !send.isPending) {
      send.mutate(undefined, { onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/')) });
    }
  };
  return (
    <SubScrollPage>
      <T kind="title">{isNew ? 'Create your account' : 'Sign in'}</T>
      <View style={styles.form}>
        {isNew && <Field label="Your name" value={displayName} onChangeText={setDisplayName} autoComplete="name" maxLength={60} />}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />
        <Field
          label={isNew ? 'Password, at least 8 characters' : 'Password'}
          value={password}
          onChangeText={setPassword}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          secureTextEntry
          onSubmitEditing={submit}
        />
        <Problem error={send.error} />
        <Button label={isNew ? 'Create account' : 'Sign in'} disabled={!ready || send.isPending} onPress={submit} />
        <Button
          look="outline"
          label={isNew ? 'I already have an account' : 'Create an account'}
          onPress={() => {
            send.reset();
            setIsNew(!isNew);
          }}
        />
      </View>
      {api.signInHint && <T color={colors.muted}>{api.signInHint}</T>}
    </SubScrollPage>
  );
}

const styles = StyleSheet.create({ form: { gap: 16 } });
