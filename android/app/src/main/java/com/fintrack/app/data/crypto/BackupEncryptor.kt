package com.fintrack.app.data.crypto

import java.security.SecureRandom
import javax.crypto.Cipher
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.GCMParameterSpec
import javax.crypto.spec.PBEKeySpec
import javax.crypto.spec.SecretKeySpec

object BackupEncryptor {
    private const val MAGIC_HEADER = "FTBK"
    private const val VERSION: Byte = 0x01
    private const val SALT_LENGTH = 16
    private const val IV_LENGTH = 12
    private const val TAG_LENGTH_BITS = 128
    private const val ITERATION_COUNT = 65536
    private const val KEY_LENGTH_BITS = 256
    private const val DEFAULT_FALLBACK_KEY = "FinTrack_Secure_Universal_Master_Key_2026"

    /**
     * Encrypts plain JSON data using AES-256-GCM.
     * Produces byte array with [MAGIC_HEADER(4)][VERSION(1)][SALT(16)][IV(12)][CIPHERTEXT+TAG]
     */
    fun encrypt(plainJson: String, password: String? = null): ByteArray {
        val pass = if (!password.isNullOrBlank()) password else DEFAULT_FALLBACK_KEY
        val secureRandom = SecureRandom()

        val salt = ByteArray(SALT_LENGTH)
        secureRandom.nextBytes(salt)

        val iv = ByteArray(IV_LENGTH)
        secureRandom.nextBytes(iv)

        val keySpec = PBEKeySpec(pass.toCharArray(), salt, ITERATION_COUNT, KEY_LENGTH_BITS)
        val factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
        val secretKeyBytes = factory.generateSecret(keySpec).encoded
        val secretKey = SecretKeySpec(secretKeyBytes, "AES")

        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        val gcmSpec = GCMParameterSpec(TAG_LENGTH_BITS, iv)
        cipher.init(Cipher.ENCRYPT_MODE, secretKey, gcmSpec)

        val cipherText = cipher.doFinal(plainJson.toByteArray(Charsets.UTF_8))

        val magicBytes = MAGIC_HEADER.toByteArray(Charsets.US_ASCII)
        val result = ByteArray(magicBytes.size + 1 + salt.size + iv.size + cipherText.size)

        var offset = 0
        System.arraycopy(magicBytes, 0, result, offset, magicBytes.size)
        offset += magicBytes.size

        result[offset] = VERSION
        offset += 1

        System.arraycopy(salt, 0, result, offset, salt.size)
        offset += salt.size

        System.arraycopy(iv, 0, result, offset, iv.size)
        offset += iv.size

        System.arraycopy(cipherText, 0, result, offset, cipherText.size)

        return result
    }

    /**
     * Decrypts byte array produced by [encrypt] back into plain JSON.
     */
    fun decrypt(encryptedBytes: ByteArray, password: String? = null): String {
        val magicBytes = MAGIC_HEADER.toByteArray(Charsets.US_ASCII)
        val headerLength = magicBytes.size + 1 + SALT_LENGTH + IV_LENGTH

        if (encryptedBytes.size < headerLength) {
            throw IllegalArgumentException("Invalid backup file: Payload too small or corrupted.")
        }

        // Verify magic bytes
        for (i in magicBytes.indices) {
            if (encryptedBytes[i] != magicBytes[i]) {
                throw IllegalArgumentException("Invalid file format: Not a recognized FinTrack backup file.")
            }
        }

        var offset = magicBytes.size
        val version = encryptedBytes[offset]
        offset += 1

        val salt = ByteArray(SALT_LENGTH)
        System.arraycopy(encryptedBytes, offset, salt, 0, SALT_LENGTH)
        offset += SALT_LENGTH

        val iv = ByteArray(IV_LENGTH)
        System.arraycopy(encryptedBytes, offset, iv, 0, IV_LENGTH)
        offset += IV_LENGTH

        val cipherTextLength = encryptedBytes.size - offset
        val cipherText = ByteArray(cipherTextLength)
        System.arraycopy(encryptedBytes, offset, cipherText, 0, cipherTextLength)

        val pass = if (!password.isNullOrBlank()) password else DEFAULT_FALLBACK_KEY

        val keySpec = PBEKeySpec(pass.toCharArray(), salt, ITERATION_COUNT, KEY_LENGTH_BITS)
        val factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
        val secretKeyBytes = factory.generateSecret(keySpec).encoded
        val secretKey = SecretKeySpec(secretKeyBytes, "AES")

        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        val gcmSpec = GCMParameterSpec(TAG_LENGTH_BITS, iv)
        cipher.init(Cipher.DECRYPT_MODE, secretKey, gcmSpec)

        val decryptedBytes = cipher.doFinal(cipherText)
        return String(decryptedBytes, Charsets.UTF_8)
    }
}
