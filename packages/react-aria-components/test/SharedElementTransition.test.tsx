/*
 * Copyright 2026 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import {act, render} from '@react-spectrum/test-utils-internal';
import React, {useState} from 'react';
import {SharedElement, SharedElementTransition} from '../src/SharedElementTransition';

function Example({transitionProperty}: {transitionProperty: string}) {
  let [selected, setSelected] = useState('a');
  return (
    <SharedElementTransition>
      <button onClick={() => setSelected('a')}>A</button>
      <button onClick={() => setSelected('b')}>B</button>
      <div data-testid="slot-a">
        {selected === 'a' && (
          <SharedElement
            data-testid="indicator"
            name="indicator"
            style={{transitionProperty, transitionDuration: '200ms', opacity: 1}}
          />
        )}
      </div>
      <div data-testid="slot-b">
        {selected === 'b' && (
          <SharedElement
            data-testid="indicator"
            name="indicator"
            style={{transitionProperty, transitionDuration: '200ms', opacity: 0.5}}
          />
        )}
      </div>
    </SharedElementTransition>
  );
}

function mockComputedStyle(transitionProperty: string) {
  return (element: Element) => {
    let opacity = (element as HTMLElement).style.opacity || '1';
    let properties = ['opacity', 'translate', 'transition-property', 'transition-duration'];
    let style: any = {
      transitionProperty,
      opacity,
      translate: (element as HTMLElement).style.translate || 'none',
      length: properties.length,
      item: (index: number) => properties[index],
      getPropertyValue: (property: string) => style[property] ?? ''
    };
    properties.forEach((property, index) => {
      style[index] = property;
    });
    return style;
  };
}

describe('SharedElementTransition', () => {
  let originalGetComputedStyle: typeof window.getComputedStyle;
  let originalGetAnimations: typeof Element.prototype.getAnimations;
  let originalGetBoundingClientRect: typeof Element.prototype.getBoundingClientRect;

  beforeAll(() => {
    jest.useFakeTimers();
    originalGetAnimations = Element.prototype.getAnimations;
    originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
    Element.prototype.getAnimations = () => [];
  });

  beforeEach(() => {
    originalGetComputedStyle = window.getComputedStyle;
  });

  afterEach(() => {
    window.getComputedStyle = originalGetComputedStyle;
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    act(() => jest.runAllTimers());
  });

  afterAll(() => {
    Element.prototype.getAnimations = originalGetAnimations;
  });

  it.each(['translate', 'all'])(
    'should animate a shared element when transition-property is %s',
    transitionProperty => {
      window.getComputedStyle = mockComputedStyle(
        transitionProperty
      ) as typeof window.getComputedStyle;

      let rects = new Map<string, DOMRect>([
        ['slot-a', new DOMRect(0, 0, 40, 10)],
        ['slot-b', new DOMRect(80, 0, 40, 10)]
      ]);
      jest
        .spyOn(Element.prototype, 'getBoundingClientRect')
        .mockImplementation(function (this: Element) {
          let slotId =
            (this.parentElement as HTMLElement | null)?.dataset.testid ||
            (this as HTMLElement).dataset.testid ||
            '';
          return rects.get(slotId) || new DOMRect();
        });

      let {getByRole, getByTestId} = render(<Example transitionProperty={transitionProperty} />);
      act(() => jest.runAllTimers());

      act(() => {
        getByRole('button', {name: 'B'}).click();
      });

      let indicator = getByTestId('indicator');
      // The shared element animation writes a translate offset from the previous position.
      expect(indicator.style.translate).toMatch(/px/);
      if (transitionProperty === 'all') {
        // Opacity should start from the previous element's value so `all` can animate it.
        expect(indicator.style.opacity).toBe('1');
      }
    }
  );
});
