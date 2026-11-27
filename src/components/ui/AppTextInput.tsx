import React, { useState } from 'react';
import {
  KeyboardTypeOptions,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from 'react-native-paper';
import { useTheme } from '@/contexts/theme';
import { tokens } from '@/constants/design-tokens';

export interface AppTextInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  leadingIcon?: string;
  trailingIcon?: string;
  onTrailingIconPress?: () => void;
  clearable?: boolean;
  error?: string;
  helperText?: string;
  maxLength?: number;
  showCount?: boolean;
  multiline?: boolean;
  numberOfLines?: number;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  onFocus?: TextInputProps['onFocus'];
  onBlur?: TextInputProps['onBlur'];
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
}

export function AppTextInput({
  label,
  value,
  onChangeText,
  placeholder,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  clearable = false,
  error,
  helperText,
  maxLength,
  showCount = false,
  multiline = false,
  numberOfLines = 1,
  keyboardType = 'default',
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  editable = true,
  style,
  inputStyle,
  onFocus,
  onBlur,
  returnKeyType,
  onSubmitEditing,
  autoFocus,
}: AppTextInputProps) {
  const { palette } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur: NonNullable<TextInputProps['onBlur']> = (e) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const showClear = clearable && value.length > 0 && editable;
  const isSecure = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.container, style]}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
          {showCount && maxLength ? (
            <Text style={[styles.count, { color: palette.muted }]}>
              {value.length}/{maxLength}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: palette.inputBg,
            borderColor: error
              ? palette.danger
              : isFocused
              ? palette.primary
              : palette.border,
          },
          multiline && {
            minHeight: Math.max(80, numberOfLines * 24),
            alignItems: 'flex-start',
            paddingVertical: 12,
          },
          !editable && styles.disabled,
        ]}
      >
        {leadingIcon ? (
          <View style={[styles.iconLeft, multiline && { marginTop: 4 }]}>
            <Icon
              source={leadingIcon}
              size={20}
              color={palette.text}
            />
          </View>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          keyboardType={keyboardType}
          secureTextEntry={isSecure}
          autoCapitalize={autoCapitalize}
          editable={editable}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          autoFocus={autoFocus}
          style={[
            styles.input,
            { color: palette.text },
            multiline && { textAlignVertical: 'top' },
            inputStyle,
          ]}
        />

        {showClear ? (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={8}
            style={styles.actionBtn}
          >
            <Icon source="close-circle" size={18} color={palette.muted} />
          </Pressable>
        ) : secureTextEntry ? (
          <Pressable
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
            hitSlop={8}
            style={styles.actionBtn}
          >
            <Icon
              source={isPasswordVisible ? 'eye-off' : 'eye'}
              size={20}
              color={palette.muted}
            />
          </Pressable>
        ) : trailingIcon ? (
          <Pressable
            onPress={onTrailingIconPress}
            disabled={!onTrailingIconPress}
            hitSlop={8}
            style={styles.actionBtn}
          >
            <Icon source={trailingIcon} size={20} color={palette.muted} />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text style={[styles.helper, { color: palette.danger }]}>{error}</Text>
      ) : helperText ? (
        <Text style={[styles.helper, { color: palette.muted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: tokens.spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: tokens.spacing.xs,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  count: {
    fontSize: 11,
    fontWeight: '700',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderRadius: tokens.layout.inputRadius,
    borderWidth: tokens.border.width,
    paddingHorizontal: tokens.spacing.md,
    ...tokens.shadows.clayInset,
  },
  disabled: {
    opacity: 0.6,
  },
  iconLeft: {
    marginRight: tokens.spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 8,
  },
  actionBtn: {
    paddingLeft: tokens.spacing.sm,
    justifyContent: 'center',
  },
  helper: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
    marginLeft: 4,
  },
});
