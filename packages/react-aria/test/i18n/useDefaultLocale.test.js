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

describe('useDefaultLocale', () => {
  it('should not read the default locale when the module is imported', () => {
    jest.isolateModules(() => {
      let spy = jest.spyOn(Intl.DateTimeFormat, 'supportedLocalesOf');
      require('../../src/i18n/useDefaultLocale');
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  it('should not read the default locale when rendering under I18nProvider with a locale', () => {
    jest.isolateModules(() => {
      let React = require('react');
      let {renderToString} = require('react-dom/server');
      let spy = jest.spyOn(Intl.DateTimeFormat, 'supportedLocalesOf');
      let {I18nProvider, useLocale} = require('../../src/i18n/I18nProvider');

      function Locale() {
        let {locale} = useLocale();
        return locale;
      }

      let html = renderToString(
        <I18nProvider locale="fr-FR">
          <Locale />
        </I18nProvider>
      );

      expect(html).toContain('fr-FR');
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  it('should read the default locale on first use outside I18nProvider', () => {
    jest.isolateModules(() => {
      let React = require('react');
      let {renderToString} = require('react-dom/server');
      let spy = jest.spyOn(Intl.DateTimeFormat, 'supportedLocalesOf');
      let {useLocale} = require('../../src/i18n/I18nProvider');

      function Locale() {
        let {locale} = useLocale();
        return locale;
      }

      expect(spy).not.toHaveBeenCalled();
      renderToString(<Locale />);
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });
});
