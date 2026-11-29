import React from 'react';
import { View } from 'react-native';
import { Host, TabView, RNHostView } from '@expo/ui/swift-ui';
import { tabViewStyle, animation, Animation } from '@expo/ui/swift-ui/modifiers';

/**
 * Pager — swipeable full-width pages (a paged SwiftUI TabView). Android uses Pager.android.js.
 *
 * Props:
 *  page          {number}  – page to show
 *  count         {number}  – number of pages
 *  onPageChange  {func}    – called with the new page after a swipe
 *  renderPage    {func}    – (index) => the page's React Native content
 */
export default function Pager({ page, count, onPageChange, renderPage }) {
  return (
    <Host style={{ flex: 1 }}>
      <TabView
        selection={String(page)}
        onSelectionChange={(value) => onPageChange(Number(value))}
        modifiers={[
          tabViewStyle({ type: 'page', indexDisplayMode: 'never' }),
          animation(Animation.default, page), // slides when `page` is changed from JavaScript too
        ]}
      >
        {Array.from({ length: count }, (_, index) => (
          <TabView.Tab key={index} value={String(index)}>
            <RNHostView>
              <View style={{ flex: 1 }}>{renderPage(index)}</View>
            </RNHostView>
          </TabView.Tab>
        ))}
      </TabView>
    </Host>
  );
}
