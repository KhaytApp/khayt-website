/* A spool label's NFC tag carries https://khaytapp.com/s/<spoolId>. On an
   iPhone with Khayt, iOS hands that link to the app and this site is never
   asked. On any other phone it arrives here, and since this is a static site
   with no file at /s/<spoolId>, the host answers with 404.html. This script,
   loaded in that page's head, sends such a visitor to /s/, which says what
   the label is. The id is dropped: nothing here reads it. */
(function () {
  if (/^\/s\/[^/]/.test(location.pathname)) location.replace('/s/');
})();
