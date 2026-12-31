import JSZip from 'jszip';
import type { GeneratedFile, ProjectConfig } from '../types/project';

function sanitizePackageName(pkg: string): string {
  const cleaned = pkg
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.]/g, '')
    .replace(/\.+/g, '.')
    .replace(/^\.|\.$/g, '');
  return cleaned || 'com.cinestream.app';
}

function sanitizeThemeName(appName: string): string {
  const cleaned = appName.replace(/[^a-zA-Z0-9]/g, '');
  return cleaned || 'CineStream';
}

function sanitizeXmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function generateAndroidProject(rawConfig: ProjectConfig): GeneratedFile[] {
  const appName = rawConfig.appName.trim() || 'CineStream';
  const targetUrl = rawConfig.targetUrl.trim() || 'https://abir-stream.vercel.app/';
  const packageName = sanitizePackageName(rawConfig.packageName);
  const packagePath = packageName.replace(/\./g, '/');
  const allowedDomain = rawConfig.allowedDomain.trim().toLowerCase() || 'vercel.app';
  const themeName = `Theme.${sanitizeThemeName(appName)}`;
  const versionName = rawConfig.versionName.trim() || '1.0.0';
  const versionCode = Math.max(1, Math.floor(rawConfig.versionCode || 1));
  const compileSdk = Math.max(24, Math.floor(rawConfig.compileSdk || 34));
  const targetSdk = Math.max(24, Math.floor(rawConfig.targetSdk || 34));
  const minSdk = Math.min(targetSdk, Math.max(21, Math.floor(rawConfig.minSdk || 24)));
  const artifactName =
    rawConfig.artifactName.trim().replace(/[^a-zA-Z0-9_-]/g, '-') || 'CineStream-debug-apk';

  const settingsGradle = `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${appName.replace(/"/g, '')}"
include(":app")
`;

  const rootBuildGradle = `plugins {
    id("com.android.application") version "8.3.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.22" apply false
}
`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.enableJetifier=false
kotlin.code.style=official
android.nonTransitiveRClass=true
`;

  const appBuildGradle = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${packageName}"
    compileSdk = ${compileSdk}

    defaultConfig {
        applicationId = "${packageName}"
        minSdk = ${minSdk}
        targetSdk = ${targetSdk}
        versionCode = ${versionCode}
        versionName = "${versionName.replace(/"/g, '')}"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.6.1")
    implementation("androidx.activity:activity-ktx:1.8.2")
}
`;

  const proguardRules = `# Add project specific ProGuard rules here.
# Keep JavaScript interface classes if added later.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
`;

  const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <application
        android:allowBackup="true"
        android:hardwareAccelerated="${rawConfig.hardwareAccelerated}"
        android:icon="@drawable/ic_app_icon"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_app_icon"
        android:supportsRtl="true"
        android:theme="@style/${themeName}"
        android:usesCleartextTraffic="${rawConfig.usesCleartextTraffic}">

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true"
            android:hardwareAccelerated="${rawConfig.hardwareAccelerated}"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

    </application>

</manifest>
`;

  const activityMainXml = `<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/rootContainer"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@color/bg_black">

    <WebView
        android:id="@+id/webView"
        android:layout_width="match_parent"
        android:layout_height="match_parent" />

    <FrameLayout
        android:id="@+id/fullscreenContainer"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="@color/bg_black"
        android:visibility="gone" />

</FrameLayout>
`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${sanitizeXmlText(appName)}</string>
</resources>
`;

  const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="bg_black">#000000</color>
    <color name="brand_accent">#3B82F6</color>
    <color name="icon_surface">#0F172A</color>
</resources>
`;

  const themesXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="${themeName}" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">@color/bg_black</item>
        <item name="android:statusBarColor">@color/bg_black</item>
        <item name="android:navigationBarColor">@color/bg_black</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>
</resources>
`;

  const icAppIconXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <path
        android:fillColor="#0F172A"
        android:pathData="M0,0h108v108h-108z" />

    <path
        android:fillColor="#1E293B"
        android:pathData="M24,20h60c4.4,0 8,3.6 8,8v52c0,4.4 -3.6,8 -8,8h-60c-4.4,0 -8,-3.6 -8,-8v-52c0,-4.4 3.6,-8 8,-8z" />

    <path
        android:fillColor="#3B82F6"
        android:pathData="M43,35 L73,54 L43,73 Z" />

</vector>
`;

  const isAllowedBody =
    rawConfig.matchMode === 'host'
      ? `    private fun isAllowedUrl(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme != "http" && scheme != "https") {
            return false
        }
        val host = uri.host?.lowercase() ?: return false
        return host == ALLOWED_DOMAIN || host.endsWith(".$ALLOWED_DOMAIN")
    }`
      : `    private fun isAllowedUrl(uri: Uri): Boolean {
        val scheme = uri.scheme?.lowercase() ?: return false
        if (scheme != "http" && scheme != "https") {
            return false
        }
        return uri.toString().lowercase().contains(ALLOWED_DOMAIN)
    }`;

  const popupSettingsBlock = rawConfig.blockPopups
    ? `
            // Prevent JavaScript popups and new-window ad tabs.
            setSupportMultipleWindows(true)
            javaScriptCanOpenWindowsAutomatically = false`
    : `
            javaScriptCanOpenWindowsAutomatically = true`;

  const onCreateWindowBlock = rawConfig.blockPopups
    ? `            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                // Block all target="_blank" and window.open popup ads.
                return false
            }

`
    : '';

  const orientationEnter = rawConfig.fullscreenLandscapeVideo
    ? `                requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE`
    : `                // Orientation remains unlocked during fullscreen playback.`;

  const orientationExit = rawConfig.fullscreenLandscapeVideo
    ? `        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED`
    : `        // Orientation unchanged on fullscreen exit.`;

  const messageImport = rawConfig.blockPopups ? 'import android.os.Message\n' : '';
  const activityInfoImport = rawConfig.fullscreenLandscapeVideo
    ? 'import android.content.pm.ActivityInfo\n'
    : '';

  const mainActivityKt = `package ${packageName}

import android.annotation.SuppressLint
${activityInfoImport}import android.graphics.Color
import android.net.Uri
import android.os.Bundle
${messageImport}import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : AppCompatActivity() {

    companion object {
        private const val TARGET_URL = "${targetUrl.replace(/"/g, '')}"
        private const val ALLOWED_DOMAIN = "${allowedDomain.replace(/"/g, '')}"
    }

    private lateinit var webView: WebView
    private lateinit var fullscreenContainer: FrameLayout

    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        fullscreenContainer = findViewById(R.id.fullscreenContainer)

        configureWebView()
        setupBackNavigation()

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(TARGET_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        webView.setBackgroundColor(Color.BLACK)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            useWideViewPort = true
            loadWithOverviewMode = true
            mediaPlaybackRequiresUserGesture = false
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            cacheMode = WebSettings.LOAD_DEFAULT
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
${popupSettingsBlock}
        }

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(webView, true)
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return true
                // Return false to load allowed ${allowedDomain} URLs inside WebView;
                // return true to block all external popups, ad redirects, and foreign schemes.
                return !isAllowedUrl(uri)
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
${onCreateWindowBlock}            override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                if (view == null) {
                    callback?.onCustomViewHidden()
                    return
                }
                if (customView != null) {
                    callback?.onCustomViewHidden()
                    return
                }

                customView = view
                customViewCallback = callback

                webView.visibility = View.GONE
                fullscreenContainer.addView(
                    view,
                    FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                    )
                )
                fullscreenContainer.visibility = View.VISIBLE

                window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
${orientationEnter}
                hideSystemBars()
            }

            override fun onHideCustomView() {
                exitFullscreenVideo()
            }
        }
    }

${isAllowedBody}

    private fun exitFullscreenVideo() {
        val activeView = customView ?: return

        fullscreenContainer.removeView(activeView)
        fullscreenContainer.visibility = View.GONE
        webView.visibility = View.VISIBLE

        customView = null
        customViewCallback?.onCustomViewHidden()
        customViewCallback = null

        window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
${orientationExit}
        showSystemBars()
    }

    private fun hideSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior =
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.systemBars())
        }
    }

    private fun showSystemBars() {
        WindowCompat.setDecorFitsSystemWindows(window, true)
        WindowInsetsControllerCompat(window, window.decorView)
            .show(WindowInsetsCompat.Type.systemBars())
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(
            this,
            object : OnBackPressedCallback(true) {
                override fun handleOnBackPressed() {
                    when {
                        customView != null -> exitFullscreenVideo()
                        webView.canGoBack() -> webView.goBack()
                        else -> finish()
                    }
                }
            }
        )
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        if (customView != null) {
            hideSystemBars()
        }
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        if (customView != null) {
            exitFullscreenVideo()
        }
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.destroy()
        super.onDestroy()
    }
}
`;

  const workflowYaml = `name: Build Android APK

on:
  push:
    branches:
      - main
      - master
  pull_request:
    branches:
      - main
      - master
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-debug-apk:
    name: Assemble Debug APK
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Set up Android SDK
        uses: android-actions/setup-android@v3

      - name: Install Android API ${compileSdk} platform and build tools
        run: |
          yes | sdkmanager --licenses > /dev/null 2>&1 || true
          sdkmanager "platforms;android-${compileSdk}" "build-tools;${compileSdk}.0.0"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v3
        with:
          gradle-version: '8.6'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${artifactName}
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
          retention-days: 30
`;

  return [
    {
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      name: 'MainActivity.kt',
      group: 'App Module',
      language: 'kotlin',
      summary: `Loads ${targetUrl}, enables JavaScript & DOM storage, blocks non-${allowedDomain} redirects/popups, and manages landscape fullscreen video.`,
      content: mainActivityKt,
      isPrimaryDeliverable: true,
    },
    {
      path: 'settings.gradle.kts',
      name: 'settings.gradle.kts',
      group: 'Root Gradle',
      language: 'gradle',
      summary: `Configures Google/Maven Central repositories, sets rootProject.name to ${appName}, and registers the :app module.`,
      content: settingsGradle,
      isPrimaryDeliverable: true,
    },
    {
      path: 'build.gradle.kts',
      name: 'build.gradle.kts',
      group: 'Root Gradle',
      language: 'gradle',
      summary: 'Declares Android Gradle Plugin 8.3.2 and Kotlin Android plugin 1.9.22 at the project level.',
      content: rootBuildGradle,
      isPrimaryDeliverable: true,
    },
    {
      path: 'gradle.properties',
      name: 'gradle.properties',
      group: 'Root Gradle',
      language: 'properties',
      summary: 'Enables AndroidX, official Kotlin formatting, non-transitive R classes, and 2 GB Gradle heap.',
      content: gradleProperties,
    },
    {
      path: 'app/build.gradle.kts',
      name: 'app/build.gradle.kts',
      group: 'App Module',
      language: 'gradle',
      summary: `Module config targeting SDK ${targetSdk} (minSdk ${minSdk}), Java 17 bytecode, AppCompat 1.6.1, and Activity KTX 1.8.2.`,
      content: appBuildGradle,
      isPrimaryDeliverable: true,
    },
    {
      path: 'app/proguard-rules.pro',
      name: 'proguard-rules.pro',
      group: 'App Module',
      language: 'properties',
      summary: 'Default ProGuard rules file referenced by the release buildType.',
      content: proguardRules,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      name: 'AndroidManifest.xml',
      group: 'App Module',
      language: 'xml',
      summary: 'Requests INTERNET permission, enables hardware acceleration and cleartext traffic, and keeps WebView state across orientation changes.',
      content: manifestXml,
      isPrimaryDeliverable: true,
    },
    {
      path: 'app/src/main/res/layout/activity_main.xml',
      name: 'activity_main.xml',
      group: 'Resources',
      language: 'xml',
      summary: 'Root FrameLayout housing the main WebView and the initially hidden fullscreenContainer FrameLayout for video playback.',
      content: activityMainXml,
      isPrimaryDeliverable: true,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      name: 'strings.xml',
      group: 'Resources',
      language: 'xml',
      summary: `Defines the launcher label (${appName}).`,
      content: stringsXml,
    },
    {
      path: 'app/src/main/res/values/colors.xml',
      name: 'colors.xml',
      group: 'Resources',
      language: 'xml',
      summary: 'Provides base surface colors used by the layout and theme.',
      content: colorsXml,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      name: 'themes.xml',
      group: 'Resources',
      language: 'xml',
      summary: 'Pure AppCompat.NoActionBar dark theme with zero external Material library dependency.',
      content: themesXml,
    },
    {
      path: 'app/src/main/res/drawable/ic_app_icon.xml',
      name: 'ic_app_icon.xml',
      group: 'Resources',
      language: 'xml',
      summary: 'Self-contained vector launcher icon compatible across API 24–34 without binary PNG assets.',
      content: icAppIconXml,
    },
    {
      path: '.github/workflows/build-apk.yml',
      name: 'build-apk.yml',
      group: 'GitHub Actions',
      language: 'yaml',
      summary: `Builds app-debug.apk on ubuntu-latest with Temurin Java 17, Android SDK ${compileSdk}, and Gradle 8.6, then uploads it as an artifact.`,
      content: workflowYaml,
      isPrimaryDeliverable: true,
    },
  ];
}

export async function downloadProjectZip(
  files: GeneratedFile[],
  appName: string
): Promise<void> {
  const zip = new JSZip();
  const folderName = appName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'cinestream-android';

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${folderName}-android.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadSingleFile(file: GeneratedFile): void {
  const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
