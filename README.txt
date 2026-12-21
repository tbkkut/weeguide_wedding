Wedding website — Paweenuch & Kongkrit
Date: 17 January 2027

UPLOAD ALL THESE FILES TO THE ROOT OF YOUR GITHUB REPOSITORY:
index.html
style.css
script.js
rsvp.js
wedding-music.mp3
assets/ (all files inside, preserve folder structure)

Music starts when guests tap OPEN INVITATION or the envelope, subject to browser rules.
Tap the floating music control to pause/resume. The music file was converted from the user's uploaded MP4.
Please ensure permission to publish the music on your public website; owning or downloading a copy does not itself grant online distribution rights.
RSVP writes responses to the rsvps collection in the weeguideweddingday Firebase project.
Before publishing the website update, review and publish firestore.rules under Firestore > Rules.
View submitted responses in Firebase Console under Firestore > Data > rsvps.

Wedding Gift stays hidden while the section is inside the wedding-gift-template element.
Before making it visible, publish firestore.rules and configure access to gift-admin.html.
In Firebase Authentication, enable Google sign-in and add the website's host to Authorized domains.
Sign in once at gift-admin.html, then find the intended administrator's UID under Authentication > Users.
In Firestore > Data, create a document at giftAdmins/<UID> with the boolean field enabled set to true.
Confirm that the authorized account can load gift-admin.html before showing the guest form.
