# MPREC setup
1. Firebase console: enable Authentication (Email/Password) and Firestore. Paste web config into config/firebase-config.js.
2. Deploy rules: firebase deploy --only firestore:rules
3. First admin: create an Auth user, then add Firestore document admins/<that user's UID> with fields name, email, role "sysadmin", active true (boolean).
4. Further admins: sign in, open Roles & users, add the UID and a role. Nobody can edit their own role.
Roles: sysadmin, commissioner, returning, voter_officer, candidate_officer, complaints_officer, observer (read-only).
