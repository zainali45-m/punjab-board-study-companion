# Digital Library setup (Firebase Spark)

The app now has a lightweight Firestore catalogue. PDF bytes are not uploaded to Firebase; the app stores Google Drive URLs and resource metadata only.

## 1. Enable Google sign-in
1. Open Firebase Console and select project `prep-11`.
2. Open **Authentication → Sign-in method** (or **Sign-in providers**).
3. Enable **Google** and save.
4. In **Authentication → Settings → Authorized domains**, ensure the deployed app domain is listed. Add the exact hostname if needed.

## 2. Sign in once to obtain the admin UID
1. Deploy the updated app and open **Digital Library → Admin → Continue with Google**.
2. Sign in with the one Google account that should manage resources.
3. Copy the displayed **Google UID**. Do not share it publicly.

## 3. Merge the rules below into the existing Firestore Rules
Do not replace all existing rules blindly: the app already uses `pb11_leaderboard`. Keep its existing match block and add this `library_resources` match inside the existing `match /databases/{database}/documents` block. Replace `REPLACE_WITH_ADMIN_GOOGLE_UID` with the UID from step 2.

```firestore
function isLibraryAdmin() {
  return request.auth != null && request.auth.uid == 'REPLACE_WITH_ADMIN_GOOGLE_UID';
}

match /library_resources/{resourceId} {
  allow read: if isLibraryAdmin() ||
    (request.auth != null && resource.data.status == 'published');

  allow create: if isLibraryAdmin()
    && request.resource.data.uploadedBy == request.auth.uid
    && request.resource.data.status == 'published'
    && request.resource.data.title is string
    && request.resource.data.title.size() > 0
    && request.resource.data.title.size() <= 120
    && request.resource.data.subject is string
    && request.resource.data.type in ['pdf', 'lecture']
    && request.resource.data.url is string
    && request.resource.data.url.matches('https://.*');

  allow update: if isLibraryAdmin()
    && request.resource.data.uploadedBy == request.auth.uid
    && request.resource.data.status == 'published'
    && request.resource.data.title is string
    && request.resource.data.title.size() > 0
    && request.resource.data.title.size() <= 120
    && request.resource.data.subject is string
    && request.resource.data.type in ['pdf', 'lecture']
    && request.resource.data.url is string
    && request.resource.data.url.matches('https://.*');

  allow delete: if isLibraryAdmin();
}
```

Publish the merged rules. These rules keep student reads limited to published resources and restrict all writes/deletes to the single Google UID. Review your existing leaderboard rules before publishing so leaderboard access is not accidentally changed.

## 4. Add resources
- Upload a PDF to Google Drive.
- Set Drive sharing so the intended students can view it. Avoid granting edit access to students.
- Copy a viewer link and add it through **Digital Library → Admin**.
- Use lecture links for HTTPS educational video pages.

## Notes
- Google sign-in does not itself grant admin rights; the UID rule above is the enforcement point.
- The app uses a separate Firebase app instance for admin Google auth, so it does not replace the anonymous auth session used by the leaderboard.
- Firestore student reads require the app's existing anonymous sign-in to be active.
- This implementation does not initialise Firebase Storage and does not require Blaze.
- The first version reads at most 100 catalogue records per request. A later iteration can add cursor pagination if the catalogue grows.
- Google Drive sharing controls file access separately from the app's published/unpublished catalogue.