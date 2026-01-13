# WalletConnect v2 + MetaMask Mobile Integration - Complete Fix

## ✅ What Was Fixed

### 1. **Deep Linking Configuration** (`app.json`)
- Added `wc:` scheme support for Android intent filters
- Added iOS URL schemes for both app scheme and `wc:`
- Enables proper redirect back to app after MetaMask connection

### 2. **WalletConnect Configuration** (`src/config/walletconnect.ts`)
- ✅ Removed `requiredNamespaces` (deprecated)
- ✅ Using `optionalNamespaces` (modern, no warnings)
- ✅ Added MetaMask deep link constant
- ✅ Supports multiple chains (Mainnet, Goerli, Sepolia)

### 3. **Wallet Hook** (`src/hooks/useWallet.tsx`)
- ✅ Auto-opens MetaMask via `metamask.app.link`
- ✅ Proper WalletConnect URI handling
- ✅ Session restoration on app reopen
- ✅ Full session data storage (address, chainId, topic)
- ✅ Proper error handling and cleanup

### 4. **Storage** (`src/storage/walletStorage.ts`)
- ✅ Stores full session data (not just address)
- ✅ Includes topic for session reconnection
- ✅ Timestamp for session validation

## 🚀 How It Works

### Connection Flow:
1. User taps "Connect MetaMask"
2. App creates WalletConnect connection request
3. App opens MetaMask Mobile via `metamask.app.link/wc?uri=...`
4. MetaMask displays connection request
5. User approves in MetaMask
6. App receives session data
7. Address extracted and saved to AsyncStorage
8. User navigated to Home screen

### Reconnection Flow:
1. App launches
2. Checks AsyncStorage for saved session
3. Validates WalletConnect session is still active
4. If valid → navigate to Home
5. If expired → show connect modal

## 📱 Testing

### Prerequisites:
1. MetaMask Mobile installed on device
2. WalletConnect Project ID configured in `src/config/walletconnect.ts`

### Steps:
1. **Clear cache and restart:**
   ```bash
   npm start -- --clear
   ```

2. **On device:**
   - Open app
   - Modal should appear automatically
   - Tap "Connect MetaMask"
   - MetaMask should open automatically
   - Approve connection
   - Should return to app and navigate to Home

3. **Test reconnection:**
   - Close app completely
   - Reopen app
   - Should navigate directly to Home (no modal)

## 🔧 Commands to Restart Expo

```bash
# Clear Metro bundler cache and restart
npm start -- --clear

# Or if using Expo CLI directly
npx expo start --clear

# For Android
npm run android

# For iOS
npm run ios
```

## 🐛 Troubleshooting

### MetaMask doesn't open:
- Ensure MetaMask Mobile is installed
- Check device has internet connection
- Verify deep linking is configured in `app.json`

### "wc: URL errors":
- Ensure `app.json` has `wc:` intent filter (Android) and URL scheme (iOS)
- Rebuild native app after `app.json` changes:
  ```bash
  npx expo prebuild --clean
  ```

### Session not persisting:
- Check AsyncStorage permissions
- Verify `walletStorage.ts` is saving correctly
- Check console for storage errors

### Deprecation warnings:
- ✅ Fixed: Using `optionalNamespaces` instead of `requiredNamespaces`
- No more deprecation warnings

## 📝 Key Files Modified

1. `app.json` - Deep linking configuration
2. `src/config/walletconnect.ts` - WalletConnect config (no requiredNamespaces)
3. `src/hooks/useWallet.tsx` - Complete rewrite with proper integration
4. `src/storage/walletStorage.ts` - Enhanced session storage

## 🎯 Production Checklist

- [ ] Update `WALLETCONNECT_PROJECT_ID` with your own from https://cloud.walletconnect.com
- [ ] Update `WALLETCONNECT_METADATA.url` with your app URL
- [ ] Update `WALLETCONNECT_METADATA.icons` with your app icon URL
- [ ] Test on both iOS and Android devices
- [ ] Test with MetaMask Mobile installed
- [ ] Verify deep linking works (app returns after connection)
- [ ] Test session persistence (close/reopen app)

## 🔐 Security Notes

- WalletConnect Project ID is public (safe to commit)
- Private keys never leave MetaMask
- All signing happens in MetaMask
- App only receives public address
