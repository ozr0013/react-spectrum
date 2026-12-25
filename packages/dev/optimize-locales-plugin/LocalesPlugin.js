/*
 * Copyright 2023 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */
const {createUnplugin} = require('unplugin');
const path = require('path');

const REACT_ARIA_PACKAGES = [
  '@react-stately',
  '@react-aria',
  '@react-spectrum',
  '@adobe/react-spectrum',
  'react-stately',
  'react-aria',
  'react-aria-components'
];
const LOCALE_EXTENSIONS = ['json', 'mjs', 'js', 'cjs'];

const localeSpecifierRegex = /[a-z]{2}-[A-Z]{2}/;

function getPackages(packages) {
  return packages?.length ? [...REACT_ARIA_PACKAGES, ...packages] : REACT_ARIA_PACKAGES;
}

function getLocalesGlob(packages) {
  return `**/{${packages.join(',')}}/**/??-??.{${LOCALE_EXTENSIONS.join(',')}}`;
}

function escapePackageForRegex(pkg) {
  return pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\//g, '[/\\\\]');
}

function getSourcePathRegex(packages) {
  return new RegExp(`[/\\\\](${packages.map(escapePackageForRegex).join('|')})[/\\\\]`);
}

let plugin = createUnplugin(({locales, packages}) => {
  locales = locales.map(l => new Intl.Locale(l));
  let sourcePathRegex = getSourcePathRegex(getPackages(packages));
  return {
    name: 'locales-plugin',
    vite: {
      enforce: 'pre'
    },
    resolveId: {
      filter: {
        id: localeSpecifierRegex
      },
      handler(specifier, sourcePath, options) {
        if (!sourcePathRegex.test(sourcePath) || options?.ssr) {
          return;
        }

        let match = specifier.match(localeSpecifierRegex);
        if (match) {
          let locale = new Intl.Locale(match[0]);
          if (!locales.some(l => localeMatches(locale, l))) {
            return path.join(__dirname, 'empty.js');
          }
        }

        return null;
      }
    }
  };
});

plugin.turbopack = options => {
  let loader = path.join(__dirname, 'LocalesLoader.js');
  let hasConditions = Array.isArray(options);
  if (hasConditions && options.length === 0) {
    throw new TypeError('Expected at least one Turbopack locale configuration.');
  }

  let configurations = hasConditions ? options : [options];
  let packages = getPackages(configurations.flatMap(configuration => configuration.packages || []));
  let localesGlob = getLocalesGlob(packages);
  let localeRules = configurations.map(({locales, condition}) => {
    let rule = {
      loaders: [
        {
          loader,
          options: {locales}
        }
      ],
      as: '*.js'
    };

    if (condition !== undefined) {
      rule.condition = condition;
    }

    return rule;
  });

  return {
    rules: {
      [localesGlob]: hasConditions ? localeRules : localeRules[0]
    }
  };
};

module.exports = plugin;

function localeMatches(localeToMatch, includedLocale) {
  return (
    localeToMatch.language === includedLocale.language &&
    (!includedLocale.region || localeToMatch.region === includedLocale.region)
  );
}
