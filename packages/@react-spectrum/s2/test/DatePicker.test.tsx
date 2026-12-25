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

import {Button} from '../src/Button';
import {DatePicker} from '../src/DatePicker';
import {Form} from '../src/Form';
import {now, ZonedDateTime} from '@internationalized/date';
import {pointerMap, render} from '@react-spectrum/test-utils-internal';
import {Provider} from '../src/Provider';
import React, {useState} from 'react';
import userEvent from '@testing-library/user-event';

describe('DatePicker', () => {
  let user;
  beforeAll(() => {
    user = userEvent.setup({delay: null, pointerMap});
  });

  it('should preserve the placeholderValue timezone when selecting a date in an initially empty field', async () => {
    let onChange = jest.fn();

    function Example() {
      let [value, setValue] = useState<ZonedDateTime | null>(null);
      return (
        <Provider locale="en-US">
          <Form
            onSubmit={e => {
              e.preventDefault();
            }}>
            <DatePicker
              label="Event time"
              name="datetime"
              placeholderValue={now('UTC')}
              value={value}
              onChange={v => {
                setValue(v as ZonedDateTime | null);
                onChange(v);
              }}
            />
            <Button type="submit" variant="primary">
              Submit
            </Button>
          </Form>
        </Provider>
      );
    }

    let {getByRole, getAllByRole, container} = render(<Example />);

    let calendarButton = container.querySelector('button[aria-haspopup="dialog"]');
    expect(calendarButton).toBeTruthy();
    await user.click(calendarButton!);

    let grid = getByRole('grid');
    expect(grid).toBeVisible();
    let [visibleMonth, visibleYear] = (grid.getAttribute('aria-label') || '').split(' ');
    expect(visibleMonth).toBeTruthy();
    expect(visibleYear).toBeTruthy();

    let day = getAllByRole('button').find(el => {
      let label = el.getAttribute('aria-label') || '';
      return label.includes(`${visibleMonth} `) && label.includes(`, ${visibleYear}`);
    });
    expect(day).toBeTruthy();
    await user.click(day!);

    // Date-time pickers keep the popover open so a time can be chosen. Close it to commit.
    if (container.querySelector('[role="dialog"]')) {
      await user.keyboard('{Escape}');
    }

    expect(onChange).toHaveBeenCalled();
    let selected = onChange.mock.calls.at(-1)[0] as ZonedDateTime;
    expect(selected).toBeTruthy();
    expect(selected.timeZone).toBe('UTC');
    expect(selected.toString()).toContain('[UTC]');

    await user.click(getByRole('button', {name: 'Submit'}));
    expect((onChange.mock.calls.at(-1)[0] as ZonedDateTime).timeZone).toBe('UTC');
  });
});
