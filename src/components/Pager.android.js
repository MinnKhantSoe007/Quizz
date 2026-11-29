import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Host, HorizontalPager, RNHostView } from '@expo/ui/jetpack-compose';
import { fillMaxSize } from '@expo/ui/jetpack-compose/modifiers';

/** Pager — Android version (Compose HorizontalPager). Same props as Pager.ios.js. */
export default function Pager({ page, count, onPageChange, renderPage }) {
  const pagerRef = useRef(null);
  const [initialPage] = useState(page);
  const shownPage = useRef(page);

  // The native pager keeps its own page, so it is only told about changes it didn't make.
  useEffect(() => {
    if (shownPage.current === page) return;
    shownPage.current = page;
    pagerRef.current?.animateScrollToPage(page);
  }, [page]);

  return (
    <Host style={{ flex: 1 }}>
      <HorizontalPager
        ref={pagerRef}
        initialPage={initialPage}
        onSettledPageChange={(settled) => {
          shownPage.current = settled;
          onPageChange(settled);
        }}
        modifiers={[fillMaxSize()]}
      >
        {Array.from({ length: count }, (_, index) => (
          <RNHostView key={index}>
            <View style={{ flex: 1 }}>{renderPage(index)}</View>
          </RNHostView>
        ))}
      </HorizontalPager>
    </Host>
  );
}
