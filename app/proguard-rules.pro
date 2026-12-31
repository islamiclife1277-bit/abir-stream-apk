# Add project specific ProGuard rules here.
# Keep JavaScript interface classes if added later.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
