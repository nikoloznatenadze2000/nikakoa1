import java.util.Properties

plugins {
    id("com.android.application")
}

// The address the app opens. It also has to serve /.well-known/assetlinks.json.
val siteHost = "nikakoa1.onrender.com"

// Points to the upload key, which is never in the repository. Without it the release build is unsigned.
val keystore = Properties().apply {
    val file = file(providers.gradleProperty("keystoreProperties").getOrElse(rootProject.file("keystore.properties").path))
    if (file.exists()) file.inputStream().use(::load)
}

android {
    namespace = "ge.linguapro.app"
    compileSdk = 36

    defaultConfig {
        applicationId = "ge.linguapro.app"
        minSdk = 26
        targetSdk = 36
        // Google Play accepts each number once: raise it before every upload.
        versionCode = 1
        versionName = "1.0"

        manifestPlaceholders["siteHost"] = siteHost
        resValue("string", "asset_statements", "[{\\\"relation\\\":[\\\"delegate_permission/common.handle_all_urls\\\"],\\\"target\\\":{\\\"namespace\\\":\\\"web\\\",\\\"site\\\":\\\"https://$siteHost\\\"}}]")
    }

    signingConfigs {
        if (!keystore.isEmpty) create("upload") {
            storeFile = file(keystore.getProperty("storeFile"))
            storePassword = keystore.getProperty("storePassword")
            keyAlias = keystore.getProperty("keyAlias")
            keyPassword = keystore.getProperty("storePassword")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.findByName("upload")
        }
    }
}

dependencies {
    implementation("com.google.androidbrowserhelper:androidbrowserhelper:2.8.0")
}
