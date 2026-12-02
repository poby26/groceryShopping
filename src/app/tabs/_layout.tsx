/**
 * @file tabs/_layout.tsx
 * @description 하단 탭 네비게이션 바를 구성하는 레이아웃입니다.
 * `src/navigation/routes.ts`의 `TAB_ITEMS` 정의를 순회해 탭(홈, 장보기 이력)을 일관되게 렌더링합니다.
 */
import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_ITEMS } from '../../navigation/routes';
import { fontFamilies, theme } from '../../theme/tokens';

/**
 * 하단 탭 네비게이터 레이아웃 컴포넌트
 * - Stitch 디자인 시스템에 따라 그림자 없이 상단 1px 외곽선(outlineVariant)으로 본문과 구분합니다.
 * - 상향된 폰트(13px) 가독성과 기기별 하단 안전 영역(Android 내비게이션 바/홈 인디케이터)을 함께 반영해
 *   기본 콘텐츠 높이(60px)에 하단 인셋을 더해 탭 바 높이를 동적으로 계산합니다.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.surface },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.outline,
        // Stitch 디자인 시스템: 그림자(elevation/shadow) 없이 상단 1px 외곽선으로 영역 분리
        tabBarStyle: {
          backgroundColor: theme.surfaceContainerLowest,
          borderTopWidth: 1,
          borderTopColor: theme.outlineVariant,
          elevation: 0,
          shadowOpacity: 0,
          height: 60 + bottomPadding,
          paddingTop: 6,
          paddingBottom: bottomPadding,
        },
        tabBarLabelStyle: {
          fontFamily: fontFamilies.medium,
          fontSize: 13,
          lineHeight: 18,
        },
      }}
    >
      {/* 중앙 탭 정의 배열(TAB_ITEMS)을 순회해 탭 스크린 동적 등록 */}
      {TAB_ITEMS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <MaterialIcons
                name={tab.icon}
                size={size}
                color={typeof color === 'string' ? color : theme.primary}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
