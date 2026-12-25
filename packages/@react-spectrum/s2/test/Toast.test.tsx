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

import {act, installPointerEvent, pointerMap, render} from '@react-spectrum/test-utils-internal';
import {Button} from '../src/Button';
import {ToastContainer, ToastOptions, ToastQueue} from '../src/Toast';
import userEvent from '@testing-library/user-event';

function Example(options: ToastOptions = {}) {
  return (
    <>
      <ToastContainer />
      <Button variant="primary" onPress={() => ToastQueue.neutral('Toast', options)}>
        Show Toast
      </Button>
    </>
  );
}

describe('Toast', () => {
  installPointerEvent();

  let user;
  beforeAll(() => {
    user = userEvent.setup({delay: null, pointerMap});
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    act(() => jest.runAllTimers());
  });

  it('passes an id and data attribute through to the rendered toast', async () => {
    let {getByRole, getByTestId} = render(
      // @ts-ignore
      <Example id="toast-1" data-testid="toast-1" />
    );

    let button = getByRole('button');
    await user.click(button);

    let toast = getByRole('alertdialog');
    expect(toast).toBeVisible();
    expect(toast).toHaveAttribute('id', 'toast-1');
    expect(toast).toHaveAttribute('data-testid', 'toast-1');
    expect(getByTestId('toast-1')).toBe(toast);
  });

  it('should baseline-align multiline toast content with the dismiss button', async () => {
    let message = 'An Update is available in the app.';
    let {getByRole, getByText} = render(
      <>
        <ToastContainer />
        <Button
          variant="primary"
          onPress={() => ToastQueue.neutral(message, {actionLabel: 'Update'})}>
          Show Toast
        </Button>
      </>
    );

    await user.click(getByRole('button', {name: 'Show Toast'}));

    let toast = getByRole('alertdialog');
    expect(toast).toBeVisible();
    expect(getByText(message)).toBeVisible();

    // Buttons are wrapped in CenterBaseline so they align with the first line of wrapping text
    // instead of being vertically centered against the full toast height.
    let closeButton = getByRole('button', {name: 'Dismiss'});
    expect(closeButton.parentElement?.tagName).toBe('DIV');
    expect(closeButton.parentElement?.parentElement).toBe(toast);

    let actionButton = getByRole('button', {name: 'Update'});
    expect(actionButton.parentElement?.tagName).toBe('DIV');
    expect(actionButton.parentElement?.parentElement).toBe(
      toast.querySelector('[role="presentation"]')
    );
  });
});
