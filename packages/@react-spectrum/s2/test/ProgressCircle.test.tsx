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

import {ProgressCircle} from '../src/ProgressCircle';
import {render} from '@react-spectrum/test-utils-internal';

describe('ProgressCircle', () => {
  it.each(['S', 'M', 'L'] as const)(
    'should use a valid SVG radius without calc() for size %s',
    size => {
      let {getByRole} = render(<ProgressCircle aria-label="Loading" size={size} isIndeterminate />);

      let progressbar = getByRole('progressbar');
      let circles = progressbar.querySelectorAll('circle');
      expect(circles.length).toBeGreaterThan(0);
      for (let circle of circles) {
        expect(circle.getAttribute('r')).toBeTruthy();
        expect(circle.getAttribute('r')).not.toContain('calc(');
      }
    }
  );
});
