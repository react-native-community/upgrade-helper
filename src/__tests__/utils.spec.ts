import { PACKAGE_NAMES } from '../constants'
import '../releases/__mocks__/index'
import {
  getVersionsContentInDiff,
  replaceAppDetails,
  getChangelogURL,
  getReleasesFileURL,
  getDiffURL,
  getBinaryFileURL,
  removeAppPathPrefix,
} from '../utils'

describe('getVersionsContentInDiff', () => {
  it('returns the versions in the provided range', () => {
    const versions = getVersionsContentInDiff({
      packageName: PACKAGE_NAMES.RN,
      fromVersion: '0.57.0',
      toVersion: '0.59.0',
    })

    expect(versions).toEqual([{ version: '0.59' }, { version: '0.58' }])
  })

  it('returns the versions in the provided range with release candidates', () => {
    const versions = getVersionsContentInDiff({
      packageName: PACKAGE_NAMES.RN,
      fromVersion: '0.56.0',
      toVersion: '0.59.0-rc.1',
    })

    expect(versions).toEqual([
      { version: '0.59' },
      { version: '0.58' },
      { version: '0.57' },
    ])
  })

  it('returns the versions in the provided range with patches specified', () => {
    const versions = getVersionsContentInDiff({
      packageName: PACKAGE_NAMES.RN,
      fromVersion: '0.57.2',
      toVersion: '0.59.9',
    })

    expect(versions).toEqual([{ version: '0.59' }, { version: '0.58' }])
  })
})

describe('getChangelogURL', () => {
  const { RN, RNM, RNW } = PACKAGE_NAMES
  test.each([
    [
      RN,
      '0.71.7',
      'https://github.com/facebook/react-native/blob/main/CHANGELOG.md#v0717',
    ],
    [
      RN,
      '0.71.6',
      'https://github.com/facebook/react-native/blob/main/CHANGELOG.md#v0716',
    ],
    [
      RNM,
      '0.71.5',
      'https://github.com/microsoft/react-native-macos/releases/tag/v0.71.5',
    ],
    [
      RNW,
      '0.71.4',
      'https://github.com/microsoft/react-native-windows/releases/tag/react-native-windows_v0.71.4',
    ],
  ])('getChangelogURL("%s", "%s") -> %s', (packageName, version, url) => {
    expect(getChangelogURL({ packageName, version })).toEqual(url)
  })
})

describe('replaceAppDetails ', () => {
  test.each([
    // Don't change anything if no app name or package is passed.
    [
      'RnDiffApp/ios/RnDiffApp/main.m',
      '',
      '',
      'RnDiffApp/ios/RnDiffApp/main.m',
    ],
    [
      'android/app/src/debug/java/com/rndiffapp/ReactNativeFlipper.java',
      '',
      '',
      'android/app/src/debug/java/com/rndiffapp/ReactNativeFlipper.java',
    ],
    [
      'location = "group:RnDiffApp.xcodeproj">',
      '',
      '',
      'location = "group:RnDiffApp.xcodeproj">',
    ],
    // Update Java file path with correct app name and package.
    [
      'android/app/src/debug/java/com/rndiffapp/ReactNativeFlipper.java',
      'SuperApp',
      'au.org.mycorp',
      'android/app/src/debug/java/au/org/mycorp/ReactNativeFlipper.java',
    ],
    // Update the app details in file contents.
    [
      'location = "group:RnDiffApp.xcodeproj">',
      'MyFancyApp',
      '',
      'location = "group:MyFancyApp.xcodeproj">',
    ],
    [
      'applicationId "com.rndiffapp"',
      'ACoolApp',
      'net.foobar',
      'applicationId "net.foobar"',
    ],
    // Don't accidentally pick up other instances of "com" such as in domain
    // names, or android or facebook packages.
    [
      'apply plugin: "com.android.application"',
      'ACoolApp',
      'net.foobar',
      'apply plugin: "com.android.application"',
    ],
    [
      '* https://github.com/facebook/react-native',
      'ACoolApp',
      'net.foobar',
      '* https://github.com/facebook/react-native',
    ],
  ])(
    'replaceAppDetails("%s", "%s", "%s") -> %s',
    (path, appName, appPackage, newPath) => {
      expect(replaceAppDetails(path, appName, appPackage)).toEqual(newPath)
    }
  )
})

describe('getReleasesFileURL', () => {
  const { RN, RNM, RNW } = PACKAGE_NAMES
  test.each([
    [
      RN,
      'https://raw.githubusercontent.com/react-native-community/rn-diff-purge/master/RELEASES',
    ],
    [
      RNM,
      'https://raw.githubusercontent.com/acoates-ms/rnw-diff/master/RELEASES_MAC',
    ],
    [
      RNW,
      'https://raw.githubusercontent.com/acoates-ms/rnw-diff/master/RELEASES',
    ],
  ])('getReleasesFileURL("%s") -> %s', (packageName, url) => {
    expect(getReleasesFileURL({ packageName })).toEqual(url)
  })
})

describe('getDiffURL', () => {
  const { RN, RNM, RNW } = PACKAGE_NAMES
  test.each([
    [
      RN,
      'cpp',
      'https://raw.githubusercontent.com/react-native-community/rn-diff-purge/diffs/diffs/0.76.0..0.77.0.diff',
    ],
    [
      RNM,
      'cpp',
      'https://raw.githubusercontent.com/acoates-ms/rnw-diff/diffs/diffs/mac/0.76.0..0.77.0.diff',
    ],
    [
      RNW,
      'cs',
      'https://raw.githubusercontent.com/acoates-ms/rnw-diff/diffs/diffs/cs/0.76.0..0.77.0.diff',
    ],
  ])(
    'getDiffURL("%s", "%s") -> %s',
    (packageName, language, url) => {
      expect(
        getDiffURL({
          packageName,
          language,
          fromVersion: '0.76.0',
          toVersion: '0.77.0',
        })
      ).toEqual(url)
    }
  )
})

describe('getBinaryFileURL', () => {
  const { RN, RNM, RNW } = PACKAGE_NAMES
  const path = 'RnDiffApp/ios/RnDiffApp/Images.xcassets/AppIcon.appiconset/Contents.json'
  test.each([
    [
      RN,
      'cpp',
      `https://raw.githubusercontent.com/react-native-community/rn-diff-purge/release/0.77.0/${path}`,
    ],
    [
      RNM,
      'cpp',
      `https://raw.githubusercontent.com/acoates-ms/rnw-diff/release/mac/0.77.0/${path}`,
    ],
    [
      RNW,
      'cs',
      `https://raw.githubusercontent.com/acoates-ms/rnw-diff/release/cs/0.77.0/${path}`,
    ],
  ])(
    'getBinaryFileURL("%s", "%s") -> %s',
    (packageName, language, url) => {
      expect(
        getBinaryFileURL({
          packageName,
          language,
          version: '0.77.0',
          path,
        })
      ).toEqual(url)
    }
  )
})

describe('removeAppPathPrefix', () => {
  test.each([
    ['RnDiffApp/ios/RnDiffApp/main.m', undefined, 'ios/RnDiffApp/main.m'],
    ['RnDiffApp/android/app/build.gradle', undefined, 'android/app/build.gradle'],
    ['android/app/build.gradle', undefined, 'android/app/build.gradle'],
    ['MyApp/ios/MyApp/main.m', 'MyApp', 'ios/MyApp/main.m'],
  ])('removeAppPathPrefix("%s", "%s") -> %s', (path, appName, expected) => {
    expect(removeAppPathPrefix(path, appName)).toEqual(expected)
  })
})
