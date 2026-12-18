package com.fintrack.app

import android.app.Application
import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.storage.TokenManager

class FinTrackApplication : Application() {
    lateinit var tokenManager: TokenManager
        private set

    override fun onCreate() {
        super.onCreate()
        tokenManager = TokenManager(this)
        ApiClient.initialize(tokenManager)
    }
}
